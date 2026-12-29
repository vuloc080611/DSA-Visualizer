# DSA Visualizer

<div align="center">

[![CI](https://github.com/vuloc080611/DSA-Visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/vuloc080611/DSA-Visualizer/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?style=for-the-badge&logo=framer)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=for-the-badge&logo=vitest)
![Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33?style=for-the-badge&logo=playwright)

[English](README.md) | **Tiếng Việt**

Xem **37 cấu trúc dữ liệu và giải thuật** chạy từng bước trên chính mảng, cây và đồ thị của bạn, với đúng dòng code **Java, C++, Python hoặc TypeScript** được tô sáng ở mỗi bước. Miễn phí, không cần đăng ký.

[**Mở trang web**](https://dsa-visualizer-one-beta.vercel.app) • [Tính năng](#tinh-nang) • [Chạy trên máy](#chay) • [Tác giả](#author)

</div>

[![Quick Sort ở chế độ trình chiếu: cột đổi chỗ, dòng Java tương ứng được tô sáng](public/screenshots/demo.gif)](https://dsa-visualizer-one-beta.vercel.app/visualizer/quick-sort?play=1)

| Tự nhập đồ thị | Tự viết code và xem nó chạy |
| :---: | :---: |
| [![Bellman-Ford trên đồ thị có trọng số âm](public/screenshots/graph.png)](https://dsa-visualizer-one-beta.vercel.app/visualizer/bellman-ford) | [![Playground: trình soạn code cạnh hình mô phỏng](public/screenshots/playground.png)](https://dsa-visualizer-one-beta.vercel.app/playground) |

## Thử ngay bằng một cú bấm

- [Quick Sort đang chạy](https://dsa-visualizer-one-beta.vercel.app/visualizer/quick-sort?play=1)
- [Bellman-Ford phát hiện chu trình âm](https://dsa-visualizer-one-beta.vercel.app/visualizer/bellman-ford?g=A.B.4_B.C.-6_C.A.1&play=1)
- [Cây BST suy biến thành danh sách](https://dsa-visualizer-one-beta.vercel.app/visualizer/bst?a=1,2,3,4,5,6,7&play=1)

Các link này tạo bằng nút **Chia sẻ**: link giữ nguyên dữ liệu và bước đang xem, nên có thể dán vào slide, bài tập hoặc nhóm lớp.

<a id="tinh-nang"></a>
## Tính năng

- **Dữ liệu của bạn:** nhập mảng, giá trị cần tìm, dãy số chèn vào cây, đồ thị theo danh sách cạnh (`A B 4`), vẽ tường mê cung, hoặc tải tệp `.csv`, `.json`, `.txt`.
- **Code đi cùng hình:** đủ Java, C++, Python, TypeScript cho cả 37 thuật toán; trang nhớ ngôn ngữ bạn chọn.
- **Trình chiếu:** toàn màn hình, chữ lớn, điều khiển bằng bàn phím, dùng khi giảng bài.
- **So sánh:** cho các thuật toán sắp xếp đua trên cùng một mảng, đếm số lần so sánh và hoán đổi.
- **Khóa học 42 bài:** lý thuyết, mô phỏng, quiz và chấm code ngay trên trình duyệt.
- **Playground:** viết JavaScript, xem biến và hình thay đổi theo từng dòng. Code chạy trong Web Worker riêng; link được chia sẻ không tự chạy.

| Phím | Tác dụng |
| :--- | :--- |
| `Space` | Chạy / tạm dừng |
| `→` `←` | Bước sau / bước trước |
| `Ctrl` + `K` | Tìm thuật toán (gõ không dấu cũng được) |

## 37 thuật toán

| Nhóm | Thuật toán |
| :--- | :--- |
| Sắp xếp | Bubble, Selection, Insertion, Merge, Quick, Heap, Counting Sort |
| Tìm kiếm | Linear Search, Binary Search |
| Đồ thị và tìm đường | BFS, DFS, Bellman-Ford, Dijkstra, A\*, Topological Sort, Kruskal (DSU) |
| Cây | BST, AVL, duyệt cây, Segment Tree, Trie |
| Quy hoạch động, quay lui | Knapsack 0/1, leo cầu thang, LCS, N-Queens |
| Mảng, chuỗi | Two Sum, Sliding Window, Kadane, KMP |
| Danh sách, ngăn xếp, hàng đợi | Đảo danh sách, Floyd tìm chu trình, ngoặc hợp lệ, Stack và Queue |
| Bảng băm, heap, tham lam | Chaining, Open Addressing, Min Heap, chọn lịch hoạt động |

<a id="chay"></a>
## Chạy trên máy

Cần Node.js 22.

```bash
git clone https://github.com/vuloc080611/DSA-Visualizer.git
cd DSA-Visualizer
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Kiểm tra trước khi gửi thay đổi:

```bash
npm run typecheck && npm run lint && npm test
npm run build && npm run test:e2e
```

Kết quả của các mô phỏng được đối chiếu với lời giải vét cạn trên dữ liệu ngẫu nhiên, và code Java trên trang được biên dịch rồi chạy thử (nếu máy có JDK). Cấu trúc thư mục và cách ly code người dùng: xem [README tiếng Anh](README.md#architecture).

## Góp ý

Thấy bước nào sai hoặc khó hiểu? [Tạo issue](https://github.com/vuloc080611/DSA-Visualizer/issues) kèm link trang: link đã chứa sẵn dữ liệu và bước đang xem.

<a id="key-takeaways"></a>
## Những gì học được

1. **Tư duy thiết kế Pure Function & Snapshot State**:
   - Thay vì nhúng các hàm `setTimeout` hay `sleep` trực tiếp trong vòng lặp giải thuật (rất dễ gây race condition và khó tua ngược), toàn bộ các thuật toán được thiết kế thành **Pure Function** nhận đầu vào và trả về mảng các snapshot `Step[]`.
   - Mô hình này cho phép người dùng **tua tới (Next), tua lùi (Prev), nhảy đến bất kỳ bước nào (Scrubbing)** một cách tức thì mà không bao giờ bị lệch trạng thái.

2. **Làm chủ Next.js 16 App Router & React 19**:
   - Tách bạch ranh giới Server Components (`generateStaticParams`, `generateMetadata` chuẩn SEO) và Client Components tương tác cao (`VisualizerClient`).
   - Xử lý mượt mà hydration, dynamic favicon bằng `next/og` và dark mode không bị flickering.

3. **Animation với Framer Motion**:
   - Áp dụng kỹ thuật `layout` prop của Framer Motion để các cột số khi hoán đổi vị trí (swap) tự động lướt qua nhau mượt mà với spring physics.
   - Trực quan hóa cấu trúc đồ thị động bằng SVG tương tác, xử lý màu sắc và đường nét chuyển động theo từng tầng duyệt.

4. **Kỹ thuật âm thanh thời gian thực với Web Audio API**:
   - Tự tạo các Oscillator sóng Sine và Triangle để phát tiếng "beep" nhẹ khi so sánh và âm trầm bổng khi hoán đổi mà không cần tải bất kỳ tệp audio bên ngoài nào, giúp website tải siêu nhanh.

<a id="author"></a>
## Tác giả

- **Họ và tên:** **Vũ Lộc**
- **Vị trí:** Sinh viên năm 3 – Chuyên ngành Công nghệ Thông tin (CNTT)
- **Trường:** Trường Đại học Công nghiệp TP.HCM (IUH)
- **Mục tiêu:** Ứng tuyển vị trí Thực tập sinh Frontend / Full-stack Developer (Internship)
- **GitHub:** [github.com/vuloc080611](https://github.com/vuloc080611)
- **Repository:** [github.com/vuloc080611/DSA-Visualizer](https://github.com/vuloc080611/DSA-Visualizer)

Giấy phép [MIT](LICENSE).
