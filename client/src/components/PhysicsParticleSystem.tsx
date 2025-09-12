import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useParticleAnimation } from '../hooks/useParticleAnimation';
import { ParticlePhysicsEngine } from '../utils/particlePhysics';

const PARTICLE_COUNT = 3000; // Enhanced particle count
const TRAIL_LENGTH = 5;

// Advanced custom shader material with enhanced effects
const createAdvancedShaderMaterial = () => {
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
        
        // Enhanced vertex animation with physics influence
        vec3 pos = position;
        
        // Multi-layered displacement
        float wave1 = sin(time * 1.8 + position.y * 0.02 + position.x * 0.01) * 0.3;
        float wave2 = cos(time * 2.3 + position.z * 0.015 + position.x * 0.008) * 0.2;
        float wave3 = sin(time * 1.1 + length(position) * 0.01) * 0.15;
        
        pos.x += wave1 * (1.0 + velocity * 0.5);
        pos.y += wave2 * (1.0 + velocity * 0.3);
        pos.z += wave3 * (1.0 + velocity * 0.4);
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // Dynamic size based on distance, time, and velocity
        float dynamicSize = size * (400.0 / -mvPosition.z);
        dynamicSize *= (1.0 + sin(time * 5.0 + length(position) * 0.1) * 0.3);
        dynamicSize *= (1.0 + velocity * 0.8); // Size increases with velocity
        
        gl_PointSize = dynamicSize;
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
        
        // Create complex glowing effect with velocity influence
        float innerCore = 1.0 - smoothstep(0.0, 0.2, r);
        float middleGlow = 1.0 - smoothstep(0.2, 0.6, r);
        float outerGlow = 1.0 - smoothstep(0.6, 1.0, r);
        
        float alpha = innerCore * 0.9 + middleGlow * 0.5 + outerGlow * 0.2;
        
        // Enhanced pulsing with velocity modulation
        float pulse = sin(time * 4.0) * 0.15 + 0.85;
        float velocityPulse = sin(time * 6.0 + vVelocity * 10.0) * 0.2 + 0.8;
        alpha *= pulse * velocityPulse;
        
        // Dynamic color mixing with velocity-based hue shifting
        vec3 baseColor = vColor;
        vec3 velocityColor = vec3(0.2, 0.4, 1.0); // Blue for high velocity
        float velocityMix = clamp(vVelocity * 2.0, 0.0, 0.6);
        
        vec3 finalColor = mix(baseColor, velocityColor, velocityMix);
        finalColor *= (1.0 + innerCore * 1.2); // Brighten the core
        
        // Add subtle rim lighting
        float rim = 1.0 - abs(dot(normalize(cxy), vec2(0.0, 1.0)));
        finalColor += vec3(0.1, 0.3, 0.6) * rim * outerGlow * 0.3;
        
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
          'logo': { damping: 0.95, springConstant: 0.18, repulsionForce: 1.0 },
          'plane': { damping: 0.92, springConstant: 0.22, repulsionForce: 0.6 },
          'satellite': { damping: 0.98, springConstant: 0.15, repulsionForce: 0.8 },
          'dashboard': { damping: 0.90, springConstant: 0.25, repulsionForce: 0.4 }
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

    // Initialize with enhanced distribution and properties
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      // Enhanced color palette with physically-based variations
      const hue = 0.45 + Math.random() * 0.35; // Extended range
      const saturation = 0.5 + Math.random() * 0.5;
      const lightness = 0.3 + Math.random() * 0.6;
      
      const color = new THREE.Color().setHSL(hue, saturation, lightness);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      // Variable particle properties
      sizes[i] = 0.6 + Math.random() * 1.2;
      velocities[i] = 0.0; // Will be updated by physics
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('customColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1));

    const material = createAdvancedShaderMaterial();
    materialRef.current = material;

    return { geometry, material };
  }, []);

  // Initialize physics engine after geometry is created
  useEffect(() => {
    if (physicsEngineRef.current && geometry) {
      const initialPositions = geometry.attributes.position.array as Float32Array;
      physicsEngineRef.current.setPositions(initialPositions);
    }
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
      
      {/* Enhanced trails with physics-based opacity */}
      {previousPositions.slice(0, 3).map((trailPositions, index) => {
        if (!trailPositions) return null;
        
        const trailGeometry = new THREE.BufferGeometry();
        trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
        
        const opacity = 0.25 * Math.pow(0.6, index);
        const size = 0.6 * Math.pow(0.7, index);
        
        const trailMaterial = new THREE.PointsMaterial({
          size: size,
          color: new THREE.Color().setHSL(0.55 + index * 0.05, 0.8, 0.4),
          transparent: true,
          opacity: opacity,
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