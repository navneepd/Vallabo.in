import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Flavour, ScoopFleckType } from '../data/vallabo';

export interface CupScene3DScoop {
  instanceId: number;
  flavour: Flavour;
}

export interface CupScene3DProps {
  scoops: CupScene3DScoop[];
  prefersReducedMotion: boolean;
}

const SCOOP_RADIUS = 0.56;
const STACK_Y_POSITIONS = [-0.04, 0.56, 1.16];

/**
 * Deterministic multi-frequency trig displacement for hand-scooped ice cream.
 */
function sampleScoopDisplacement(
  nx: number,
  ny: number,
  nz: number,
  seed: number
): number {
  const s = seed * 1.731;
  const f1 = Math.sin(nx * 5.2 + s) * Math.cos(ny * 4.8 - s * 0.7) * Math.sin(nz * 5.5 + s * 0.4);
  const f2 = Math.sin(nx * 10.4 - s * 1.3 + nz * 8.1) * 0.45;
  const f3 = Math.cos(ny * 13.7 + nx * 9.3 + s * 2.1) * 0.22;
  return (f1 + f2 + f3) * 0.048;
}

/**
 * Evaluates a displaced point on the scoop surface for both vertex generation
 * and deterministic fleck placement.
 */
function evaluateScoopPoint(
  nx: number,
  ny: number,
  nz: number,
  radius: number,
  seed: number
): THREE.Vector3 {
  const disp = sampleScoopDisplacement(nx, ny, nz, seed);
  let r = radius + disp;

  let x = nx * r;
  let y = ny * r;
  let z = nz * r;

  // Ragged bottom edge: flare outward and crinkle lower rim vertices
  if (ny < -0.22) {
    const t = Math.min(1, (-ny - 0.22) / 0.78);
    const theta = Math.atan2(z, x);
    const crinkle =
      0.042 * Math.sin(theta * 9 + seed * 1.9) +
      0.024 * Math.cos(theta * 15 - seed * 2.7);
    const flare = 1 + 0.17 * Math.pow(t, 1.25) + crinkle;
    x *= flare;
    z *= flare;
    y += crinkle * 0.35;
  }

  // Slightly flatten the very bottom so scoops seat naturally on the cup/lower scoop
  if (y < -radius * 0.62) {
    y = -radius * 0.62 + (y + radius * 0.62) * 0.35;
  }

  return new THREE.Vector3(x, y, z);
}

/**
 * Builds an irregular hand-scooped sphere geometry with a ragged bottom collar.
 */
function createScoopGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(SCOOP_RADIUS, 48, 36);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const len = v.length() || 1;
    const nx = v.x / len;
    const ny = v.y / len;
    const nz = v.z / len;

    const displaced = evaluateScoopPoint(nx, ny, nz, SCOOP_RADIUS, seed);
    pos.setXYZ(i, displaced.x, displaced.y, displaced.z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a procedural Vallabo branded paper cup texture (Royal Blue & Warm Cream).
 */
function createCupTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm cream base
    ctx.fillStyle = '#FDF8EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle vertical cream stripes
    ctx.fillStyle = '#F7EEDB';
    for (let x = 0; x < canvas.width; x += 48) {
      ctx.fillRect(x, 0, 20, canvas.height);
    }

    // Royal blue top & bottom bands
    ctx.fillStyle = '#1738B8';
    ctx.fillRect(0, 0, canvas.width, 46);
    ctx.fillRect(0, canvas.height - 64, canvas.width, 64);

    // Thin accent stripe
    ctx.fillStyle = '#2E52D9';
    ctx.fillRect(0, 56, canvas.width, 8);

    // Center badge & VALLABO wordmark (repeated front/back so rotation always looks crisp)
    const centers = [canvas.width * 0.25, canvas.width * 0.75];
    for (const cx of centers) {
      ctx.save();
      ctx.translate(cx, canvas.height * 0.48);

      // Pill badge
      ctx.fillStyle = '#1738B8';
      ctx.beginPath();
      ctx.roundRect(-150, -56, 300, 112, 28);
      ctx.fill();

      // Wordmark
      ctx.fillStyle = '#FDF8EE';
      ctx.font = 'bold 56px "Fredoka", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VALLABO', 0, -8);

      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#DCE4FF';
      ctx.fillText('GUWAHATI', 0, 30);
      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a procedural micro-bump texture for creamy ice cream surface detail.
 */
function createScoopBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    let s = 17;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 2 + rand() * 10;
      const shade = Math.floor(100 + rand() * 65);
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.25)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

