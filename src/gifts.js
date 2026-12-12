import * as THREE from "three";
import { gsap } from "gsap";
import { CONFIG, REDUCED } from "./config.js";

// ========================================
// VỊ TRÍ CỤM HỘP QUÀ
// ========================================

const CLUSTER_CONFIG = {
  x: 1.5,
  y: 0.02,
  z: 1.5,
};

// ========================================
// HỘP QUÀ CHÍNH
// ========================================

const MAIN_GIFT = {
  width: 0.82,
  height: 0.62,
  depth: 0.78,
  thickness: 0.03,
  rotation: -0.32,
  openLight: 3.0,
  hoverScale: 1.04,
  variant: "red",
};

// ========================================
// CẤU HÌNH GẤU TEDDY
// ========================================

const TEDDY_CONFIG = {
  scale: 1.2,
  x: -0.02,
  z: 0.015,
  rotation: 0.12,

  color: 0xb1855b,
  cream: 0xe0c4a0,
  innerEar: 0xc39875,
};

const textureCache = new Map();

// ========================================
// VẼ CÂY THÔNG
// ========================================

function drawTree(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;

  for (let i = 0; i < 3; i++) {
    const width = size * (0.28 + i * 0.12);
    const top = -size * 0.55 + i * size * 0.2;

    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(-width, top + size * 0.42);
    ctx.lineTo(width, top + size * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillRect(-size * 0.06, size * 0.28, size * 0.12, size * 0.16);

  ctx.restore();
}

// ========================================
// CÂY THÔNG DẠNG VIỀN
// ========================================

function drawOutlineTree(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.035;
  ctx.lineJoin = "round";

  ctx.beginPath();

  ctx.moveTo(0, -size * 0.58);
  ctx.lineTo(-size * 0.22, -size * 0.18);
  ctx.lineTo(-size * 0.1, -size * 0.18);
  ctx.lineTo(-size * 0.35, size * 0.08);
  ctx.lineTo(-size * 0.18, size * 0.08);
  ctx.lineTo(-size * 0.43, size * 0.34);

  ctx.lineTo(size * 0.43, size * 0.34);
  ctx.lineTo(size * 0.18, size * 0.08);
  ctx.lineTo(size * 0.35, size * 0.08);
  ctx.lineTo(size * 0.1, -size * 0.18);
  ctx.lineTo(size * 0.22, -size * 0.18);

  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, size * 0.34);
  ctx.lineTo(0, size * 0.52);
  ctx.stroke();

  ctx.restore();
}

// ========================================
// CÂY THÔNG DẠNG CÀNH
// ========================================

function drawPineTree(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.035;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(0, -size * 0.55);
  ctx.lineTo(0, size * 0.5);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const yy = -size * 0.38 + i * size * 0.12;
    const ww = size * (0.08 + i * 0.05);

    ctx.beginPath();

    ctx.moveTo(0, yy + size * 0.1);
    ctx.lineTo(-ww, yy);

    ctx.moveTo(0, yy + size * 0.1);
    ctx.lineTo(ww, yy);

    ctx.stroke();
  }

  ctx.restore();
}

// ========================================
// VẼ BÔNG TUYẾT
// ========================================

function drawSnowflake(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.065;
  ctx.lineCap = "round";

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    ctx.beginPath();

    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size);

    ctx.moveTo(0, -size * 0.6);
    ctx.lineTo(-size * 0.2, -size * 0.82);

    ctx.moveTo(0, -size * 0.6);
    ctx.lineTo(size * 0.2, -size * 0.82);

    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// ========================================
// HỌA TIẾT HỘP QUÀ NHỎ
// ========================================

function drawSmallGift(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = color;

  ctx.fillRect(-size / 2, -size / 3, size, size * 0.72);

  ctx.strokeStyle = "#F1E4CF";
  ctx.lineWidth = size * 0.08;

  ctx.beginPath();

  ctx.moveTo(0, -size / 3);
  ctx.lineTo(0, size * 0.39);

  ctx.moveTo(-size / 2, 0);
  ctx.lineTo(size / 2, 0);

  ctx.stroke();
  ctx.restore();
}

// ========================================
// TEXTURE GIẤY GÓI HỘP QUÀ
// ========================================

