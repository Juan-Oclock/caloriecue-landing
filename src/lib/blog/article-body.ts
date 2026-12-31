// The page template already prints the title. Older guides also begin with
// a Markdown title, sometimes without the parenthetical subtitle.
export function articleBody(markdown: string, title: string) {
  return markdown.replace(/^\s*#\s+([^\r\n]+)(?:\r?\n|$)/, (line, heading: string) => {
    const text = heading.trim();
    return title === text || title.startsWith(text + " (") ? "" : line.replace("#", "##");
  });
}

// Only mark up complete questions and answers also present in the body.
// A guide's front matter can outlive an edit to its FAQ section.
export function visibleFaqs(
  body: string,
  items: Array<{ question: string; answer: string }> = [],
) {
  const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  const text = plain(body);
  return items.filter(({ question, answer }) => text.includes(plain(question + " " + answer)));
}
