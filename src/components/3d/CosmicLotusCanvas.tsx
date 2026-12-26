import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D Cosmic Environment & Multi-Layer Glowing Lotus Core.
 * Implements software-WebGL detection + afterDraw() frame pacing for GPU-less stability.
 */
export function CosmicLotusCanvas({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL via renderer string
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 640;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b22, 0.032);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 9.5);

    // Warm / Cool Lighting Rig
    const hemi = new THREE.HemisphereLight(0x88b4ff, 0x160f30, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe08a, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const violetRim = new THREE.PointLight(0x9353ff, 12, 22);
    violetRim.position.set(-5, 3, -2);
    scene.add(violetRim);

    const cyanRim = new THREE.PointLight(0x38bdf8, 10, 20);
    cyanRim.position.set(5, -1, 2);
    scene.add(cyanRim);

    // Floating Golden Particles (BufferGeometry Points)
    const particleCount = isSoftwareGl ? 140 : 260;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const goldColor = new THREE.Color(0xf7ce68);
    const violetColor = new THREE.Color(0xa78bfa);
    const cyanColor = new THREE.Color(0x38bdf8);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;

      const pick = i % 5 === 0 ? cyanColor : i % 3 === 0 ? violetColor : goldColor;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Orbital Light Rings (Violet & Cyan & Gold)
    const ringsGroup = new THREE.Group();
    ringsGroup.position.set(1.2, -1.65, -1.2);
    scene.add(ringsGroup);

    const goldRingGeo = new THREE.TorusGeometry(3.2, 0.022, 12, 96);
    const goldRingMat = new THREE.MeshBasicMaterial({
      color: 0xf7ce68,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.x = Math.PI * 0.46;
    ringsGroup.add(goldRing);

    const cyanRingGeo = new THREE.TorusGeometry(4.15, 0.018, 12, 96);
    const cyanRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
    });
    const cyanRing = new THREE.Mesh(cyanRingGeo, cyanRingMat);
    cyanRing.rotation.x = Math.PI * 0.44;
    cyanRing.rotation.y = 0.14;
    ringsGroup.add(cyanRing);

    const violetRingGeo = new THREE.TorusGeometry(2.8, 0.022, 12, 96);
    const violetRingMat = new THREE.MeshBasicMaterial({
      color: 0x9353ff,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const violetHalo = new THREE.Mesh(violetRingGeo, violetRingMat);
    violetHalo.position.set(0.2, 2.5, -1.2);
    ringsGroup.add(violetHalo);

    // Composite Multi-Layer 3D Glowing Lotus Group
    const lotusGroup = new THREE.Group();
    lotusGroup.position.set(1.2, -1.5, 0.1);
    scene.add(lotusGroup);

    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.22, 0.2, 0.26, 0.65, 0, 0.96);
    petalShape.bezierCurveTo(-0.26, 0.65, -0.22, 0.2, 0, 0);

    const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    petalGeo.center();

    const outerPetalMat = new THREE.MeshStandardMaterial({
      color: 0xec8cb6,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.38,
      roughness: 0.35,
      metalness: 0.25,
    });
    const innerPetalMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.55,
    });

    const outerCount = 10;
    for (let i = 0; i < outerCount; i++) {
      const mesh = new THREE.Mesh(petalGeo, outerPetalMat);
      const angle = (i / outerCount) * Math.PI * 2;
      mesh.position.set(Math.cos(angle) * 0.68, 0.08, Math.sin(angle) * 0.68);
      mesh.rotation.y = -angle + Math.PI / 2;
      mesh.rotation.x = 1.02;
      lotusGroup.add(mesh);
    }

    const innerCount = 8;
    for (let i = 0; i < innerCount; i++) {
      const mesh = new THREE.Mesh(petalGeo, innerPetalMat);
      const angle = (i / innerCount) * Math.PI * 2 + 0.2;
      mesh.scale.set(0.75, 0.78, 0.8);
      mesh.position.set(Math.cos(angle) * 0.38, 0.22, Math.sin(angle) * 0.38);
      mesh.rotation.y = -angle + Math.PI / 2;
      mesh.rotation.x = 0.56;
      lotusGroup.add(mesh);
    }

    const coreGeo = new THREE.SphereGeometry(0.24, 18, 18);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.y = 0.28;
    lotusGroup.add(core);

    // Pointer parallax targets (GC-free scalars)
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = 0;
    let disposed = false;
    let isVisible = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReduced || isSoftwareGl) {
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', handleResize);

    // Frame loop with software-WebGL static single-frame fallback + visibility gating
    const startTime = performance.now();
    let lastTime = startTime;

    const tick = () => {
      if (disposed || !isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = (now - startTime) / 1000;

      currentX = THREE.MathUtils.damp(currentX, targetX, 3.2, dt);
      currentY = THREE.MathUtils.damp(currentY, targetY, 3.2, dt);

      camera.position.x = currentX;
      camera.position.y = 1.4 - currentY;
      camera.lookAt(0.4, -0.2, 0);

      if (!prefersReduced && !isSoftwareGl) {
        particles.rotation.y = t * 0.03;
        goldRing.rotation.z = t * 0.14;
        cyanRing.rotation.z = -t * 0.1;
        violetHalo.rotation.z = t * 0.08;
        lotusGroup.rotation.y = t * 0.18;
        lotusGroup.position.y = -1.5 + Math.sin(t * 1.1) * 0.08;
      }

      renderer.render(scene, camera);

      if (prefersReduced || isSoftwareGl) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const resumeIfActive = () => {
      if (disposed || prefersReduced || isSoftwareGl) return;
      if (isVisible && isTabVisible && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      resumeIfActive();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const observer =
      typeof IntersectionObserver !== 'undefined' && !prefersReduced && !isSoftwareGl
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((e) => e.isIntersecting);
              resumeIfActive();
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(container);

    tick();

    return () => {
      disposed = true;
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      pGeo.dispose();
      pMat.dispose();
      goldRingGeo.dispose();
      goldRingMat.dispose();
      cyanRingGeo.dispose();
      cyanRingMat.dispose();
      violetRingGeo.dispose();
      violetRingMat.dispose();
      petalGeo.dispose();
      outerPetalMat.dispose();
      innerPetalMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="cosmic-three-canvas"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