function getFleckGeometry(fleckType: ScoopFleckType): THREE.BufferGeometry {
  switch (fleckType) {
    case 'shards':
      return new THREE.BoxGeometry(1.4, 0.35, 1.1);
    case 'nibs':
    case 'crumble':
      return new THREE.DodecahedronGeometry(0.75, 0);
    case 'swirl':
      return new THREE.SphereGeometry(0.9, 8, 6);
    case 'seeds':
    case 'specks':
    default:
      return new THREE.SphereGeometry(0.65, 8, 6);
  }
}

interface ScoopFleckLayerProps {
  flavour: Flavour;
  seed: number;
}

const ScoopFleckLayer: React.FC<ScoopFleckLayerProps> = ({ flavour, seed }) => {
  const { fleckType, fleckColor, fleckColor2, fleckSize, fleckCount } =
    flavour.scoopVisual;

  const meshRef = useRef<THREE.InstancedMesh>(null);

  const fleckGeo = useMemo(() => getFleckGeometry(fleckType), [fleckType]);

  useEffect(() => {
    return () => fleckGeo.dispose();
  }, [fleckGeo]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || fleckType === 'none' || fleckCount <= 0) return;

    const dummy = new THREE.Object3D();
    const c1 = new THREE.Color(fleckColor);
    const c2 = new THREE.Color(fleckColor2 || fleckColor);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < fleckCount; i++) {
      // Distribute across upper & middle scoop surface (avoid bottom hidden underside)
      const t = (i + 0.5) / fleckCount;
      const ny = 0.92 - t * 1.18; // +0.92 down to -0.26
      const radial = Math.sqrt(Math.max(0.01, 1 - ny * ny));
      const theta = i * goldenAngle + seed * 1.37;
      const nx = radial * Math.cos(theta);
      const nz = radial * Math.sin(theta);

      const surfacePos = evaluateScoopPoint(nx, ny, nz, SCOOP_RADIUS, seed);
      dummy.position.copy(surfacePos);
      // Embed slightly into the surface so flecks never float
      dummy.position.multiplyScalar(0.985);

      const scaleJitter = 0.78 + ((i * 37 + seed * 13) % 10) * 0.045;
      const s = fleckSize * scaleJitter;
      if (fleckType === 'swirl') {
        dummy.scale.set(s * 2.1, s * 0.65, s * 1.1);
      } else {
        dummy.scale.set(s, s, s);
      }

      dummy.lookAt(surfacePos.clone().multiplyScalar(2));
      dummy.rotateZ(((i * 53 + seed) % 360) * (Math.PI / 180));
      dummy.updateMatrix();

      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, i % 3 === 1 && fleckColor2 ? c2 : c1);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [fleckType, fleckColor, fleckColor2, fleckSize, fleckCount, seed]);

  if (fleckType === 'none' || fleckCount <= 0) {
    return null;
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[fleckGeo, undefined, fleckCount]}
      castShadow={false}
      receiveShadow
    >
      <meshStandardMaterial roughness={0.55} metalness={0.05} />
    </instancedMesh>
  );
};

interface ScoopMeshProps {
  scoop: CupScene3DScoop;
  stackIndex: number;
  bumpTexture: THREE.CanvasTexture;
  prefersReducedMotion: boolean;
}

const ScoopMesh: React.FC<ScoopMeshProps> = ({
  scoop,
  stackIndex,
  bumpTexture,
  prefersReducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetY = STACK_Y_POSITIONS[stackIndex] ?? 1.16;

  const animState = useRef({
    y: prefersReducedMotion ? targetY : targetY + 1.45,
    vy: 0,
    settled: prefersReducedMotion,
  });

  const geometry = useMemo(
    () => createScoopGeometry(scoop.instanceId),
    [scoop.instanceId]
  );

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useEffect(() => {
    if (prefersReducedMotion) {
      animState.current = { y: targetY, vy: 0, settled: true };
      if (groupRef.current) {
        groupRef.current.position.y = targetY;
        groupRef.current.scale.set(1, 1, 1);
      }
    } else {
      animState.current.settled = false;
    }
  }, [targetY, prefersReducedMotion]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const state = animState.current;
    if (prefersReducedMotion || state.settled) {
      group.position.y = targetY;
      group.scale.set(1, 1, 1);
      return;
    }

    const dt = Math.min(delta, 0.05);
    const stiffness = 190;
    const damping = 16;
    const force = (targetY - state.y) * stiffness;
    state.vy = (state.vy + force * dt) * Math.exp(-damping * dt);
    state.y += state.vy * dt;

    if (Math.abs(targetY - state.y) < 0.002 && Math.abs(state.vy) < 0.01) {
      state.y = targetY;
      state.vy = 0;
      state.settled = true;
    }

    group.position.y = state.y;

    // Subtle squash & stretch during drop-in
    const stretch = THREE.MathUtils.clamp(state.vy * 0.035, -0.08, 0.1);
    group.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
  });

  return (
    <group
      ref={groupRef}
      position={[0, prefersReducedMotion ? targetY : targetY + 1.45, 0]}
    >
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={scoop.flavour.color}
          roughness={0.48}
          metalness={0.02}
          clearcoat={0.18}
          clearcoatRoughness={0.42}
          sheen={0.35}
          sheenRoughness={0.6}
          sheenColor="#FFFFFF"
          bumpMap={bumpTexture}
          bumpScale={0.014}
        />
      </mesh>
      <ScoopFleckLayer flavour={scoop.flavour} seed={scoop.instanceId} />
    </group>
  );
};

