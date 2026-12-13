import { gsap } from "gsap";
import html2canvas from "html2canvas";
import { REDUCED, rand } from "./config.js";

import "@fontsource/noto-serif/400.css";
import "@fontsource/noto-serif/600.css";
import "@fontsource/noto-serif/700.css";
import "@fontsource/noto-serif/400-italic.css";
import "@fontsource/noto-serif/600-italic.css";
import "@fontsource/noto-serif/700-italic.css";

import "./book-card.css";

// ========================================
// DANH SÁCH LỜI CHÚC GIÁNG SINH
// ========================================

export const WISHES = [
  "🎄 Chúc bạn một mùa Giáng sinh an lành, hạnh phúc và tràn đầy yêu thương!",
  "🎁 Mong rằng mọi điều ước của bạn sẽ trở thành hiện thực!",
  "✨ Chúc bạn luôn vui vẻ, may mắn và gặp thật nhiều điều tốt đẹp!",
  "❤️ Giáng sinh này, mong bạn luôn được yêu thương và trân trọng!",
  "🌟 Chúc bạn có một mùa Noel thật ấm áp bên những người thân yêu!",
  "❄️ Mong mọi muộn phiền sẽ tan biến, nhường chỗ cho những điều tuyệt vời!",
  "🎅 Ông già Noel gửi đến bạn một món quà đặc biệt: Hạnh phúc!",
  "💖 Chúc bạn luôn mỉm cười, vì nụ cười của bạn rất đẹp!",
  "🕯️ Mong ánh nến đêm Noel sưởi ấm trái tim và soi sáng những ước mơ của bạn.",
  "🌙 Chúc bạn có những đêm ngủ thật ngon và những buổi sáng tràn đầy hy vọng.",
  "🎀 Mong mỗi ngày sắp tới đều mang đến một lý do để bạn mỉm cười.",
  "💫 Chúc những nỗ lực thầm lặng của bạn được đền đáp bằng những thành quả xứng đáng.",
  "☃️ Mong bạn tìm thấy bình yên ngay cả trong những ngày bận rộn nhất.",
  "🔔 Tiếng chuông Noel mang đến niềm vui, sức khỏe và thật nhiều may mắn cho bạn!",
  "🌲 Chúc bạn đủ dũng cảm theo đuổi điều mình yêu và đủ kiên nhẫn để chờ trái ngọt.",
  "🍪 Mong mùa đông này có thật nhiều bánh ngon, những cái ôm và những cuộc trò chuyện ấm áp.",
  "💌 Chúc bạn luôn có một nơi để trở về và những người chân thành để sẻ chia.",
  "⭐ Mong bạn tỏa sáng theo cách riêng, không cần trở thành bất kỳ ai khác.",
  "🧣 Chúc bạn được bao bọc bởi sự dịu dàng trong từng khoảnh khắc của mùa đông.",
  "🌈 Mong năm mới mở ra những cánh cửa mà bạn từng mơ ước bước qua.",
  "🦌 Chúc bạn có một hành trình đầy bất ngờ dễ thương và những kỷ niệm đáng nhớ.",
  "🎶 Mong cuộc sống của bạn luôn ngân vang những giai điệu vui tươi.",
  "🤍 Chúc bạn đủ sức khỏe để làm những điều mình thích và thời gian cho người mình thương.",
  "🎉 Mong những khó khăn của năm cũ trở thành sức mạnh cho hành trình mới.",
  "🌻 Chúc bạn giữ được sự hồn nhiên, lòng tốt và niềm tin vào những điều đẹp đẽ.",
  "🍀 Mong may mắn ghé thăm bạn thường xuyên hơn cả những bông tuyết mùa đông.",
  "🏡 Chúc gia đình bạn luôn sum vầy, bình an và đầy ắp tiếng cười.",
  "🌠 Mong những ước mơ nhỏ bé hôm nay sẽ trở thành kỳ tích của ngày mai.",
  "🎊 Chúc bạn một năm mới nhiều cơ hội, ít lo âu và thật nhiều niềm vui.",
  "🫶 Mong bạn biết rằng sự hiện diện của bạn là một món quà quý giá.",
  "☕ Chúc bạn có đủ những phút giây chậm rãi để tận hưởng cuộc sống.",
  "💝 Mong bạn được nhận lại tất cả sự tử tế mà bạn đã trao đi.",
  "🕊️ Chúc trái tim bạn luôn thanh thản, dù thế giới ngoài kia có đổi thay.",
  "✨ Mong mỗi bước chân của bạn đều đưa bạn gần hơn với phiên bản mình mong muốn.",
  "🎇 Chúc đêm Giáng sinh rực rỡ và một năm mới ngập tràn những khởi đầu tốt đẹp!",
  "🎄 Hãy dành một điều ước cho chính mình hôm nay. Chúc bạn sớm chạm tới điều ước ấy!",
];

