import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * Builds the interactive lacquer-paint sculpture in the hero.
 * The cluster is lit by a small studio environment, turns slowly on its own,
 * responds to drag, and remixes its palette whenever a new swatch is chosen.
 */
export function initHeroScene(canvas, stage, initialTrio) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const api = {
    setColors() {},
    dispose() {},
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    console.warn('[Lustre] WebGL unavailable, using the sculptural fallback.', error);
    stage.classList.add('is-fallback');
    return api;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0.1, 10.4);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const envMap = pmrem.fromScene(environment, 0.035).texture;
  environment.dispose?.();
  pmrem.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = 0.9;

  // ---- Lighting -----------------------------------------------------------
  scene.add(new THREE.AmbientLight(0xfff2e2, 0.22));

  const key = new THREE.DirectionalLight(0xfff0dd, 2.3);
  key.position.set(-2.9, 7.2, 7.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 26;
  key.shadow.bias = -0.001;
  key.shadow.radius = 7;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xffd3bd, 1.6);
  rim.position.set(5, 3.5, -5);
  scene.add(rim);

  const warmFill = new THREE.PointLight(0xffa36c, 22, 18, 2);
  warmFill.position.set(-4.5, -1.5, 4.5);
  scene.add(warmFill);

  const coolFill = new THREE.PointLight(0x8fb5ff, 20, 18, 2);
  coolFill.position.set(4.5, 1.5, 4);
  scene.add(coolFill);

  // ---- Stage groups -------------------------------------------------------
  const fitGroup = new THREE.Group();
  const tiltGroup = new THREE.Group();
  const spinGroup = new THREE.Group();
  fitGroup.add(tiltGroup);
  tiltGroup.add(spinGroup);
  scene.add(fitGroup);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ color: 0x261a10, opacity: 0.125 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2.45;
  ground.receiveShadow = true;
  scene.add(ground);

  // ---- Materials ----------------------------------------------------------
  const glossy = (hex, extra = {}) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      metalness: 0,
      roughness: 0.17,
      clearcoat: 1,
      clearcoatRoughness: 0.055,
      sheen: 0.3,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#ffffff'),
      envMapIntensity: 1.2,
      ...extra,
    });

  const velvet = (hex) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      metalness: 0,
      roughness: 0.62,
      clearcoat: 0.06,
      clearcoatRoughness: 0.6,
      sheen: 1,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color('#fff4e6'),
      envMapIntensity: 0.72,
    });

  const mats = {
    knot: glossy(initialTrio[0]),
    velvet: velvet(initialTrio[2]),
    orb: glossy(initialTrio[1], { roughness: 0.12, clearcoatRoughness: 0.04 }),
    small: glossy(initialTrio[1], { roughness: 0.1 }),
    droplet: glossy(initialTrio[0], { roughness: 0.09 }),
  };

  // ---- Geometry -----------------------------------------------------------
  // Large velvet sphere tucked behind the knot
  const velvetSphere = new THREE.Mesh(new THREE.SphereGeometry(1.42, 96, 96), mats.velvet);
  velvetSphere.position.set(-1.32, 0.95, -1.05);
  velvetSphere.castShadow = true;
  spinGroup.add(velvetSphere);

  // Hero lacquer knot
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.24, 0.43, 256, 48, 2, 3), mats.knot);
  knot.position.set(0.38, -0.18, 0.32);
  knot.rotation.set(0.46, 0.12, 0.34);
  knot.castShadow = true;
  spinGroup.add(knot);

  // Glossy orb, upper right
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.63, 64, 64), mats.orb);
  orb.position.set(1.62, 1.36, 0.95);
  orb.castShadow = true;
  spinGroup.add(orb);

  // Small orb, lower left
  const smallOrb = new THREE.Mesh(new THREE.SphereGeometry(0.41, 48, 48), mats.small);
  smallOrb.position.set(-1.95, -1.25, 0.95);
  smallOrb.castShadow = true;
  spinGroup.add(smallOrb);

  // Tiny lacquer droplet floating near the top
  const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 40), mats.droplet);
  droplet.position.set(-0.42, 2.02, 0.85);
  droplet.castShadow = true;
  spinGroup.add(droplet);

  const shapes = [
    { mesh: velvetSphere, base: velvetSphere.position.clone(), phase: 0.2, bob: 0.055 },
    { mesh: knot, base: knot.position.clone(), phase: 1.6, bob: 0.085 },
    { mesh: orb, base: orb.position.clone(), phase: 2.7, bob: 0.12 },
    { mesh: smallOrb, base: smallOrb.position.clone(), phase: 4.1, bob: 0.09 },
    { mesh: droplet, base: droplet.position.clone(), phase: 5.2, bob: 0.17 },
  ];

  // ---- Colour transitions -------------------------------------------------
  const colorTargets = {
    knot: new THREE.Color(initialTrio[0]),
    velvet: new THREE.Color(initialTrio[2]),
    orb: new THREE.Color(initialTrio[1]),
    small: new THREE.Color(initialTrio[1]),
    droplet: new THREE.Color(initialTrio[0]),
  };

  const sheenHighlight = new THREE.Color('#fff5e8');

  function applyColorTargets(trio) {
    colorTargets.knot.set(trio[0]);
    colorTargets.velvet.set(trio[2]);
    colorTargets.orb.set(trio[1]);
    colorTargets.small.set(trio[1]);
    colorTargets.droplet.set(trio[0]);
  }

  // ---- Pointer interaction ------------------------------------------------
  let inView = true;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let autoSpin = 0.22;
  let manualSpin = 0;
  let spinVelocity = 0;
  let dragRotX = 0;
  let hoverNX = 0;
  let hoverNY = 0;
  let tiltNX = 0;
  let tiltNY = 0;
  let lastTime = performance.now();

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    spinVelocity = 0;
    canvas.setPointerCapture?.(event.pointerId);
    stage.classList.add('is-dragging');
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    hoverNX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    hoverNY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);

    if (!dragging || event.pointerId !== pointerId) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    manualSpin += dx * 0.0062;
    spinVelocity = dx * 0.0062;
    dragRotX = clamp(dragRotX + dy * 0.0038, -0.5, 0.5);
  });

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (event && event.pointerId === pointerId) {
      canvas.releasePointerCapture?.(event.pointerId);
    }
    pointerId = null;
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', (event) => {
    endDrag(event);
    spinVelocity = 0;
  });
  canvas.addEventListener('pointerleave', () => {
    if (!dragging) {
      hoverNX = 0;
      hoverNY = 0;
    }
  });

  // Pause work when the hero is off-screen
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) lastTime = performance.now();
      },
      { rootMargin: '80px' }
    );
    io.observe(stage);
    api._io = io;
  }

  // ---- Sizing -------------------------------------------------------------
  let fitScale = 0.9;
  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w < 2 || h < 2) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const visibleH = 2 * Math.tan(halfFov) * camera.position.z;
    const visibleW = visibleH * aspect;
    fitScale = Math.min(visibleW / 6.15, visibleH / 5.75, 1.08);
    fitGroup.scale.setScalar(fitScale);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  resize();

  // ---- Pulse & colour API -------------------------------------------------
  let pulse = 1;
  function ping() {
    pulse = 1;
  }

  api.setColors = (trio) => {
    applyColorTargets(trio);
    ping();
  };

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stage.classList.add('is-webgl-lost');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    stage.classList.remove('is-webgl-lost');
  });

  // ---- Render loop --------------------------------------------------------
  let rafId = 0;
  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (!inView) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now / 1000;
    const reduce = reduceMotion.matches;

    // Colour easing
    const colorEase = 1 - Math.exp(-dt * 4.6);
    mats.knot.color.lerp(colorTargets.knot, colorEase);
    mats.velvet.color.lerp(colorTargets.velvet, colorEase);
    mats.orb.color.lerp(colorTargets.orb, colorEase);
    mats.small.color.lerp(colorTargets.small, colorEase);
    mats.droplet.color.lerp(colorTargets.droplet, colorEase);

    // Velvet sheen follows its base hue, lifted toward white
    mats.velvet.sheenColor.copy(mats.velvet.color).lerp(sheenHighlight, 0.68);

    // Gentle pointer tilt
    const tiltEase = 1 - Math.exp(-dt * 3.6);
    tiltNX += ((reduce ? 0 : hoverNX * 0.2) - tiltNX) * tiltEase;
    tiltNY += ((reduce ? 0 : hoverNY * 0.11) - tiltNY) * tiltEase;

    if (!reduce) {
      autoSpin += dt * 0.1;
      if (!dragging) {
        manualSpin += spinVelocity;
        spinVelocity *= Math.exp(-dt * 3.4);
        dragRotX += (0 - dragRotX) * (1 - Math.exp(-dt * 1.9));
      }
    } else if (!dragging) {
      spinVelocity = 0;
    }

    spinGroup.rotation.y = manualSpin + (reduce ? 0 : autoSpin);
    tiltGroup.rotation.x = dragRotX + tiltNY;
    tiltGroup.rotation.y = tiltNX;

    // Floating motion
    shapes.forEach(({ mesh, base, phase, bob }) => {
      const offset = reduce ? 0 : Math.sin(t * 0.72 + phase) * bob;
      mesh.position.y = base.y + offset;
      if (!reduce) {
        mesh.rotation.y += dt * (mesh === knot ? 0.06 : 0.14);
      }
    });

    // Colour-change pulse
    pulse = Math.max(0, pulse - dt * 1.85);
    const bump = Math.sin((1 - pulse) * Math.PI) * 0.036;
    fitGroup.scale.setScalar(fitScale * (1 + bump * (reduce ? 0.4 : 1)));

    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(frame);

  api.dispose = () => {
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    api._io?.disconnect();
    envMap.dispose();
    renderer.dispose();
  };

  return api;
}
