// Advanced particle physics simulation for realistic movement

export interface ParticlePhysicsState {
  position: Float32Array;
  velocity: Float32Array;
  acceleration: Float32Array;
  mass: Float32Array;
  forces: Float32Array;
}

export class ParticlePhysicsEngine {
  private state: ParticlePhysicsState;
  private particleCount: number;
  private damping: number = 0.92; // Less damping for faster movement
  private springConstant: number = 0.35; // Higher spring constant for faster morphing
  private repulsionForce: number = 0.8;
  private attractionRadius: number = 8.0;
  private repulsionRadius: number = 2.0;
  
  constructor(particleCount: number) {
    this.particleCount = particleCount;
    
    this.state = {
      position: new Float32Array(particleCount * 3),
      velocity: new Float32Array(particleCount * 3),
      acceleration: new Float32Array(particleCount * 3),
      mass: new Float32Array(particleCount),
      forces: new Float32Array(particleCount * 3)
    };
    
    // Initialize masses with variation
    for (let i = 0; i < particleCount; i++) {
      this.state.mass[i] = 0.8 + Math.random() * 0.4;
    }
  }
  
  // Calculate forces between particles
  private calculateInterParticleForces(): void {
    // Reset forces
    this.state.forces.fill(0);
    
    // Sample interactions for performance (every 8th particle with neighbors)
    for (let i = 0; i < this.particleCount; i += 8) {
      const i3 = i * 3;
      
      // Check interactions with nearby particles
      for (let j = Math.max(0, i - 40); j < Math.min(this.particleCount, i + 40); j += 4) {
        if (j === i) continue;
        
        const j3 = j * 3;
        
        // Calculate distance vector
        const dx = this.state.position[j3] - this.state.position[i3];
        const dy = this.state.position[j3 + 1] - this.state.position[i3 + 1];
        const dz = this.state.position[j3 + 2] - this.state.position[i3 + 2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        if (distance > 0 && distance < this.attractionRadius) {
          // Normalize direction
          const nx = dx / distance;
          const ny = dy / distance;
          const nz = dz / distance;
          
          let force = 0;
          
          if (distance < this.repulsionRadius) {
            // Repulsion at close range
            force = -this.repulsionForce / (distance * distance + 0.1);
          } else {
            // Weak attraction at medium range
            const attractionStrength = 0.02;
            force = attractionStrength * (distance - this.repulsionRadius);
          }
          
          // Apply force proportional to mass
          const massRatio = this.state.mass[j] / (this.state.mass[i] + this.state.mass[j]);
          const forceStrength = force * massRatio;
          
          this.state.forces[i3] += nx * forceStrength;
          this.state.forces[i3 + 1] += ny * forceStrength;
          this.state.forces[i3 + 2] += nz * forceStrength;
        }
      }
    }
  }
  
  // Calculate spring forces toward target positions
  private calculateSpringForces(targetPositions: Float32Array): void {
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      
      if (targetPositions[i3] !== undefined) {
        const dx = targetPositions[i3] - this.state.position[i3];
        const dy = targetPositions[i3 + 1] - this.state.position[i3 + 1];
        const dz = targetPositions[i3 + 2] - this.state.position[i3 + 2];
        
        // Spring force with distance-based strength
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const springStrength = this.springConstant * (1 + Math.min(distance * 0.01, 0.5));
        
        this.state.forces[i3] += dx * springStrength;
        this.state.forces[i3 + 1] += dy * springStrength;
        this.state.forces[i3 + 2] += dz * springStrength;
      }
    }
  }
  
  // Apply environmental forces (turbulence, flow fields)
  private calculateEnvironmentalForces(time: number): void {
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      
      // Multi-scale noise for turbulence
      const turbulence1 = Math.sin(time * 1.5 + i * 0.01) * 0.3;
      const turbulence2 = Math.cos(time * 2.3 + i * 0.007) * 0.2;
      const turbulence3 = Math.sin(time * 0.8 + i * 0.015) * 0.15;
      
      // Vortex fields
      const centerX = Math.sin(time * 0.5) * 10;
      const centerY = Math.cos(time * 0.3) * 8;
      const vortexDx = this.state.position[i3] - centerX;
      const vortexDy = this.state.position[i3 + 1] - centerY;
      const vortexDistance = Math.sqrt(vortexDx * vortexDx + vortexDy * vortexDy);
      
      if (vortexDistance > 0) {
        const vortexStrength = 0.05 * Math.exp(-vortexDistance * 0.1);
        this.state.forces[i3] += -vortexDy * vortexStrength + turbulence1;
        this.state.forces[i3 + 1] += vortexDx * vortexStrength + turbulence2;
        this.state.forces[i3 + 2] += turbulence3;
      }
    }
  }
  
  // Main physics update step
  public update(targetPositions: Float32Array, deltaTime: number, time: number): Float32Array {
    // Calculate all forces
    this.calculateInterParticleForces();
    this.calculateSpringForces(targetPositions);
    this.calculateEnvironmentalForces(time);
    
    // Integrate physics using Verlet integration
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      const mass = this.state.mass[i];
      
      // Calculate acceleration from forces
      this.state.acceleration[i3] = this.state.forces[i3] / mass;
      this.state.acceleration[i3 + 1] = this.state.forces[i3 + 1] / mass;
      this.state.acceleration[i3 + 2] = this.state.forces[i3 + 2] / mass;
      
      // Update velocity with damping
      this.state.velocity[i3] = (this.state.velocity[i3] + this.state.acceleration[i3] * deltaTime) * this.damping;
      this.state.velocity[i3 + 1] = (this.state.velocity[i3 + 1] + this.state.acceleration[i3 + 1] * deltaTime) * this.damping;
      this.state.velocity[i3 + 2] = (this.state.velocity[i3 + 2] + this.state.acceleration[i3 + 2] * deltaTime) * this.damping;
      
      // Update position
      this.state.position[i3] += this.state.velocity[i3] * deltaTime;
      this.state.position[i3 + 1] += this.state.velocity[i3 + 1] * deltaTime;
      this.state.position[i3 + 2] += this.state.velocity[i3 + 2] * deltaTime;
      
      // Apply velocity limits for stability
      const maxVelocity = 2.0;
      const velMagnitude = Math.sqrt(
        this.state.velocity[i3] * this.state.velocity[i3] +
        this.state.velocity[i3 + 1] * this.state.velocity[i3 + 1] +
        this.state.velocity[i3 + 2] * this.state.velocity[i3 + 2]
      );
      
      if (velMagnitude > maxVelocity) {
        const scale = maxVelocity / velMagnitude;
        this.state.velocity[i3] *= scale;
        this.state.velocity[i3 + 1] *= scale;
        this.state.velocity[i3 + 2] *= scale;
      }
    }
    
    return this.state.position;
  }
  
  // Initialize positions
  public setPositions(positions: Float32Array): void {
    this.state.position.set(positions);
  }
  
  // Get current physics state
  public getState(): ParticlePhysicsState {
    return this.state;
  }
  
  // Adjust physics parameters dynamically
  public setParameters(params: {
    damping?: number;
    springConstant?: number;
    repulsionForce?: number;
    attractionRadius?: number;
    repulsionRadius?: number;
  }): void {
    if (params.damping !== undefined) this.damping = params.damping;
    if (params.springConstant !== undefined) this.springConstant = params.springConstant;
    if (params.repulsionForce !== undefined) this.repulsionForce = params.repulsionForce;
    if (params.attractionRadius !== undefined) this.attractionRadius = params.attractionRadius;
    if (params.repulsionRadius !== undefined) this.repulsionRadius = params.repulsionRadius;
  }
}