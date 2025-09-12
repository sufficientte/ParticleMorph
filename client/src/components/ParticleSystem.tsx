import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useParticleAnimation } from '../hooks/useParticleAnimation';

const PARTICLE_COUNT = 2500; // Ultra-small particles for detailed morphing

export default function ParticleSystem() {
  const particlesRef = useRef<THREE.Points>(null);
  const { targetPositions, currentShape } = useParticleAnimation();

  // Create particle geometry and material
  const { positions, colors, geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    // Initialize random positions
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      // Cyan to blue gradient colors
      const hue = 0.5 + Math.random() * 0.2; // Cyan to blue range
      const saturation = 0.7 + Math.random() * 0.3;
      const lightness = 0.5 + Math.random() * 0.4;
      
      const color = new THREE.Color().setHSL(hue, saturation, lightness);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 1.2, // Ultra-small particles
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    });

    return { positions, colors, geometry, material };
  }, []);

  // Animation frame loop
  useFrame((state) => {
    if (!particlesRef.current || !targetPositions.length) return;

    const time = state.clock.getElapsedTime();
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const currentPositions = positions.slice();

    // Animate towards target positions with smooth easing
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      if (targetPositions[i3] !== undefined) {
        // Smooth interpolation with turbulence
        const lerpFactor = 0.02;
        const turbulence = Math.sin(time * 2 + i * 0.01) * 0.5;
        
        positions[i3] += (targetPositions[i3] - positions[i3]) * lerpFactor;
        positions[i3 + 1] += (targetPositions[i3 + 1] - positions[i3 + 1]) * lerpFactor;
        positions[i3 + 2] += (targetPositions[i3 + 2] - positions[i3 + 2]) * lerpFactor;
        
        // Add subtle turbulence
        positions[i3] += turbulence * 0.1;
        positions[i3 + 1] += Math.cos(time * 1.5 + i * 0.02) * 0.1;
        positions[i3 + 2] += Math.sin(time * 3 + i * 0.005) * 0.2;
      }
    }

    // Gentle rotation
    particlesRef.current.rotation.y = time * 0.05;
    particlesRef.current.rotation.x = Math.sin(time * 0.2) * 0.05;

    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={particlesRef} geometry={geometry} material={material} />
  );
}
