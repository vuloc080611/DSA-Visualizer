import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "So sánh thuật toán sắp xếp",
  description: "Cho tối đa 4 thuật toán sắp xếp chạy cùng lúc trên một dãy số để thấy khác biệt.",
  alternates: { canonical: "/compare" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
