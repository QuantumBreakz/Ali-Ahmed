// Corrections readers sent in, reproduced before anything was changed. Newest first.
export interface ReaderFix {
  date: string; // ISO date the post was corrected
  post: string; // blog slug
  postTitle: string;
  reader: string;
  readerUrl?: string;
  where: string; // where the reader raised it
  found: string;
  verified: string;
  changed: string;
  kind: "bug" | "addition";
}

export const readerFixes: ReaderFix[] = [
  {
    date: "2026-12-18",
    post: "rebuild-bullmq-queue-after-redis-restart",
    postTitle: "When Redis forgets your queue: rebuilding BullMQ jobs from the database after a restart",
    reader: "Sunnatulla E.",
    readerUrl: "https://medium.com/@sunnatulla_dev",
    where: "Medium",
    found:
      "A completed job also stays stored under its ID, so when a re-scan marks the company in_progress again, add() does nothing and the row never leaves in_progress.",
    verified: "On BullMQ 5.81.6, a re-scan of a completed company left it in_progress with 1 run through two boots, and the job stayed completed.",
    changed:
      "enqueue now retries a failed or completed job from its state and adds only when no job exists. The re-scan ran it again (2 runs, completed); the wipe, double-requeue and failed-job results are unchanged.",
    kind: "bug",
  },
  {
    date: "2026-12-10",
    post: "rebuild-bullmq-queue-after-redis-restart",
    postTitle: "When Redis forgets your queue: rebuilding BullMQ jobs from the database after a restart",
    reader: "Sunnatulla E.",
    readerUrl: "https://medium.com/@sunnatulla_dev",
    where: "Medium",
    found:
      "A job that throws stays in BullMQ's failed set under its ID, so the boot requeue's add() for it does nothing and the work never runs again.",
    verified:
      "Three companies, c2's handler throws once. With add() only, c2 was still in_progress and failed after two more boots, with 0 completed runs.",
    changed: "enqueue now calls retry() on a failed job and add() otherwise. c2 completed on the first boot; every company ran once.",
    kind: "bug",
  },
  {
    date: "2026-12-10",
    post: "duplicate-company-detection-domain-name",
    postTitle: "Detecting duplicate companies by website domain and name",
    reader: "Sunnatulla E.",
    readerUrl: "https://medium.com/@sunnatulla_dev",
    where: "Medium",
    found:
      "Path-hosted sites still collapse with allowPrivateDomains: two Google Sites pages both become google.com, two Facebook pages both become facebook.com.",
    verified: "Reproduced with tldts 7.6.6 for Google Sites, Facebook and Linktree URLs; subdomain hosts such as wixsite.com stayed separate.",
    changed: "A short list of shared hosts gets no domain key, so those pairs are judged on the name alone.",
    kind: "bug",
  },
  {
    date: "2026-12-10",
    post: "check-email-domain-mx-records-nodejs",
    postTitle: "Can this email domain receive mail? MX, null MX and the A-record fallback in Node.js",
    reader: "Sunnatulla E.",
    readerUrl: "https://medium.com/@sunnatulla_dev",
    where: "Medium",
    found: "The A/AAAA fallback caught every error with .catch(() => []), so a SERVFAIL looked like 'no records' and the address came back invalid.",
    verified:
      "With stubbed lookups, MX no data plus A SERVFAIL returned invalid before the fix and unknown after it; a timeout behaved the same way.",
    changed: "Only ENODATA and ENOTFOUND count as 'no records'; an address record found by either lookup wins even if the other failed.",
    kind: "bug",
  },
  {
    date: "2026-12-10",
    post: "validate-file-uploads-magic-bytes-nodejs",
    postTitle: "Validating file uploads in Node.js: check magic bytes, not the file name or Content-Type",
    reader: "Ferretmartin",
    readerUrl: "https://medium.com/@ferretmartin91",
    where: "Medium",
    found:
      "The type check ran after the whole stream was read, so a 10 MB upload of the wrong type was read and hashed in full before being rejected.",
    verified:
      "With 64 KB chunks, an HTML file of just under 10 MB was rejected after 10,240 KB read before the fix and after 64 KB after it. All earlier tests still pass.",
    changed:
      "The type is checked as soon as the first 8 bytes are buffered. The post also shows the as const allow-list he suggested; tsc rejects image/jpg with TS2820.",
    kind: "bug",
  },
  {
    date: "2026-12-10",
    post: "cosine-vs-dot-product-vs-euclidean",
    postTitle: "Cosine similarity vs dot product vs Euclidean distance",
    reader: "Sahar Darafsh",
    readerUrl: "https://sdrfsh.medium.com",
    where: "Medium",
    found:
      "In pgvector the operator must match the index operator class, and <#> returns the negative inner product, so a borrowed 'score > 0.75' threshold inverts.",
    verified: "Checked against pgvector's source: vector_ip_ops is defined on <#> with vector_negative_inner_product.",
    changed: "Added a pgvector section with the operator and operator-class table and how to turn each result back into a similarity.",
    kind: "addition",
  },
];
