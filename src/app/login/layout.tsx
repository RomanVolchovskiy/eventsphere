import type { Metadata } from "next";

// Сторінка клієнтська, тож назва задається тут, у layout.
export const metadata: Metadata = {
  title: "Вхід",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
