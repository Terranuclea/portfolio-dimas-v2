// Verified source: /root/vault/agents/developer/projects/portfolio-linkedin/linkedin_profile.json
// scraped_at 2026-12-12T04:17:43 by hikaru, authenticated LinkedIn session.
// RULE: nothing in this file may be invented. Empty fields stay empty.

export const profile = {
  name: "Dimas Syailendra Azis",
  alias: "Allen",
  headline:
    "Geophysical Engineer in the Making — Geoscience R&D, Geospatial Tech, AI & Embedded Systems",
  subheadline:
    "National & international paper and business-case competitor. Energy exploration and geothermal enthusiast.",
  location: "Central Java, Indonesia",
  linkedin: "https://www.linkedin.com/in/dimas-syailendra-azis/",
  github: "https://github.com/Terranuclea",
  portrait: "/portfolio-dimas-v2/img/portrait.jpg",
} as const;

export const education = [
  {
    school: "Universitas Pembangunan Nasional Veteran Yogyakarta",
    degree: "Bachelor of Engineering",
    field: "Geological / Geophysical Engineering",
    period: "Jul 2026 — Present",
    note: "Coursework spans AI, big data, and geoscience computing.",
  },
  {
    school: "SMAN 15 Surabaya",
    degree: "Senior High School",
    field: null,
    period: "2023 — 2026",
    note: "Research skills and technical writing.",
  },
] as const;

export type Certification = {
  id: string;
  title: string;
  short: string;
  issuer: string;
  issued: string;
  expires?: string;
  credentialId?: string;
  skills: string[];
  description?: string;
  discipline: "geoscience" | "ai" | "data" | "safety";
};

export const certifications: Certification[] = [
  {
    id: "algoritmine-cmd",
    title:
      "Comprehensive Mining Data Engineering Workshop — ETL pipelines, automated reporting, and AI-based Python automation",
    short: "Mining Data Engineering",
    issuer: "Algoritmine Indonesia",
    issued: "Dec 2026",
    credentialId: "002/CEW-CMD/ALG/XV/2026",
    skills: ["Python", "Data Analysis", "ETL", "Automation", "Data Engineering"],
    description:
      "Certified exclusive workshop, 8–9 December 2026. Built ETL pipelines for operational mining data, automated reporting, and Python automation with AI components.",
    discipline: "data",
  },
  {
    id: "anthropic-mcp-advanced",
    title: "Claude Academy — Model Context Protocol: Advanced topics",
    short: "MCP: Advanced Topics",
    issuer: "Anthropic",
    issued: "Nov 2026",
    credentialId: "9bf254d6341a8d75a8499c8fa91da171",
    skills: ["Model Context Protocol", "JSON-RPC", "APIs", "Software Architecture", "Distributed Systems"],
    description: "Advanced MCP: server design, transport, and tool orchestration.",
    discipline: "ai",
  },
  {
    id: "anthropic-claude-code",
    title: "Claude Academy — Claude Code 101",
    short: "Claude Code 101",
    issuer: "Anthropic",
    issued: "Nov 2026",
    credentialId: "e52b7ff588308b8c1db167eaf115b8ab",
    skills: ["AI Agents", "CLI", "Software Development", "Code Review"],
    description:
      "Agentic coding workflows (Explore → Plan → Code → Commit) across terminal and IDE, context-window management, persistent project memory with CLAUDE.md, and customising agent behaviour with subagents, skills, hooks, and MCP servers.",
    discipline: "ai",
  },
  {
    id: "langchain-essentials",
    title: "LangChain Essentials — Python",
    short: "LangChain Essentials",
    issuer: "LangChain",
    issued: "Nov 2026",
    expires: "Nov 2028",
    credentialId: "2hthm4stxb",
    skills: ["Python", "AI Agents", "Tool Calling", "MCP", "Streaming"],
    description:
      "Modular agents with the create_agent abstraction, external tools and MCP integration, conversational memory, streaming, structured outputs, dynamic prompts, and human-in-the-loop workflows.",
    discipline: "ai",
  },
  {
    id: "mongodb-rag",
    title: "Building RAG Apps Using MongoDB",
    short: "RAG with MongoDB",
    issuer: "MongoDB",
    issued: "Nov 2026",
    skills: ["Data Management", "Retrieval-Augmented Generation"],
    discipline: "data",
  },
  {
    id: "mongodb-ai-agents",
    title: "Building AI Agents with MongoDB",
    short: "AI Agents with MongoDB",
    issuer: "MongoDB",
    issued: "Nov 2026",
    skills: ["AI Agents", "Vector Search", "Data Management"],
    discipline: "data",
  },
  {
    id: "anthropic-human-agent-teams",
    title: "Claude Academy — Building effective human-agent teams (beta)",
    short: "Human–Agent Teams",
    issuer: "Anthropic",
    issued: "Nov 2026",
    credentialId: "13f831175d4595052099e501ea33a227",
    skills: ["AI Agents", "Team Design", "AI Collaboration"],
    discipline: "ai",
  },
  {
    id: "google-genai",
    title: "Introduction to Generative AI",
    short: "Introduction to Generative AI",
    issuer: "Google",
    issued: "Nov 2026",
    skills: ["Generative AI", "LLMOps", "Vertex AI", "Gemini"],
    description:
      "Core generative AI architecture, foundation models, prompt design fundamentals, and Google's generative AI toolset (Vertex AI, Gemini) applied to evaluate AI-driven product features and development workflows.",
    discipline: "ai",
  },
  {
    id: "mita-ohs",
    title: "Basic Occupational Health and Safety (OHS / K3 Umum)",
    short: "Occupational Health & Safety",
    issuer: "Mita Training",
    issued: "Nov 2026",
    credentialId: "B00105/001/MIB/2026/000007",
    skills: ["OHS Legislation", "Hazard Identification", "PPE", "Emergency Response", "5R"],
    description:
      "Six instructional hours based on SKKNI Kepmenaker RI No. 38/2019. Covers OHS legislation, hazard identification and risk control, PPE, accident prevention, emergency response planning, and 5R workplace culture.",
    discipline: "safety",
  },
];

export const skillGroups = [
  {
    label: "Geoscience & Exploration",
    items: ["Geological / Geophysical Engineering", "Energy Exploration", "Geothermal", "Geoscience R&D", "Geospatial Technology"],
  },
  {
    label: "AI & Agent Systems",
    items: ["Model Context Protocol", "LangChain", "AI Agents", "RAG", "Prompt Design", "LLMOps"],
  },
  {
    label: "Data & Automation",
    items: ["Python", "ETL Pipelines", "Data Engineering", "Automation", "MongoDB", "Data Analysis"],
  },
  {
    label: "Engineering Practice",
    items: ["Embedded Systems", "Software Architecture", "JSON-RPC", "CLI Workflows", "OHS / K3 Umum"],
  },
];

// Competitions are described only at the level the profile states:
// "National & International Paper & Business Case Competitor".
export const competitionNote =
  "National and international paper and business-case competitions — energy exploration and geothermal focus.";