// ========================================
// CẤU HÌNH THIỆP
// ========================================

const CARD_CONFIG = {
  recipient: "Người đặc biệt",
  sender: "Someone special",

  exportScale: 2,

  photoWidth: 800,
  photoHeight: 1000,

  maxPhotoSize: 20 * 1024 * 1024,

  openingDuration: 1.2,
  typingDuration: 2.35,
};

// ========================================
// TẠO DANH SÁCH LỜI CHÚC NGẪU NHIÊN
// ========================================

export function createWishDeck(wishes = WISHES, random = Math.random) {
  let bag = [];
  let last = null;

  return function draw() {
    if (!bag.length) {
      bag = [...wishes];

      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));

        [bag[i], bag[j]] = [bag[j], bag[i]];
      }

      if (bag.length > 1 && bag.at(-1) === last) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
    }

    last = bag.pop();

    return last;
  };
}

// ========================================
// TẠO GIAO DIỆN THIỆP QUYỂN SÁCH
// ========================================

function createBookMarkup() {
  let overlay = document.querySelector("#wish-overlay");

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "wish-overlay";
    document.body.appendChild(overlay);
  }

  overlay.classList.add("book-overlay-v2");
  overlay.hidden = true;

  overlay.innerHTML = `
    <div
      class="xmas-card-stars"
      id="card-stars"
      aria-hidden="true"
    ></div>

    <section
      id="wish-card"
      class="xmas-book-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-title"
      tabindex="-1"
    >

      <button
        type="button"
        id="close-card"
        class="xmas-close"
        aria-label="Đóng thiệp"
      >
        ×
      </button>

      <!-- TOÀN BỘ PHẦN THIỆP XUẤT ẢNH -->
      <div id="export-card" class="xmas-book">

        <!-- TRANG BÊN TRÁI -->
        <div class="xmas-book-page xmas-page-left">

          <div class="xmas-page-border"></div>

          <div class="xmas-corner corner-tl">❧</div>
          <div class="xmas-corner corner-tr">❧</div>
          <div class="xmas-corner corner-bl">❧</div>
          <div class="xmas-corner corner-br">❧</div>

          <div class="xmas-page-content">

            <div class="xmas-small-title">
              OUR CHRISTMAS MEMORY
            </div>

            <div class="xmas-photo-decoration">
              ✦ &nbsp; ❄ &nbsp; ✦
            </div>

            <!-- KHUNG ẢNH CÁ NHÂN -->
            <div class="xmas-polaroid">

              <div class="xmas-photo-slot">

                <img
                  id="book-photo-preview"
                  alt="Ảnh kỷ niệm Giáng sinh"
                  hidden
                />

                <button
                  id="book-photo-placeholder"
                  class="xmas-photo-placeholder"
                  type="button"
                >
                  <span class="xmas-camera-icon">📷</span>

                  <strong>Thêm ảnh của bạn</strong>

                  <small>Chọn ảnh cá nhân</small>
                </button>

              </div>

              <div class="xmas-photo-caption">
                A beautiful memory
              </div>

            </div>

            <p class="xmas-memory-text">
              A little moment, a forever memory.
            </p>

            <div class="xmas-page-number">
              — 01 —
            </div>

          </div>

        </div>

        <!-- GÁY QUYỂN SÁCH -->
        <div class="xmas-book-spine" aria-hidden="true"></div>

        <!-- TRANG BÊN PHẢI -->
        <div class="xmas-book-page xmas-page-right">

          <div class="xmas-page-border"></div>

          <div class="xmas-corner corner-tl">❧</div>
          <div class="xmas-corner corner-tr">❧</div>
          <div class="xmas-corner corner-bl">❧</div>
          <div class="xmas-corner corner-br">❧</div>

          <div class="xmas-page-content">

            <div class="xmas-top-stars">
              ✧ &nbsp; ❄ &nbsp; ✧
            </div>

            <p class="xmas-small-title">
              A GIFT JUST FOR YOU
            </p>

            <h2 id="wish-title">
              <span>Merry</span>
              <span>Christmas</span>
            </h2>

            <div class="xmas-divider">
              <span></span>
              ✦
              <span></span>
            </div>

            <p class="xmas-recipient">
              Gửi đến
              <strong id="book-recipient-preview">
                Người đặc biệt
              </strong>
            </p>

            <!-- NỘI DUNG LỜI CHÚC -->
            <p id="wish-text"></p>

            <span
              id="wish-live"
              class="sr-only"
              aria-live="polite"
            ></span>

            <div class="xmas-signature">

              <span>With love,</span>

              <strong id="book-sender-preview">
                Someone special
              </strong>

            </div>

            <div class="xmas-bottom-decoration">
              ✦ ─── ✦
            </div>

            <div class="xmas-page-number">
              — 02 —
            </div>

          </div>

        </div>

      </div>

      <!-- THANH ĐIỀU KHIỂN NGOÀI THIỆP -->
      <div class="xmas-book-toolbar">

        <input
          id="book-photo-input"
          type="file"
          accept="image/*"
          hidden
        />

        <div class="xmas-form-row">

          <button
            type="button"
            id="book-choose-photo"
            class="xmas-toolbar-button"
          >
            🖼 Chọn ảnh cá nhân
          </button>

          <div class="xmas-input-group">
            <label for="book-recipient">
              Người nhận
            </label>

            <input
              id="book-recipient"
              type="text"
              maxlength="40"
              placeholder="Tên người nhận"
            />
          </div>

          <div class="xmas-input-group">
            <label for="book-sender">
              Người gửi
            </label>

            <input
              id="book-sender"
              type="text"
              maxlength="40"
              placeholder="Tên người gửi"
            />
          </div>

        </div>

        <div class="xmas-action-row">

          <button
            id="next-wish"
            type="button"
            class="xmas-toolbar-button"
          >
            🎁 Lời chúc khác
          </button>

          <button
            id="book-save-card"
            type="button"
            class="xmas-toolbar-button xmas-save-button"
          >
            ↓ Lưu ảnh thiệp
          </button>

          <button
            id="reopen-gift"
            type="button"
            class="xmas-toolbar-button"
          >
            ✨ Mở quà lần nữa
          </button>

        </div>

        <p id="card-status" role="status"></p>

      </div>

    </section>
  `;

  return overlay;
}

