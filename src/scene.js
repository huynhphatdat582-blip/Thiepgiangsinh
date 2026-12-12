import * as THREE from "three";

import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";

import { RenderPass } from "three/addons/postprocessing/RenderPass.js";

import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { CONFIG, QUALITY, REDUCED } from "./config.js";

// ========================================
// TẠO NỀN GRADIENT LIỀN MẠCH
// ========================================

function createBackground() {
  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");

  // Màu nền tối
  ctx.fillStyle = "#050913";

  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // ======================================
  // QUẦNG SÁNG XANH PHÍA SAU CÂY
  // ======================================

  const gradient = ctx.createRadialGradient(
    512,
    470,
    0,

    512,
    470,
    720,
  );

  gradient.addColorStop(0, "#183B39");

  gradient.addColorStop(0.2, "#12302F");

  gradient.addColorStop(0.4, "#0C2025");

  gradient.addColorStop(0.65, "#08131D");

  gradient.addColorStop(0.85, "#050B15");

  gradient.addColorStop(1, "#03070F");

  ctx.fillStyle = gradient;

  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  texture.minFilter = THREE.LinearFilter;

  texture.magFilter = THREE.LinearFilter;

  texture.generateMipmaps = false;

  return texture;
}

// ========================================
// KHỞI TẠO SCENE
// ========================================

