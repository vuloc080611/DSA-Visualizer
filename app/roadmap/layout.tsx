import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lộ trình học thuật toán theo 4 chặng",
  description: "Nên học thuật toán nào trước? Lộ trình 4 chặng, tự lưu tiến độ trên trình duyệt.",
  alternates: { canonical: "/roadmap" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
