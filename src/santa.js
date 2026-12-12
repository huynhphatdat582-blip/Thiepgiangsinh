import * as THREE from "three";

// =========================================
// CẤU HÌNH HIỆU ỨNG ÔNG GIÀ NOEL
// =========================================

const SANTA_CONFIG = {
  firstDelay: 6,
  flightDuration: 10,
  repeatDelay: 18,

  // Chuyển động của đoàn xe
  waveHeight: 22,
  tilt: 3,

  treeRange: 90,

  // Vị trí nguồn sáng
  emitterX: 0.26,
  emitterY: 0.52,

  // Mật độ bụi sao
  emissionRate: 280,
  maxParticles: 1500,

  // Trọng lực
  gravity: 65,

  // Độ lượn theo gió
  wind: 32,

  // Kích thước hạt
  minSize: 0.5,
  maxSize: 4.2,

  // Thời gian tồn tại
  minLife: 2.5,
  maxLife: 5.5,

  // Tỷ lệ ngôi sao lấp lánh
  starChance: 0.28,

  // Cường độ bung của bụi sao
  minBurstSpeed: 25,
  maxBurstSpeed: 120,
};

// =========================================
// BẢNG MÀU ÁNH SÁNG
// =========================================

const COLORS = [
  "#FFD700",
  "#FFD700",
  "#FFB733",
  "#FFC85C",
  "#FFE8A3",
  "#FFF5D0",
  "#FF3030",
  "#FF1744",
  "#FF6038",
  "#FF4545",
];

const random = (min, max) => min + Math.random() * (max - min);

// =========================================
// KHỞI TẠO HIỆU ỨNG
// =========================================