// ========================================
// TẠO HẠT SAO XUNG QUANH THIỆP
// ========================================

function createCardStars(container) {
  container.innerHTML = "";

  for (let i = 0; i < 35; i++) {
    const star = document.createElement("span");

    star.textContent = i % 4 === 0 ? "❄" : "✦";

    star.style.left = `${rand(1, 99)}%`;
    star.style.top = `${rand(1, 99)}%`;

    star.style.fontSize = `${rand(8, 24)}px`;

    star.style.setProperty("--star-duration", `${rand(2, 6)}s`);

    star.style.setProperty("--star-delay", `${-rand(0, 5)}s`);

    star.style.opacity = rand(0.3, 0.9);

    container.appendChild(star);
  }
}

// ========================================
// ĐỌC FILE ẢNH
// ========================================

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => resolve(image);

      image.onerror = () => {
        reject(new Error("Không đọc được ảnh."));
      };

      image.src = reader.result;
    };

    reader.onerror = reject;

    reader.readAsDataURL(file);
  });
}

// ========================================
// CẮT ẢNH ĐÚNG TỶ LỆ KHUNG
// KHÔNG KÉO MÉO ẢNH
// ========================================

function preparePhoto(image) {
  const canvas = document.createElement("canvas");

  canvas.width = CARD_CONFIG.photoWidth;
  canvas.height = CARD_CONFIG.photoHeight;

  const ctx = canvas.getContext("2d");

  const scale = Math.max(
    canvas.width / image.naturalWidth,
    canvas.height / image.naturalHeight,
  );

  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;

  const x = (canvas.width - width) / 2;
  const y = (canvas.height - height) / 2;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(image, x, y, width, height);

  return canvas.toDataURL("image/jpeg", 0.96);
}

// ========================================
// LƯU CANVAS THÀNH FILE PNG
// ========================================

