import { createSantaFlight } from "./santa.js";
import * as THREE from "three";
import { gsap } from "gsap";
import { CONFIG, PALETTES, QUALITY, REDUCED } from "./config.js";
import { createScene } from "./scene.js";
import { createTree } from "./tree.js";
import { createEffects } from "./effects.js";
import { createGifts } from "./gifts.js";
import { createAudio } from "./audio.js";
import { createYouTubeMusic } from "./youtube.js";
import { createWishUI } from "./wishes.js";

const $ = (s) => document.querySelector(s);

// ========================================
// XỬ LÝ LỖI
// ========================================

function fatal(error) {
  console.error(error);

  $("#loading").hidden = true;
  $("#fatal").hidden = false;

  $("#fatal-text").textContent =
    "Hãy kiểm tra WebGL 2, tăng tốc phần cứng và các thư viện npm. Chi tiết: " +
    (error?.message || error);
}

// ========================================
// KHỞI TẠO CHƯƠNG TRÌNH
// ========================================

function init() {
  const world = createScene($("#world")),
    { scene, camera, controls, renderer, composer } = world;

  const tree = createTree(scene),
    effects = createEffects(scene),
    gifts = createGifts(scene),
    audio = createAudio();

  // Khởi tạo ông già Noel và đàn tuần lộc
  const santa = createSantaFlight(tree);

  const canvas = renderer.domElement,
    raycaster = new THREE.Raycaster(),
    pointer = new THREE.Vector2(),
    point = new THREE.Vector3();

  let state = "intro",
    selected = null,
    cameraTween = null,
    cameraSaved = null,
    palette = 0,
    snow = true,
    toastTween = null,
    drag = null,
    quality = 1,
    frameCount = 0,
    frameTime = 0,
    last = performance.now(),
    elapsed = 0,
    stopped = false,
    resetToken = 0;

  // ========================================
  // TẠO CÁC NÚT CHỌN HỘP QUÀ
  // ========================================

  const picker = $("#gift-picker"),
    buttons = [];

  for (const g of gifts.gifts) {
    const b = document.createElement("button");

    b.type = "button";

    b.textContent = "🎁";

    b.title = `Mở quà ${g.index + 1}`;

    b.setAttribute("aria-label", b.title);

    b.style.borderColor = `#${g.mat.color.getHexString()}aa`;

    b.addEventListener("click", () => requestGift(g));

    picker.appendChild(b);

    buttons.push(b);
  }

  const actionControls = [$("#palette"), $("#fireworks"), ...buttons];

  // ========================================
  // QUẢN LÝ TRẠNG THÁI
  // ========================================

  function setState(s) {
    state = s;

    const ready = s === "ready";

    controls.enabled = ready;

    controls.autoRotate = ready && !REDUCED;

    controls.enableDamping = ready;

    actionControls.forEach((b) => (b.disabled = !ready));

    if (!ready) {
      // Dừng Santa và khôi phục đèn cây thông
      santa.reset();

      gifts.setHover(null);

      canvas.style.cursor = "default";
    }
  }

  // ========================================
  // THÔNG BÁO TOAST
  // ========================================

  function toast(message) {
    const el = $("#toast");

    el.textContent = message;

    toastTween?.kill();

    toastTween = gsap
      .timeline()
      .to(el, {
        opacity: 1,
        duration: 0.18,
      })
      .to(el, {
        opacity: 0,
        duration: 0.35,
        delay: 2,
      });
  }

  // ========================================
  // GIAO DIỆN THIỆP CHÚC MỪNG
  // ========================================

  const ui = createWishUI({
    onClose: () => closeGift(false),

    onReopen: () => closeGift(true),

    onSound: () => audio.magic("click"),
  });

  // ========================================
  // ANIMATION TIÊU ĐỀ MERRY CHRISTMAS
  // ========================================

  function heading() {
    for (const word of document.querySelectorAll(".word")) {
      if (!word.querySelector(".letter")) {
        const raw = word.textContent;

        word.textContent = "";

        for (const c of raw) {
          const span = document.createElement("span");

          span.className = "letter";

          span.textContent = c;

          word.appendChild(span);
        }
      }
    }

    gsap.fromTo(
      ".letter",

      {
        opacity: 0,
        y: 22,
        filter: "blur(8px)",
      },

      {
        opacity: 1,
        y: 0,

        filter: "blur(0px)",

        stagger: REDUCED ? 0 : 0.055,

        duration: REDUCED ? 0.1 : 1.1,

        ease: "power3.out",

        overwrite: true,
      },
    );
  }

  // ========================================
  // HIỆU ỨNG XUẤT HIỆN CÂY THÔNG
  // ========================================

  function intro() {
    const token = ++resetToken;

    setState("intro");

    effects.reset();

    gifts.root.scale.setScalar(0.001);

    gsap.killTweensOf(gifts.root.scale);

    heading();

    tree.assemble(() => {
      if (token !== resetToken) return;

      gsap.to(gifts.root.scale, {
        x: 1,
        y: 1,
        z: 1,

        duration: REDUCED ? 0.1 : 0.85,

        ease: "back.out(1.3)",

        onComplete: () => {
          if (token !== resetToken) return;

          setState("ready");

          toast("Cây thông đã sáng! Chọn một món quà nhé.");
        },
      });

      effects.burst(
        new THREE.Vector3(0, 3.4, 0),

        {
          count: 730,
          power: 5.5,
          gold: true,
        },
      );

      effects.ring(new THREE.Vector3(0, 0.17, 0));

      audio.magic("intro");
    });
  }

  // ========================================
  // ANIMATION CAMERA
  // ========================================

  function animateCamera(position, target, duration = 0.85, done) {
    cameraTween?.kill();

    cameraTween = gsap.timeline({
      onComplete: done,
    });

    cameraTween
      .to(
        camera.position,

        {
          x: position.x,
          y: position.y,
          z: position.z,

          duration: REDUCED ? 0.12 : duration,

          ease: "power2.inOut",
        },

        0,
      )
      .to(
        controls.target,

        {
          x: target.x,
          y: target.y,
          z: target.z,

          duration: REDUCED ? 0.12 : duration,

          ease: "power2.inOut",
        },

        0,
      );
  }

  // ========================================
  // MỞ HỘP QUÀ
  // ========================================

  async function requestGift(g) {
    if (state !== "ready") return;

    setState("opening");

    selected = g;

    cameraSaved = {
      position: camera.position.clone(),

      target: controls.target.clone(),
    };

    audio.unlock().then((ok) => {
      if (ok && state === "opening" && selected === g) {
        audio.magic("open");
      }
    });

    const target = g.group.getWorldPosition(new THREE.Vector3());

    target.y += g.h * 0.8;

    const radial = new THREE.Vector3(target.x, 0, target.z).normalize();

    const distance = camera.aspect < 0.8 ? 5.9 : 4.8;

    const dest = target.clone().addScaledVector(radial, distance);

    dest.y = target.y + 1.5;

    animateCamera(dest, target, 0.9);

    gifts.open(g, {
      onBurst: (gift) => {
        const origin = gift.group.getWorldPosition(new THREE.Vector3());

        origin.y += gift.h;

        effects.burst(origin, {
          count: 420,

          power: 3.4,

          gold: true,

          up: true,
        });

        effects.ring(origin);

        audio.magic("open");
      },

      onCard: (gift) => {
        if (state !== "opening") return;

        setState("card");

        const projected = gift.card
          .getWorldPosition(new THREE.Vector3())
          .project(camera);

        ui.show({
          x: (projected.x * 0.5 + 0.5) * innerWidth,

          y: (0.5 - projected.y * 0.5) * innerHeight,
        });
      },
    });
  }

  // ========================================
  // ĐÓNG HỘP QUÀ
  // ========================================

  function closeGift(reopen) {
    if (state !== "card") return;

    const g = selected,
      token = resetToken;

    setState("closing");

    ui.hide(() => {
      if (token !== resetToken) return;

      gifts.close(() => {
        if (token !== resetToken) return;

        const saved = cameraSaved || {
          position: world.homePosition,

          target: world.homeTarget,
        };

        animateCamera(
          saved.position,

          saved.target,

          0.7,

          () => {
            if (token !== resetToken) return;

            selected = null;

            setState("ready");

            if (reopen) {
              requestGift(g);
            }
          },
        );
      });
    });
  }

  // ========================================
  // RESET TOÀN BỘ HIỆU ỨNG
  // ========================================

  function reset() {
    ++resetToken;

    cameraTween?.kill();

    tree.stop();

    ui.hide(null, true);

    gifts.reset();

    selected = null;

    cameraSaved = null;

    controls.reset();

    world.resize({
      reset: true,
    });

    // intro() gọi setState("intro"),
    // đồng thời reset hiệu ứng Santa.
    intro();
  }

  // ========================================
  // RAYCASTER
  // ========================================

  function getHit(e) {
    const r = canvas.getBoundingClientRect();

    pointer.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,

      (-(e.clientY - r.top) / r.height) * 2 + 1,
    );

    raycaster.setFromCamera(pointer, camera);

    const gift = gifts.hit(raycaster);

    const star = raycaster.intersectObject(tree.star, true)[0];

    const body = raycaster.intersectObject(tree.hit, false)[0];

    const hits = [];

    if (gift) {
      hits.push({
        type: "gift",

        distance: gift.distance,

        gift: gift.gift,
      });
    }

    if (star) {
      hits.push({
        type: "star",

        distance: star.distance,

        point: star.point,
      });
    }

    if (body) {
      hits.push({
        type: "tree",

        distance: body.distance,

        point: body.point,
      });
    }

    hits.sort((a, b) => a.distance - b.distance);

    return hits[0];
  }

  // ========================================
  // SỰ KIỆN CHUỘT VÀ CẢM ỨNG
  // ========================================

  canvas.addEventListener("pointerdown", (e) => {
    if (state !== "ready" || !e.isPrimary || e.button > 0) {
      drag = null;

      return;
    }

    drag = {
      id: e.pointerId,

      x: e.clientX,

      y: e.clientY,

      moved: false,
    };

    canvas.style.cursor = "grabbing";
  });

  // Di chuyển chuột

  canvas.addEventListener("pointermove", (e) => {
    if (
      drag &&
      drag.id === e.pointerId &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8
    ) {
      drag.moved = true;
    }

    if (state !== "ready" || drag || e.pointerType === "touch") {
      return;
    }

    const h = getHit(e);

    gifts.setHover(h?.type === "gift" ? h.gift : null);

    canvas.style.cursor = h ? "pointer" : "grab";
  });

  // Khi thả chuột hoặc chạm màn hình

  canvas.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) {
      return;
    }

    const d = drag;

    drag = null;

    canvas.style.cursor = "grab";

    if (
      d.moved ||
      Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 ||
      state !== "ready"
    ) {
      return;
    }

    const hit = getHit(e);

    if (!hit) return;

    // Click vào hộp quà

    if (hit.type === "gift") {
      requestGift(hit.gift);

      return;
    }

    audio.unlock().then((ok) => {
      if (ok) {
        audio.magic("click");
      }
    });

    // Click vào ngôi sao

    if (hit.type === "star") {
      effects.burst(
        tree.star.getWorldPosition(point),

        {
          count: 600,

          power: 5.5,

          gold: true,
        },
      );

      effects.celebration();
    } else {
      // Click vào cây thông

      effects.burst(hit.point, {
        count: 320,

        power: 3.8,
      });
    }
  });

  canvas.addEventListener("pointercancel", () => {
    drag = null;

    gifts.setHover(null);
  });

  canvas.addEventListener("pointerleave", () => {
    if (!drag) {
      gifts.setHover(null);
    }
  });

  // ========================================
  // BẬT / TẮT TUYẾT
  // ========================================

  $("#snow").addEventListener("click", () => {
    snow = !snow;

    effects.setSnow(snow);

    $("#snow").setAttribute("aria-pressed", String(snow));
  });

  // ========================================
  // ĐỔI MÀU ĐÈN CÂY THÔNG
  // ========================================

  $("#palette").addEventListener("click", () => {
    if (state !== "ready") return;

    palette = (palette + 1) % PALETTES.length;

    $("#palette-label").textContent = "Đèn: " + tree.setPalette(palette);

    audio.unlock().then((ok) => {
      if (ok) {
        audio.magic("click");
      }
    });
  });

  // ========================================
  // PHÁO HOA
  // ========================================

  $("#fireworks").addEventListener("click", () => {
    if (state !== "ready") return;

    effects.celebration();

    audio.unlock().then((ok) => {
      if (ok) {
        audio.magic("open");
      }
    });
  });

  // ========================================
  // NÚT RESET
  // ========================================

  $("#reset").addEventListener("click", () => {
    audio.unlock();

    reset();
  });

  // ========================================
  // NHẠC NỀN YOUTUBE
  // ========================================

  const music = createYouTubeMusic({
    audio,

    toast,
  });

  // Mở khóa âm thanh khi người dùng tương tác

  document.addEventListener(
    "pointerdown",

    () => audio.unlock(),

    {
      once: true,
    },
  );

  document.addEventListener(
    "keydown",

    () => audio.unlock(),

    {
      once: true,
    },
  );

  // ========================================
  // RESIZE MÀN HÌNH
  // ========================================

  let previousAspect = camera.aspect;

  window.addEventListener("resize", () => {
    world.resize();

    if (
      state === "intro" ||
      (state === "ready" && Math.abs(camera.aspect - previousAspect) > 0.35)
    ) {
      world.resize({
        reset: true,
      });
    }

    previousAspect = camera.aspect;
  });

  // ========================================
  // XỬ LÝ LỖI WEBGL
  // ========================================

  canvas.addEventListener(
    "webglcontextlost",

    (e) => {
      e.preventDefault();

      stopped = true;

      // Dừng ông già Noel và khôi phục đèn
      santa.reset();

      audio.stop();

      music.stop();

      fatal(new Error("WebGL context bị mất. Hãy tải lại trang."));
    },
  );

  // ========================================
  // VÒNG LẶP ANIMATION CHÍNH
  // ========================================

  function frame(now) {
    if (stopped) return;

    requestAnimationFrame(frame);

    const raw = (now - last) / 1000;

    last = now;

    const dt = Math.min(0.05, Math.max(0, raw));

    if (document.hidden) return;

    elapsed += dt;

    // Cập nhật camera và OrbitControls

    controls.update(dt);

    const dpr = renderer.getPixelRatio();

    try {
      // ======================================
      // ÔNG GIÀ NOEL VÀ ĐÀN TUẦN LỘC
      // ======================================

      /*
        Chỉ cho phép Santa bay khi cây thông
        đã lắp ráp hoàn chỉnh.

        Khi Santa bay ngang cây:
        tree.setLights(false).

        Khi Santa bay qua khỏi cây:
        tree.setLights(true).

        Các thao tác trên được xử lý
        bên trong file santa.js.
      */

      santa.update(
        dt,

        camera,

        state === "ready",
      );

      // ======================================
      // CẬP NHẬT CÂY THÔNG
      // ======================================

      tree.update(
        elapsed,

        dpr,
      );

      // ======================================
      // CẬP NHẬT TUYẾT VÀ PHÁO HOA
      // ======================================

      effects.update(
        dt,

        elapsed,

        dpr,
      );

      // ======================================
      // CẬP NHẬT HỘP QUÀ
      // ======================================

      gifts.update(
        elapsed,

        camera,
      );

      // ======================================
      // RENDER THREE.JS + BLOOM
      // ======================================

      composer.render(dt);
    } catch (error) {
      stopped = true;

      santa.reset();

      audio.stop();

      music.stop();

      fatal(error);

      return;
    }

    // ======================================
    // TỐI ƯU HIỆU NĂNG
    // ======================================

    /*
      Theo dõi FPS.
      Tự động giảm DPR và số lượng particles
      nếu thiết bị chạy chậm liên tục.
    */

    if (raw < 0.25) {
      frameTime += raw;

      frameCount++;
    }

    if (frameTime >= 3) {
      const fps = frameCount / frameTime;

      if (fps < 43 && quality > 0.53) {
        quality = Math.max(
          0.52,

          quality * 0.82,
        );

        world.setQuality(QUALITY * quality);

        tree.quality(quality);

        effects.quality(quality);
      }

      frameTime = 0;

      frameCount = 0;
    }
  }

  // ========================================
  // BẮT ĐẦU CHƯƠNG TRÌNH
  // ========================================

  $("#loading").hidden = true;

  intro();

  requestAnimationFrame(frame);
}