export function createSantaFlight(tree) {
  const layer = document.querySelector("#noel-flight-layer");
  const flight = document.querySelector("#noel-flight");
  const sprite = document.querySelector("#noel-sprite");

  if (!layer || !flight || !sprite) {
    console.warn("Không tìm thấy hiệu ứng Santa.");

    return {
      update() {},
      reset() {},
    };
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // =========================================
  // TẠO CANVAS CHỨA BỤI SAO
  // =========================================

  const canvas = document.createElement("canvas");

  canvas.id = "noel-stardust";

  canvas.setAttribute("aria-hidden", "true");

  layer.prepend(canvas);

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    console.warn("Không thể khởi tạo Canvas 2D.");

    canvas.remove();

    return {
      update() {},
      reset() {},
    };
  }

  const particles = [];

  let elapsed = 0;

  let waitingTime = SANTA_CONFIG.firstDelay;

  let flying = false;
  let nearTree = false;
  let failed = false;

  let screenWidth = 0;
  let screenHeight = 0;
  let dpr = 1;

  let spawnAccumulator = 0;

  let previousEmitter = null;

  const projected = new THREE.Vector3();

  // =========================================
  // RESIZE CANVAS
  // =========================================

  function resizeCanvas() {
    screenWidth = window.innerWidth;

    screenHeight = window.innerHeight;

    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(screenWidth * dpr);

    canvas.height = Math.round(screenHeight * dpr);

    canvas.style.width = `${screenWidth}px`;

    canvas.style.height = `${screenHeight}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    previousEmitter = null;
  }

  resizeCanvas();

  window.addEventListener("resize", resizeCanvas);

  // =========================================
  // TẠO TEXTURE PHÁT SÁNG
  // =========================================

  function createGlowTexture(color) {
    const texture = document.createElement("canvas");

    texture.width = 64;
    texture.height = 64;

    const g = texture.getContext("2d");

    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);

    gradient.addColorStop(0, "#FFFFFF");

    gradient.addColorStop(0.06, "#FFFFFF");

    gradient.addColorStop(0.16, color);

    gradient.addColorStop(0.3, color + "B0");

    gradient.addColorStop(0.5, color + "45");

    gradient.addColorStop(0.75, color + "15");

    gradient.addColorStop(1, color + "00");

    g.fillStyle = gradient;

    g.fillRect(0, 0, 64, 64);

    return texture;
  }

  const glowTextures = COLORS.map(createGlowTexture);

  // =========================================
  // TẠO MỘT HẠT BỤI SAO
  // =========================================

  function spawnParticle(x, y) {
    if (particles.length >= SANTA_CONFIG.maxParticles) {
      return;
    }

    const life = random(SANTA_CONFIG.minLife, SANTA_CONFIG.maxLife);

    const size = random(SANTA_CONFIG.minSize, SANTA_CONFIG.maxSize);

    const colorIndex = Math.floor(Math.random() * COLORS.length);

    // =====================================
    // HƯỚNG BUNG THEO HÌNH QUẠT
    // =====================================

    const burstAngle = random(Math.PI * 0.2, Math.PI * 1.22);

    const burstSpeed = random(
      SANTA_CONFIG.minBurstSpeed,
      SANTA_CONFIG.maxBurstSpeed,
    );

    const vx = Math.cos(burstAngle) * burstSpeed - 20;

    const vy = Math.sin(burstAngle) * burstSpeed;

    particles.push({
      // Sinh ra tập trung sát đuôi xe
      x: x + random(-5, 5),
      y: y + random(-5, 5),

      // Sau đó bung rộng theo nhiều hướng
      vx,
      vy,

      // Trọng lực riêng của từng hạt
      gravity: SANTA_CONFIG.gravity * random(0.45, 1.35),

      // Tốc độ rơi tối đa
      maxFallSpeed: random(110, 240),

      // ===================================
      // CHUYỂN ĐỘNG LƯỢN SÓNG
      // ===================================

      swayAmp: random(35, 85),

      swayFreq: random(2.5, 5.5),

      swayAmp2: random(12, 35),

      swayFreq2: random(4, 8),

      driftBias: random(-18, 18),

      windPhase: random(0, Math.PI * 2),

      phase: random(0, Math.PI * 2),

      // ===================================
      // THUỘC TÍNH ÁNH SÁNG
      // ===================================

      size,

      life,

      maxLife: life,

      color: COLORS[colorIndex],

      texture: glowTextures[colorIndex],

      brightness: random(0.6, 1),

      twinkleSpeed: random(3, 13),

      isStar: Math.random() < SANTA_CONFIG.starChance,

      // Xoay tự nhiên
      rotation: random(0, Math.PI * 2),

      rotationSpeed: random(-2.5, 2.5),
    });
  }

  // =========================================
  // PHÁT BỤI SAO TỪ ĐUÔI XE
  // =========================================

  function emitParticles(x, y, dt) {
    const mobile = screenWidth <= 650;

    const rate = SANTA_CONFIG.emissionRate * (mobile ? 0.6 : 1);

    const previous = previousEmitter || { x, y };

    // Không phát hạt quá xa màn hình
    if (x < -100 || x > screenWidth + 100) {
      previousEmitter = { x, y };

      spawnAccumulator = 0;

      return;
    }

    // Mật độ hạt thay đổi nhẹ theo thời gian
    const pulse = 1 + Math.sin(elapsed * 5) * 0.15;

    spawnAccumulator += rate * dt * pulse;

    const count = Math.floor(spawnAccumulator);

    spawnAccumulator -= count;

    // Nội suy để bụi sao không bị đứt đoạn
    for (let i = 0; i < count; i++) {
      const blend = Math.random();

      const px = THREE.MathUtils.lerp(previous.x, x, blend);

      const py = THREE.MathUtils.lerp(previous.y, y, blend);

      spawnParticle(px, py);
    }

    previousEmitter = { x, y };
  }

  // =========================================
  // VẼ NGÔI SAO LẤP LÁNH
  // =========================================

  function drawSparkle(particle, alpha) {
    const p = particle;

    ctx.save();

    ctx.translate(p.x, p.y);

    ctx.rotate(p.rotation);

    ctx.globalAlpha = alpha;

    const r = p.size * 3.2;

    const inner = r * 0.2;

    // Hình ngôi sao bốn cánh
    ctx.fillStyle = p.color;

    ctx.beginPath();

    ctx.moveTo(0, -r);

    ctx.lineTo(inner, -inner);

    ctx.lineTo(r, 0);

    ctx.lineTo(inner, inner);

    ctx.lineTo(0, r);

    ctx.lineTo(-inner, inner);

    ctx.lineTo(-r, 0);

    ctx.lineTo(-inner, -inner);

    ctx.closePath();

    ctx.fill();

    // Lõi trắng vàng
    ctx.fillStyle = "#FFF8E6";

    ctx.beginPath();

    ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);

    ctx.fill();

    ctx.restore();
  }

  // =========================================
  // CẬP NHẬT VÀ VẼ PARTICLES
  // =========================================

  function updateParticles(dt) {
    ctx.clearRect(0, 0, screenWidth, screenHeight);

    // Chồng ánh sáng để tạo glow
    ctx.globalCompositeOperation = "lighter";

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      p.life -= dt;

      // Xóa các hạt đã biến mất
      if (
        p.life <= 0 ||
        p.y > screenHeight + 80 ||
        p.x < -200 ||
        p.x > screenWidth + 200
      ) {
        particles[i] = particles[particles.length - 1];

        particles.pop();

        continue;
      }

      const age = p.maxLife - p.life;

      const remaining = p.life / p.maxLife;

      // ===================================
      // TRỌNG LỰC
      // ===================================

      p.vy += p.gravity * dt;

      p.vy = Math.min(p.vy, p.maxFallSpeed);

      // Lực cản không khí
      p.vx *= Math.exp(-0.45 * dt);

      // ===================================
      // HIỆU ỨNG LƯỢN SÓNG
      // ===================================

      // Hạt càng xa nguồn càng lượn rộng
      const waveStrength = Math.min(age / 0.7, 1);

      const wind = Math.sin(age * 1.5 + p.windPhase) * SANTA_CONFIG.wind;

      // Sóng chính
      const waveX =
        Math.sin(age * p.swayFreq + p.phase) * p.swayAmp * waveStrength;

      // Sóng phụ
      const waveX2 =
        Math.sin(age * p.swayFreq2 + p.phase * 1.7) * p.swayAmp2 * waveStrength;

      // Dao động theo chiều dọc
      const waveY =
        Math.cos(age * p.swayFreq * 0.8 + p.phase) * 14 * waveStrength;

      // ===================================
      // CẬP NHẬT VỊ TRÍ
      // ===================================

      p.x += (p.vx + wind + waveX + waveX2 + p.driftBias) * dt;

      p.y += (p.vy + waveY) * dt;

      p.rotation += p.rotationSpeed * dt;

      // ===================================
      // HIỆU ỨNG LẤP LÁNH
      // ===================================

      const twinkle = 0.6 + 0.4 * Math.sin(age * p.twinkleSpeed + p.phase);

      // Sáng gần như ngay khi rời khỏi xe
      const fadeIn = 0.6 + 0.4 * Math.min(age / 0.025, 1);

      // Mờ dần tự nhiên
      const fadeOut = Math.pow(remaining, 0.8);

      const alpha = Math.max(
        0,
        Math.min(1, fadeIn * fadeOut * twinkle * p.brightness),
      );

      // Hạt nhỏ dần khi biến mất
      const radius = p.size * (0.4 + remaining * 0.6);

      // ===================================
      // VẼ QUẦNG SÁNG
      // ===================================

      ctx.globalAlpha = alpha;

      const glowSize = radius * 6;

      ctx.drawImage(
        p.texture,

        p.x - glowSize / 2,

        p.y - glowSize / 2,

        glowSize,

        glowSize,
      );

      // ===================================
      // VẼ LÕI HẠT SÁNG
      // ===================================

      ctx.fillStyle = p.color;

      ctx.beginPath();

      ctx.arc(p.x, p.y, radius * 0.55, 0, Math.PI * 2);

      ctx.fill();

      // ===================================
      // NGÔI SAO KIM TUYẾN
      // ===================================

      if (p.isStar && twinkle > 0.68) {
        drawSparkle(p, alpha);
      }
    }

    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = "source-over";
  }

  // =========================================
  // ÁNH SÁNG TẬP TRUNG TẠI ĐUÔI XE
  // =========================================

  function drawEmitterGlow(x, y) {
    const pulse = 0.85 + Math.sin(elapsed * 10) * 0.15;

    const size = 36 * pulse;

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    ctx.globalAlpha = 0.65;

    ctx.drawImage(
      glowTextures[0],

      x - size / 2,

      y - size / 2,

      size,

      size,
    );

    ctx.globalAlpha = 0.35;

    ctx.drawImage(
      glowTextures[7],

      x - size * 0.7,

      y - size * 0.7,

      size * 1.4,

      size * 1.4,
    );

    ctx.restore();
  }

  // =========================================
  // BẬT / TẮT ĐÈN CÂY THÔNG
  // =========================================

  function setNearTree(value) {
    if (nearTree === value) return;

    nearTree = value;

    flight.classList.toggle("passing-tree", value);

    tree.setLights(!value);
  }

  // =========================================
  // RESET HIỆU ỨNG
  // =========================================

  function reset() {
    const hadParticles = particles.length > 0;

    const wasVisible = !layer.hidden;

    elapsed = 0;

    waitingTime = SANTA_CONFIG.firstDelay;

    flying = false;

    particles.length = 0;

    previousEmitter = null;

    spawnAccumulator = 0;

    flight.hidden = true;

    layer.hidden = true;

    setNearTree(false);

    if (hadParticles || wasVisible) {
      ctx.clearRect(0, 0, screenWidth, screenHeight);
    }
  }

  // =========================================
  // BẮT ĐẦU BAY
  // =========================================

  function start() {
    flying = true;

    elapsed = 0;

    previousEmitter = null;

    spawnAccumulator = 0;

    layer.hidden = false;

    flight.hidden = false;
  }

  // =========================================
  // KẾT THÚC MỘT LẦN BAY
  // =========================================

  function finish() {
    flying = false;

    elapsed = 0;

    waitingTime = SANTA_CONFIG.repeatDelay;

    // Chỉ ẩn ông già Noel
    flight.hidden = true;

    // Bụi sao vẫn tiếp tục rơi
    previousEmitter = null;

    spawnAccumulator = 0;

    setNearTree(false);
  }

  // =========================================
  // CẬP NHẬT ANIMATION CHÍNH
  // =========================================

  function update(dt, camera, enabled = true) {
    if (!enabled || failed || reducedMotion.matches) {
      reset();

      return;
    }

    if (!sprite.complete || !sprite.naturalWidth) {
      return;
    }

    dt = Math.min(0.05, Math.max(0, dt));

    // =====================================
    // CHỜ LẦN BAY TIẾP THEO
    // =====================================

    if (!flying) {
      waitingTime -= dt;

      if (waitingTime <= 0) {
        start();
      } else {
        // Tiếp tục vẽ các hạt còn lại
        if (particles.length > 0) {
          updateParticles(dt);
        }

        if (particles.length === 0) {
          layer.hidden = true;
        }

        return;
      }
    }

    elapsed += dt;

    const progress = Math.min(elapsed / SANTA_CONFIG.flightDuration, 1);

    const width = flight.clientWidth;

    const height = flight.clientHeight;

    // =====================================
    // XÁC ĐỊNH VỊ TRÍ CÂY THÔNG
    // =====================================

    camera.updateMatrixWorld();

    tree.star.getWorldPosition(projected);

    projected.project(camera);

    const treeX = (projected.x * 0.5 + 0.5) * screenWidth;

    const treeY = (0.5 - projected.y * 0.5) * screenHeight;

    // =====================================
    // ĐƯỜNG BAY TỪ TRÁI SANG PHẢI
    // =====================================

    const startX = -width - 40;

    const endX = screenWidth + width * 0.55 + 40;

    const x = THREE.MathUtils.lerp(startX, endX, progress);

    const wave = Math.sin(progress * Math.PI * 4) * SANTA_CONFIG.waveHeight;

    const baseY = THREE.MathUtils.clamp(
      treeY - height * 0.6 - 5,
      10,
      Math.max(10, screenHeight - height - 30),
    );

    const y = baseY + wave;

    const rotation = Math.sin(progress * Math.PI * 4) * SANTA_CONFIG.tilt;

    flight.style.transform =
      `translate3d(${x}px, ${y}px, 0) ` + `rotate(${rotation}deg)`;

    // =====================================
    // NGUỒN SÁNG SÁT ĐUÔI XE
    // =====================================

    // Tính cả góc nghiêng của đoàn xe
    const angle = THREE.MathUtils.degToRad(rotation);

    const localX = width * SANTA_CONFIG.emitterX - width / 2;

    const localY = height * SANTA_CONFIG.emitterY - height / 2;

    const emitterX =
      x + width / 2 + localX * Math.cos(angle) - localY * Math.sin(angle);

    const emitterY =
      y + height / 2 + localX * Math.sin(angle) + localY * Math.cos(angle);

    // Phát bụi sao
    emitParticles(emitterX, emitterY, dt);

    // =====================================
    // PHÁT HIỆN BAY NGANG CÂY THÔNG
    // =====================================

    const range = SANTA_CONFIG.treeRange;

    const leftEdge = x + width * 0.04;

    const rightEdge = x + width * 0.96;

    const treeOnScreen =
      projected.z >= -1 &&
      projected.z <= 1 &&
      treeX >= 0 &&
      treeX <= screenWidth &&
      treeY >= 0 &&
      treeY <= screenHeight;

    // Tắt đèn khi đoàn xe bắt đầu đi ngang cây
    if (!nearTree) {
      if (
        treeOnScreen &&
        rightEdge >= treeX - range &&
        leftEdge <= treeX + range
      ) {
        setNearTree(true);
      }
    }

    // Chỉ bật lại đèn khi toàn bộ xe đã đi qua
    else {
      if (x > treeX + range + 700) {
        setNearTree(false);
      }
    }

    // =====================================
    // CẬP NHẬT BỤI SAO
    // =====================================

    updateParticles(dt);

    // Giữ nguồn sáng liên tục sát đuôi xe
    drawEmitterGlow(emitterX, emitterY);

    // =====================================
    // KẾT THÚC ĐƯỜNG BAY
    // =====================================

    if (progress >= 1) {
      finish();
    }
  }

  // =========================================
  // XỬ LÝ LỖI TẢI ẢNH
  // =========================================

  function handleImageError() {
    failed = true;

    reset();

    console.warn("Không tìm thấy /images/onggianoel.gif");
  }

  sprite.addEventListener("error", handleImageError);

  if (sprite.complete && sprite.naturalWidth === 0) {
    handleImageError();
  }

  reset();

  return {
    update,
    reset,
  };
}
