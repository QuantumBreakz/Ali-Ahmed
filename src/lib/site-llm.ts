import { tagPages } from "../data/tags";
import { tagPagePath } from "./blog-tags";
import {
  about,
  communityLeadership,
  contactProfiles,
  education,
  events,
  experiences,
  featuredProjects,
  openSourceContributions,
  pageDescriptions,
  site,
} from "../data/site";
import { getWritingPath, getPublishedBlog } from "./blog-source";
import { topicPath, topics } from "../data/topics";
import { getBlogExport } from "./blog-export";
import { getNoteMarkdownPath, getNotesIndexPages, getNotesLLMsFullText, getPublishedNotes } from "./notes-llm";

const portfolioPages = [
  { label: "About", path: "/", description: pageDescriptions.about },
  { label: "Projects", path: "/projects/", description: pageDescriptions.projects },
  { label: "Experience", path: "/experience/", description: pageDescriptions.experience },
  { label: "Leadership", path: "/leadership/", description: pageDescriptions.leadership },
  { label: "Education", path: "/education/", description: pageDescriptions.education },
  { label: "Blog", path: "/blog/", description: "Tutorials, experiments, personal updates, and observations." },
  { label: "Guides by topic", path: "/topics/", description: "Reading paths through the blog, grouped by topic." },
  {
    label: "MRZ checker",
    path: "/tools/mrz-checker/",
    description: "Validate passport and ID card MRZ check digits (TD3, TD2, TD1, ICAO Doc 9303) in the browser.",
  },
  {
    label: "CNIC number checker",
    path: "/tools/cnic-validator/",
    description: "Check a Pakistani CNIC number's format and read its region and gender digits, in the browser.",
  },
  {
    label: "IBAN, UK sort code and card checker",
    path: "/tools/iban-checker/",
    description:
      "Check IBAN mod-97 and length, UK sort code and account number (Vocalink modulus checking), US routing numbers, CLABE and card Luhn digits, in the browser.",
  },
  { label: "Contact", path: "/contact/", description: pageDescriptions.contact },
  { label: "Reader corrections", path: "/fixes/", description: "Bugs readers found in my tested code, each reproduced, fixed and credited." },
  { label: "Privacy", path: "/privacy/", description: "No cookies or analytics; how my publishing tools use my own Google account." },
] as const;

function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

function link(label: string, href: string, description: string): string {
  return `- [${label}](${href}): ${description}`;
}

