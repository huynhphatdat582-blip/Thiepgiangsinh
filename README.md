# Christmas Magic — Winter Wonder

Website Giáng sinh 3D thuần HTML/CSS/JavaScript, Three.js, GSAP và Vite. Không có ảnh, texture, model 3D hay file MP3 bên ngoài; tất cả hình học, particles và ánh sáng được tạo bằng code; nhạc nền sử dụng YouTube.

## 1. Chạy bằng VS Code (Windows/macOS/Linux)

1. Cài Node.js 22 LTS hoặc bản LTS mới hơn tại https://nodejs.org/ và cài VS Code.
2. Giải nén `christmas-magic.zip`. Mở thư mục `christmas-magic` bằng **File > Open Folder** trong VS Code. Thư mục phải chứa `package.json`.
3. Mở Terminal > New Terminal (Ctrl + `), chạy:

```bash
node -v
npm -v
npm install
npm run dev
```

4. Mở địa chỉ Vite in trong Terminal (thường là http://localhost:5173). Không mở `index.html` bằng double-click hoặc Live Server vì project dùng bare module imports và Vite.
5. Để xem trên điện thoại: cùng Wi-Fi với máy tính, dùng địa chỉ **Network** in bởi Vite. Cho phép firewall nếu Windows hỏi. Không mở port ra Internet.

Build production:

```bash
npm run build
npm run preview
```

Thư mục `dist/` tạo sau khi build có thể triển khai trên static hosting. Dự án mặc định ở root domain; nếu host trong subpath, cấu hình `base` cho Vite.

## 2. Điều khiển

- Chờ khoảng 4–5 giây: particles tụ lại thành cây, các vật trang trí xuất hiện và ánh sáng bùng nổ. Máy có reduced motion sẽ có animation ngắn hơn.
- Kéo chuột hoặc một ngón tay để xoay quanh cây, cuộn chuột hoặc pinch hai ngón tay để zoom. Cảnh tự xoay chậm khi rảnh.
- Click/chạm ngôi sao hoặc thân cây để kích hoạt pháo hoa. Nút Pháo hoa tạo nhiều vụ nổ quanh cây.
- Bấm một trong 7 hộp quà, hoặc dùng 7 nút quà dưới cây (hỗ trợ bàn phím). Camera di chuyển tới hộp quà, nắp bật mở, ánh sáng và kim tuyến bay ra, thiệp 3D xuất hiện rồi chuyển thành thiệp trên giao diện.
- Thiệp có 36 lời chúc tiếng Việt, nút nhận lời khác, sao chép, mở lại và đóng. Nhấn Escape để đóng. Không mở đồng thời hai hộp. Đóng thiệp sẽ đóng hộp và trả camera về góc trước khi mở.
- Nút Nhạc mở trình phát YouTube (video Y4gkFu1mQl8), bật/tắt nhạc và lặp lại. Bấm × để tạm dừng và đóng trình phát. Trình duyệt chỉ cho phép âm thanh sau tương tác; ở lần mở trang đầu tiên nếu chưa tương tác thì hiệu ứng xuất hiện sẽ im lặng.
- Tuyết: bật/tắt. Đèn: chuyển 4 bảng màu. Reset: phát lại hiệu ứng dựng cây và về góc nhìn ban đầu, giữ lựa chọn nhạc/tuyết/màu cũng như lịch sử lời chúc trong phiên.

## 3. Cấu trúc code

- `index.html`: giao diện, thanh điều khiển, dialog thiệp, thông báo lỗi.
- `src/style.css`: phong cách cinematic, responsive, glassmorphism, hiệu ứng thiệp.
- `src/config.js`: tham số dùng chung, bảng màu và chất lượng khởi đầu.
- `src/scene.js`: renderer, camera, OrbitControls, Bloom, môi trường phản xạ PMREM, sàn và quầng sáng.
- `src/tree.js`: BufferGeometry + Points + GLSL, scatter-to-tree, tán cành, đèn, quả cầu và sao vàng extrude.
- `src/effects.js`: snow 3D, sao nền, magic dust, particle pool pháo hoa và các vòng sáng.
- `src/gifts.js`: 7 hộp rỗng, ruy băng/nơ 3D, Raycaster, hover, timeline mở/đóng và thiệp 3D.
- `src/audio.js`: âm thanh chuông tổng hợp và hiệu ứng.
- `src/youtube.js`: trình phát YouTube, điều khiển nhạc nền.
- `src/wishes.js`: 36 lời chúc, Fisher–Yates shuffle, typewriter, dialog và clipboard.
- `src/main.js`: state machine, quản lý camera và tương tác, vòng render, adaptive quality.

## 4. Tùy chỉnh

Mở `src/config.js`:

```js
 tree: {
   particles: 26000, // số hạt tán, không gồm dây đèn
   height: 6.45,
   baseRadius: 2.42,
   baseY: .6,
   assembleDuration: 3.1,
   motionSpeed: 1,
   lights: 780
 },
 snow: { count: 2100, speed: .8 },
 bloom: { strength: .95, radius: .67, threshold: .68 },
 autoRotateSpeed: .36,
 maxPixelRatio: 1.65,
 gifts: { duration: 1.85, floatSpeed: 1.35 },
```

- Máy yếu: particles 12000–16000, snow 900, maxPixelRatio 1.15.
- Máy mạnh: particles 35000–45000, snow 3000; tăng DPR thận trọng vì Bloom tốn GPU. Số thực tế còn phụ thuộc chất lượng tự động.
- Đèn: chỉnh các giá trị hex trong `PALETTES`. `foliage` là tán cây, `lights` là đèn/quả cầu. `name` là nhãn hiển thị.
- Màu hộp quà: chỉnh mảng `colors` và `ribbons` trong `gifts.js`.
- Lời chúc: thêm hoặc chỉnh phần tử trong `WISHES` của `wishes.js`. Không cần đổi thuật toán shuffle.
- Nhạc: đổi VIDEO_ID hoặc setVolume(40) tại `src/youtube.js`. Nếu YouTube chặn phát tự động sau lúc tải API, bấm Play trên video. Không tự động bật nhạc trước khi người dùng bấm nút.
- Camera: `updateHome()` trong `scene.js`; thời gian zoom hộp quà ở `main.js`.

Nếu thay đổi mạnh chiều cao hoặc bán kính cây, hãy chỉnh camera, vị trí 7 hộp quà (bán kính `r` trong `gifts.js`) và vị trí các vụ pháo hoa cho tương ứng.

## 5. Kỹ thuật và giới hạn

- Tán cây dùng shader với thuộc tính vị trí gốc/đích, màu, kích thước và seed ngẫu nhiên; nội suy và animation được tính trên GPU, không tạo hàng chục nghìn mesh.
- Đèn dùng màu HDR và Bloom. Các mesh quả cầu/hộp quà dùng môi trường PMREM để tạo phản xạ; không cần ảnh HDRI. Đây là phản xạ môi trường tổng hợp, không phải ray tracing.
- Tuyết và pháo hoa dùng typed arrays cập nhật tại chỗ; fireworks dùng pool cố định. `requestAnimationFrame` và delta time giới hạn bước vật lý.
- Máy yếu/màn hình nhỏ bắt đầu với 62% số particles và DPR thấp hơn. Nếu tốc độ dưới 43 FPS trong cửa sổ đo khoảng 3 giây, hệ thống giảm chất lượng thêm. 60 FPS là mục tiêu, không phải bảo đảm trên mọi GPU.
- Chọn ngẫu nhiên Fisher–Yates: sử dụng đủ 36 lời chúc trước khi xáo lại, không lặp ngay tại ranh giới giữa hai vòng. Lịch sử chỉ lưu trong bộ nhớ của phiên trang, không qua localStorage.
- Trạng thái tương tác: intro → ready → opening → card → closing → ready. Chỉ ở ready mới mở hộp. Reset hủy timeline cũ.
- WebGL2 là yêu cầu của phiên bản Three.js sử dụng. Chrome/Edge/Firefox hiện đại thường hỗ trợ khi tăng tốc phần cứng được bật. Clipboard dùng Clipboard API trong secure context (localhost/HTTPS), có fallback.
- Không có server/backend hoặc tài nguyên bên ngoài ngoài các dependency cài bằng npm.

## 6. Khắc phục lỗi

- `npm is not recognized`: cài Node.js, đóng và mở lại VS Code.
- `ENOENT package.json`: Terminal chưa nằm trong thư mục dự án. Dùng `cd christmas-magic` nếu đang đứng ở thư mục cha.
- `EAI_AGAIN`/`ENOTFOUND`: kiểm tra kết nối mạng, DNS, proxy và npm registry; chạy lại `npm install` khi kết nối được.
- Port 5173 bận: Vite có thể tự chuyển port, mở đúng địa chỉ in trong Terminal.
- Không có hình: bật WebGL2/tăng tốc phần cứng trong trình duyệt, cập nhật driver GPU, thử Chrome/Edge và giảm cấu hình.
- Không có tiếng: bấm Bật nhạc, kiểm tra âm lượng tab và quyền âm thanh. Không có autoplay.

## 7. Kiểm tra đã thực hiện

Tất cả 8 module JS đã vượt qua `node --check`. Thuật toán chọn lời chúc được thử 200 lần, mỗi lần 2 vòng 36 lời chúc; không trùng trong vòng hoặc ngay giữa hai vòng. Môi trường tạo source không phân giải được npm Registry (`EAI_AGAIN`), nên chưa cài dependency, chưa chạy Vite build, chưa kiểm tra cảnh 3D bằng trình duyệt (Chromium trong môi trường này cũng không tạo được WebGL2 context), và chưa đo FPS thực tế. Hãy kiểm tra theo mục 1 và 2 trên máy của bạn.

Tài liệu: https://v6.vite.dev/guide/ — https://threejs.org/docs/ — https://gsap.com/docs/v3/
#   t h i e p - G i a n g - S i n h  
 