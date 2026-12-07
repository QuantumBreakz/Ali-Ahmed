// Tags with their own indexable page at /blog/tags/<slug>/. Only tags with at least three posts get one; the rest link to the
// filtered blog list. `topic` points at the reading-order guide that covers the same ground, so the two link to each other.
export interface TagPage {
  description: string;
  topic?: string;
}

export const tagPages: Record<string, TagPage> = {
  Python: {
    description: "Python articles with tested code: asyncio concurrency, RAG and search, MRZ and ID parsing, data validation and LLM tooling.",
  },
  "AI Engineering": {
    description: "Building production AI: LLM calls that survive real traffic, agents, retrieval, evaluation, and the bugs I hit along the way.",
    topic: "production-llm-engineering",
  },
  KYC: {
    description: "Identity verification engineering: MRZ and NFC passport checks, face match, liveness, OCR, data retention and AML basics.",
    topic: "kyc-identity-verification",
  },
  Security: {
    description: "Application security with working code: webhook signatures, JWT checks, SSRF, CSV injection, prompt injection and more.",
  },
  LLMs: {
    description: "Working with LLM APIs: retries, rate limits, streaming, structured output, context windows, cost and evaluation.",
    topic: "production-llm-engineering",
  },
  "Node.js": {
    description: "Node.js backends, tested: concurrency limits, streaming, webhooks, idempotency, request IDs, graceful shutdown and security.",
    topic: "reliable-backends",
  },
  Reliability: {
    description: "Making systems keep working: idempotency, retries, queues that survive restarts, timeouts, and bugs that fail silently.",
    topic: "reliable-backends",
  },
  Databases: {
    description: "Postgres, SQLite and friends: indexes, row-level security, migrations, full-text search and the outbox pattern.",
    topic: "reliable-backends",
  },
  "Computer Vision": {
    description: "Computer vision for identity documents and faces: photo preprocessing, OCR, face match thresholds and liveness detection.",
    topic: "kyc-identity-verification",
  },
  "AI Agents": {
    description: "AI agents in practice: tool calling, error messages agents can act on, MCP servers, evaluation and audit logs.",
    topic: "ai-agents",
  },
  "Open Source": {
    description: "Open-source contributions and what they taught me, from LiteLLM and Node.js fixes to small tools and packages.",
  },
  RAG: {
    description: "Retrieval-augmented generation: chunking, embeddings, similarity metrics, hybrid search, deduplication and evaluation.",
    topic: "rag-and-search",
  },
  OCR: {
    description: "OCR for identity documents: MRZ parsing and repair, non-Latin scripts, image preprocessing and measuring accuracy.",
    topic: "kyc-identity-verification",
  },
  Performance: {
    description:
      "Performance with measurements: latency percentiles, concurrency limits, back-pressure, cold starts, foreign-key indexes and Range requests.",
  },
  "Identity Verification": {
    description: "How online identity verification works and where it fails: documents, chips, faces, liveness and the decision.",
    topic: "kyc-identity-verification",
  },
  Fintech: {
    description: "Fintech engineering: check digits for cards, IBANs and routing numbers, KYC, AML and KYB, due diligence and idempotent payments.",
  },
  "Distributed Systems": {
    description:
      "Distributed systems by example: message pipelines, queues that survive restarts, the outbox pattern and real-time location at scale.",
  },
  "Web Development": {
    description:
      "Web development details that bite: webhook signatures, upload validation, client IPs behind proxies, streaming and identity normalisation.",
  },
  "Modern Deployments": {
    description: "Where code runs today: servers, serverless, free tiers, cold starts, environment variables and what gets deployed.",
  },
  JavaScript: {
    description:
      "JavaScript and TypeScript: latency math, SLO burn rates, concurrency limits, back-pressure, streaming in Next.js and environment variables.",
  },
  Evaluation: {
    description:
      "Evaluating AI systems honestly: LLM judges, calibration, OCR accuracy, liveness test reports and keeping LLMs from inventing numbers.",
  },
  Compliance: {
    description: "Compliance for engineers: KYC vs AML vs KYB, due diligence levels, sanctions screening and data retention.",
    topic: "kyc-identity-verification",
  },
  DevOps: {
    description: "DevOps without the jargon: what gets deployed, database migrations, and CI pitfalls like a colon in a GitHub Actions step.",
  },
  Monitoring: {
    description: "Monitoring and alerting: latency percentiles, error budgets and burn rates, request IDs in logs, and Prometheus ServiceMonitors.",
  },
  MCP: {
    description: "Model Context Protocol: what it is, building and securing MCP servers, OAuth for agents and tool design.",
    topic: "ai-agents",
  },
  "Machine Learning": {
    description: "Machine learning in practice: calibration, similarity metrics, face match thresholds and a detector that used the wrong model.",
  },
  Streaming: {
    description: "Streaming LLM responses: parsing Server-Sent Events, partial JSON, proxies that buffer, and cancelling on disconnect.",
    topic: "production-llm-engineering",
  },
  Go: {
    description: "Go backends: document approval workflows, HTTP Range requests, email one-time codes and revocable share links.",
    topic: "reliable-backends",
  },
  SRE: {
    description: "Site reliability engineering: SLOs, error budgets, burn-rate alerts, latency percentiles and scheduling across daylight saving.",
  },
  Cost: {
    description: "Keeping costs down: LLM API spend, model routing savings, cancelling generations nobody reads, and email hosting for small teams.",
  },
  Privacy: {
    description: "Privacy engineering: redacting personal data from logs and prompts, KYC data retention and GDPR requests, and fully offline RAG.",
  },
  Kubernetes: {
    description: "Kubernetes in practice: graceful shutdown, ServiceMonitor labels, and where containers fit in modern deployments.",
  },
};
