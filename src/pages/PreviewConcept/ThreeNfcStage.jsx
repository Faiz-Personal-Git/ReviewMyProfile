import { useEffect, useRef } from "react";
import * as THREE from "three";

const FINISH_PALETTES = {
  gold: {
    base: "#c89b2e",
    edge: "#f6dc82",
    gradA: "#f5dc82",
    gradB: "#9e7215",
    ink: "#1c1506",
    accent: "#3d2c07",
    metalness: 0.92,
    roughness: 0.24,
  },
  obsidian: {
    base: "#161513",
    edge: "#d6b25e",
    gradA: "#2a2722",
    gradB: "#0a0a09",
    ink: "#f5e3a6",
    accent: "#c9a246",
    metalness: 0.82,
    roughness: 0.34,
  },
  titanium: {
    base: "#a8b2be",
    edge: "#eef2f6",
    gradA: "#e6ecf2",
    gradB: "#7a8796",
    ink: "#111827",
    accent: "#334155",
    metalness: 0.95,
    roughness: 0.2,
  },
  emerald: {
    base: "#0b4f3a",
    edge: "#74e8b8",
    gradA: "#117a59",
    gradB: "#03261b",
    ink: "#f8e7b2",
    accent: "#a7f3d0",
    metalness: 0.84,
    roughness: 0.28,
  },
};

function createRoundedCardShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeCardTexture(palette, isBack = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 646;
  const ctx = canvas.getContext("2d");

  // Metallic diagonal gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, palette.gradA);
  grad.addColorStop(0.52, palette.base);
  grad.addColorStop(1, palette.gradB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal brushed-metal micro lines
  for (let i = 0; i < 650; i += 2) {
    ctx.fillStyle = i % 4 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.035)";
    ctx.fillRect(0, i, canvas.width, 1);
  }

  // Hairline engraved border
  ctx.strokeStyle = palette.ink;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  ctx.globalAlpha = 1;

  if (!isBack) {
    // Embossed logo
    ctx.fillStyle = palette.ink;
    ctx.font = "800 94px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("blinq.", 76, 160);

    // Minimal NFC waves top-right
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    for (let k = 0; k < 3; k += 1) {
      ctx.beginPath();
      ctx.arc(900, 128, 22 + k * 20, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    }

    // Subtle metallic chip rectangle
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(82, 260, 118, 86);
    ctx.beginPath();
    ctx.moveTo(82, 303);
    ctx.lineTo(200, 303);
    ctx.moveTo(141, 260);
    ctx.lineTo(141, 346);
    ctx.stroke();

    // Holder identity
    ctx.fillStyle = palette.ink;
    ctx.font = "700 44px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("Aarav Mehta", 76, 515);
    ctx.globalAlpha = 0.72;
    ctx.font = "600 24px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("FOUNDER  ·  SMART IDENTITY", 76, 562);
    ctx.globalAlpha = 1;

    ctx.textAlign = "right";
    ctx.font = "700 22px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("NFC · QR ENABLED", 948, 562);
  } else {
    // Back face with clean engraved QR
    ctx.fillStyle = palette.ink;
    ctx.font = "700 30px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("BACKUP QR ACCESS", 76, 112);

    // Crisp white QR badge
    ctx.fillStyle = "#faf7f0";
    ctx.fillRect(76, 165, 290, 290);

    // Deterministic crisp QR-like matrix
    const size = 9;
    const cell = 24;
    const ox = 76 + 37;
    const oy = 165 + 37;
    ctx.fillStyle = "#141310";
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        const hash = ((r * 31 + c * 17 + r * c) % 5) < 3;
        if (isCorner || hash) {
          ctx.fillRect(ox + c * cell, oy + r * cell, cell - 2, cell - 2);
        }
      }
    }

    ctx.fillStyle = palette.ink;
    ctx.textAlign = "right";
    ctx.font = "800 54px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("blinq.in/aarav", 948, 305);
    ctx.globalAlpha = 0.72;
    ctx.font = "600 24px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("Tap or scan on any phone", 948, 355);
    ctx.fillText("No app required", 948, 392);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export default function ThreeNfcStage({ finish = "gold" }) {
  const containerRef = useRef(null);
  const finishRef = useRef(finish);
  const materialsRef = useRef(null);

  useEffect(() => {
    finishRef.current = finish;
    const mats = materialsRef.current;
    if (!mats) return;
    const palette = FINISH_PALETTES[finish] || FINISH_PALETTES.gold;
    const nextFront = makeCardTexture(palette, false);
    const nextBack = makeCardTexture(palette, true);
    mats.frontMat.map?.dispose();
    mats.backMat.map?.dispose();
    mats.frontMat.map = nextFront;
    mats.frontMat.metalness = palette.metalness;
    mats.frontMat.roughness = palette.roughness;
    mats.frontMat.needsUpdate = true;

    mats.backMat.map = nextBack;
    mats.backMat.metalness = palette.metalness;
    mats.backMat.roughness = palette.roughness;
    mats.backMat.needsUpdate = true;

    mats.bodyMat.color.set(palette.edge);
    mats.bodyMat.metalness = palette.metalness;
    mats.bodyMat.roughness = palette.roughness;
  }, [finish]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return undefined;

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    // 3-point luxury studio lighting
    const ambient = new THREE.AmbientLight(0xfff8e7, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff2c6, 2.8);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9be7ff, 1.5);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const shimmerLight = new THREE.PointLight(0xfde047, 3.2, 18);
    shimmerLight.position.set(2, 1.5, 4);
    scene.add(shimmerLight);

    // Beveled metallic card slab
    const cardW = 3.55;
    const cardH = 2.24;
    const cardD = 0.085;
    const palette = FINISH_PALETTES[finishRef.current] || FINISH_PALETTES.gold;

    const shape = createRoundedCardShape(cardW, cardH, 0.22);
    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: cardD,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    bodyGeo.center();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: palette.edge,
      metalness: palette.metalness,
      roughness: palette.roughness,
    });

    const cardGroup = new THREE.Group();
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    cardGroup.add(bodyMesh);

    // Front & Back crisp high-res textured faces
    const faceGeo = new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04);
    const frontMat = new THREE.MeshStandardMaterial({
      map: makeCardTexture(palette, false),
      metalness: palette.metalness * 0.72,
      roughness: palette.roughness + 0.06,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: makeCardTexture(palette, true),
      metalness: palette.metalness * 0.72,
      roughness: palette.roughness + 0.06,
    });

    const frontMesh = new THREE.Mesh(faceGeo, frontMat);
    frontMesh.position.z = cardD / 2 + 0.028;
    cardGroup.add(frontMesh);

    const backMesh = new THREE.Mesh(faceGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -(cardD / 2 + 0.028);
    cardGroup.add(backMesh);

    scene.add(cardGroup);
    materialsRef.current = { bodyMat, frontMat, backMat };

    // Orbiting subtle golden dust particles
    const pCount = 90;
    const positions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf4d57c,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Drag to orbit 360°
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = -0.35;
    let targetRotX = 0.14;
    let currentRotY = -0.35;
    let currentRotX = 0.14;

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.011;
      targetRotX = Math.max(-0.8, Math.min(0.8, targetRotX + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = "grab";
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!dragging) {
        targetRotY += 0.004;
      }
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;

      cardGroup.rotation.y = currentRotY;
      cardGroup.rotation.x = currentRotX + Math.sin(t * 0.9) * 0.04;
      cardGroup.position.y = Math.sin(t * 1.15) * 0.11;

      shimmerLight.position.x = Math.sin(t * 0.85) * 4.2;
      shimmerLight.position.y = Math.cos(t * 0.65) * 2.2;
      particles.rotation.y = t * 0.03;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      frontMat.map?.dispose();
      backMat.map?.dispose();
      bodyGeo.dispose();
      faceGeo.dispose();
      pGeo.dispose();
      bodyMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      pMat.dispose();
      renderer.dispose();
      materialsRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: 420,
        touchAction: "none",
      }}
      aria-label="Interactive 3D Blinq NFC card — drag to rotate"
    />
  );
}