function createWrappingTexture(variant = "red") {
  if (textureCache.has(variant)) {
    return textureCache.get(variant);
  }

  const canvas = document.createElement("canvas");

  canvas.width = 2048;
  canvas.height = 2048;

  const ctx = canvas.getContext("2d");

  // Sửa lỗi texture chỉ phủ 1/4 diện tích
  ctx.scale(2, 2);

  // ======================================
  // BẢNG MÀU HỘP QUÀ
  // ======================================

  const palettes = {
    yellow: {
      bg: "#E8B83E",
      fg: "#FFF5D6",
    },

    red: {
      bg: "#B61E32",
      fg: "#F5E8D3",
    },
    blue: {
      bg: "#2864AD",
      fg: "#E4F2FF",
    },
    cream: {
      bg: "#E9DDCA",
      fg: "#A12B3B",
    },

    pink: {
      bg: "#E8A0B5",
      fg: "#FFF5ED",
    },
  };

  const palette = palettes[variant] || palettes.red;

  const bg = palette.bg;
  const fg = palette.fg;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Vân giấy tự nhiên

  for (let i = 0; i < 28000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.025)";

    ctx.fillRect(
      Math.random() * 1024,
      Math.random() * 1024,
      Math.random() * 1.4 + 0.2,
      Math.random() * 1.4 + 0.2,
    );
  }

  // Đường kẻ ô trên giấy đỏ

  if (variant === "red") {
    ctx.strokeStyle = "rgba(60,8,16,0.18)";
    ctx.lineWidth = 1.8;

    for (let i = 0; i <= 6; i++) {
      const p = i * 170.67;

      ctx.beginPath();

      ctx.moveTo(p, 0);
      ctx.lineTo(p, 1024);

      ctx.moveTo(0, p);
      ctx.lineTo(1024, p);

      ctx.stroke();
    }
  }

  // Họa tiết Giáng sinh

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 102 + col * 204;
      const y = 102 + row * 204;
      const size = 48 + Math.random() * 18;

      const type = (row * 2 + col) % 5;

      switch (type) {
        case 0:
          drawTree(ctx, x, y, size, fg);
          break;

        case 1:
          drawOutlineTree(ctx, x, y, size, fg);
          break;

        case 2:
          drawPineTree(ctx, x, y, size, fg);
          break;

        case 3:
          drawSnowflake(ctx, x, y, size * 0.55, fg);
          break;

        case 4:
          if (variant === "cream") {
            drawSmallGift(ctx, x, y, size, fg);
          } else {
            drawTree(ctx, x, y, size * 0.85, fg);
          }
          break;
      }
    }
  }

  // Chấm tuyết nhỏ

  ctx.fillStyle = fg;
  ctx.globalAlpha = 0.42;

  for (let i = 0; i < 110; i++) {
    ctx.beginPath();

    ctx.arc(
      Math.random() * 1024,
      Math.random() * 1024,
      1 + Math.random() * 1.5,
      0,
      Math.PI * 2,
    );

    ctx.fill();
  }

  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  textureCache.set(variant, texture);

  return texture;
}

// ========================================
// TEXTURE THIỆP CHÚC MỪNG
// ========================================

function createCardTexture() {
  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 768;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#F3E7CE";
  ctx.fillRect(0, 0, 1024, 768);

  ctx.strokeStyle = "#B28A43";

  ctx.lineWidth = 8;
  ctx.strokeRect(30, 30, 964, 708);

  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 928, 672);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#A51E30";

  ctx.font = "italic bold 106px Georgia";
  ctx.fillText("Merry", 512, 300);

  ctx.font = "italic bold 96px Georgia";
  ctx.fillText("Christmas", 512, 440);

  drawTree(ctx, 512, 590, 90, "#316747");

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;

  return texture;
}

// ========================================
// HÀM TẠO KHỐI HỘP
// ========================================

function box(parent, material, w, h, d, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

  mesh.position.set(x, y, z);
  parent.add(mesh);

  return mesh;
}

// ========================================
// CHẤT LIỆU VÀ MÀU SẮC HỘP QUÀ
// ========================================

function createMaterialSet(variant) {
  const colors = {
    yellow: {
      inside: 0xc49a32,
      edge: 0xd3a52e,
      ribbon: 0xf5e5bc,
    },
    blue: {
      inside: 0x1e4c85,
      edge: 0x204f91,
      ribbon: 0xd6e5f5,
    },
    red: {
      inside: 0x9d1a2a,
      edge: 0x931726,
      ribbon: 0xcab08a,
    },

    cream: {
      inside: 0xcbb9a0,
      edge: 0xc6b9a2,
      ribbon: 0xb39a75,
    },

    pink: {
      inside: 0xd18ba1,
      edge: 0xd48ca3,
      ribbon: 0xf2ded9,
    },
  };

  const palette = colors[variant] || colors.red;

  return {
    paperMat: new THREE.MeshStandardMaterial({
      map: createWrappingTexture(variant),
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0,
      envMapIntensity: 0.08,
    }),

    insideMat: new THREE.MeshStandardMaterial({
      color: palette.inside,
      roughness: 1,
      metalness: 0,
      envMapIntensity: 0.05,
    }),

    edgeMat: new THREE.MeshStandardMaterial({
      color: palette.edge,
      roughness: 0.95,
      metalness: 0,
    }),

    twineMat: new THREE.MeshStandardMaterial({
      color: palette.ribbon,
      roughness: 1,
      metalness: 0,
      envMapIntensity: 0.05,
    }),
  };
}

