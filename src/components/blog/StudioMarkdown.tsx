import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { extractHeadings } from "@/lib/blog";

// No MDX, raw HTML, network images or executable link protocols from the editor.
export default function StudioMarkdown({ text }: { text: string }) {
  const parser = unified().use(remarkParse).use(remarkGfm).use(remarkRehype, {
    handlers: { html: (_, node) => ({ type: "text", value: node.value }) },
  });
  const tree = parser.runSync(parser.parse(text));
  const headings = extractHeadings(text);
  let index = 0;
  function clean(nodes: typeof tree.children) {
    for (const [i, node] of nodes.entries()) {
      if (node.type !== "element") continue;
      if (node.tagName === "img") {
        nodes[i] = { type: "text", value: String(node.properties.alt ?? "") };
        continue;
      }
      if (node.tagName === "a") {
        const url = String(node.properties.href ?? "");
        if (
          !/^(https:\/\/|\/(?!\/)|#)/i.test(url) ||
          /[\\\s\u0000-\u001f]/.test(url)
        ) delete node.properties.href;
      }
      if (node.tagName === "h2" || node.tagName === "h3") {
        node.properties.id = headings[index++]?.id;
      }
      clean(node.children);
    }
  }
  clean(tree.children);
  return toJsxRuntime(tree, { Fragment, jsx, jsxs });
}
