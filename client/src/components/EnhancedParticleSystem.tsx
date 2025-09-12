import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useParticleAnimation } from '../hooks/useParticleAnimation';

const PARTICLE_COUNT = 2500; // Ultra-small particles for detailed morphing
const TRAIL_LENGTH = 8; // Number of trail positions to store

export default function EnhancedParticleSystem() {
  const particlesRef = useRef<THREE.Points>(null);
  const trailsRef = useRef<THREE.Points[]>([]);
  const { targetPositions, currentShape } = useParticleAnimation();
  const [previousPositions, setPreviousPositions] = useState<Float32Array[]>([]);
  
  // Audio context for sound effects
  const audioContextRef = useRef<AudioContext | null>(null);
  const [audioBuffers, setAudioBuffers] = useState<{ [key: string]: AudioBuffer }>({});
  
  // Initialize audio
  useEffect(() => {
    const initAudio = async () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Load sound files
        const soundFiles = {
          morph: '/sounds/success.mp3',
          ambient: '/sounds/background.mp3'
        };
        
        const buffers: { [key: string]: AudioBuffer } = {};
        
        for (const [name, url] of Object.entries(soundFiles)) {
          try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await audioContextRef.current!.decodeAudioData(arrayBuffer);
            buffers[name] = audioBuffer;
          } catch (error) {
            console.warn(`Failed to load sound: ${url}`, error);
          }
        }
        
        setAudioBuffers(buffers);
      } catch (error) {
        console.warn('Audio initialization failed:', error);
      }
    };
    
    initAudio();
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);
  
  // Play sound effect
  const playSound = (soundName: string, volume = 0.3) => {
    if (audioContextRef.current && audioBuffers[soundName]) {
      try {
        const source = audioContextRef.current.createBufferSource();
        const gainNode = audioContextRef.current.createGain();
        
        source.buffer = audioBuffers[soundName];
        gainNode.gain.value = volume;
        
        source.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        
        source.start();
      } catch (error) {
        console.warn('Failed to play sound:', error);
      }
    }
  };
  
  // Detect shape changes for sound effects
  const previousShapeRef = useRef(currentShape);
  useEffect(() => {
    if (previousShapeRef.current !== currentShape && previousShapeRef.current !== '') {
      playSound('morph', 0.2);
    }
    previousShapeRef.current = currentShape;
  }, [currentShape]);

  // Create particle geometry and materials
  const { positions, colors, geometry, material, trailMaterials } = useMemo(() => {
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
    
    // Create trail materials with decreasing opacity
    const trailMaterials = [];
    for (let i = 0; i < TRAIL_LENGTH; i++) {
      const opacity = (1 - i / TRAIL_LENGTH) * 0.4;
      const size = 1.2 * (1 - i / TRAIL_LENGTH * 0.5);
      
      trailMaterials.push(new THREE.PointsMaterial({
        size: size,
        vertexColors: true,
        transparent: true,
        opacity: opacity,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: false,
      }));
    }

    return { positions, colors, geometry, material, trailMaterials };
  }, []);

  // Animation frame loop with trails and physics
  useFrame((state) => {
    if (!particlesRef.current || !targetPositions.length) return;

    const time = state.clock.getElapsedTime();
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const currentPositions = new Float32Array(positions);

    // Enhanced physics simulation
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      if (targetPositions[i3] !== undefined) {
        // Calculate distance to target for dynamic lerp factor
        const dx = targetPositions[i3] - positions[i3];
        const dy = targetPositions[i3 + 1] - positions[i3 + 1];
        const dz = targetPositions[i3 + 2] - positions[i3 + 2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        // Dynamic lerp factor based on distance
        const baseLerpFactor = 0.02;
        const dynamicLerpFactor = baseLerpFactor + (distance * 0.001);
        const maxLerpFactor = 0.08;
        const lerpFactor = Math.min(dynamicLerpFactor, maxLerpFactor);
        
        // Enhanced turbulence with multiple frequencies
        const turbulence1 = Math.sin(time * 2 + i * 0.01) * 0.3;
        const turbulence2 = Math.cos(time * 3.7 + i * 0.007) * 0.2;
        const turbulence3 = Math.sin(time * 1.3 + i * 0.015) * 0.15;
        
        // Apply physics-based movement
        const velocity = {
          x: dx * lerpFactor,
          y: dy * lerpFactor,
          z: dz * lerpFactor
        };
        
        // Add realistic inertia and spring-like behavior
        const springForce = 0.8;
        const damping = 0.95;
        
        positions[i3] += velocity.x * springForce + turbulence1 * 0.1;
        positions[i3 + 1] += velocity.y * springForce + turbulence2 * 0.1;
        positions[i3 + 2] += velocity.z * springForce + turbulence3 * 0.1;
        
        // Apply damping for realistic movement
        positions[i3] *= damping;
        positions[i3 + 1] *= damping;
        positions[i3 + 2] *= damping;
      }
    }
    
    // Update trail history
    setPreviousPositions(prev => {
      const newHistory = [currentPositions, ...prev.slice(0, TRAIL_LENGTH - 1)];
      return newHistory;
    });

    // Enhanced rotation with multiple axes
    particlesRef.current.rotation.y = time * 0.03 + Math.sin(time * 0.5) * 0.02;
    particlesRef.current.rotation.x = Math.sin(time * 0.2) * 0.04;
    particlesRef.current.rotation.z = Math.cos(time * 0.15) * 0.01;

    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <>
      {/* Main particle system */}
      <points ref={particlesRef} geometry={geometry} material={material} />
      
      {/* Particle trails for motion blur effect */}
      {previousPositions.map((trailPositions, index) => {
        if (!trailPositions || index >= TRAIL_LENGTH) return null;
        
        const trailGeometry = new THREE.BufferGeometry();
        trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
        trailGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        return (
          <points
            key={`trail-${index}`}
            geometry={trailGeometry}
            material={trailMaterials[index]}
          />
        );
      })}
    </>
  );
}