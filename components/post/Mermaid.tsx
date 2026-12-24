// Mermaid runtime — pulled in by PostLayout when the post sets `mermaid: true`
// in front matter (the fenced ```mermaid blocks themselves are rendered by
// lib/markdown.ts as `.language-mermaid`).
import bundles from "@/lib/generated/bundles.json";

export default function Mermaid() {
  return <script src={bundles.mermaid} defer />;
}