export function createScene(host) {
  const scene = new THREE.Scene();

  const lighting = CONFIG.lighting;

  // ======================================
  // NỀN TRỜI
  // ======================================

  // Sử dụng nền gradient thay cho PlaneGeometry
  // để tránh các cạnh bị lộ khi xoay camera.

  scene.background = createBackground();

  // Sương mù nhẹ cho các vật thể 3D

  scene.fog = new THREE.FogExp2(0x08131d, 0.014);

  // ======================================
  // WEBGL RENDERER
  // ======================================

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
    alpha: false,
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  // Giảm exposure tránh cháy sáng

  renderer.toneMappingExposure = lighting.exposure;

  host.appendChild(renderer.domElement);

  renderer.domElement.setAttribute(
    "aria-label",

    "Kéo để xoay cây thông, chạm vào hộp quà để mở",
  );

  // ======================================
  // CAMERA
  // ======================================

  const camera = new THREE.PerspectiveCamera(
    42,

    1,

    0.1,

    110,
  );

  // ======================================
  // ORBIT CONTROLS
  // ======================================

  const controls = new OrbitControls(
    camera,

    renderer.domElement,
  );

  controls.enableDamping = true;

  controls.dampingFactor = 0.065;

  controls.enablePan = false;

  controls.minDistance = 4;

  controls.maxDistance = 45;

  controls.minPolarAngle = 0.48;

  controls.maxPolarAngle = Math.PI * 0.51;

  controls.autoRotate = !REDUCED;

  controls.autoRotateSpeed = CONFIG.autoRotateSpeed;

  // ======================================
  // POST PROCESSING
  // ======================================

  const composer = new EffectComposer(renderer);
  if ("samples" in composer.renderTarget1) {
    composer.renderTarget1.samples = 4;
  }

  if ("samples" in composer.renderTarget2) {
    composer.renderTarget2.samples = 4;
  }
  // Render chính

  const renderPass = new RenderPass(scene, camera);

  composer.addPass(renderPass);

  // ======================================
  // BLOOM - GIẢM ÁNH SÁNG LAN RỘNG
  // ======================================

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(1, 1),

    CONFIG.bloom.strength,

    CONFIG.bloom.radius,

    CONFIG.bloom.threshold,
  );

  composer.addPass(bloom);

  // OutputPass xử lý tone mapping và màu sắc

  composer.addPass(new OutputPass());

  // ======================================
  // ÁNH SÁNG MÔI TRƯỜNG
  // ======================================

  const hemisphere = new THREE.HemisphereLight(
    0xb9ddff,

    0x433026,

    lighting.hemisphere,
  );

  scene.add(hemisphere);

  // ======================================
  // ÁNH SÁNG CHÍNH
  // ======================================

  const key = new THREE.DirectionalLight(
    0xffe1ab,

    lighting.key,
  );

  key.position.set(3, 9, 5);

  scene.add(key);

  // ======================================
  // ÁNH SÁNG VIỀN
  // ======================================

  const rim = new THREE.DirectionalLight(
    0x56c5ff,

    lighting.rim,
  );

  rim.position.set(-6, 4, -6);

  scene.add(rim);

  // ======================================
  // ÁNH SÁNG BỔ SUNG
  // ======================================

  const fill = new THREE.PointLight(
    0xffbf77,

    lighting.fill,

    12,

    2,
  );

  fill.position.set(0, 3.4, 2);

  scene.add(fill);

  // ======================================
  // ENVIRONMENT MAP
  // ======================================

  const pmrem = new THREE.PMREMGenerator(renderer);

  const room = new RoomEnvironment();

  const env = pmrem.fromScene(room, 0.04);

  scene.environment = env.texture;

  // Giảm độ sáng phản chiếu trên quả châu
  // và các hộp quà.

  if ("environmentIntensity" in scene) {
    scene.environmentIntensity = lighting.environment;
  }

  room.dispose();

  pmrem.dispose();

  // ======================================
  // SÀN TUYẾT - KHÔNG CÒN CẠNH CỨNG
  // ======================================

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),

    new THREE.ShaderMaterial({
      transparent: true,

      depthWrite: false,

      depthTest: true,

      blending: THREE.NormalBlending,

      uniforms: {},

      // ==================================
      // VERTEX SHADER
      // ==================================

      vertexShader: `
        varying vec3 vWorld;

        void main() {
          vec4 worldPosition =
            modelMatrix *
            vec4(position, 1.0);

          vWorld = worldPosition.xyz;

          gl_Position =
            projectionMatrix *
            viewMatrix *
            worldPosition;
        }
      `,

      // ==================================
      // FRAGMENT SHADER
      // ==================================

      fragmentShader: `
        varying vec3 vWorld;

        void main() {

          // Khoảng cách tính từ tâm cây

          float d = length(vWorld.xz);

          // Quầng sáng nhẹ dưới chân cây

          float halo =
            exp(-d * d * 0.095);

          // Vòng sáng trang trí dưới cây

          float q =
            (d - 3.8) * 2.7;

          float ring =
            exp(-q * q);

          // Làm mờ sàn từ tâm ra ngoài

          float fade =
            1.0 - smoothstep(
              5.0,
              18.0,
              d
            );

          // Màu sàn tối, không gây cháy sáng

          vec3 c = mix(
            vec3(
              0.003,
              0.008,
              0.014
            ),

            vec3(
              0.018,
              0.045,
              0.042
            ),

            halo
          );

          // Ánh sáng nhẹ quanh gốc cây

          c += vec3(
            0.025,
            0.038,
            0.029
          ) * ring * 0.2;

          // Độ trong suốt giảm dần
          // giúp sàn hòa vào nền trời

          float alpha =
            fade * 0.8;

          if (alpha < 0.001) {
            discard;
          }

          gl_FragColor =
            vec4(c, alpha);
        }
      `,
    }),
  );

  floor.rotation.x = -Math.PI / 2;

  floor.position.y = -0.055;

  // Vẽ sàn trước các vật thể trong suốt khác

  floor.renderOrder = -1;

  scene.add(floor);

  // ======================================
  // LƯU Ý:
  // ======================================

  /*
    Không sử dụng mặt phẳng aura cũ nữa.

    Đã thay bằng nền gradient liền mạch.

    Điều này giúp loại bỏ cạnh của
    PlaneGeometry khi camera xoay.
  */

  // ======================================
  // TRẠNG THÁI CHẤT LƯỢNG
  // ======================================

  let quality = QUALITY;

  let width = 1;

  let height = 1;

  // ======================================
  // VỊ TRÍ CAMERA BAN ĐẦU
  // ======================================

  const homePosition = new THREE.Vector3();

  const homeTarget = new THREE.Vector3(0, 4.9, 0);

  function updateHome() {
    const aspect = width / height;

    const distance =
      aspect < 0.8 ? Math.min(43, Math.max(16, 10.6 / aspect)) : 16.4;

    camera.fov = aspect < 0.8 ? 47 : 43;

    homePosition.set(
      distance * 0.25,

      homeTarget.y + 1.7,

      distance * 0.968,
    );
  }

  // ======================================
  // RESIZE MÀN HÌNH
  // ======================================

  function resize({ reset = false } = {}) {
    width = host.clientWidth || innerWidth;

    height = host.clientHeight || innerHeight;

    width = Math.max(1, width);

    height = Math.max(1, height);

    camera.aspect = width / height;

    updateHome();

    camera.updateProjectionMatrix();

    const dpr =
      Math.min(
        devicePixelRatio || 1,

        CONFIG.maxPixelRatio,
      ) * Math.max(0.65, quality);

    // ====================================
    // CẬP NHẬT RENDERER
    // ====================================

    renderer.setPixelRatio(dpr);

    renderer.setSize(
      width,

      height,

      false,
    );

    // ====================================
    // CẬP NHẬT EFFECT COMPOSER
    // ====================================

    composer.setPixelRatio(dpr);

    composer.setSize(
      width,

      height,
    );

    // ====================================
    // RESET CAMERA
    // ====================================

    if (reset) {
      camera.position.copy(homePosition);

      controls.target.copy(homeTarget);

      controls.update();
    }
  }

  // ======================================
  // ĐIỀU CHỈNH CHẤT LƯỢNG TỰ ĐỘNG
  // ======================================

  function setQuality(q) {
    quality = q;

    resize();

    // Luôn giữ độ sáng thấp theo config

    bloom.strength = CONFIG.bloom.strength * (q < 0.7 ? 0.85 : 1);

    bloom.radius = CONFIG.bloom.radius;

    bloom.threshold = CONFIG.bloom.threshold;

    renderer.toneMappingExposure = lighting.exposure;
  }

  // ======================================
  // KHỞI TẠO LẦN ĐẦU
  // ======================================

  resize({
    reset: true,
  });

  controls.saveState();

  // ======================================
  // RETURN
  // ======================================

  return {
    scene,

    camera,

    controls,

    renderer,

    composer,

    bloom,

    resize,

    setQuality,

    homePosition,

    homeTarget,

    env,
  };
}