// ========================================
// KHỞI CHẠY WEBSITE
// ========================================

try {
  init();
} catch (error) {
  fatal(error);
}
function initBookCardPersonalization() {
  const photoInput = document.getElementById("photo-input");
  const photoUploadTrigger = document.getElementById("photo-upload-trigger");
  const photoPreview = document.getElementById("photo-preview");
  const photoPlaceholder = document.getElementById("photo-placeholder");

  const recipientName = document.getElementById("recipient-name");
  const senderName = document.getElementById("sender-name");

  const recipientPreview = document.getElementById("recipient-preview");
  const senderPreview = document.getElementById("sender-preview");

  if (!photoInput || !photoUploadTrigger) return;

  photoUploadTrigger.addEventListener("click", () => {
    photoInput.click();
  });

  photoInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      photoPreview.src = reader.result;
      photoPreview.hidden = false;
      photoPlaceholder.hidden = true;
    };

    reader.readAsDataURL(file);
  });

  recipientName?.addEventListener("input", () => {
    const value = recipientName.value.trim();
    recipientPreview.textContent = value || "người đặc biệt";
  });

  senderName?.addEventListener("input", () => {
    const value = senderName.value.trim();
    senderPreview.textContent = value || "someone special";
  });
}
initBookCardPersonalization();
