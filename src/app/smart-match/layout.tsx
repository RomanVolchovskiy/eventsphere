import type { Metadata } from "next";

// Сторінка клієнтська, тож назва задається тут, у layout.
export const metadata: Metadata = {
  title: "Підбір виконавців",
  description: "Підберіть виконавців під дату, бюджет і кількість гостей.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