// ========================================
// DÂY BUỘC THẲNG KHÔNG NƠ
// ========================================

function addBodyRibbon(parent, w, h, d, material) {
  const ribbonWidth = 0.018;
  const thickness = 0.006;

  // Mặt trước và mặt sau

  for (const z of [d / 2 + thickness / 2, -d / 2 - thickness / 2]) {
    box(parent, material, ribbonWidth, h, thickness, 0, h / 2, z);
  }

  // Hai mặt bên

  for (const x of [w / 2 + thickness / 2, -w / 2 - thickness / 2]) {
    box(parent, material, thickness, h, ribbonWidth, x, h / 2, 0);
  }
}

// ========================================
// DÂY CHỮ THẬP TRÊN MẶT HỘP
// ========================================

function addTopRibbon(parent, w, d, topY, centerZ, material) {
  const ribbonWidth = 0.018;
  const thickness = 0.004;

  box(
    parent,
    material,
    w,
    thickness,
    ribbonWidth,
    0,
    topY + thickness / 2,
    centerZ,
  );

  box(
    parent,
    material,
    ribbonWidth,
    thickness,
    d,
    0,
    topY + thickness / 2 + 0.001,
    centerZ,
  );
}

// ========================================
// TEXTURE LÔNG GẤU BÔNG
// ========================================

function createFurTexture() {
  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 85000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;

    const length = 2 + Math.random() * 7;
    const angle = Math.random() * Math.PI * 2;

    const gray = 65 + Math.floor(Math.random() * 125);

    ctx.strokeStyle = `rgb(${gray},${gray},${gray})`;
    ctx.lineWidth = 0.4 + Math.random() * 1.4;

    ctx.beginPath();
    ctx.moveTo(x, y);

    ctx.quadraticCurveTo(
      x + Math.cos(angle) * length * 0.5,
      y + Math.sin(angle) * length * 0.5 - 2,
      x + Math.cos(angle) * length,
      y + Math.sin(angle) * length,
    );

    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 16;

  return texture;
}

// ========================================
// TẠO GẤU TEDDY 3D
// ========================================

