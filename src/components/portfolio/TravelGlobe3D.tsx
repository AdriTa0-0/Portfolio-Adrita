import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { travelDestinations } from "@/content/portfolio";

const GLOBE_RADIUS = 1.38;

// Pre-allocated math helpers outside any render loop.
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _pos = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _up = new THREE.Vector3();
const _right = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _camDir = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _worldNormal = new THREE.Vector3();

function latLonToVec3(lat: number, lon: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return out;
}

// Simplified stylized continent polygons in [lon, lat] degrees for a zero-404 procedural world map.
const CONTINENTS: Array<Array<[number, number]>> = [
  // North America
  [[-168, 70], [-140, 72], [-112, 68], [-82, 66], [-64, 58], [-55, 48], [-70, 42], [-81, 25], [-96, 18], [-84, 9], [-92, 14], [-106, 20], [-118, 33], [-126, 48], [-140, 60], [-162, 60]],
  // Greenland
  [[-46, 60], [-30, 66], [-20, 76], [-40, 82], [-64, 78], [-56, 68]],
  // South America
  [[-80, 10], [-62, 10], [-48, -2], [-35, -8], [-38, -22], [-50, -34], [-62, -46], [-68, -55], [-74, -44], [-72, -20], [-81, -5]],
  // Europe
  [[-10, 36], [-9, 43], [-2, 48], [6, 54], [12, 58], [20, 64], [32, 69], [52, 68], [58, 56], [42, 46], [28, 42], [20, 40], [16, 37], [12, 44], [6, 43], [-2, 36]],
  // UK & Ireland
  [[-6, 50], [-2, 50], [2, 53], [-3, 58], [-7, 56]],
  // Africa
  [[-17, 15], [-13, 28], [-6, 36], [10, 37], [25, 32], [33, 31], [42, 12], [51, 11], [42, -4], [40, -16], [32, -26], [20, -35], [15, -24], [10, -4], [0, 5], [-10, 6]],
  // Madagascar
  [[44, -25], [47, -25], [50, -14], [47, -14], [44, -19]],
  // Asia
  [[28, 42], [44, 46], [58, 56], [66, 68], [108, 72], [142, 68], [168, 66], [156, 56], [140, 48], [134, 38], [122, 32], [116, 22], [108, 12], [104, 1], [100, 12], [96, 18], [90, 22], [80, 10], [72, 20], [64, 24], [52, 26], [44, 14], [35, 30], [30, 38]],
  // Japan
  [[130, 32], [136, 35], [142, 40], [144, 44], [140, 42], [135, 36]],
  // Indonesia / SE Asia islands
  [[96, 5], [105, -6], [114, -8], [118, -8], [112, -5], [102, -1]],
  [[110, 1], [117, 6], [118, 0], [112, -2]],
  // Australia
  [[114, -22], [128, -14], [142, -12], [152, -26], [148, -38], [134, -34], [116, -34]],
  // New Zealand
  [[167, -46], [174, -40], [178, -36], [176, -42], [170, -46]],
];

function createGlobeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Calm cool sky-porcelain ocean gradient matching Adrita's minimalist palette.
    const ocean = ctx.createLinearGradient(0, 0, 0, height);
    ocean.addColorStop(0, "#eef3fb");
    ocean.addColorStop(0.5, "#e2ebf8");
    ocean.addColorStop(1, "#ebeef9");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, width, height);

    // Subtle latitude/longitude graticule lines.
    ctx.strokeStyle = "rgba(116, 102, 152, 0.14)";
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = ((90 - lat) / 180) * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let lon = -150; lon <= 180; lon += 30) {
      const x = ((lon + 180) / 360) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Muted lavender-slate continents with delicate plum borders.
    ctx.fillStyle = "#cfc5e3";
    ctx.strokeStyle = "rgba(92, 74, 134, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";

    for (const poly of CONTINENTS) {
      if (poly.length < 3) continue;
      ctx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const x = ((lon + 180) / 360) * width;
        const y = ((90 - lat) / 180) * height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Highlight soft lavender halos around visited destination clusters.
    for (const d of travelDestinations) {
      const x = ((d.lon + 180) / 360) * width;
      const y = ((90 - d.lat) / 180) * height;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 14);
      glow.addColorStop(0, "rgba(104, 78, 162, 0.4)");
      glow.addColorStop(1, "rgba(104, 78, 162, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/** Composite miniature 3D airplane (6 distinct parts with varied roughness/metalness). */
function createAirplaneModel(): THREE.Group {
  const plane = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.15,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x5c4688,
    roughness: 0.45,
    metalness: 0.5,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xd9d0ec,
    roughness: 0.38,
    metalness: 0.25,
  });

  // Fuselage pointing along +Z
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.09, 6, 10), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  plane.add(fuselage);

  // Nose cone accent
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.04, 8), accentMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.068;
  plane.add(nose);

  // Swept main wings
  const wingShape = new THREE.BoxGeometry(0.16, 0.008, 0.042);
  const wings = new THREE.Mesh(wingShape, wingMat);
  wings.position.set(0, 0.0, 0.004);
  plane.add(wings);

  // Wingtip accent pods
  const leftTip = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.018, 0.03), accentMat);
  leftTip.position.set(-0.082, 0.008, -0.002);
  plane.add(leftTip);
  const rightTip = leftTip.clone();
  rightTip.position.x = 0.082;
  plane.add(rightTip);

  // Vertical tail fin
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.042, 0.034), accentMat);
  fin.position.set(0, 0.022, -0.056);
  plane.add(fin);

  // Horizontal stabilizer
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.006, 0.024), wingMat);
  tailWing.position.set(0, 0.006, -0.058);
  plane.add(tailWing);

  plane.scale.setScalar(1.3);
  return plane;
}

// Wider per-pin label offsets so zoomed clusters (Europe & SE Asia) read clearly without overlap.
const LABEL_OFFSETS: Record<string, { dx: number; dy: number }> = {
  Switzerland: { dx: -52, dy: -22 },
  France: { dx: -50, dy: 10 },
  Germany: { dx: 24, dy: -32 },
  Italy: { dx: 38, dy: 2 },
  "Vatican City": { dx: 26, dy: 28 },
  Thailand: { dx: -44, dy: -24 },
  Malaysia: { dx: 30, dy: 0 },
  Singapore: { dx: 28, dy: 24 },
};

