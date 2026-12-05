import type { MetadataRoute } from "next";
import {
  AI_CRAWLER_USER_AGENTS,
  MARKETING_ALLOW,
  PRIVATE_DISALLOW,
} from "@/lib/seo/robots-paths";
import { getSiteUrl } from "@/lib/seo/site-url";

function publicCrawlRule(userAgent: string) {
  return {
    userAgent,
    allow: [...MARKETING_ALLOW],
    disallow: [...PRIVATE_DISALLOW],
  };
}

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [
      publicCrawlRule("*"),
      ...AI_CRAWLER_USER_AGENTS.map((ua) => publicCrawlRule(ua)),
    ],
    sitemap: `${base}/sitemap.xml`,
    host: new URL(base).host,
  };
}