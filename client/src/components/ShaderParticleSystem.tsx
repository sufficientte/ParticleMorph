import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useParticleAnimation } from '../hooks/useParticleAnimation';
import { 
  generateEnhancedLogoShape, 
  generateEnhancedPlaneShape, 
  generateEnhancedSatelliteShape, 
  generateEnhancedDashboardShape,
  generateIntermediateTransition 
} from '../utils/enhancedShapeGenerators';

const PARTICLE_COUNT = 3000; // Increased for more detail
const TRAIL_LENGTH = 6;

// Custom shader material
const createCustomShaderMaterial = () => {
  const vertexShader = `
    attribute float size;
    attribute vec3 customColor;
    varying vec3 vColor;
    uniform float time;

    void main() {
        vColor = customColor;
        
        // Add subtle vertex animation
        vec3 pos = position;
        pos.x += sin(time * 2.0 + position.y * 0.01) * 0.5;
        pos.y += cos(time * 1.5 + position.x * 0.01) * 0.3;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // Dynamic size based on distance and time
        float dynamicSize = size * (300.0 / -mvPosition.z);
        dynamicSize *= (1.0 + sin(time * 4.0 + length(position) * 0.1) * 0.2);
        
        gl_PointSize = dynamicSize;
        gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform float time;
    varying vec3 vColor;

    void main() {
        float r = 0.0;
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        r = dot(cxy, cxy);
        
        if (r > 1.0) {
            discard;
        }
        
        // Create glowing effect with multiple layers
        float innerGlow = 1.0 - smoothstep(0.0, 0.4, r);
        float outerGlow = 1.0 - smoothstep(0.4, 1.0, r);
        float alpha = innerGlow * 0.8 + outerGlow * 0.3;
        
        // Add pulsing effect
        float pulse = sin(time * 3.0) * 0.2 + 0.8;
        alpha *= pulse;
        
        // Enhanced color mixing with bloom effect
        vec3 finalColor = vColor * (1.0 + innerGlow * 0.8);
        finalColor += vec3(0.1, 0.2, 0.4) * outerGlow; // Subtle blue glow
        
        gl_FragColor = vec4(finalColor, alpha);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0.0 }
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
};

export default function ShaderParticleSystem() {
  const particlesRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const { targetPositions, currentShape } = useParticleAnimation();
  const [previousPositions, setPreviousPositions] = useState<Float32Array[]>([]);
  
  // Enhanced audio system
  const audioContextRef = useRef<AudioContext | null>(null);
  const [audioBuffers, setAudioBuffers] = useState<{ [key: string]: AudioBuffer }>({});
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  // Initialize enhanced audio
  useEffect(() => {
    const initAudio = async () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        const soundFiles = {
          morph: '/sounds/success.mp3',
          ambient: '/sounds/background.mp3',
          transition: '/sounds/hit.mp3'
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
        
        // Start ambient background
        if (buffers.ambient && audioContextRef.current) {
          const playAmbient = () => {
            if (ambientSourceRef.current) {
              ambientSourceRef.current.stop();
            }
            
            const source = audioContextRef.current!.createBufferSource();
            const gainNode = audioContextRef.current!.createGain();
            
            source.buffer = buffers.ambient;
            source.loop = true;
            gainNode.gain.value = 0.1;
            
            source.connect(gainNode);
            gainNode.connect(audioContextRef.current!.destination);
            
            source.start();
            ambientSourceRef.current = source;
          };
          
          // Start ambient after user interaction
          document.addEventListener('click', playAmbient, { once: true });
        }
      } catch (error) {
        console.warn('Audio initialization failed:', error);
      }
    };
    
    initAudio();
    
    return () => {
      if (ambientSourceRef.current) {
        ambientSourceRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);
  
  // Enhanced sound effects
  const playSound = (soundName: string, volume = 0.3, pitch = 1.0) => {
    if (audioContextRef.current && audioBuffers[soundName]) {
      try {
        const source = audioContextRef.current.createBufferSource();
        const gainNode = audioContextRef.current.createGain();
        
        source.buffer = audioBuffers[soundName];
        source.playbackRate.value = pitch;
        gainNode.gain.value = volume;
        
        source.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        
        source.start();
      } catch (error) {
        console.warn('Failed to play sound:', error);
      }
    }
  };
  
  // Enhanced shape change detection
  const previousShapeRef = useRef(currentShape);
  useEffect(() => {
    if (previousShapeRef.current !== currentShape && previousShapeRef.current !== '') {
      // Play different sounds for different transitions
      const transitions = {
        'logo-plane': { sound: 'morph', pitch: 1.2 },
        'plane-satellite': { sound: 'transition', pitch: 1.0 },
        'satellite-dashboard': { sound: 'morph', pitch: 0.8 },
        'dashboard-logo': { sound: 'transition', pitch: 1.1 }
      };
      
      const transitionKey = `${previousShapeRef.current}-${currentShape}` as keyof typeof transitions;
      const transition = transitions[transitionKey] || { sound: 'morph', pitch: 1.0 };
      
      playSound(transition.sound, 0.3, transition.pitch);
    }
    previousShapeRef.current = currentShape;
  }, [currentShape]);

  // Create enhanced particle system
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);

    // Initialize with enhanced distribution
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      // Enhanced color palette with more variation
      const hue = 0.45 + Math.random() * 0.3; // Cyan to blue-purple range
      const saturation = 0.6 + Math.random() * 0.4;
      const lightness = 0.4 + Math.random() * 0.5;
      
      const color = new THREE.Color().setHSL(hue, saturation, lightness);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      // Variable particle sizes
      sizes[i] = 0.8 + Math.random() * 1.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('customColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = createCustomShaderMaterial();
    materialRef.current = material;

    return { geometry, material };
  }, []);

  // Enhanced animation with complex physics
  useFrame((state) => {
    if (!particlesRef.current || !targetPositions.length) return;

    const time = state.clock.getElapsedTime();
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const colors = particlesRef.current.geometry.attributes.customColor.array as Float32Array;
    const sizes = particlesRef.current.geometry.attributes.size.array as Float32Array;
    const currentPositions = new Float32Array(positions);

    // Update shader time uniform
    if (materialRef.current) {
      materialRef.current.uniforms.time.value = time;
    }

    // Advanced particle physics
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      if (targetPositions[i3] !== undefined) {
        // Calculate multiple forces
        const dx = targetPositions[i3] - positions[i3];
        const dy = targetPositions[i3 + 1] - positions[i3 + 1];
        const dz = targetPositions[i3 + 2] - positions[i3 + 2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        // Dynamic attraction force
        const baseLerpFactor = 0.015;
        const distanceFactor = Math.min(distance * 0.002, 0.1);
        const lerpFactor = baseLerpFactor + distanceFactor;
        
        // Multi-frequency turbulence
        const turbulence1 = Math.sin(time * 1.8 + i * 0.008) * 0.4;
        const turbulence2 = Math.cos(time * 2.7 + i * 0.012) * 0.25;
        const turbulence3 = Math.sin(time * 1.1 + i * 0.018) * 0.18;
        
        // Particle interaction forces (simplified n-body)
        let interactionX = 0, interactionY = 0, interactionZ = 0;
        if (i % 10 === 0) { // Sample every 10th particle for performance
          for (let j = Math.max(0, i - 50); j < Math.min(PARTICLE_COUNT, i + 50); j += 5) {
            if (j !== i) {
              const j3 = j * 3;
              const jdx = positions[j3] - positions[i3];
              const jdy = positions[j3 + 1] - positions[i3 + 1];
              const jdz = positions[j3 + 2] - positions[i3 + 2];
              const jdist = Math.sqrt(jdx * jdx + jdy * jdy + jdz * jdz);
              
              if (jdist > 0 && jdist < 5) {
                const force = 0.01 / (jdist * jdist + 0.1);
                interactionX += jdx * force;
                interactionY += jdy * force;
                interactionZ += jdz * force;
              }
            }
          }
        }
        
        // Apply forces with momentum
        const momentum = 0.98;
        const springForce = 0.85;
        
        positions[i3] = positions[i3] * momentum + 
          (targetPositions[i3] + turbulence1 * 0.15 + interactionX) * (1 - momentum) * springForce;
        positions[i3 + 1] = positions[i3 + 1] * momentum + 
          (targetPositions[i3 + 1] + turbulence2 * 0.15 + interactionY) * (1 - momentum) * springForce;
        positions[i3 + 2] = positions[i3 + 2] * momentum + 
          (targetPositions[i3 + 2] + turbulence3 * 0.15 + interactionZ) * (1 - momentum) * springForce;
        
        // Dynamic color changes based on movement
        const velocity = Math.sqrt(
          Math.pow(targetPositions[i3] - positions[i3], 2) +
          Math.pow(targetPositions[i3 + 1] - positions[i3 + 1], 2) +
          Math.pow(targetPositions[i3 + 2] - positions[i3 + 2], 2)
        );
        
        const speedFactor = Math.min(velocity * 0.1, 1.0);
        const hue = 0.5 + speedFactor * 0.2; // Shift from cyan to blue based on speed
        const tempColor = new THREE.Color().setHSL(hue, 0.8, 0.6 + speedFactor * 0.3);
        
        colors[i3] = tempColor.r;
        colors[i3 + 1] = tempColor.g;
        colors[i3 + 2] = tempColor.b;
        
        // Dynamic size changes
        sizes[i] = 0.8 + Math.sin(time * 3 + i * 0.1) * 0.3 + speedFactor * 0.4;
      }
    }
    
    // Update trail history with reduced frequency for performance
    if (Math.floor(time * 10) % 3 === 0) {
      setPreviousPositions(prev => {
        const newHistory = [currentPositions, ...prev.slice(0, TRAIL_LENGTH - 1)];
        return newHistory;
      });
    }

    // Complex rotation system
    particlesRef.current.rotation.y = time * 0.02 + Math.sin(time * 0.3) * 0.03;
    particlesRef.current.rotation.x = Math.sin(time * 0.15) * 0.05 + Math.cos(time * 0.7) * 0.02;
    particlesRef.current.rotation.z = Math.cos(time * 0.1) * 0.015;

    // Mark attributes as needing update
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    particlesRef.current.geometry.attributes.customColor.needsUpdate = true;
    particlesRef.current.geometry.attributes.size.needsUpdate = true;
  });

  return (
    <>
      <points ref={particlesRef} geometry={geometry} material={material} />
      
      {/* Simplified trails for performance */}
      {previousPositions.slice(0, 3).map((trailPositions, index) => {
        if (!trailPositions) return null;
        
        const trailGeometry = new THREE.BufferGeometry();
        trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
        
        const trailMaterial = new THREE.PointsMaterial({
          size: 0.8 * (1 - index * 0.3),
          color: new THREE.Color().setHSL(0.55, 0.7, 0.4 - index * 0.1),
          transparent: true,
          opacity: 0.3 * (1 - index * 0.4),
          blending: THREE.AdditiveBlending,
          sizeAttenuation: false,
        });
        
        return (
          <points
            key={`trail-${index}`}
            geometry={trailGeometry}
            material={trailMaterial}
          />
        );
      })}
    </>
  );
}