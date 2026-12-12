import { MDXRemote } from "next-mdx-remote/rsc";
import { slugify } from "@/lib/content";
import { Fill, FillBlock } from "./Fill";

function text(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  return "";
}

const components = {
  h2: (p: { children?: React.ReactNode }) => <h2 id={slugify(text(p.children))}>{p.children}</h2>,
  Fill,
  FillBlock,
};

export function Mdx({ source }: { source: string }) {
  return (
    <div className="prose-rb">
      <MDXRemote source={source} components={components} />
    </div>
  );
}