export function TravelGlobe3D() {
  const reduce = useReducedMotion() ?? false;
  const hostRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const mount = mountRef.current;
    if (!host || !mount) return;

    // Create a single WebGL context directly (avoid throwaway probe contexts or loseContext(),
    // which can trigger browser context-loss blocking).
    const canvas = document.createElement("canvas");
    const glOpts: WebGLContextAttributes = {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    };
    const gl = canvas.getContext("webgl2", glOpts);
    if (!gl) {
      setFallback(true);
      return;
    }

    // Detect software WebGL on the active context strictly for rendering cost / pacing.
    const isSoftwareGl = (() => {
      try {
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) ?? "");
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setFallback(true);
      return;
    }

    let disposed = false;
    let stopLoopRef: () => void = () => {};
    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (disposed) return;
      disposed = true;
      stopLoopRef();
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Mandatory studio environment map for crisp subtle specular sheen on pins and airplane.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Zoomed-in camera so destination pins read clearly across the tile.
    const width = Math.max(host.clientWidth, 180);
    const height = Math.max(host.clientHeight, 180);
    renderer.setSize(width, height);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 0.28, 3.78);
    camera.lookAt(0, 0, 0);

    // Balanced warm key + cool hemisphere fill + delicate rim light.
    const hemi = new THREE.HemisphereLight(0xf6f9ff, 0xddd4ee, 1.35);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.5);
    keyLight.position.set(4, 3.5, 4.5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xd8c8f5, 0.8);
    rimLight.position.set(-4, -1.5, -3);
    scene.add(rimLight);

    // Root globe group that spins smoothly and responds to pointer drag.
    const globeGroup = new THREE.Group();
    // Tilt slightly north and start facing Eurasia so both Europe and SE Asia appear quickly.
    globeGroup.rotation.x = THREE.MathUtils.degToRad(26);
    globeGroup.rotation.y = THREE.MathUtils.degToRad(-125);
    scene.add(globeGroup);

    const globeTexture = createGlobeTexture(renderer.capabilities.getMaxAnisotropy());
    const sphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 48, 36);
    const sphereMat = new THREE.MeshStandardMaterial({
      map: globeTexture,
      roughness: 0.72,
      metalness: 0.05,
    });
    const globeMesh = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(globeMesh);

    // Subtle soft atmospheric halo ring.
    const haloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.045, 36, 28);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xd8cef0,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(haloGeo, haloMat));

    // Destination pins & curved 3D flight arcs.
    const pinGeo = new THREE.SphereGeometry(0.036, 12, 10);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0x5c4688,
      roughness: 0.25,
      metalness: 0.45,
    });
    const pinPoints: THREE.Vector3[] = [];
    const pinAnchors: THREE.Object3D[] = [];

    for (const dest of travelDestinations) {
      const point = latLonToVec3(dest.lat, dest.lon, GLOBE_RADIUS + 0.018);
      pinPoints.push(point.clone());
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(point);
      globeGroup.add(pinMesh);
      pinAnchors.push(pinMesh);
    }

    const curves: THREE.QuadraticBezierCurve3[] = [];
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0x735ba5,
      transparent: true,
      opacity: 0.52,
    });
    const arcGeos: THREE.BufferGeometry[] = [];

    for (let i = 0; i < pinPoints.length; i += 1) {
      const start = pinPoints[i];
      const end = pinPoints[(i + 1) % pinPoints.length];
      if (!start || !end) continue;
      _vecA.copy(start).add(end).multiplyScalar(0.5);
      const dist = start.distanceTo(end);
      const lift = GLOBE_RADIUS + 0.12 + dist * 0.24;
      _vecA.normalize().multiplyScalar(lift);
      const curve = new THREE.QuadraticBezierCurve3(start.clone(), _vecA.clone(), end.clone());
      curves.push(curve);
      const tube = new THREE.TubeGeometry(curve, 32, 0.0085, 6, false);
      arcGeos.push(tube);
      globeGroup.add(new THREE.Mesh(tube, arcMat));
    }

    // Animated composite airplane flying sequentially along every route arc.
    const airplane = createAirplaneModel();
    globeGroup.add(airplane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interactive drag state (pauses auto-focus briefly while dragging).
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotX = globeGroup.rotation.x;
    let targetRotY = globeGroup.rotation.y;
    let manualUntil = 0;
    let inView = true;
    let frameId = 0;

    // Gentle auto-tour between Europe (-102°) and Southeast Asia (-188°) longitudes so both regions shine.
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      manualUntil = performance.now() + 4000;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.008;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.35, 1.05);
      manualUntil = performance.now() + 4000;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    host.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    let hostW = Math.max(host.clientWidth, 160);
    let hostH = Math.max(host.clientHeight, 160);
    let running = false;

    const scheduleNext = () => {
      if (disposed || reduce || !inView || document.hidden) {
        running = false;
        return;
      }
      running = true;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || running || !inView || document.hidden) return;
      running = true;
      clock.getDelta();
      frameId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      frameId = 0;
      running = false;
    };
    stopLoopRef = stopLoop;

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) {
          if (reduce) {
            renderer.render(scene, camera);
            updatePins(hostW, hostH);
          } else {
            startLoop();
          }
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(host);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (inView && !reduce) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const resizeObserver = new ResizeObserver(() => {
      hostW = Math.max(host.clientWidth, 160);
      hostH = Math.max(host.clientHeight, 160);
      camera.aspect = hostW / hostH;
      camera.updateProjectionMatrix();
      renderer.setSize(hostW, hostH);
      if (reduce && inView) {
        renderer.render(scene, camera);
        updatePins(hostW, hostH);
      }
    });
    resizeObserver.observe(host);

    // Pause cleanly on software WebGL via GPU fence sync + 80ms gap.
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === "function" ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const clock = new THREE.Clock();
    let elapsed = 0;

    const updatePins = (w: number, h: number) => {
      globeGroup.updateMatrixWorld();
      for (let i = 0; i < pinAnchors.length; i += 1) {
        const anchor = pinAnchors[i];
        const label = labelRefs.current[i];
        const dest = travelDestinations[i];
        if (!anchor || !label || !dest) continue;

        anchor.getWorldPosition(_worldPos);
        _worldNormal.copy(_worldPos).normalize();
        _camDir.copy(camera.position).sub(_worldPos).normalize();
        const dot = _worldNormal.dot(_camDir);

        // Hide labels smoothly on the far side of the sphere.
        if (dot < 0.2) {
          label.style.opacity = "0";
          continue;
        }

        _worldPos.project(camera);
        const offset = LABEL_OFFSETS[dest.name] ?? { dx: 0, dy: -12 };
        const px = (_worldPos.x * 0.5 + 0.5) * w + offset.dx;
        const py = (-_worldPos.y * 0.5 + 0.5) * h + offset.dy;
        label.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        label.style.opacity = dot > 0.34 ? "1" : "0.55";
      }
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);

      if (inView) {
        if (!reduce) {
          elapsed += dt;
          if (!dragging && performance.now() > manualUntil) {
            // Brisker sweep between Europe and Southeast Asia so all 8 pins come into view promptly.
            targetRotY = THREE.MathUtils.degToRad(-136) + Math.sin(elapsed * 0.5) * THREE.MathUtils.degToRad(62);
            targetRotX = THREE.MathUtils.degToRad(26) + Math.cos(elapsed * 0.34) * THREE.MathUtils.degToRad(11);
          }
        }

        globeGroup.rotation.x = THREE.MathUtils.damp(globeGroup.rotation.x, targetRotX, 4.5, dt);
        globeGroup.rotation.y = THREE.MathUtils.damp(globeGroup.rotation.y, targetRotY, 4.5, dt);

        // Advance airplane faster along sequential country-to-country arcs.
        if (curves.length > 0) {
          const legDuration = 1.45;
          const totalDuration = curves.length * legDuration;
          const phase = ((reduce ? 0.35 : elapsed) % totalDuration) / legDuration;
          const idx = Math.floor(phase) % curves.length;
          const t = phase - Math.floor(phase);
          const curve = curves[idx];
          if (curve) {
            curve.getPointAt(t, _pos);
            curve.getTangentAt(Math.min(t + 0.01, 1), _tangent);
            airplane.position.copy(_pos);

            // Orient nose along tangent and belly facing globe surface.
            _up.copy(_pos).normalize();
            _right.crossVectors(_up, _tangent).normalize();
            _vecB.crossVectors(_tangent, _right).normalize();
            _mat.makeBasis(_right, _vecB, _tangent);
            airplane.quaternion.setFromRotationMatrix(_mat);
          }
        }

        renderer.render(scene, camera);
        updatePins(hostW, hostH);
      }

      if (reduce) {
        running = false;
        return;
      }
      scheduleNext();
    };

    tick();

    return () => {
      disposed = true;
      stopLoop();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      observer.disconnect();
      resizeObserver.disconnect();
      sphereGeo.dispose();
      sphereMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      arcMat.dispose();
      arcGeos.forEach((g) => g.dispose());
      globeTexture.dispose();
      envTex.dispose();
      airplane.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material.dispose();
        }
      });
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [reduce]);

  if (fallback) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-2xl bg-sky-soft p-4 text-center">
        <div>
          <p className="font-display text-lg text-ink">8 countries</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {travelDestinations.map((d) => d.name).join(" · ")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="relative mx-auto aspect-square w-full max-w-[16.5rem] cursor-grab select-none overflow-hidden rounded-2xl active:cursor-grabbing"
      aria-label="Interactive 3D globe showing flights across Switzerland, France, Germany, Italy, Vatican City, Thailand, Malaysia, and Singapore"
    >
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Crisp static country pin overlays synced to 3D sphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {travelDestinations.map((dest, idx) => (
          <span
            key={dest.name}
            ref={(el) => {
              labelRefs.current[idx] = el;
            }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-md border border-primary/25 bg-card/95 px-1.5 py-0.5 font-mono text-[9px] font-medium leading-none text-ink shadow-xs transition-opacity duration-150"
          >
            {dest.name}
          </span>
        ))}
      </div>
    </div>
  );
}