export async function getSiteLLMsIndex(): Promise<string> {
  const posts = await getPublishedBlog();
  const notesIndexes = getNotesIndexPages();
  const publishedNotes = getPublishedNotes();
  const lines = [
    `# ${site.fullName}`,
    "",
    `> ${site.description}`,
    "",
    site.identityLine,
    "",
    `Other people share the name Ali Ahmed; this site and the profiles listed under "Profiles" below are the canonical sources about this one.`,
    "",
    `${site.fullName}'s personal website covers his work experience, projects, community leadership, education, writing, and ${
      publishedNotes.length > 0 ? "published notes" : "Notes indexes prepared for future publications"
    }.`,
    "",
    `Canonical site: ${site.url}/`,
    "",
    "## Profiles",
    "",
    ...site.sameAs.map((href) => `- ${href}`),
    "",
    "## Portfolio",
    "",
    ...portfolioPages.map((page) =>
      link(page.label, absoluteUrl(page.path), page.path === "/blog/" && posts.length === 0 ? "No blog posts are published yet." : page.description)
    ),
    "",
    "## Selected projects",
    "",
    ...featuredProjects.map((project) => link(project.title, project.href ?? absoluteUrl("/projects/"), `${project.stack}. ${project.summary}`)),
  ];

  lines.push("", "## Topic guides", "", ...topics.map((topic) => link(topic.title, absoluteUrl(topicPath(topic)), topic.description)));
  lines.push(
    "",
    "## Blog tags",
    "",
    link("All tags", absoluteUrl("/blog/tags/"), "Every tag with three or more articles."),
    ...Object.entries(tagPages).map(([tag, page]) => link(`${tag} articles`, absoluteUrl(tagPagePath(tag)), page.description))
  );

  lines.push("", posts.length ? "## Published blog posts" : "## Blog", "");
  if (posts.length === 0) lines.push("No blog posts are published yet.");
  else lines.push(...posts.map((post) => link(post.data.title, absoluteUrl(getWritingPath(post)), post.data.description)));

  lines.push(
    "",
    "## Notes",
    "",
    link("Notes website", absoluteUrl("/notes/"), "The human-readable Notes area and its topic, course, and tag indexes."),
    "",
    "### Notes indexes",
    "",
    ...notesIndexes.map((page) => link(page.data.title, absoluteUrl(getNoteMarkdownPath(page.url)), page.data.description)),
    ...(publishedNotes.length === 0
      ? ["", "No notes are published yet. The links above are index pages prepared for future notes."]
      : [
          "",
          "### Published notes",
          "",
          ...publishedNotes.map((page) => link(page.data.title, absoluteUrl(getNoteMarkdownPath(page.url)), page.data.description)),
        ]),
    "",
    "## Contact",
    "",
    ...contactProfiles.map((profile) => link(profile.title, profile.href, profile.value)),
    "",
    "## Machine-readable resources",
    "",
    link("Blog RSS", absoluteUrl("/blog/rss.xml"), "Subscribe to published Blog posts."),
    link("Notes RSS", absoluteUrl("/notes/rss.xml"), "Subscribe to published Notes."),
    link("Extended site context", absoluteUrl("/llms-full.txt"), "Portfolio details, published Blog posts, and Notes in one text file."),
    link("Notes-only LLM index", absoluteUrl("/notes/llms.txt"), "A scoped index generated from the Fumadocs Notes collection."),
    link(
      "Notes content export",
      absoluteUrl("/notes/llms-full.txt"),
      "Available note content with an explicit empty state when no notes are published."
    ),
    link("Sitemap", absoluteUrl("/sitemap-index.xml"), "All indexable website routes."),
    ""
  );

  return lines.join("\n");
}

export async function getSiteLLMsFullText(): Promise<string> {
  const [index, posts] = await Promise.all([getSiteLLMsIndex(), getPublishedBlog()]);
  const publishedNotes = getPublishedNotes();
  const lines = [
    index,
    "---",
    "",
    "## Extended profile",
    "",
    ...about.profileFacts.map((fact) => `- ${fact}`),
    "",
    "## Experience",
    "",
    ...experiences.flatMap((experience) => [
      `### ${experience.role}, ${experience.company}`,
      "",
      experience.date,
      "",
      ...experience.points.map((point) => `- ${point}`),
      "",
    ]),
    "## Projects",
    "",
    ...featuredProjects.flatMap((project) => [`### ${project.title}`, "", project.stack, "", project.description, ""]),
    "## Open-source contributions",
    "",
    ...openSourceContributions.flatMap((contribution) => [
      `### ${contribution.project}`,
      "",
      contribution.description,
      "",
      ...contribution.pullRequests.map((pullRequest) => `- [${pullRequest.label}](${pullRequest.href}): ${pullRequest.status}`),
      "",
    ]),
    "## Community leadership",
    "",
    ...communityLeadership.flatMap((initiative) => [`### ${initiative.title}`, "", initiative.role, "", initiative.description, ""]),
    "## Events",
    "",
    ...events.flatMap((event) => [`### ${event.title}`, "", event.meta, "", event.description, ""]),
    "## Education",
    "",
    `- ${education.degree.title}, ${education.degree.institution} (${education.degree.date})`,
    ...education.skills.map((skill) => `- ${skill.title}: ${skill.items}`),
    "",
    ...(posts.length ? ["## Published blog posts", "", ...posts.map((post) => getBlogExport(post).markdownContent.trim()), ""] : []),
    ...(publishedNotes.length === 0
      ? ["## Notes content", "", "No notes are published yet."]
      : [
          "## Published notes",
          "",
          getNotesLLMsFullText()
            .replace(/^# Notes\n+/, "")
            .trim(),
        ]),
  ];

  return `${lines.join("\n").trim()}\n`;
}
