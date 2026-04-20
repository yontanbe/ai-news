// Source registry. Add/remove freely — the ingester is defensive against dead feeds.

export type FeedSource = {
  name: string;
  url: string;
  category:
    | "labs"         // OpenAI, Anthropic, Google, Meta, Mistral...
    | "products"     // Cursor, Lovable, Bolt, n8n, Replit, v0...
    | "news"         // Verge, TechCrunch, VentureBeat...
    | "research"     // Arxiv-sanity, Papers w/ Code
    | "community";   // Reddit, HN
  kind: "rss" | "reddit";
};

export const SOURCES: FeedSource[] = [
  // ─── AI Labs ────────────────────────────────────────────────
  { name: "OpenAI",          url: "https://openai.com/news/rss.xml",                                 category: "labs", kind: "rss" },
  { name: "Google Blog — AI",url: "https://blog.google/technology/ai/rss/",                          category: "labs", kind: "rss" },
  { name: "DeepMind",        url: "https://deepmind.google/blog/rss.xml",                            category: "labs", kind: "rss" },
  { name: "Hugging Face",    url: "https://huggingface.co/blog/feed.xml",                            category: "labs", kind: "rss" },
  { name: "Meta AI",         url: "https://ai.meta.com/blog/rss/",                                   category: "labs", kind: "rss" },
  { name: "Microsoft AI",    url: "https://blogs.microsoft.com/ai/feed/",                            category: "labs", kind: "rss" },
  { name: "NVIDIA AI",       url: "https://blogs.nvidia.com/blog/category/deep-learning/feed/",      category: "labs", kind: "rss" },

  // ─── AI Products / Dev Tools ────────────────────────────────
  { name: "Cursor",          url: "https://www.cursor.com/changelog/rss.xml",                        category: "products", kind: "rss" },
  { name: "GitHub Blog — AI",url: "https://github.blog/category/ai-and-ml/feed/",                    category: "products", kind: "rss" },
  { name: "Replit Blog",     url: "https://blog.replit.com/rss.xml",                                 category: "products", kind: "rss" },
  { name: "Vercel Blog",     url: "https://vercel.com/atom",                                         category: "products", kind: "rss" },
  { name: "n8n Blog",        url: "https://blog.n8n.io/rss/",                                        category: "products", kind: "rss" },
  { name: "LangChain",       url: "https://blog.langchain.dev/rss/",                                 category: "products", kind: "rss" },
  { name: "Pinecone",        url: "https://www.pinecone.io/blog/rss.xml",                            category: "products", kind: "rss" },

  // ─── General Tech / AI News ─────────────────────────────────
  { name: "The Verge — AI",    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", category: "news", kind: "rss" },
  { name: "TechCrunch — AI",   url: "https://techcrunch.com/category/artificial-intelligence/feed/",     category: "news", kind: "rss" },
  { name: "VentureBeat — AI",  url: "https://venturebeat.com/category/ai/feed/",                         category: "news", kind: "rss" },
  { name: "Ars Technica — AI", url: "https://arstechnica.com/ai/feed/",                                  category: "news", kind: "rss" },
  { name: "MIT Tech Review",   url: "https://www.technologyreview.com/topic/artificial-intelligence/feed",category: "news", kind: "rss" },
  { name: "Wired — AI",        url: "https://www.wired.com/feed/tag/ai/latest/rss",                      category: "news", kind: "rss" },

  // ─── Research ───────────────────────────────────────────────
  { name: "Import AI",       url: "https://jack-clark.net/feed/",                                    category: "research", kind: "rss" },
  { name: "The Gradient",    url: "https://thegradient.pub/rss/",                                    category: "research", kind: "rss" },

  // ─── Community (Reddit JSON) ────────────────────────────────
  { name: "r/LocalLLaMA",    url: "https://www.reddit.com/r/LocalLLaMA/.json?limit=25",              category: "community", kind: "reddit" },
  { name: "r/OpenAI",        url: "https://www.reddit.com/r/OpenAI/.json?limit=25",                  category: "community", kind: "reddit" },
  { name: "r/singularity",   url: "https://www.reddit.com/r/singularity/.json?limit=25",             category: "community", kind: "reddit" },
  { name: "r/ChatGPT",       url: "https://www.reddit.com/r/ChatGPT/.json?limit=25",                 category: "community", kind: "reddit" },
  { name: "r/cursor",        url: "https://www.reddit.com/r/cursor/.json?limit=25",                  category: "community", kind: "reddit" },
  { name: "r/n8n",           url: "https://www.reddit.com/r/n8n/.json?limit=25",                     category: "community", kind: "reddit" },
  { name: "Hacker News — AI",url: "https://hnrss.org/newest?q=AI+OR+LLM+OR+GPT&count=25",            category: "community", kind: "rss" },
];
