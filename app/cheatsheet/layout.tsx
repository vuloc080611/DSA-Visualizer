import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bảng tra cứu Big-O",
  description: "So sánh độ phức tạp thời gian và bộ nhớ của các thuật toán, kèm đồ thị tăng trưởng.",
  alternates: { canonical: "/cheatsheet" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
