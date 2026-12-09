import type { NextConfig } from "next";

// Базові заголовки безпеки. CSP свідомо мінімальна (без script-src): повна
// політика з nonce вимагає динамічного рендерингу всіх сторінок.
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  // Старий Vercel-проєкт (rpmans-projects, база Neon) теж збирається з main.
  // Щоб ніхто не реєструвався у застарілій базі, усі його адреси ведуть на актуальний сайт.
  // 307 (не permanent), щоб рішення можна було відкотити без кешованих браузерами редиректів.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(.*)rpmans-projects\\.vercel\\.app" }],
        destination: "https://eventsphere-bay.vercel.app/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