function createTeddyBear(parent) {
  const group = new THREE.Group();

  parent.add(group);

  group.scale.setScalar(TEDDY_CONFIG.scale);

  const furTexture = createFurTexture();

  // Chất liệu lông gấu

  const furMat = new THREE.MeshPhysicalMaterial({
    color: TEDDY_CONFIG.color,
    roughness: 1,
    metalness: 0,
    bumpMap: furTexture,
    bumpScale: 0.005,
    sheen: 0.8,
    sheenColor: 0xd8b58f,
    sheenRoughness: 0.9,
    envMapIntensity: 0.12,
  });

  const creamMat = new THREE.MeshPhysicalMaterial({
    color: TEDDY_CONFIG.cream,
    roughness: 1,
    metalness: 0,
    bumpMap: furTexture,
    bumpScale: 0.003,
    sheen: 0.65,
    sheenColor: 0xe8d5bd,
    sheenRoughness: 1,
    envMapIntensity: 0.08,
  });

  const earMat = new THREE.MeshStandardMaterial({
    color: TEDDY_CONFIG.innerEar,
    roughness: 1,
    bumpMap: furTexture,
    bumpScale: 0.003,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x1c120d,
    roughness: 0.25,
    metalness: 0,
  });

  const noseMat = new THREE.MeshStandardMaterial({
    color: 0x493025,
    roughness: 0.85,
    metalness: 0,
  });

  const highlightMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  const sphereGeometry = new THREE.SphereGeometry(1, 64, 48);

  function sphere(parent, material, x, y, z, sx, sy, sz) {
    const mesh = new THREE.Mesh(sphereGeometry, material);

    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);

    parent.add(mesh);

    return mesh;
  }

  // ======================================
  // THÂN GẤU
  // ======================================

  sphere(group, furMat, 0, 0.155, 0, 0.145, 0.155, 0.125);

  // Bụng màu kem

  sphere(group, creamMat, 0, 0.155, 0.106, 0.097, 0.116, 0.025);

  // ======================================
  // ĐẦU GẤU
  // ======================================

  const head = new THREE.Group();

  head.position.set(0, 0.345, 0.012);
  group.add(head);

  sphere(head, furMat, 0, 0, 0, 0.166, 0.146, 0.139);

  // ======================================
  // HAI TAI
  // ======================================

  for (const side of [-1, 1]) {
    const ear = sphere(
      head,
      furMat,
      side * 0.133,
      0.106,
      -0.015,
      0.067,
      0.073,
      0.047,
    );

    ear.rotation.z = side * -0.18;

    sphere(head, earMat, side * 0.133, 0.106, 0.02, 0.043, 0.048, 0.018);
  }

  // ======================================
  // MÕM GẤU
  // ======================================

  sphere(head, creamMat, 0, -0.048, 0.12, 0.09, 0.064, 0.047);

  // ======================================
  // HAI MẮT
  // ======================================

  for (const side of [-1, 1]) {
    sphere(head, eyeMat, side * 0.067, 0.029, 0.125, 0.017, 0.02, 0.015);

    // Điểm sáng nhỏ trong mắt

    sphere(
      head,
      highlightMat,
      side * 0.067 - 0.004,
      0.036,
      0.137,
      0.0035,
      0.004,
      0.0025,
    );
  }

  // ======================================
  // MŨI GẤU
  // ======================================

  const nose = sphere(head, noseMat, 0, -0.027, 0.162, 0.031, 0.02, 0.017);

  nose.rotation.x = -0.12;

  // ======================================
  // ĐƯỜNG THÊU MIỆNG
  // ======================================

  function stitch(points, radius = 0.003) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
    );

    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, radius, 10, false),
      noseMat,
    );

    head.add(mesh);
  }

  stitch([
    [0, -0.041, 0.169],
    [0, -0.059, 0.165],
    [0, -0.069, 0.163],
  ]);

  stitch([
    [-0.038, -0.065, 0.153],
    [-0.021, -0.078, 0.159],
    [0, -0.069, 0.163],
    [0.021, -0.078, 0.159],
    [0.038, -0.065, 0.153],
  ]);

  // ======================================
  // HAI TAY GẤU
  // ======================================

  const leftArm = sphere(
    group,
    furMat,
    -0.147,
    0.164,
    0.03,
    0.068,
    0.113,
    0.07,
  );

  leftArm.rotation.z = -0.48;
  leftArm.rotation.x = -0.15;

  const rightArm = sphere(
    group,
    furMat,
    0.147,
    0.164,
    0.03,
    0.068,
    0.113,
    0.07,
  );

  rightArm.rotation.z = 0.48;
  rightArm.rotation.x = -0.15;

  // ======================================
  // HAI CHÂN GẤU ĐANG NGỒI
  // ======================================

  for (const side of [-1, 1]) {
    const foot = sphere(
      group,
      furMat,
      side * 0.105,
      0.078,
      0.103,
      0.088,
      0.078,
      0.117,
    );

    foot.rotation.y = side * 0.22;

    // Đệm bàn chân

    sphere(group, creamMat, side * 0.116, 0.08, 0.202, 0.057, 0.05, 0.024);

    // Đệm ngón chân

    for (let i = 0; i < 3; i++) {
      sphere(
        group,
        creamMat,
        side * 0.116 + (i - 1) * 0.027,
        0.123,
        0.187,
        0.013,
        0.016,
        0.013,
      );
    }
  }

  // Đuôi gấu

  sphere(group, furMat, 0, 0.075, -0.122, 0.047, 0.047, 0.045);

  group.rotation.y = TEDDY_CONFIG.rotation;

  return {
    group,
    head,
    leftArm,
    rightArm,
  };
}

// ========================================
// TẠO HỘP QUÀ PHỤ
// ========================================

function createClosedGift(parent, options) {
  const { x, y, z, w, h, d, rotation, variant, ribbon = true } = options;

  const mats = createMaterialSet(variant);

  const group = new THREE.Group();

  group.position.set(x, y, z);
  group.rotation.y = rotation;

  parent.add(group);

  // Hộp giấy nguyên khối

  box(group, mats.paperMat, w, h, d, 0, h / 2, 0);

  // Dây buộc không nơ

  if (ribbon) {
    addBodyRibbon(group, w, h, d, mats.twineMat);

    addTopRibbon(group, w, d, h, 0, mats.twineMat);
  }

  return {
    group,
    topY: y + h + (ribbon ? 0.005 : 0),
  };
}

// ========================================
// HỘP QUÀ CHÍNH CÓ THỂ MỞ
// ========================================

