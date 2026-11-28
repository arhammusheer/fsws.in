/**
 * Which AI crawler, assistant or search engine fetched a page, from its user
 * agent, after nevaehfirstsource.com (lib/ai-fetch.ts there). The proxy
 * (src/proxy.ts) counts each fetch in Umami's FSWS server-events website as
 * event `ai_fetch`, so we see which engines read which pages, and whether
 * they read robots.txt and the sitemap, without server logs
 * (Vercel keeps them for a day).
 *
 * `kind`: "training" crawls for model training; "search" builds an AI
 * search index; "user" fetches a page because a person asked an assistant
 * right now (the closest thing to a visit); "agent" acts in a browser for a
 * person; "engine" is Googlebot or Bingbot, whose index also grounds
 * Google's AI Overviews and Gemini, and ChatGPT search and Copilot.
 * The first match wins, so specific names come before general ones.
 */
export type AiFetchKind = "training" | "search" | "user" | "agent" | "engine";

const AGENTS: readonly [pattern: RegExp, bot: string, operator: string, kind: AiFetchKind][] = [
  [/ChatGPT-User/i, "ChatGPT-User", "OpenAI", "user"],
  [/ChatGPT Agent|ChatGPT-Agent/i, "ChatGPT Agent", "OpenAI", "agent"],
  [/OAI-SearchBot/i, "OAI-SearchBot", "OpenAI", "search"],
  [/GPTBot/i, "GPTBot", "OpenAI", "training"],
  [/Claude-User/i, "Claude-User", "Anthropic", "user"],
  [/Claude-SearchBot/i, "Claude-SearchBot", "Anthropic", "search"],
  [/ClaudeBot|anthropic-ai/i, "ClaudeBot", "Anthropic", "training"],
  [/Perplexity-User/i, "Perplexity-User", "Perplexity", "user"],
  [/PerplexityBot/i, "PerplexityBot", "Perplexity", "search"],
  [/Google-Agent/i, "Google-Agent", "Google", "agent"],
  [/Gemini-Deep-Research|Google-NotebookLM/i, "Gemini (user)", "Google", "user"],
  [/meta-externalfetcher/i, "Meta-ExternalFetcher", "Meta", "user"],
  [/meta-externalagent/i, "Meta-ExternalAgent", "Meta", "training"],
  [/MistralAI-User/i, "MistralAI-User", "Mistral", "user"],
  [/DuckAssistBot/i, "DuckAssistBot", "DuckDuckGo", "search"],
  [/Applebot/i, "Applebot", "Apple", "search"],
  [/Amazonbot/i, "Amazonbot", "Amazon", "search"],
  [/YouBot/i, "YouBot", "You.com", "search"],
  [/Bytespider/i, "Bytespider", "ByteDance", "training"],
  [/CCBot/i, "CCBot", "Common Crawl", "training"],
  [/cohere-ai|cohere-training/i, "cohere-ai", "Cohere", "training"],
  [/Googlebot/i, "Googlebot", "Google", "engine"],
  [/bingbot/i, "Bingbot", "Microsoft", "engine"],
];

export type AiFetch = { bot: string; operator: string; kind: AiFetchKind };

export function aiFetchOf(userAgent: string | null): AiFetch | null {
  if (!userAgent) return null;
  for (const [pattern, bot, operator, kind] of AGENTS) {
    if (pattern.test(userAgent)) return { bot, operator, kind };
  }
  return null;
}

