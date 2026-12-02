// Published blog posts, read from the content folder's front matter.
import { readFileSync, readdirSync } from "node:fs";

export const SITE = "https://aliahmed.si";
const folder = new URL("../../src/content/blog/", import.meta.url);

function frontmatter(src) {
  const fm = src.match(/^---\n([\s\S]*?)\n---/)[1];
  // YAML scalars: Prettier may write a title single-quoted ('a "b" c', with '' for ') or double-quoted ("a \\"b\\" c").
  const unquote = (v) => {
    if (/^'.*'$/.test(v)) return v.slice(1, -1).replace(/''/g, "'");
    if (/^".*"$/.test(v)) return JSON.parse(v);
    return v;
  };
  const get = (k) => {
    const v = fm.match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1].trim();
    return v === undefined ? v : unquote(v);
  };
  return {
    title: get("title"),
    description: get("description"),
    draft: get("draft") === "true",
    tags: (get("tags") ?? "[]")
      .replace(/[[\]]/g, "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  };
}

export const posts = readdirSync(folder)
  .filter((f) => /^[a-z0-9-]+\.mdx?$/.test(f))
  .map((f) => {
    const slug = f.replace(/\.mdx?$/, "");
    return { slug, url: `${SITE}/blog/${slug}/`, ...frontmatter(readFileSync(new URL(f, folder), "utf8")) };
  })
  .filter((p) => !p.draft);

// A short summary of a post as Telegraph-style nodes: the opening paragraph (with its links made absolute)
// and the section headings. Platforms get this plus a link to the full article, never a full copy.
const inline = (md) =>
  md
    .split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith("**")) return { tag: "b", children: [part.slice(2, -2)] };
      if (part.startsWith("`")) return { tag: "code", children: [part.slice(1, -1)] };
      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (link) return { tag: "a", attrs: { href: new URL(link[2], SITE).href }, children: inline(link[1]) };
      return part;
    });

export function summary(post) {
  const body = readFileSync(new URL(`${post.slug}.mdx`, folder), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  const lead = body.split(/\n\n+/).find((p) => /^[A-Za-z*]/.test(p.trim()));
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1]).filter((h) => !/^(Related|Summary|Further reading)/.test(h));
  const fig = body.match(/^!\[(.+)\]\((\/figures\/[^)\s]+)\.webp\)\s*\n+_(.+)_\s*$/m); // greedy: alt text may contain ]
  const points = (body.split(/^## Summary\s*$/m)[1] ?? "")
    .split(/\n## /)[0]
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => ({ tag: "li", children: inline(l.slice(2).trim()) }));
  return [
    { tag: "p", children: inline(lead.trim().replace(/\n/g, " ")) },
    ...(fig
      ? [
          {
            tag: "figure",
            children: [
              { tag: "img", attrs: { src: `${SITE}${fig[2]}.jpg`, alt: fig[1] } },
              { tag: "figcaption", children: [fig[3]] },
            ],
          },
        ]
      : []),
    ...(points.length
      ? [
          { tag: "h4", children: ["Key points"] },
          { tag: "ul", children: points },
        ]
      : []),
    { tag: "h4", children: ["What the full article covers"] },
    { tag: "ul", children: headings.map((h) => ({ tag: "li", children: inline(h) })) },
    { tag: "p", children: ["Read the full article, with code, on ", { tag: "a", attrs: { href: post.url }, children: ["aliahmed.si"] }, "."] },
    {
      tag: "p",
      children: [
        {
          tag: "i",
          children: [
            "By ",
            { tag: "a", attrs: { href: `${SITE}/` }, children: ["Ali Ahmed"] },
            " (QuantumBreakz on GitHub), AI engineer in Lahore who builds LLM systems and KYC computer vision and OCR, and contributes to open-source AI and developer infrastructure.",
          ],
        },
      ],
    },
  ];
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const toHtml = (nodes) =>
  nodes
    .map((n) =>
      typeof n === "string"
        ? esc(n)
        : n.tag === "img"
          ? `<img src="${esc(n.attrs.src)}" alt="${esc(n.attrs.alt ?? "")}" loading="lazy" style="max-width:100%;height:auto">`
          : `<${n.tag}${n.attrs?.href ? ` href="${esc(n.attrs.href)}"` : ""}>${toHtml(n.children ?? [])}</${n.tag}>`
    )
    .join("");

// DEV distributes posts through tags, and our own tags (kyc, aiengineering, reliability) are small there. Map each site tag to
// a DEV tag with a large following, keep the four most popular, and fill up with "tutorial" (every post is a how-to).
const DEV_TAG = {
  "AI Agents": "aiagents",
  "AI Engineering": "ai",
  LLMs: "ai",
  "Voice AI": "ai",
  LiteLLM: "ai",
  Hallucinations: "ai",
  Evaluation: "ai",
  "Machine Learning": "machinelearning",
  "Computer Vision": "computervision",
  OCR: "computervision",
  RAG: "rag",
  "Vector Search": "rag",
  MCP: "mcp",
  "Open Source": "opensource",
  Python: "python",
  "Node.js": "javascript",
  JavaScript: "javascript",
  TypeScript: "typescript",
  "Next.js": "nextjs",
  Go: "go",
  Security: "security",
  KYC: "security",
  "Identity Verification": "security",
  Compliance: "security",
  Privacy: "security",
  OAuth: "security",
  Fintech: "fintech",
  Databases: "database",
  "Data Engineering": "database",
  "Web Development": "webdev",
  Streaming: "webdev",
  Email: "webdev",
  DNS: "webdev",
  Reliability: "backend",
  "Distributed Systems": "backend",
  "System Design": "systemdesign",
  Performance: "performance",
  DevOps: "devops",
  "Modern Deployments": "devops",
  "CI/CD": "devops",
  Kubernetes: "kubernetes",
  Helm: "kubernetes",
  Containers: "docker",
  Cloud: "cloud",
  Serverless: "serverless",
  SRE: "devops",
  Monitoring: "devops",
  Prometheus: "devops",
  Linux: "linux",
  "Operating Systems": "linux",
  Systems: "linux",
  Testing: "testing",
  Debugging: "debugging",
  Hardware: "hardware",
  GPU: "hardware",
  Semiconductors: "hardware",
  Careers: "career",
  Hiring: "career",
  Startups: "startup",
  Android: "android",
  Mobile: "mobile",
  Accessibility: "a11y",
};
// Rough order of DEV tag size: the bigger tags go first when a post maps to more than four.
const DEV_RANK = [
  "ai",
  "javascript",
  "webdev",
  "python",
  "programming",
  "security",
  "devops",
  "tutorial",
  "database",
  "machinelearning",
  "opensource",
  "aiagents",
  "mcp",
  "rag",
  "backend",
  "go",
  "typescript",
  "nextjs",
  "kubernetes",
  "docker",
  "cloud",
  "linux",
  "testing",
  "performance",
  "computervision",
  "systemdesign",
  "serverless",
  "career",
  "startup",
  "android",
  "mobile",
  "a11y",
  "fintech",
  "debugging",
  "hardware",
];
export function devTags(tags) {
  const mapped = [...new Set(tags.map((t) => DEV_TAG[t]).filter(Boolean))];
  mapped.sort((a, b) => DEV_RANK.indexOf(a) - DEV_RANK.indexOf(b));
  return [...new Set([...mapped.slice(0, 4), "tutorial", "programming"])].slice(0, 4);
}
