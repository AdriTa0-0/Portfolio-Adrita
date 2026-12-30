import { Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

// Material colours for the 3D objects (three.js cannot read CSS tokens).
const PALETTE = {
  lavender: "#c9b8ee",
  lavenderDeep: "#9d86d6",
  sky: "#b5d6f2",
  white: "#f7f5fc",
  grey: "#dfe2ec",
};

function Pawn() {
  const geometry = useMemo(() => {
    const profile: Array<[number, number]> = [
      [0, 0], [0.62, 0], [0.66, 0.08], [0.6, 0.2], [0.4, 0.3], [0.3, 0.55], [0.24, 0.95],
      [0.36, 1.02], [0.36, 1.1], [0.2, 1.16], [0.3, 1.3], [0.34, 1.46], [0.28, 1.64], [0.14, 1.76], [0, 1.8],
    ];
    return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  }, []);
  return (
    <mesh geometry={geometry} position={[0, -0.9, 0]}>
      <meshStandardMaterial color={PALETTE.white} roughness={0.35} />
    </mesh>
  );
}

function PaperPlane() {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const nose = [0, 0, 1.1];
    const left = [-0.85, 0.08, -0.8];
    const right = [0.85, 0.08, -0.8];
    const top = [0, 0.08, -0.8];
    const keel = [0, -0.32, -0.8];
    const tris = [nose, left, top, nose, top, right, nose, top, keel];
    g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={PALETTE.sky} roughness={0.6} side={THREE.DoubleSide} flatShading />
    </mesh>
  );
}

function Planet() {
  return (
    <group rotation={[0.5, 0, 0.3]}>
      <mesh>
        <sphereGeometry args={[0.8, 40, 40]} />
        <meshStandardMaterial color={PALETTE.lavender} roughness={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.035, 12, 80]} />
        <meshStandardMaterial color={PALETTE.white} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Rig({ reduce, onReady }: { reduce: boolean; onReady: () => void }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const ready = useRef(false);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    const g = group.current;
    if (!g || reduce) return;
    const ease = 1 - Math.exp(-Math.min(delta, 0.05) * 2.5);
    g.rotation.y += (pointer.current.x * 0.18 - g.rotation.y) * ease;
    g.rotation.x += (pointer.current.y * 0.1 - g.rotation.x) * ease;
    g.position.x += (pointer.current.x * 0.25 - g.position.x) * ease;
  });

  const speed = reduce ? 0 : 1;
  return (
    <group ref={group}>
      <Float speed={1.1 * speed} rotationIntensity={0.5} floatIntensity={1.2} position={[4.6, 2.2, -1]}>
        <Planet />
      </Float>
      <Float speed={1.4 * speed} rotationIntensity={0.7} floatIntensity={1.4} position={[-6.6, 2.9, -2.5]} rotation={[0.2, 0.3, -0.25]}>
        <Pawn />
      </Float>
      <Float speed={1.8 * speed} rotationIntensity={0.9} floatIntensity={1.6} position={[0.2, 3.1, -2]} rotation={[0.4, -0.9, 0.3]}>
        <PaperPlane />
      </Float>
      <Float speed={1.2 * speed} rotationIntensity={1} floatIntensity={1.2} position={[5.2, -2.1, 0]} rotation={[0.5, 0.6, 0.1]}>
        <RoundedBox args={[1, 1, 1]} radius={0.22} smoothness={5}>
          <meshStandardMaterial color={PALETTE.sky} roughness={0.4} />
        </RoundedBox>
      </Float>
      <Float speed={1 * speed} rotationIntensity={1.2} floatIntensity={1} position={[0.6, -3.2, -1.5]} rotation={[1, 0.4, 0]}>
        <mesh>
          <torusGeometry args={[0.55, 0.2, 24, 60]} />
          <meshStandardMaterial color={PALETTE.lavenderDeep} roughness={0.45} />
        </mesh>
      </Float>
      <Float speed={1.5 * speed} floatIntensity={1.4} position={[-6.9, -2.6, -2.5]}>
        <mesh>
          <icosahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color={PALETTE.grey} roughness={0.5} flatShading />
        </mesh>
      </Float>
      <Float speed={1.3 * speed} floatIntensity={1} position={[2.2, 3.1, -3]}>
        <mesh>
          <sphereGeometry args={[0.22, 24, 24]} />
          <meshStandardMaterial color={PALETTE.white} roughness={0.3} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene({ active, reduce }: { active: boolean; reduce: boolean }) {
  const [ready, setReady] = useState(false);
  return (
    <div
      className="size-full transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
      {...(ready ? { "data-scene-ready": "" } : {})}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 10], fov: 38 }}
        frameloop={reduce ? "demand" : active ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        style={{ pointerEvents: "none" }}
      >
        {/* Lit by local light formers only: no network fetch, no extra ambient light. */}
        <Environment resolution={64}>
          <Lightformer intensity={2.2} color="#ffffff" position={[0, 6, 2]} scale={[12, 12, 1]} />
          <Lightformer intensity={1.4} color="#cfe3ff" position={[-7, 1, 2]} rotation-y={Math.PI / 2} scale={[14, 6, 1]} />
          <Lightformer intensity={1.2} color="#e3d6ff" position={[7, -1, 2]} rotation-y={-Math.PI / 2} scale={[14, 6, 1]} />
        </Environment>
        <directionalLight position={[4, 6, 6]} intensity={1.1} />
        <Rig reduce={reduce} onReady={() => setReady(true)} />
      </Canvas>
    </div>
  );
}
