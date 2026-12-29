import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Playground: viết code, xem mô phỏng",
  description: "Viết thuật toán JavaScript và xem từng bước chạy trên mảng, lưới, đồ thị, cây.",
  alternates: { canonical: "/playground" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
