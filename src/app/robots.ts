import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Особисті кабінети, оплата й API пошуковикам не потрібні. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard", "/me", "/messages", "/vendor", "/planner", "/payment/"],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
