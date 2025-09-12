// Optimized shape generators for ultra-detailed particle morphing

export function generateLogoShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.35) {
      // Outer ring with geometric patterns
      const ringT = t / 0.35;
      const angle = ringT * Math.PI * 2 * 3;
      const radius = 8 + Math.sin(angle * 4) * 2 + Math.cos(angle * 2) * 1;
      const noise = (Math.random() - 0.5) * 1.5;
      
      positions[i3] = Math.cos(angle) * radius + noise;
      positions[i3 + 1] = Math.sin(angle) * radius + noise;
      positions[i3 + 2] = (Math.random() - 0.5) * 2.5;
    } else if (t < 0.65) {
      // Inner circle with spiral patterns
      const innerT = (t - 0.35) / 0.3;
      const angle = innerT * Math.PI * 2 * 2;
      const spiralRadius = Math.sqrt(innerT) * 5;
      
      positions[i3] = Math.cos(angle) * spiralRadius;
      positions[i3 + 1] = Math.sin(angle) * spiralRadius;
      positions[i3 + 2] = Math.sin(innerT * Math.PI * 4) * 1.5;
    } else {
      // Center core with radiating lines
      const coreT = (t - 0.65) / 0.35;
      
      if (coreT < 0.4) {
        // Dense center
        const radius = Math.pow(Math.random(), 2) * 2.5;
        const angle = Math.random() * Math.PI * 2;
        positions[i3] = Math.cos(angle) * radius;
        positions[i3 + 1] = Math.sin(angle) * radius;
        positions[i3 + 2] = (Math.random() - 0.5) * 1;
      } else {
        // Radiating spokes
        const spokeIndex = Math.floor(Math.random() * 12);
        const angle = (spokeIndex / 12) * Math.PI * 2;
        const radius = 1.5 + Math.random() * 7;
        const offset = (Math.random() - 0.5) * 0.8;
        
        positions[i3] = Math.cos(angle) * radius + Math.cos(angle + Math.PI / 2) * offset;
        positions[i3 + 1] = Math.sin(angle) * radius + Math.sin(angle + Math.PI / 2) * offset;
        positions[i3 + 2] = (Math.random() - 0.5) * 2;
      }
    }
  }
  
  return positions;
}

export function generatePlaneShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.45) {
      // Fuselage with detailed body
      const fuselageT = t / 0.45;
      const x = (fuselageT - 0.5) * 22;
      const bodyRadius = Math.exp(-Math.pow((fuselageT - 0.6) * 3, 2)) * 3;
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * bodyRadius;
      
      positions[i3] = x;
      positions[i3 + 1] = Math.cos(angle) * r;
      positions[i3 + 2] = Math.sin(angle) * r;
    } else if (t < 0.75) {
      // Wings with airfoil shape
      const wingT = (t - 0.45) / 0.3;
      const isRightWing = wingT < 0.5;
      const localT = isRightWing ? wingT * 2 : (wingT - 0.5) * 2;
      
      const wingX = -3 + localT * 8;
      const wingSpan = 18;
      const wingY = (isRightWing ? 1 : -1) * (2 + Math.random() * wingSpan);
      const wingThickness = Math.max(0.1, 1.5 - Math.abs(localT - 0.5) * 3);
      
      positions[i3] = wingX;
      positions[i3 + 1] = wingY;
      positions[i3 + 2] = (Math.random() - 0.5) * wingThickness;
    } else {
      // Tail and vertical stabilizer
      const tailT = (t - 0.75) / 0.25;
      
      if (tailT < 0.6) {
        // Horizontal tail
        const x = -9 + tailT * 6;
        const y = (Math.random() - 0.5) * 8;
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = (Math.random() - 0.5) * 1;
      } else {
        // Vertical tail
        const x = -8 + (tailT - 0.6) * 4;
        const z = 1 + Math.random() * 6;
        positions[i3] = x;
        positions[i3 + 1] = (Math.random() - 0.5) * 2;
        positions[i3 + 2] = z;
      }
    }
  }
  
  return positions;
}

export function generateSatelliteShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.25) {
      // Main satellite body (rectangular)
      const x = (Math.random() - 0.5) * 8;
      const y = (Math.random() - 0.5) * 6;
      const z = (Math.random() - 0.5) * 10;
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    } else if (t < 0.65) {
      // Solar panels (left and right)
      const panelT = (t - 0.25) / 0.4;
      const isLeftPanel = panelT < 0.5;
      const localT = isLeftPanel ? panelT * 2 : (panelT - 0.5) * 2;
      
      const panelX = (isLeftPanel ? -1 : 1) * (10 + Math.random() * 8);
      const panelY = (localT - 0.5) * 14;
      const panelZ = (Math.random() - 0.5) * 1.5;
      
      positions[i3] = panelX;
      positions[i3 + 1] = panelY;
      positions[i3 + 2] = panelZ;
    } else if (t < 0.85) {
      // Communication dish
      const dishT = (t - 0.65) / 0.2;
      const angle = dishT * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 5;
      
      positions[i3] = Math.cos(angle) * radius - 2;
      positions[i3 + 1] = Math.sin(angle) * radius + 9;
      positions[i3 + 2] = Math.random() * 2;
    } else {
      // Antennas and instruments
      const antT = (t - 0.85) / 0.15;
      const antHeight = antT * 8;
      
      positions[i3] = (Math.random() - 0.5) * 3;
      positions[i3 + 1] = (Math.random() - 0.5) * 3;
      positions[i3 + 2] = 5 + antHeight;
    }
  }
  
  return positions;
}

export function generateDashboardShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.35) {
      // Main screen area
      const screenT = t / 0.35;
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 1.5;
      
      // Add some screen content patterns
      if (Math.random() < 0.3) {
        const gridX = Math.floor(Math.random() * 12) * 2 - 11;
        const gridY = Math.floor(Math.random() * 7) * 2 - 6;
        positions[i3] = gridX;
        positions[i3 + 1] = gridY;
      } else {
        positions[i3] = x;
        positions[i3 + 1] = y;
      }
      positions[i3 + 2] = z;
    } else if (t < 0.55) {
      // Side panels
      const panelT = (t - 0.35) / 0.2;
      const isRightPanel = panelT < 0.5;
      const side = isRightPanel ? 1 : -1;
      
      const x = side * (18 + Math.random() * 6);
      const y = (Math.random() - 0.5) * 16;
      const z = (Math.random() - 0.5) * 2.5;
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    } else {
      // Data visualization and graphs
      const vizT = (t - 0.55) / 0.45;
      
      if (vizT < 0.5) {
        // Wave patterns
        const waveX = (vizT * 2 - 0.5) * 20;
        const waveY = Math.sin(vizT * Math.PI * 8) * 5 + Math.cos(vizT * Math.PI * 12) * 2;
        positions[i3] = waveX;
        positions[i3 + 1] = waveY;
        positions[i3 + 2] = Math.cos(vizT * Math.PI * 6) * 1.5;
      } else {
        // Bar chart elements
        const barT = (vizT - 0.5) * 2;
        const barIndex = Math.floor(barT * 20);
        const barX = (barIndex - 10) * 1.2;
        const barHeight = (Math.sin(barIndex * 0.5) + 1) * 4;
        const barY = -7 + Math.random() * barHeight;
        
        positions[i3] = barX;
        positions[i3 + 1] = barY;
        positions[i3 + 2] = (Math.random() - 0.5) * 1;
      }
    }
  }
  
  return positions;
}
