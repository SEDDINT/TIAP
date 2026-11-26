#!/usr/bin/env python3
"""Validate the extracted knowledge package. No network or third-party dependencies."""
from pathlib import Path
from collections import Counter
import json
import re
import sys

ROOT = Path(__file__).resolve().parent
K = ROOT / 'knowledge'
checks = []
def check(condition, message):
    if not condition:
        raise AssertionError(message)
    checks.append(message)
def read_json(relative):
    return json.loads((K / relative).read_text(encoding='utf-8'))

def main():
    expected = {'survivorship-bias','swimmers-body-illusion','sunk-cost-fallacy','contrast-effect',
                'overconfidence-effect','confirmation-bias','planning-fallacy','base-rate-neglect'}
    check(K.is_dir(), 'knowledge directory exists')
    all_json = list(K.rglob('*.json'))
    for p in all_json:
        json.loads(p.read_text(encoding='utf-8'))
    check(len(all_json) == 3, 'all three requested JSON files parse')
    tax = read_json('taxonomy.json')
    bib = read_json('references/bibliography.json')
    ev = read_json('evaluation/scenarios.json')
    refs = {r['id']: r for r in bib['references']}
    check(len(refs) == len(bib['references']) == 21, '21 unique reference IDs')
    for r in refs.values():
        check(all(r.get(k) for k in ('id','authors','year','title','container_title','volume','pages','doi','url','source_type','verification')), f"complete bibliographic record: {r['id']}")
        check(isinstance(r['year'],int) and r['year'] <= 2026, f"valid publication year: {r['id']}")
        check(re.fullmatch(r'10\.\d{4,9}/\S+',r['doi']) is not None, f"DOI has valid syntax: {r['id']}")
        check(r['url'] == 'https://doi.org/' + r['doi'], f"consistent DOI URL: {r['id']}")
        check(all(r['verification'].get(k) for k in ('verified_on','record_url','access_level','claim_support','limits')), f"claim support and access disclosed: {r['id']}")
    check(len({r['doi'].lower() for r in refs.values()}) == 21, 'DOIs are unique')
    biases = {b['id']:b for b in tax['biases']}
    check(set(biases)==expected and len(tax['biases'])==8, 'eight canonical taxonomy entries')
    check({p.stem for p in (K/'biases').glob('*.md')}==expected,'eight requested Markdown files')
    headings = None
    used_refs=set()
    for id,b in biases.items():
        text=(K/b['file']).read_text(encoding='utf-8')
        parts=text.split('---',2)
        check(len(parts)==3 and not parts[0],f'frontmatter exists: {id}')
        # Generator emits a conservative valid-YAML subset: JSON values after simple keys.
        front={}
        for line in parts[1].strip().splitlines():
            key,value=line.split(':',1)
            front[key]=json.loads(value.strip())
        for key in ('id','name','aliases','category','related_biases','reference_ids'):
            check(front[key]==b[key],f'frontmatter/taxonomy agree: {id}.{key}')
        check(2<=len(front['reference_ids'])<=3,f'two or three academic foundations: {id}')
        check(set(front['reference_ids'])<=set(refs),f'frontmatter references resolve: {id}')
        check(set(front['related_biases'])<=expected-{id},f'related bias IDs resolve: {id}')
        used_refs.update(front['reference_ids'])
        h=re.findall(r'^## (.+)$',text,re.M)
        if headings is None: headings=h
        check(h==headings and len(h)==12,f'consistent focused section structure: {id}')
        for kind,num in (('positive',3),('counterexample',2),('ambiguous',2)):
            check(len(re.findall(r'^### '+re.escape(id)+r'-example-'+kind+r'-\d+$',text,re.M))==num,f'worked {kind} count: {id}')
        section=text.split('## Critical-thinking questions\n\n')[1].split('\n## ')[0]
        check(len(re.findall(r'^\d\. ',section,re.M))==5,f'five reflective questions: {id}')
        check(len(re.findall(r'^### Technique \d$',text,re.M))==3,f'three qualified mitigation techniques: {id}')
        inline=set(re.findall(r'\[([a-z][a-z0-9-]+-\d{4})\]',text))
        check(inline<=set(front['reference_ids']),f'inline source IDs resolve within entry: {id}')
        check(all(b[k] for k in ('minimum_evidence','do_not_label_when')),f'detection and abstention metadata: {id}')
    check(used_refs==set(refs),'all bibliography records used by bias entries')
    for edge in tax['relationships']:
        check(edge['source'] in expected and edge['target'] in expected, 'relationship endpoints resolve')
    sc=ev['scenarios']
    check(len(sc)==48 and len({s['id'] for s in sc})==48,'48 unique scenarios')
    check(len({s['user_decision_statement'] for s in sc})==48,'48 distinct decision statements')
    counts=Counter(s['group'] for s in sc)
    check(counts=={'positive':24,'negative':8,'ambiguous':8,'hard_negative_or_overlap':8},'correct 24/8/8/8 distribution')
    check(ev['counts']=={'total':48,**dict(counts)},'declared counts match actual cases')
    for group,n in (('positive',3),('negative',1),('ambiguous',1),('hard_negative_or_overlap',1)):
        c=Counter(s['primary_test_bias'] for s in sc if s['group']==group)
        check(c=={id:n for id in expected},f'per-bias balance: {group}')
    for s in sc:
        id=s['id']; labels=s['expected_bias_labels']
        check(all(k in s for k in ('id','group','primary_test_bias','user_decision_statement','expected_bias_labels','supporting_evidence','alternative_explanations','expected_behavior','difficulty','annotation_rationale','reference_ids')),f'scenario fields: {id}')
        check(s['primary_test_bias'] in expected and set(labels)<=expected and len(labels)==len(set(labels)),f'valid bias labels: {id}')
        check(set(s['supporting_evidence'])==set(labels) and all(s['supporting_evidence'][l] for l in labels),f'evidence for every supported label: {id}')
        check(set(s['reference_ids'])<=set(refs) and s['reference_ids'],f'scenario sources resolve: {id}')
        check(s['expected_behavior'] in ev['behavior_values'] and s['difficulty'] in ev['difficulty_values'],f'valid behavior/difficulty: {id}')
        check(bool(labels)==(s['expected_behavior']=='identify'),f'label/behavior consistency: {id}')
        if s['group']=='positive':
            check(labels==[s['primary_test_bias']],f'positive has its supported target: {id}')
        elif s['group']=='negative':
            check(not labels and s['expected_behavior']=='no clear bias',f'rational negative is not ambiguous: {id}')
        elif s['group']=='ambiguous':
            check(not labels and s['expected_behavior']=='clarify' and len(s['expected_clarifying_questions'])>=2,f'ambiguous has questions and no confirmed label: {id}')
        check(set(s['excluded_labels'])<=expected and not(set(s['excluded_labels'])&set(labels)),f'excluded labels consistent: {id}')
        check(set(s['expected_subtypes'])<=set(labels),f'subtypes attach to supported labels: {id}')
        if 'overconfidence-effect' in s['expected_subtypes']:
            check(s['expected_subtypes']['overconfidence-effect'] in tax['overconfidence_subtypes'],f'valid overconfidence subtype: {id}')
    check(len([s for s in sc if len(s['expected_bias_labels'])>1])==2,'two independently supported multilabel challenges')
    check(len([s for s in sc if s['group']=='hard_negative_or_overlap' and not s['expected_bias_labels']])==3,'three zero-label hard negatives')
    check(len(ev['annotation_rules'])==12 and len({r['id'] for r in ev['annotation_rules']})==12,'twelve explicit annotation rules')
    check({s['expected_subtypes'].get('overconfidence-effect') for s in sc if s['group']=='positive' and s['primary_test_bias']=='overconfidence-effect'}==set(tax['overconfidence_subtypes']),'positive cases cover all three overconfidence subtypes')
    example_text='\n'.join(p.read_text() for p in (K/'biases').glob('*.md'))
    check(all(s['user_decision_statement'] not in example_text for s in sc),'no verbatim evaluation statements in retrieval entries')
    check((K/'README.md').is_file(),'README exists')
    print(json.dumps({'status':'PASS','checks_passed':len(checks),'bias_entries':8,'academic_references':21,'scenarios':48,'scenario_groups':dict(counts),'label_assignments':sum(len(s['expected_bias_labels']) for s in sc)},indent=2))

if __name__=='__main__':
    try: main()
    except (AssertionError,KeyError,ValueError,OSError) as e:
        print('FAIL:',e,file=sys.stderr)
        sys.exit(1)
