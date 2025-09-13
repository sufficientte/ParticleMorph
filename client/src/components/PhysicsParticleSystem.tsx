import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useParticleAnimation } from '../hooks/useParticleAnimation';
import { ParticlePhysicsEngine } from '../utils/particlePhysics';

const PARTICLE_COUNT = 1200; // Professional particle count - Scale.com style
const TRAIL_LENGTH = 3; // Reduced for better GPU performance

// Scale.com inspired clean, professional shader material
const createScaleInspiredShaderMaterial = () => {
  const vertexShader = `
    attribute float size;
    attribute vec3 customColor;
    attribute float velocity;
    varying vec3 vColor;
    varying float vVelocity;
    uniform float time;

    void main() {
        vColor = customColor;
        vVelocity = velocity;
        
        // Clean, minimal movement - professional aesthetic
        vec3 pos = position;
        
        // Subtle, geometric displacement - corporate style
        float subtleWave = sin(time * 0.5 + position.y * 0.01) * 0.1;
        pos.y += subtleWave;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // Clean, consistent sizing - professional appearance
        float cleanSize = size * (300.0 / -mvPosition.z);
        cleanSize *= (0.8 + sin(time * 2.0) * 0.1); // Minimal pulsing
        
        gl_PointSize = cleanSize;
        gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform float time;
    varying vec3 vColor;
    varying float vVelocity;

    void main() {
        float r = 0.0;
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        r = dot(cxy, cxy);
        
        if (r > 1.0) {
            discard;
        }
        
        // Clean, professional appearance - Scale.com style
        float smoothCircle = 1.0 - smoothstep(0.0, 1.0, r);
        float alpha = smoothCircle * 0.7; // Professional opacity
        
        // Minimal pulsing - corporate aesthetic
        float subtlePulse = sin(time * 1.5) * 0.1 + 0.9;
        alpha *= subtlePulse;
        
        // Professional color scheme - clean and minimal
        vec3 finalColor = vColor;
        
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

export default function PhysicsParticleSystem() {
  const particlesRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const physicsEngineRef = useRef<ParticlePhysicsEngine | null>(null);
  const lastTimeRef = useRef(0);
  
  const { targetPositions, currentShape } = useParticleAnimation();
  const [previousPositions, setPreviousPositions] = useState<Float32Array[]>([]);
  
  // Pre-allocated trail resources to prevent GPU memory leaks
  const trailGeometries = useRef<THREE.BufferGeometry[]>([]);
  const trailMaterials = useRef<THREE.PointsMaterial[]>([]);
  
  // Enhanced audio system with 3D positioning
  const audioContextRef = useRef<AudioContext | null>(null);
  const [audioBuffers, setAudioBuffers] = useState<{ [key: string]: AudioBuffer }>({});
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const listenerRef = useRef<AudioListener | null>(null);
  const audioNodesRef = useRef<Map<string, PannerNode>>(new Map());
  
  // Initialize physics engine and audio
  useEffect(() => {
    // Initialize physics engine
    physicsEngineRef.current = new ParticlePhysicsEngine(PARTICLE_COUNT);
    
    // Initialize enhanced audio with spatial positioning
    const initAudio = async () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        listenerRef.current = audioContextRef.current.listener;
        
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
        
        // Enhanced ambient background with spatial audio
        if (buffers.ambient && audioContextRef.current) {
          const playAmbient = () => {
            if (ambientSourceRef.current) {
              ambientSourceRef.current.stop();
            }
            
            const source = audioContextRef.current!.createBufferSource();
            const gainNode = audioContextRef.current!.createGain();
            const pannerNode = audioContextRef.current!.createPanner();
            
            source.buffer = buffers.ambient;
            source.loop = true;
            gainNode.gain.value = 0.08;
            
            // Configure 3D audio
            pannerNode.panningModel = 'HRTF';
            pannerNode.distanceModel = 'inverse';
            pannerNode.refDistance = 1;
            pannerNode.maxDistance = 100;
            pannerNode.rolloffFactor = 1;
            pannerNode.coneInnerAngle = 360;
            pannerNode.coneOuterAngle = 0;
            pannerNode.coneOuterGain = 0;
            
            source.connect(pannerNode);
            pannerNode.connect(gainNode);
            gainNode.connect(audioContextRef.current!.destination);
            
            source.start();
            ambientSourceRef.current = source;
          };
          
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
  
  // Enhanced 3D sound effects
  const playSound3D = (soundName: string, position: THREE.Vector3, volume = 0.3, pitch = 1.0) => {
    if (audioContextRef.current && audioBuffers[soundName]) {
      try {
        const source = audioContextRef.current.createBufferSource();
        const gainNode = audioContextRef.current.createGain();
        const pannerNode = audioContextRef.current.createPanner();
        
        source.buffer = audioBuffers[soundName];
        source.playbackRate.value = pitch;
        gainNode.gain.value = volume;
        
        // Set 3D position
        pannerNode.positionX.setValueAtTime(position.x, audioContextRef.current.currentTime);
        pannerNode.positionY.setValueAtTime(position.y, audioContextRef.current.currentTime);
        pannerNode.positionZ.setValueAtTime(position.z, audioContextRef.current.currentTime);
        
        pannerNode.panningModel = 'HRTF';
        pannerNode.distanceModel = 'inverse';
        pannerNode.refDistance = 1;
        pannerNode.maxDistance = 50;
        pannerNode.rolloffFactor = 2;
        
        source.connect(pannerNode);
        pannerNode.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        
        source.start();
      } catch (error) {
        console.warn('Failed to play 3D sound:', error);
      }
    }
  };
  
  // Enhanced shape change detection with 3D audio
  const previousShapeRef = useRef(currentShape);
  useEffect(() => {
    if (previousShapeRef.current !== currentShape && previousShapeRef.current !== '') {
      const transitions = {
        'logo-plane': { sound: 'morph', pitch: 1.3, position: new THREE.Vector3(0, 0, 0) },
        'plane-satellite': { sound: 'transition', pitch: 1.1, position: new THREE.Vector3(10, 5, 0) },
        'satellite-dashboard': { sound: 'morph', pitch: 0.9, position: new THREE.Vector3(-5, 0, 5) },
        'dashboard-logo': { sound: 'transition', pitch: 1.2, position: new THREE.Vector3(0, -5, 0) }
      };
      
      const transitionKey = `${previousShapeRef.current}-${currentShape}` as keyof typeof transitions;
      const transition = transitions[transitionKey] || { 
        sound: 'morph', 
        pitch: 1.0, 
        position: new THREE.Vector3(0, 0, 0) 
      };
      
      playSound3D(transition.sound, transition.position, 0.4, transition.pitch);
      
      // Adjust physics parameters based on shape
      if (physicsEngineRef.current) {
        const shapeParams = {
          'logo': { damping: 0.88, springConstant: 0.45, repulsionForce: 1.0 },
          'plane': { damping: 0.85, springConstant: 0.50, repulsionForce: 0.6 },
          'satellite': { damping: 0.90, springConstant: 0.40, repulsionForce: 0.8 },
          'dashboard': { damping: 0.82, springConstant: 0.55, repulsionForce: 0.4 }
        };
        
        const params = shapeParams[currentShape as keyof typeof shapeParams] || shapeParams.logo;
        physicsEngineRef.current.setParameters(params);
      }
    }
    previousShapeRef.current = currentShape;
  }, [currentShape]);

  // Create enhanced particle system with physics attributes
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const velocities = new Float32Array(PARTICLE_COUNT);

    // Clean, professional distribution - Scale.com aesthetic
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15;

      // Professional color palette - Scale.com corporate colors
      const colorVariation = Math.random();
      let hue, saturation, lightness;
      
      if (colorVariation < 0.4) {
        // Primary: Professional blue-gray
        hue = 0.58; // Blue-gray
        saturation = 0.3 + Math.random() * 0.2;
        lightness = 0.6 + Math.random() * 0.3;
      } else if (colorVariation < 0.7) {
        // Secondary: Clean white/light gray
        hue = 0.6;
        saturation = 0.1;
        lightness = 0.8 + Math.random() * 0.2;
      } else {
        // Accent: Subtle green (Scale.com brand)
        hue = 0.33; // Green
        saturation = 0.4;
        lightness = 0.7 + Math.random() * 0.2;
      }
      
      const color = new THREE.Color().setHSL(hue, saturation, lightness);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      // Professional, consistent particle properties
      sizes[i] = 0.8 + Math.random() * 0.4; // Smaller, more uniform
      velocities[i] = 0.0; // Will be updated by physics
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('customColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1));

    const material = createScaleInspiredShaderMaterial();
    materialRef.current = material;

    return { geometry, material };
  }, []);

  // Initialize physics engine and trail resources after geometry is created
  useEffect(() => {
    if (physicsEngineRef.current && geometry) {
      const initialPositions = geometry.attributes.position.array as Float32Array;
      physicsEngineRef.current.setPositions(initialPositions);
    }
    
    // Initialize pre-allocated trail resources to prevent memory leaks
    if (trailGeometries.current.length === 0) {
      for (let i = 0; i < TRAIL_LENGTH; i++) {
        const trailGeometry = new THREE.BufferGeometry();
        const emptyPositions = new Float32Array(PARTICLE_COUNT * 3);
        trailGeometry.setAttribute('position', new THREE.BufferAttribute(emptyPositions, 3));
        trailGeometries.current.push(trailGeometry);
        
        const opacity = 0.25 * Math.pow(0.6, i);
        const size = 0.6 * Math.pow(0.7, i);
        const trailMaterial = new THREE.PointsMaterial({
          size: size,
          color: new THREE.Color().setHSL(0.55 + i * 0.05, 0.8, 0.4),
          transparent: true,
          opacity: opacity,
          sizeAttenuation: true,
          blending: THREE.AdditiveBlending
        });
        trailMaterials.current.push(trailMaterial);
      }
    }
    
    // Cleanup function to dispose resources
    return () => {
      trailGeometries.current.forEach(geo => geo.dispose());
      trailMaterials.current.forEach(mat => mat.dispose());
      trailGeometries.current = [];
      trailMaterials.current = [];
    };
  }, [geometry]);

  // Advanced physics-based animation loop
  useFrame((state) => {
    if (!particlesRef.current || !targetPositions.length || !physicsEngineRef.current) return;

    const time = state.clock.getElapsedTime();
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;
    
    // Clamp delta time for stability
    const clampedDeltaTime = Math.min(deltaTime, 0.033); // Max 30fps minimum

    // Update shader time uniform
    if (materialRef.current) {
      materialRef.current.uniforms.time.value = time;
    }

    // Run physics simulation
    const newPositions = physicsEngineRef.current.update(targetPositions, clampedDeltaTime, time);
    
    // Update particle attributes
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const colors = particlesRef.current.geometry.attributes.customColor.array as Float32Array;
    const sizes = particlesRef.current.geometry.attributes.size.array as Float32Array;
    const velocities = particlesRef.current.geometry.attributes.velocity.array as Float32Array;
    
    const physicsState = physicsEngineRef.current.getState();
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      // Update positions from physics
      positions[i3] = newPositions[i3];
      positions[i3 + 1] = newPositions[i3 + 1];
      positions[i3 + 2] = newPositions[i3 + 2];
      
      // Calculate velocity magnitude for visual effects
      const velMagnitude = Math.sqrt(
        physicsState.velocity[i3] * physicsState.velocity[i3] +
        physicsState.velocity[i3 + 1] * physicsState.velocity[i3 + 1] +
        physicsState.velocity[i3 + 2] * physicsState.velocity[i3 + 2]
      );
      
      velocities[i] = Math.min(velMagnitude * 0.5, 1.0);
      
      // Dynamic color changes based on physics
      const speedFactor = Math.min(velMagnitude * 0.2, 1.0);
      const forceMagnitude = Math.sqrt(
        physicsState.forces[i3] * physicsState.forces[i3] +
        physicsState.forces[i3 + 1] * physicsState.forces[i3 + 1] +
        physicsState.forces[i3 + 2] * physicsState.forces[i3 + 2]
      );
      
      // Color shifts based on physics state
      const hue = 0.5 + speedFactor * 0.2 + Math.sin(time + i * 0.1) * 0.1;
      const saturation = 0.7 + forceMagnitude * 0.2;
      const lightness = 0.5 + speedFactor * 0.3 + Math.cos(time * 2 + i * 0.05) * 0.1;
      
      const color = new THREE.Color().setHSL(hue, Math.min(saturation, 1.0), Math.min(lightness, 0.9));
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      // Dynamic size changes based on physics
      sizes[i] = 0.8 + speedFactor * 0.6 + Math.sin(time * 4 + i * 0.15) * 0.2;
    }
    
    // Update trail history less frequently for performance
    if (Math.floor(time * 8) % 4 === 0) {
      setPreviousPositions(prev => {
        const newHistory = [new Float32Array(newPositions), ...prev.slice(0, TRAIL_LENGTH - 1)];
        return newHistory;
      });
    }

    // Complex rotation with physics influence
    const rotationDamping = 0.3;
    particlesRef.current.rotation.y = time * 0.015 + Math.sin(time * 0.2) * 0.04;
    particlesRef.current.rotation.x = Math.sin(time * 0.12) * 0.06 + Math.cos(time * 0.5) * 0.02;
    particlesRef.current.rotation.z = Math.cos(time * 0.08) * 0.02;

    // Update all attributes
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    particlesRef.current.geometry.attributes.customColor.needsUpdate = true;
    particlesRef.current.geometry.attributes.size.needsUpdate = true;
    particlesRef.current.geometry.attributes.velocity.needsUpdate = true;
    
    // Update 3D audio listener position to match camera
    if (listenerRef.current && audioContextRef.current) {
      const camera = state.camera;
      const currentTime = audioContextRef.current.currentTime;
      
      listenerRef.current.positionX.setValueAtTime(camera.position.x, currentTime);
      listenerRef.current.positionY.setValueAtTime(camera.position.y, currentTime);
      listenerRef.current.positionZ.setValueAtTime(camera.position.z, currentTime);
      
      // Sync listener orientation with camera
      const cameraDirection = new THREE.Vector3();
      camera.getWorldDirection(cameraDirection);
      const cameraUp = camera.up;
      
      listenerRef.current.forwardX.setValueAtTime(cameraDirection.x, currentTime);
      listenerRef.current.forwardY.setValueAtTime(cameraDirection.y, currentTime);
      listenerRef.current.forwardZ.setValueAtTime(cameraDirection.z, currentTime);
      listenerRef.current.upX.setValueAtTime(cameraUp.x, currentTime);
      listenerRef.current.upY.setValueAtTime(cameraUp.y, currentTime);
      listenerRef.current.upZ.setValueAtTime(cameraUp.z, currentTime);
    }
  });

  return (
    <>
      <points ref={particlesRef} geometry={geometry} material={material} />
      
      {/* Enhanced trails with pre-allocated geometries/materials */}
      {previousPositions.slice(0, TRAIL_LENGTH).map((trailPositions, index) => {
        if (!trailPositions || !trailGeometries.current[index] || !trailMaterials.current[index]) return null;
        
        // Update existing geometry in-place instead of creating new one
        const trailGeometry = trailGeometries.current[index];
        const positionAttribute = trailGeometry.getAttribute('position') as THREE.BufferAttribute;
        if (positionAttribute) {
          positionAttribute.array.set(trailPositions);
          positionAttribute.needsUpdate = true;
        }
        
        return (
          <points
            key={`trail-${index}`}
            geometry={trailGeometry}
            material={trailMaterials.current[index]}
          />
        );
      })}
    </>
  );
}