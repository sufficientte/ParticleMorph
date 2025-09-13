import React, { useRef, useEffect, useState } from 'react';
import { useParticleAnimation } from '../hooks/useParticleAnimation';
import * as THREE from 'three';

const PARTICLE_COUNT = 800; // Reduced for better 2D performance
const TRAIL_LENGTH = 3;

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  targetX: number;
  targetY: number;
  velocityX: number;
  velocityY: number;
}

export default function Canvas2DFallback() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { targetPositions, currentShape } = useParticleAnimation();
  const [particles, setParticles] = useState<Particle[]>([]);
  const [previousFrames, setPreviousFrames] = useState<ImageData[]>([]);
  const animationRef = useRef<number>();

  // Initialize particles
  useEffect(() => {
    const initialParticles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const colorVariation = Math.random();
      let hue: number, saturation: number, lightness: number;
      
      if (colorVariation < 0.4) {
        // Professional blue-gray
        hue = 210; // Blue-gray in degrees
        saturation = 30 + Math.random() * 20;
        lightness = 60 + Math.random() * 30;
      } else if (colorVariation < 0.7) {
        // Clean white/light gray
        hue = 216;
        saturation = 10;
        lightness = 80 + Math.random() * 20;
      } else {
        // Subtle green accent
        hue = 120; // Green
        saturation = 40;
        lightness = 70 + Math.random() * 20;
      }
      
      initialParticles.push({
        x: Math.random() * 800 - 400,
        y: Math.random() * 600 - 300,
        size: 0.8 + Math.random() * 0.4,
        color: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
        targetX: 0,
        targetY: 0,
        velocityX: 0,
        velocityY: 0,
      });
    }
    setParticles(initialParticles);
  }, []);

  // Animation loop
  useEffect(() => {
    if (!canvasRef.current || particles.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      // Set canvas size to match container
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      // Clear canvas with fade effect for trails
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Center coordinates
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Update particles based on target positions
      if (targetPositions.length >= particles.length * 3) {
        particles.forEach((particle, i) => {
          const i3 = i * 3;
          
          // Convert 3D position to 2D screen coordinates
          const scale = Math.min(canvas.width, canvas.height) / 40;
          particle.targetX = centerX + targetPositions[i3] * scale;
          particle.targetY = centerY - targetPositions[i3 + 1] * scale;

          // Simple physics - move towards target
          const dx = particle.targetX - particle.x;
          const dy = particle.targetY - particle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance > 1) {
            const force = distance * 0.05; // Spring-like movement
            particle.velocityX += (dx / distance) * force;
            particle.velocityY += (dy / distance) * force;
          }

          // Apply damping
          particle.velocityX *= 0.85;
          particle.velocityY *= 0.85;

          // Update position
          particle.x += particle.velocityX;
          particle.y += particle.velocityY;
        });
      }

      // Draw particles with additive blending
      ctx.globalCompositeOperation = 'lighter';
      
      particles.forEach((particle) => {
        const velocity = Math.sqrt(particle.velocityX ** 2 + particle.velocityY ** 2);
        const alpha = Math.min(1, 0.6 + velocity * 0.1);
        const size = particle.size * (1 + velocity * 0.2) * (canvas.width / 800);

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
        
        // Create gradient for particle
        const gradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, size
        );
        gradient.addColorStop(0, particle.color.replace(')', `, ${alpha})`).replace('hsl', 'hsla'));
        gradient.addColorStop(1, particle.color.replace(')', ', 0)').replace('hsl', 'hsla'));
        
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [particles, targetPositions]);

  return (
    <div className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ background: 'transparent' }}
      />
      
      {/* Subtle indicator that this is 2D fallback */}
      <div className="absolute bottom-4 left-4 text-white/30 text-xs">
        Canvas2D Renderer
      </div>
    </div>
  );
}