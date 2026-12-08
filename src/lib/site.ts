/**
 * Публічна адреса сайту для sitemap, robots і посилань у метаданих.
 * Порядок: явний NEXT_PUBLIC_SITE_URL (власний домен) → NEXTAUTH_URL →
 * production-домен, який Vercel підставляє сам → локальна розробка.
 */
export function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}
