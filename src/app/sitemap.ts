import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import { DEMO_OWNER_SELECT, isDemoVendor } from "@/lib/demo";
import { siteUrl } from "@/lib/site";

// Перелік виконавців змінюється — оновлюємо карту сайту раз на годину.
export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/catalog", priority: 0.9, changeFrequency: "daily" },
  { path: "/smart-match", priority: 0.8, changeFrequency: "weekly" },
  { path: "/pro", priority: 0.6, changeFrequency: "monthly" },
  { path: "/daily", priority: 0.5, changeFrequency: "weekly" },
  { path: "/register", priority: 0.5, changeFrequency: "monthly" },
  { path: "/login", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: `${base}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  // Демо-профілі не індексуємо: за ними немає справжнього бізнесу.
  // Якщо база недоступна, карта сайту все одно віддає статичні сторінки.
  try {
    const vendors = await getDb().vendor.findMany({
      select: { id: true, updatedAt: true, ...DEMO_OWNER_SELECT },
    });
    for (const v of vendors) {
      if (isDemoVendor(v)) continue;
      pages.push({
        url: `${base}/catalog/${v.id}`,
        lastModified: v.updatedAt,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error("sitemap: не вдалося прочитати виконавців", error);
  }

  return pages;
}