function createOpenableGift(parent, options) {
  const { x, y, z, w, h, d, thickness, rotation, variant } = options;

  const mats = createMaterialSet(variant);

  const group = new THREE.Group();

  group.position.set(x, y, z);
  group.rotation.y = rotation;

  parent.add(group);

  const body = new THREE.Group();

  group.add(body);

  // ======================================
  // MẶT TRƯỚC
  // ======================================

  box(
    body,
    [
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.paperMat,
      mats.insideMat,
    ],
    w,
    h,
    thickness,
    0,
    h / 2,
    d / 2 - thickness / 2,
  );

  // ======================================
  // MẶT SAU
  // ======================================

  box(
    body,
    [
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.insideMat,
      mats.paperMat,
    ],
    w,
    h,
    thickness,
    0,
    h / 2,
    -d / 2 + thickness / 2,
  );

  // ======================================
  // MẶT TRÁI
  // ======================================

  box(
    body,
    [
      mats.insideMat,
      mats.paperMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
    ],
    thickness,
    h,
    d - thickness * 2,
    -w / 2 + thickness / 2,
    h / 2,
    0,
  );

  // ======================================
  // MẶT PHẢI
  // ======================================

  box(
    body,
    [
      mats.paperMat,
      mats.insideMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
      mats.edgeMat,
    ],
    thickness,
    h,
    d - thickness * 2,
    w / 2 - thickness / 2,
    h / 2,
    0,
  );

  // ======================================
  // ĐÁY HỘP
  // ======================================

  box(
    body,
    mats.insideMat,
    w - thickness * 2,
    thickness,
    d - thickness * 2,
    0,
    thickness / 2,
    0,
  );

  addBodyRibbon(body, w, h - 0.06, d, mats.twineMat);

  // ======================================
  // NẮP HỘP
  // ======================================

  const lid = new THREE.Group();

  const lidW = w + 0.08;
  const lidD = d + 0.08;
  const lidH = 0.13;

  const centerZ = d / 2;
  const lidTop = lidH / 2 + thickness;

  lid.position.set(0, h, -d / 2);

  group.add(lid);

  // Mặt trên nắp

  box(
    lid,
    [
      mats.edgeMat,
      mats.edgeMat,
      mats.paperMat,
      mats.insideMat,
      mats.edgeMat,
      mats.edgeMat,
    ],
    lidW,
    thickness,
    lidD,
    0,
    lidH / 2 + thickness / 2,
    centerZ,
  );

  // Viền trước và sau

  for (const zz of [
    centerZ + lidD / 2 - thickness / 2,
    centerZ - lidD / 2 + thickness / 2,
  ]) {
    box(lid, mats.paperMat, lidW, lidH, thickness, 0, 0, zz);
  }

  // Viền trái và phải

  for (const xx of [-lidW / 2 + thickness / 2, lidW / 2 - thickness / 2]) {
    box(
      lid,
      mats.paperMat,
      thickness,
      lidH,
      lidD - thickness * 2,
      xx,
      0,
      centerZ,
    );
  }

  addTopRibbon(lid, lidW, lidD, lidTop, centerZ, mats.twineMat);

  // ======================================
  // GẤU TEDDY NGỒI TRÊN NẮP HỘP
  // ======================================

  const teddy = createTeddyBear(group);

  const teddyHome = new THREE.Vector3(
    TEDDY_CONFIG.x,
    h + lidTop + 0.005,
    TEDDY_CONFIG.z,
  );

  teddy.group.position.copy(teddyHome);

  const teddyLanding = new THREE.Vector3(-0.02, 0, 0.87);

  // ======================================
  // ÁNH SÁNG TRONG HỘP
  // ======================================

  const light = new THREE.PointLight(0xffc36b, 0, 3.8, 2);

  light.position.y = h * 0.84;

  group.add(light);

  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffcb84,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), glowMat);

  glow.scale.set(1, 0.6, 1);
  glow.position.y = h * 0.76;
  glow.visible = false;

  group.add(glow);

  // ======================================
  // THIỆP CHÚC MỪNG
  // ======================================

  const card = new THREE.Group();

  const cardMat = new THREE.MeshStandardMaterial({
    map: createCardTexture(),
    roughness: 0.92,
    metalness: 0,
    envMapIntensity: 0.06,
    emissive: 0xffd9a0,
    emissiveIntensity: 0.02,
  });

  box(card, cardMat, 0.65, 0.48, 0.02);

  card.position.y = h * 0.45;
  card.visible = false;

  group.add(card);

  return {
    index: 0,

    group,
    body,
    lid,

    light,
    glow,
    card,

    teddy,
    teddyHome,
    teddyLanding,

    mat: mats.paperMat,

    w,
    h,
    d,

    baseY: y,
    baseRot: rotation,

    scale: 1,
  };
}