interface CupAssemblyProps {
  scoops: CupScene3DScoop[];
  prefersReducedMotion: boolean;
}

const CupAssembly: React.FC<CupAssemblyProps> = ({
  scoops,
  prefersReducedMotion,
}) => {
  const cupTexture = useMemo(() => createCupTexture(), []);
  const bumpTexture = useMemo(() => createScoopBumpTexture(), []);

  useEffect(() => {
    return () => {
      cupTexture.dispose();
      bumpTexture.dispose();
    };
  }, [cupTexture, bumpTexture]);

  return (
    <group position={[0, -0.15, 0]}>
      {/* Vallabo Paper Cup Body (rotated so VALLABO wordmark faces +Z front camera) */}
      <mesh
        position={[0, -0.78, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.64, 0.48, 1.08, 48, 1, false]} />
        <meshStandardMaterial
          map={cupTexture}
          roughness={0.58}
          metalness={0.02}
        />
      </mesh>

      {/* Rolled Cream Rim */}
      <mesh
        position={[0, -0.24, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <torusGeometry args={[0.645, 0.036, 16, 48]} />
        <meshStandardMaterial color="#FDF8EE" roughness={0.42} metalness={0.02} />
      </mesh>

      {/* Inner Cup Liner */}
      <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.61, 36]} />
        <meshStandardMaterial color="#F3E8D2" roughness={0.8} />
      </mesh>

      {/* Stacked Scoops */}
      {scoops.map((scoop, idx) => (
        <ScoopMesh
          key={scoop.instanceId}
          scoop={scoop}
          stackIndex={idx}
          bumpTexture={bumpTexture}
          prefersReducedMotion={prefersReducedMotion}
        />
      ))}
    </group>
  );
};

/**
 * Re-asserts `touch-action: pan-y` on the WebGL canvas after OrbitControls mounts
 * so vertical page swipes over the 3D cup still scroll the page on mobile.
 */
const TouchActionGuard: React.FC = () => {
  const { gl } = useThree();

  useEffect(() => {
    gl.domElement.style.touchAction = 'pan-y';
  }, [gl]);

  return null;
};

export const CupScene3D: React.FC<CupScene3DProps> = ({
  scoops,
  prefersReducedMotion,
}) => {
  return (
    <div
      className="h-full w-full [&_canvas]:!touch-pan-y"
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 3D ice cream cup — drag to rotate"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.28, 4.85], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = 'pan-y';
        }}
      >
        <ambientLight intensity={0.68} />
        <hemisphereLight args={['#FFFDF9', '#D6E0FF', 0.55]} />
        <directionalLight
          position={[3.5, 5.5, 4]}
          intensity={1.35}
          color="#FFF6E8"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-3.5, 2.5, -2]}
          intensity={0.45}
          color="#DCE8FF"
        />
        <pointLight position={[0, 3, -3.5]} intensity={0.4} color="#FDF8EE" />

        <CupAssembly scoops={scoops} prefersReducedMotion={prefersReducedMotion} />

        <ContactShadows
          position={[0, -1.48, 0]}
          opacity={0.42}
          scale={4.5}
          blur={2.2}
          far={2.6}
          color="#10205C"
        />

        <OrbitControls
          target={[0, 0.02, 0]}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.58}
          rotateSpeed={0.75}
        />
        <TouchActionGuard />
      </Canvas>
    </div>
  );
};

export default CupScene3D;
