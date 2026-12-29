import type { Metadata } from "next";
import "./globals.css";
import { ALGORITHMS } from "@/lib/algorithms";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const title = "DSA Visualizer: xem thuật toán chạy từng bước";
const description = `${ALGORITHMS.length} thuật toán bằng tiếng Việt: xem từng bước, nhập dữ liệu của bạn, đọc code đi kèm và tự luyện tập. Miễn phí, không cần đăng ký.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  authors: [{ name: "Vũ Lộc", url: "https://github.com/vuloc080611" }],
  creator: "Vũ Lộc",
  openGraph: { title, description, type: "website", locale: "vi_VN", siteName: SITE_NAME },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen flex flex-col selection:bg-emerald-500 selection:text-white">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange={false}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
