import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Second Thought — Think twice. Decide better.",
  description: "A private, evidence-grounded decision-review assistant powered by local Qwen3 and psychology research.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