// ========================================
// BÓNG ĐỔ MỀM
// ========================================

function addClusterShadow(parent) {
  const canvas = document.createElement("canvas");

  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);

  gradient.addColorStop(0, "rgba(0,0,0,0.65)");
  gradient.addColorStop(0.48, "rgba(0,0,0,0.35)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 2.4),

    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
  );

  shadow.rotation.x = -Math.PI / 2;

  shadow.position.set(0.1, -0.015, -0.15);

  shadow.renderOrder = 0;

  parent.add(shadow);
}

// ========================================
// KHỞI TẠO CỤM HỘP QUÀ
// ========================================

export function createGifts(scene) {
  const root = new THREE.Group();

  root.position.set(CLUSTER_CONFIG.x, CLUSTER_CONFIG.y, CLUSTER_CONFIG.z);

  scene.add(root);

  addClusterShadow(root);

  const gifts = [];

  let active = null;
  let hovered = null;
  let opening = null;

  // ======================================
  // HỘP CHÍNH - MÀU ĐỎ
  // ======================================

  const mainGift = createOpenableGift(root, {
    x: 0,
    y: 0,
    z: 0,

    w: MAIN_GIFT.width,
    h: MAIN_GIFT.height,
    d: MAIN_GIFT.depth,

    thickness: MAIN_GIFT.thickness,
    rotation: MAIN_GIFT.rotation,
    variant: MAIN_GIFT.variant,
  });

  // ======================================
  // HỘP PHỤ 1 - KEM VINTAGE
  // ======================================

  createClosedGift(root, {
    x: -0.96,
    y: 0,
    z: -0.1,

    w: 0.6,
    h: 0.38,
    d: 0.58,

    rotation: 0.18,
    variant: "cream",
    ribbon: true,
  });

  // Hộp nhỏ phía trên đã được loại bỏ.

  // ======================================
  // HỘP PHỤ 3 - VÀNG ẤM
  // ======================================

  createClosedGift(root, {
    x: -0.1,
    y: 0,
    z: -0.98,

    w: 0.55,
    h: 0.38,
    d: 0.48,

    rotation: 0.25,

    variant: "yellow",

    ribbon: true,
  });

  // ======================================
  // HỘP PHỤ 4 - MÀU KEM
  // ======================================

  // ======================================
  // HỘP PHỤ 4 - XANH NƯỚC BIỂN
  // ======================================

  createClosedGift(root, {
    x: 0.58,
    y: 0,
    z: -0.8,

    w: 0.43,
    h: 0.42,
    d: 0.39,

    rotation: -0.15,

    variant: "blue",

    ribbon: true,
  });

  // ======================================
  // HỘP PHỤ 5 - HỒNG PASTEL NGOÀI CÙNG
  // ======================================

  createClosedGift(root, {
    x: 1.08,
    y: 0,
    z: 0.24,

    w: 0.58,
    h: 0.46,
    d: 0.52,

    rotation: -0.25,

    variant: "pink",

    ribbon: true,
  });

  // ======================================
  // CHỈ HỘP CHÍNH CÓ THỂ MỞ
  // ======================================

  mainGift.group.traverse((object) => {
    object.userData.gift = mainGift;
  });

  gifts.push(mainGift);

  // ======================================
  // HIỆU ỨNG RÊ CHUỘT
  // ======================================

  function setHover(g) {
    if (active) g = null;

    if (hovered === g) return;

    if (hovered) {
      gsap.to(hovered, {
        scale: 1,
        duration: 0.22,
        overwrite: true,
      });
    }

    hovered = g;

    if (g) {
      gsap.to(g, {
        scale: REDUCED ? 1 : MAIN_GIFT.hoverScale,
        duration: 0.24,
        ease: "power2.out",
        overwrite: true,
      });
    }
  }

  // ======================================
  // ANIMATION GẤU TEDDY
  // ======================================

  function update(time, camera) {
    for (const g of gifts) {
      if (g !== active) {
        g.group.position.y = g.baseY;
        g.group.scale.setScalar(g.scale);

        if (!REDUCED) {
          // Gấu nghiêng đầu nhẹ

          g.teddy.head.rotation.z = Math.sin(time * 0.75) * 0.045;

          g.teddy.head.rotation.y = Math.sin(time * 0.5) * 0.07;

          // Tay chuyển động nhẹ

          g.teddy.leftArm.rotation.z = -0.48 + Math.sin(time * 1.1) * 0.025;

          g.teddy.rightArm.rotation.z = 0.48 + Math.sin(time * 0.9) * 0.025;
        }
      }

      if (g.card.visible) {
        g.card.lookAt(camera.position);
      }
    }
  }

  // ======================================
  // KIỂM TRA CLICK HỘP QUÀ
  // ======================================

  function hit(raycaster) {
    const hits = raycaster.intersectObject(root, true);

    for (const result of hits) {
      const object = result.object;

      let visible = true;
      let node = object;

      while (node) {
        if (!node.visible) {
          visible = false;
          break;
        }

        node = node.parent;
      }

      if (!visible) continue;

      // Bỏ qua bóng đổ

      if (object.material?.transparent && !object.userData.gift) {
        continue;
      }

      // Không click xuyên qua hộp phụ

      if (!object.userData.gift) {
        return null;
      }

      return {
        gift: object.userData.gift,
        distance: result.distance,
      };
    }

    return null;
  }

  // ======================================
  // MỞ HỘP QUÀ
  // ======================================

  function open(g, { onBurst, onCard } = {}) {
    if (active || !g) return false;

    setHover(null);

    gsap.killTweensOf(g);

    active = g;

    g.scale = 1;
    g.group.scale.setScalar(1);

    g.card.visible = false;
    g.glow.visible = true;

    const duration = REDUCED ? 0.45 : CONFIG.gifts.duration;

    opening = gsap.timeline({
      onComplete: () => {
        onCard?.(g);
      },
    });

    // ====================================
    // GẤU NHẢY XUỐNG KHỎI HỘP
    // ====================================

    if (REDUCED) {
      g.teddy.group.position.copy(g.teddyLanding);
    } else {
      // Nhảy lên khỏi nắp

      opening.to(
        g.teddy.group.position,
        {
          y: g.teddyHome.y + 0.3,
          duration: 0.24,
          ease: "power2.out",
        },
        0,
      );

      // Di chuyển ra phía trước

      opening.to(
        g.teddy.group.position,
        {
          x: g.teddyLanding.x,
          z: g.teddyLanding.z,
          duration: 0.4,
          ease: "sine.inOut",
        },
        0.04,
      );

      // Đáp xuống mặt đất

      opening.to(
        g.teddy.group.position,
        {
          y: g.teddyLanding.y,
          duration: 0.36,
          ease: "power2.in",
        },
        0.44,
      );

      // Co nhẹ người khi chạm đất

      opening.to(
        g.teddy.group.scale,
        {
          x: TEDDY_CONFIG.scale * 1.04,
          y: TEDDY_CONFIG.scale * 0.94,
          z: TEDDY_CONFIG.scale * 1.04,

          duration: 0.1,
          yoyo: true,
          repeat: 1,

          ease: "sine.inOut",
        },
        0.8,
      );
    }

    const start = REDUCED ? 0 : 1.0;

    // ====================================
    // HỘP RUNG NHẸ
    // ====================================

    opening.to(
      g.group.rotation,
      {
        y: g.baseRot + 0.03,
        duration: duration * 0.08,
        repeat: 3,
        yoyo: true,
        ease: "sine.inOut",
      },
      start,
    );

    // ====================================
    // ÁNH SÁNG XUẤT HIỆN
    // ====================================

    opening.to(
      g.light,
      {
        intensity: MAIN_GIFT.openLight,
        duration: duration * 0.4,
      },
      start + duration * 0.1,
    );

    opening.to(
      g.glow.material,
      {
        opacity: 0.16,
        duration: duration * 0.4,
      },
      start + duration * 0.1,
    );

    // ====================================
    // NÂNG NẮP HỘP
    // ====================================

    opening.to(
      g.lid.position,
      {
        y: g.h + 0.13,
        duration: duration * 0.42,
        ease: "power2.out",
      },
      start + duration * 0.18,
    );

    // Mở nắp ra phía sau

    opening.to(
      g.lid.rotation,
      {
        x: -1.85,
        duration: duration * 0.65,
        ease: "power3.out",
      },
      start + duration * 0.28,
    );

    // ====================================
    // HIỆU ỨNG BỤI SAO
    // ====================================

    opening.call(() => onBurst?.(g), [], start + duration * 0.54);

    // ====================================
    // HIỆN THIỆP CHÚC MỪNG
    // ====================================

    opening.call(
      () => {
        g.card.visible = true;
        g.card.scale.setScalar(0.3);
      },
      [],
      start + duration * 0.65,
    );

    opening.to(
      g.card.position,
      {
        y: g.h + 1.0,
        duration: duration * 0.65,
        ease: "power3.out",
      },
      start + duration * 0.65,
    );

    opening.to(
      g.card.scale,
      {
        x: 1.12,
        y: 1.12,
        z: 1.12,
        duration: duration * 0.55,
        ease: "back.out(1.12)",
      },
      start + duration * 0.65,
    );

    // ====================================
    // GIẢM ÁNH SÁNG
    // ====================================

    opening.to(
      g.glow.material,
      {
        opacity: 0.05,
        duration: duration * 0.45,
      },
      start + duration * 0.85,
    );

    opening.to(
      g.light,
      {
        intensity: 0.7,
        duration: duration * 0.45,
      },
      start + duration * 0.85,
    );

    return true;
  }

  // ======================================
  // KHÔI PHỤC TRẠNG THÁI BAN ĐẦU
  // ======================================

  function restore(g) {
    gsap.killTweensOf(g);

    g.scale = 1;

    g.group.scale.setScalar(1);
    g.group.rotation.y = g.baseRot;
    g.group.position.y = g.baseY;

    g.lid.position.set(0, g.h, -g.d / 2);

    g.lid.rotation.set(0, 0, 0);

    g.light.intensity = 0;
    g.glow.material.opacity = 0;
    g.glow.visible = false;

    g.card.visible = false;

    g.card.position.set(0, g.h * 0.45, 0);

    g.card.rotation.set(0, 0, 0);
    g.card.scale.setScalar(1);

    // Khôi phục vị trí gấu

    g.teddy.group.position.copy(g.teddyHome);

    g.teddy.group.scale.setScalar(TEDDY_CONFIG.scale);

    g.teddy.group.rotation.y = TEDDY_CONFIG.rotation;

    g.teddy.head.rotation.set(0, 0, 0);

    g.teddy.leftArm.rotation.z = -0.48;
    g.teddy.rightArm.rotation.z = 0.48;
  }

  // ======================================
  // ĐÓNG HỘP QUÀ
  // ======================================

  function close(done, instant = false) {
    opening?.kill();

    opening = null;

    if (!active) {
      done?.();
      return;
    }

    const g = active;

    if (instant) {
      restore(g);

      active = null;

      done?.();

      return;
    }

    const duration = REDUCED ? 0.15 : 0.8;

    opening = gsap.timeline({
      onComplete: () => {
        restore(g);

        active = null;
        opening = null;

        done?.();
      },
    });

    // ====================================
    // THU THIỆP VÀO TRONG HỘP
    // ====================================

    opening.to(
      g.card.position,
      {
        y: g.h * 0.45,
        duration: duration * 0.55,
        ease: "power2.in",
      },
      0,
    );

    opening.to(
      g.card.scale,
      {
        x: 0.2,
        y: 0.2,
        z: 0.2,
        duration: duration * 0.55,
      },
      0,
    );

    opening.call(
      () => {
        g.card.visible = false;
      },
      [],
      duration * 0.55,
    );

    // ====================================
    // ĐÓNG NẮP
    // ====================================

    opening.to(
      g.lid.rotation,
      {
        x: 0,
        duration: duration * 0.65,
        ease: "power2.inOut",
      },
      duration * 0.3,
    );

    opening.to(
      g.lid.position,
      {
        y: g.h,
        duration: duration * 0.4,
        ease: "power2.inOut",
      },
      duration * 0.6,
    );

    // ====================================
    // TẮT ÁNH SÁNG
    // ====================================

    opening.to(
      g.light,
      {
        intensity: 0,
        duration,
      },
      0,
    );

    opening.to(
      g.glow.material,
      {
        opacity: 0,
        duration,
      },
      0,
    );

    // ====================================
    // GẤU NHẢY LẠI LÊN NẮP
    // ====================================

    if (!REDUCED) {
      opening.to(
        g.teddy.group.position,
        {
          y: g.teddyHome.y + 0.3,
          duration: 0.4,
          ease: "power2.out",
        },
        duration,
      );

      opening.to(
        g.teddy.group.position,
        {
          x: g.teddyHome.x,
          z: g.teddyHome.z,
          duration: 0.3,
          ease: "sine.inOut",
        },
        duration + 0.4,
      );

      opening.to(
        g.teddy.group.position,
        {
          y: g.teddyHome.y,
          duration: 0.25,
          ease: "power2.inOut",
        },
        duration + 0.7,
      );
    }
  }

  // ======================================
  // RESET TOÀN BỘ HỘP QUÀ
  // ======================================

  function reset() {
    opening?.kill();

    opening = null;
    active = null;
    hovered = null;

    for (const g of gifts) {
      restore(g);
    }
  }

  // ======================================
  // RETURN
  // ======================================

  return {
    root,
    gifts,
    update,
    hit,
    open,
    close,
    reset,
    setHover,
  };
}