function downloadCanvas(canvas, filename) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Không thể tạo ảnh PNG."));
        return;
      }

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = filename;

      document.body.appendChild(link);

      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 3000);

      resolve();
    }, "image/png");
  });
}

// ========================================
// KHỞI TẠO TOÀN BỘ GIAO DIỆN THIỆP
// ========================================

export function createWishUI({ onClose, onReopen, onSound }) {
  const overlay = createBookMarkup();

  const $ = (selector) => overlay.querySelector(selector);

  const card = $("#wish-card");
  const exportCard = $("#export-card");

  const leftPage = $(".xmas-page-left");
  const rightPage = $(".xmas-page-right");

  const text = $("#wish-text");
  const live = $("#wish-live");
  const status = $("#card-status");

  const photoInput = $("#book-photo-input");
  const photoPreview = $("#book-photo-preview");
  const photoPlaceholder = $("#book-photo-placeholder");

  const choosePhoto = $("#book-choose-photo");

  const recipientInput = $("#book-recipient");
  const senderInput = $("#book-sender");

  const recipientPreview = $("#book-recipient-preview");
  const senderPreview = $("#book-sender-preview");

  const saveButton = $("#book-save-card");

  const draw = createWishDeck();

  let current = "";

  let typing = null;
  let transition = null;

  let previousFocus = null;

  let shown = false;
  let saving = false;
  let photoLoading = false;
  let photoVersion = 0;

  createCardStars($("#card-stars"));

  // ======================================
  // HIỂN THỊ TRẠNG THÁI
  // ======================================

  function setStatus(message = "") {
    status.textContent = message;
  }

  // ======================================
  // CẬP NHẬT TÊN NGƯỜI NHẬN
  // ======================================

  function updateRecipient() {
    recipientPreview.textContent =
      recipientInput.value.trim().normalize("NFC") || CARD_CONFIG.recipient;
  }

  // ======================================
  // CẬP NHẬT NGƯỜI GỬI
  // ======================================

  function updateSender() {
    senderPreview.textContent =
      senderInput.value.trim().normalize("NFC") || CARD_CONFIG.sender;
  }

  recipientInput.addEventListener("input", updateRecipient);

  senderInput.addEventListener("input", updateSender);

  updateRecipient();
  updateSender();

  // ======================================
  // CHỌN ẢNH TỪ MÁY
  // ======================================

  function openPhotoPicker() {
    photoInput.click();
  }

  choosePhoto.addEventListener("click", openPhotoPicker);

  photoPlaceholder.addEventListener("click", openPhotoPicker);

  photoPreview.addEventListener("click", openPhotoPicker);

  photoInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setStatus("Vui lòng chọn một file ảnh hợp lệ.");
      return;
    }

    if (file.size > CARD_CONFIG.maxPhotoSize) {
      setStatus("Vui lòng chọn ảnh nhỏ hơn 20 MB.");
      return;
    }

    const version = ++photoVersion;

    try {
      photoLoading = true;
      saveButton.disabled = true;

      setStatus("Đang xử lý ảnh...");

      const image = await readImage(file);

      if (version !== photoVersion) return;

      const data = preparePhoto(image);

      photoPreview.src = data;

      if (photoPreview.decode) {
        await photoPreview.decode();
      }

      if (version !== photoVersion) return;

      photoPreview.hidden = false;
      photoPlaceholder.hidden = true;

      setStatus("Đã cập nhật ảnh cá nhân.");

      if (!REDUCED) {
        gsap.fromTo(
          photoPreview,
          {
            opacity: 0,
            scale: 1.06,
          },
          {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
      }
    } catch (error) {
      if (version === photoVersion) {
        console.error(error);
        setStatus("Không thể đọc ảnh này.");
      }
    } finally {
      if (version === photoVersion) {
        photoLoading = false;
        saveButton.disabled = saving;
        photoInput.value = "";
      }
    }
  });

  // ======================================
  // HIỆN ĐẦY ĐỦ LỜI CHÚC
  // ======================================

  function finishTyping() {
    typing?.kill();

    typing = null;

    text.textContent = current;
  }

  // ======================================
  // TẠO LỜI CHÚC MỚI
  // ======================================

  function newWish() {
    typing?.kill();

    current = (draw() || "").normalize("NFC");

    setStatus("");

    live.textContent = current;

    text.setAttribute("aria-hidden", "true");

    if (REDUCED) {
      text.textContent = current;
      return;
    }

    const chars =
      typeof Intl.Segmenter === "function"
        ? [
            ...new Intl.Segmenter("vi", {
              granularity: "grapheme",
            }).segment(current),
          ].map((item) => item.segment)
        : Array.from(current);

    const progress = {
      n: 0,
    };

    text.textContent = "";

    typing = gsap.to(progress, {
      n: chars.length,

      duration: Math.min(CARD_CONFIG.typingDuration, chars.length * 0.026),

      ease: "none",

      onUpdate: () => {
        text.textContent = chars.slice(0, Math.floor(progress.n)).join("");
      },

      onComplete: () => {
        text.textContent = current;
      },
    });
  }

  // ======================================
  // HIỆU ỨNG MỞ QUYỂN SÁCH
  // ======================================

  function show(origin) {
    if (shown) return;

    shown = true;

    previousFocus = document.activeElement;

    transition?.kill();

    gsap.killTweensOf([card, leftPage, rightPage]);

    overlay.hidden = false;
    overlay.scrollTop = 0;

    newWish();

    const x = origin ? origin.x - innerWidth / 2 : 0;

    const y = origin ? origin.y - innerHeight / 2 : 40;

    if (REDUCED) {
      gsap.set(overlay, {
        opacity: 1,
      });

      gsap.set(card, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        rotation: 0,
      });

      gsap.set([leftPage, rightPage], {
        clearProps: "transform,opacity",
      });

      card.focus({
        preventScroll: true,
      });

      return;
    }

    // Trạng thái bắt đầu

    gsap.set(overlay, {
      opacity: 0,
    });

    gsap.set(card, {
      x,
      y,

      scale: 0.15,

      opacity: 0,

      rotation: -5,

      transformOrigin: "center center",
    });

    gsap.set(leftPage, {
      rotationY: -75,
      transformOrigin: "right center",
      opacity: 0.5,
    });

    gsap.set(rightPage, {
      rotationY: 75,
      transformOrigin: "left center",
      opacity: 0.5,
    });

    transition = gsap.timeline();

    // Thiệp bay từ hộp quà lên

    transition.to(
      overlay,
      {
        opacity: 1,
        duration: 0.35,
      },
      0,
    );

    transition.to(
      card,
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        rotation: 0,

        duration: 0.7,

        ease: "power3.out",
      },
      0,
    );

    // Trang trái mở ra

    transition.to(
      leftPage,
      {
        rotationY: 0,
        opacity: 1,

        duration: CARD_CONFIG.openingDuration,

        ease: "power3.out",
      },
      0.2,
    );

    // Trang phải mở ra

    transition.to(
      rightPage,
      {
        rotationY: 0,
        opacity: 1,

        duration: CARD_CONFIG.openingDuration,

        ease: "power3.out",
      },
      0.28,
    );

    // Xóa transform sau khi mở hoàn tất

    transition.set([leftPage, rightPage], {
      clearProps: "transform,opacity",
    });

    transition.set(card, {
      clearProps: "transform,opacity",
    });

    card.focus({
      preventScroll: true,
    });
  }

  // ======================================
  // ĐÓNG THIỆP
  // ======================================

  function hide(done, instant = false) {
    typing?.kill();

    transition?.kill();

    if (!shown || instant) {
      shown = false;

      overlay.hidden = true;

      gsap.set(card, {
        clearProps: "transform,opacity",
      });

      gsap.set([leftPage, rightPage], {
        clearProps: "transform,opacity",
      });

      previousFocus?.focus?.({
        preventScroll: true,
      });

      done?.();

      return;
    }

    shown = false;

    transition = gsap.timeline({
      onComplete: () => {
        overlay.hidden = true;

        gsap.set(card, {
          clearProps: "transform,opacity",
        });

        gsap.set([leftPage, rightPage], {
          clearProps: "transform,opacity",
        });

        previousFocus?.focus?.({
          preventScroll: true,
        });

        done?.();
      },
    });

    if (!REDUCED) {
      transition.to(
        leftPage,
        {
          rotationY: -45,
          duration: 0.3,
        },
        0,
      );

      transition.to(
        rightPage,
        {
          rotationY: 45,
          duration: 0.3,
        },
        0,
      );
    }

    transition.to(
      card,
      {
        scale: 0.86,
        y: 24,
        opacity: 0,
        duration: 0.3,
      },
      0,
    );

    transition.to(
      overlay,
      {
        opacity: 0,
        duration: 0.35,
      },
      0,
    );
  }

  // ======================================
  // LƯU ẢNH THIỆP PNG
  // ======================================

  async function saveCard() {
    if (saving || photoLoading) return;

    saving = true;

    saveButton.disabled = true;

    const oldLabel = saveButton.textContent;

    saveButton.textContent = "Đang tạo ảnh...";

    setStatus("Đang tạo ảnh thiệp chất lượng cao...");

    try {
      // Đảm bảo lời chúc không bị lưu thiếu chữ

      finishTyping();

      await Promise.all([
        document.fonts.load(
          '400 19px "Noto Serif"',
          "Chúc bạn nhiều niềm vui và hạnh phúc",
        ),

        document.fonts.load(
          'italic 700 16px "Noto Serif"',  
          "Gửi đến người đặc biệt",
        ),

        document.fonts.load(
          'italic 600 21px "Noto Serif"', 
          "Người gửi yêu thương",
        ),
      ]);
  
      await document.fonts.ready;

      // Chỉ chụp quyển thiệp
      // Không chụp form và các nút điều khiển

      const canvas = await html2canvas(exportCard, {
        scale: CARD_CONFIG.exportScale,

        backgroundColor: null,

        useCORS: true,

        logging: false,

        windowWidth: 1200,
        windowHeight: 900,

        onclone: (clonedDocument) => {
          const clonedCard = clonedDocument.getElementById("export-card");

          const clonedDialog = clonedDocument.getElementById("wish-card");

          const clonedOverlay = clonedDocument.getElementById("wish-overlay");

          // Loại bỏ transform trong lúc xuất ảnh

          clonedOverlay.style.opacity = "1";

          clonedDialog.style.transform = "none";
          clonedDialog.style.opacity = "1";
          clonedDialog.style.width = "900px";
          clonedDialog.style.maxWidth = "none";

          clonedCard.classList.add("book-exporting");

          clonedCard.style.transform = "none";

          clonedCard
            .querySelectorAll(".xmas-book-page, #book-photo-preview")
            .forEach((element) => {
              element.style.transform = "none";
              element.style.opacity = "1";
            });
        },
      });

      const name = (recipientInput.value.trim() || "merry-christmas")
        .toLowerCase()
        .replace(/[<>:"/\\|?*]/g, "")
        .replace(/\s+/g, "-");

      await downloadCanvas(canvas, `thiep-noel-${name}.png`);

      setStatus("Đã tạo ảnh thiệp PNG.");

      onSound?.();
    } catch (error) {
      console.error(error);

      setStatus("Không thể lưu ảnh thiệp. Vui lòng thử lại.");
    } finally {
      saving = false;

      saveButton.disabled = photoLoading;

      saveButton.textContent = oldLabel;
    }
  }

  saveButton.addEventListener("click", saveCard);

  // ======================================
  // NÚT ĐÓNG THIỆP
  // ======================================

  $("#close-card").addEventListener("click", () => {
    if (shown) {
      onClose?.();
    }
  });

  // ======================================
  // NÚT MỞ QUÀ LẦN NỮA
  // ======================================

  $("#reopen-gift").addEventListener("click", () => {
    if (shown) {
      onReopen?.();
    }
  });

  // ======================================
  // NÚT NHẬN LỜI CHÚC KHÁC
  // ======================================

  $("#next-wish").addEventListener("click", () => {
    if (!shown || saving) return;

    newWish();

    onSound?.();
  });

  // ======================================
  // CLICK NGOÀI THIỆP ĐỂ ĐÓNG
  // ======================================

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay && shown) {
      onClose?.();
    }
  });

  // ======================================
  // XỬ LÝ BÀN PHÍM
  // ======================================

  document.addEventListener("keydown", (event) => {
    if (!shown) return;

    if (event.key === "Escape") {
      event.preventDefault();

      onClose?.();

      return;
    }

    if (event.key !== "Tab") return;

    const items = [
      ...card.querySelectorAll(
        "button:not(:disabled), input:not([type='file']):not(:disabled)",
      ),
    ].filter((element) => {
      return !element.hidden && element.getClientRects().length > 0;
    });

    if (!items.length) return;

    const first = items[0];
    const last = items.at(-1);

    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === card)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // ======================================
  // RETURN
  // ======================================

  return {
    show,
    hide,
    newWish,

    get shown() {
      return shown;
    },
  };
}
