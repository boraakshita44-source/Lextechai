import React, { useMemo, useRef, useState, useEffect, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { HeroSceneFallback, HERO_DOC_CARDS as DOC_CARDS } from './HeroSceneFallback.jsx';

const LANG_SNIPPETS = [
  { text: 'English', pos: [-2.7, -0.1, -0.9] },
  { text: 'हिन्दी', pos: [2.65, 0.05, -0.8] },
  { text: '日本語', pos: [1.2, 1.55, -1.1] },
  { text: 'Deutsch', pos: [-1.25, 1.48, -1.0] },
  { text: 'Español', pos: [1.35, -1.55, -0.95] },
  { text: 'Français', pos: [-1.35, -1.55, -0.85] },
];

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function NetworkGlobe({ isMobile, reducedMotion }) {
  const groupRef = useRef();
  const particlesRef = useRef();

  const particleCount = isMobile ? 70 : 180;
  const particlePositions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const r = 2.4 + Math.random() * 2.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [particleCount]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.14;
      const targetX = state.pointer.y * 0.16;
      const targetZ = -state.pointer.x * 0.12;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.04);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, 0.04);
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.04;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 4, 4]} intensity={1.8} color="#c6f432" />
      <pointLight position={[-4, -3, -2]} intensity={0.8} color="#ffffff" />

      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.032}
          color="#c6f432"
          transparent
          opacity={0.55}
          sizeAttenuation
        />
      </points>

      <group ref={groupRef}>
        {/* Outer wireframe globe */}
        <mesh>
          <icosahedronGeometry args={[1.45, 2]} />
          <meshBasicMaterial
            color="#c6f432"
            wireframe
            transparent
            opacity={0.34}
          />
        </mesh>

        {/* Inner subtle white network lattice */}
        <mesh rotation={[0.4, 0.8, 0]}>
          <icosahedronGeometry args={[1.15, 1]} />
          <meshBasicMaterial
            color="#ffffff"
            wireframe
            transparent
            opacity={0.14}
          />
        </mesh>

        {/* Dark obsidian core */}
        <mesh>
          <sphereGeometry args={[0.92, 32, 32]} />
          <meshStandardMaterial
            color="#0b0b0c"
            roughness={0.35}
            metalness={0.7}
            emissive="#c6f432"
            emissiveIntensity={0.08}
          />
        </mesh>

        {/* Orbital rings */}
        <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
          <torusGeometry args={[2.05, 0.008, 12, 96]} />
          <meshBasicMaterial color="#c6f432" transparent opacity={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.4, 0.2]}>
          <torusGeometry args={[2.35, 0.006, 12, 96]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.16} />
        </mesh>

        {/* Orbiting Glass Document Cards */}
        {DOC_CARDS.map((card, idx) => (
          <Float
            key={card.label}
            speed={reducedMotion ? 0 : 1.3 + idx * 0.15}
            rotationIntensity={0}
            floatIntensity={reducedMotion ? 0 : 0.35}
          >
            <group position={card.pos}>
              <Html center distanceFactor={6.5} zIndexRange={[10, 0]}>
                <div className="three-doc-card">
                  <span className="three-doc-tag">{card.tag}</span>
                  <span className="three-doc-label">{card.label}</span>
                </div>
              </Html>
            </group>
          </Float>
        ))}

        {/* Drifting Multilingual Snippets */}
        {!isMobile &&
          LANG_SNIPPETS.map((snippet, idx) => (
            <Float
              key={snippet.text}
              speed={reducedMotion ? 0 : 1.0 + idx * 0.12}
              rotationIntensity={0}
              floatIntensity={reducedMotion ? 0 : 0.45}
            >
              <group position={snippet.pos}>
                <Html center distanceFactor={7.5} zIndexRange={[5, 0]}>
                  <div className="three-lang-chip">{snippet.text}</div>
                </Html>
              </group>
            </Float>
          ))}
      </group>
    </>
  );
}

export default function HeroScene3D() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 768px)');
    setReducedMotion(mqMotion.matches);
    setIsMobile(mqMobile.matches);

    const onMotionChange = (e) => setReducedMotion(e.matches);
    const onMobileChange = (e) => setIsMobile(e.matches);
    mqMotion.addEventListener('change', onMotionChange);
    mqMobile.addEventListener('change', onMobileChange);

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    return () => {
      mqMotion.removeEventListener('change', onMotionChange);
      mqMobile.removeEventListener('change', onMobileChange);
    };
  }, []);

  if (reducedMotion || !webglSupported) {
    return <HeroSceneFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<HeroSceneFallback />}>
      <div className="hero-3d-canvas-wrap" aria-hidden="true">
        <div className="hero-3d-glow" />
        <Canvas
          camera={{ position: [0, 0, 5.6], fov: 44 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <NetworkGlobe isMobile={isMobile} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
