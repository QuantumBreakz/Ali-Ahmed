// Search results show about 155-160 characters of a description. Keep whole sentences that fit; if even the first sentence
// is too long, cut at the last clause boundary and add an ellipsis, so the visible part never ends mid-word.
export function fitSnippet(text: string, max = 160): string {
  if (text.length <= max) return text;
  let out = "";
  for (const sentence of text.split(/(?<=[.?!])\s+/)) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  if (out.length >= 80) return out;
  const cut = text.slice(0, max - 1);
  const i = Math.max(cut.lastIndexOf(", "), cut.lastIndexOf(": "), cut.lastIndexOf("; "), cut.lastIndexOf(" and "));
  return `${(i > 60 ? cut.slice(0, i) : cut.slice(0, cut.lastIndexOf(" "))).replace(/[,;:]$/, "")}…`;
}
