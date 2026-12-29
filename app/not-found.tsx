import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 text-center">
      <div className="max-w-md space-y-4">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Không tìm thấy trang này</h1>
        <p className="text-slate-600 dark:text-slate-300">
          Đường dẫn có thể đã đổi hoặc bị gõ thiếu. Bạn thử tìm thuật toán ở trang chủ.
        </p>
        <Link
          href="/#algorithms"
          className="inline-flex px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors"
        >
          Xem tất cả thuật toán
        </Link>
      </div>
    </div>
  );
}
