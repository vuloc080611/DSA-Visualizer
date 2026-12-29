import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Khóa học Cấu trúc dữ liệu & Giải thuật",
  description: "42 bài học tiếng Việt từ Big-O đến quy hoạch động: lý thuyết, mô phỏng, quiz và bài code tự chấm.",
  alternates: { canonical: "/learn" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
