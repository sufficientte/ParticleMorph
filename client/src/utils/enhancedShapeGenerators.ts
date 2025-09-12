// Enhanced shape generators with intermediate transition states for ultra-detailed morphing

export function generateIntermediateTransition(
  fromPositions: Float32Array,
  toPositions: Float32Array,
  progress: number,
  particleCount: number
): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    
    // Add complex intermediate paths
    const midProgress = Math.sin(progress * Math.PI);
    const waveOffset = Math.sin(progress * Math.PI * 4 + i * 0.01) * 5;
    const spiralOffset = Math.cos(progress * Math.PI * 2 + i * 0.005) * 3;
    
    // Interpolate with complex curves
    const t1 = progress * progress * (3 - 2 * progress); // Smoothstep
    const t2 = progress * progress * progress * (progress * (progress * 6 - 15) + 10); // Smootherstep
    
    positions[i3] = fromPositions[i3] + (toPositions[i3] - fromPositions[i3]) * t1 + waveOffset * midProgress;
    positions[i3 + 1] = fromPositions[i3 + 1] + (toPositions[i3 + 1] - fromPositions[i3 + 1]) * t2 + spiralOffset * midProgress;
    positions[i3 + 2] = fromPositions[i3 + 2] + (toPositions[i3 + 2] - fromPositions[i3 + 2]) * t1;
  }
  
  return positions;
}

export function generateEnhancedLogoShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.25) {
      // Outer ring with fractal patterns
      const ringT = t / 0.25;
      const angle = ringT * Math.PI * 2 * 5;
      const radius = 8 + Math.sin(angle * 6) * 2 + Math.cos(angle * 3) * 1.5 + Math.sin(angle * 12) * 0.5;
      const noise = (Math.random() - 0.5) * 1.2;
      
      positions[i3] = Math.cos(angle) * radius + noise;
      positions[i3 + 1] = Math.sin(angle) * radius + noise;
      positions[i3 + 2] = Math.sin(angle * 4) * 1.5 + (Math.random() - 0.5) * 2;
    } else if (t < 0.5) {
      // Middle spiral layers
      const spiralT = (t - 0.25) / 0.25;
      const angle = spiralT * Math.PI * 2 * 4;
      const spiralRadius = 3 + spiralT * 4;
      const height = Math.sin(spiralT * Math.PI * 6) * 2;
      
      positions[i3] = Math.cos(angle) * spiralRadius;
      positions[i3 + 1] = Math.sin(angle) * spiralRadius;
      positions[i3 + 2] = height + Math.sin(spiralT * Math.PI * 8) * 0.8;
    } else if (t < 0.75) {
      // Inner geometric patterns
      const innerT = (t - 0.5) / 0.25;
      const patternIndex = Math.floor(innerT * 8);
      const localT = (innerT * 8) % 1;
      
      // Create 8-sided star pattern
      const starAngle = (patternIndex / 8) * Math.PI * 2;
      const starRadius = 2 + Math.sin(localT * Math.PI) * 3;
      
      positions[i3] = Math.cos(starAngle) * starRadius;
      positions[i3 + 1] = Math.sin(starAngle) * starRadius;
      positions[i3 + 2] = Math.cos(localT * Math.PI * 4) * 1.2;
    } else {
      // Dense center core with radiating energy
      const coreT = (t - 0.75) / 0.25;
      
      if (coreT < 0.6) {
        // Dense center
        const radius = Math.pow(Math.random(), 3) * 1.8;
        const angle = Math.random() * Math.PI * 2;
        const height = Math.random() * Math.PI * 2;
        
        positions[i3] = Math.cos(angle) * radius;
        positions[i3 + 1] = Math.sin(angle) * radius;
        positions[i3 + 2] = Math.sin(height) * 0.8;
      } else {
        // Energy rays
        const rayIndex = Math.floor(Math.random() * 16);
        const angle = (rayIndex / 16) * Math.PI * 2;
        const rayLength = 1 + Math.random() * 8;
        const pulse = Math.sin(coreT * Math.PI * 6) * 0.5;
        
        positions[i3] = Math.cos(angle) * rayLength + pulse;
        positions[i3 + 1] = Math.sin(angle) * rayLength + pulse;
        positions[i3 + 2] = (Math.random() - 0.5) * 1.5;
      }
    }
  }
  
  return positions;
}

export function generateEnhancedPlaneShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.4) {
      // Enhanced fuselage with detailed structure
      const fuselageT = t / 0.4;
      const x = (fuselageT - 0.5) * 24;
      
      // Create more realistic fuselage cross-section
      const crossSection = Math.exp(-Math.pow((fuselageT - 0.65) * 2.5, 2)) * 3.5;
      const angle = Math.random() * Math.PI * 2;
      const radiusVariation = 1 + Math.sin(fuselageT * Math.PI * 8) * 0.3;
      const r = Math.sqrt(Math.random()) * crossSection * radiusVariation;
      
      // Add cockpit detail
      if (fuselageT > 0.8) {
        const cockpitScale = 0.7;
        positions[i3] = x;
        positions[i3 + 1] = Math.cos(angle) * r * cockpitScale;
        positions[i3 + 2] = Math.sin(angle) * r * cockpitScale + 0.5;
      } else {
        positions[i3] = x;
        positions[i3 + 1] = Math.cos(angle) * r;
        positions[i3 + 2] = Math.sin(angle) * r;
      }
    } else if (t < 0.7) {
      // Enhanced wings with airfoil shape and details
      const wingT = (t - 0.4) / 0.3;
      const isRightWing = wingT < 0.5;
      const localT = isRightWing ? wingT * 2 : (wingT - 0.5) * 2;
      
      // Create realistic airfoil shape
      const chordLength = 10;
      const wingX = -4 + localT * chordLength;
      const wingSpan = 20;
      const wingY = (isRightWing ? 1 : -1) * (3 + Math.random() * wingSpan);
      
      // NACA airfoil approximation
      const thickness = 0.12;
      const camber = 0.02;
      const thicknessDist = thickness * (0.2969 * Math.sqrt(localT) - 0.1260 * localT - 0.3516 * localT * localT + 0.2843 * Math.pow(localT, 3) - 0.1015 * Math.pow(localT, 4));
      const camberLine = camber * (2 * localT - localT * localT);
      
      const wingZ = Math.random() < 0.5 ? 
        camberLine + thicknessDist * (Math.random() - 0.5) * 2 :
        camberLine - thicknessDist * (Math.random() - 0.5) * 2;
      
      positions[i3] = wingX;
      positions[i3 + 1] = wingY;
      positions[i3 + 2] = wingZ * 3;
    } else if (t < 0.85) {
      // Engines
      const engineT = (t - 0.7) / 0.15;
      const isRightEngine = engineT < 0.5;
      const localT = isRightEngine ? engineT * 2 : (engineT - 0.5) * 2;
      
      const engineX = -2 + localT * 6;
      const engineY = (isRightEngine ? 1 : -1) * (8 + Math.random() * 4);
      const engineRadius = 1.5;
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * engineRadius;
      
      positions[i3] = engineX;
      positions[i3 + 1] = engineY + Math.cos(angle) * r;
      positions[i3 + 2] = -1 + Math.sin(angle) * r;
    } else {
      // Enhanced tail section
      const tailT = (t - 0.85) / 0.15;
      
      if (tailT < 0.7) {
        // Horizontal stabilizer
        const stabT = tailT / 0.7;
        const x = -10 + stabT * 6;
        const y = (Math.random() - 0.5) * 12;
        const z = Math.sin(stabT * Math.PI) * 0.8;
        
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;
      } else {
        // Vertical stabilizer with rudder
        const rudderT = (tailT - 0.7) / 0.3;
        const x = -9 + rudderT * 5;
        const y = (Math.random() - 0.5) * 3;
        const z = 2 + Math.random() * 8;
        
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;
      }
    }
  }
  
  return positions;
}

export function generateEnhancedSatelliteShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.2) {
      // Main satellite body with detailed structure
      const bodyT = t / 0.2;
      
      // Create modular satellite structure
      const moduleIndex = Math.floor(bodyT * 3);
      const localT = (bodyT * 3) % 1;
      
      const moduleSize = [6, 8, 6][moduleIndex];
      const moduleHeight = [3, 5, 3][moduleIndex];
      const moduleY = [-3, 0, 3][moduleIndex];
      
      const x = (Math.random() - 0.5) * moduleSize;
      const y = moduleY + (Math.random() - 0.5) * moduleHeight;
      const z = (Math.random() - 0.5) * 10;
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    } else if (t < 0.6) {
      // Enhanced solar panels with detailed structure
      const panelT = (t - 0.2) / 0.4;
      const isLeftPanel = panelT < 0.5;
      const localT = isLeftPanel ? panelT * 2 : (panelT - 0.5) * 2;
      
      // Create realistic solar panel grid
      const cellsX = 20;
      const cellsY = 15;
      const cellX = Math.floor(localT * cellsX);
      const cellY = Math.floor(Math.random() * cellsY);
      
      const panelX = (isLeftPanel ? -1 : 1) * (12 + (cellX / cellsX) * 10);
      const panelY = (cellY / cellsY - 0.5) * 16;
      const panelZ = (Math.random() - 0.5) * 1;
      
      // Add solar cell details
      const cellSize = 0.8;
      const cellOffset = (Math.random() - 0.5) * cellSize;
      
      positions[i3] = panelX + cellOffset;
      positions[i3 + 1] = panelY + cellOffset;
      positions[i3 + 2] = panelZ;
    } else if (t < 0.8) {
      // Communication dish with parabolic shape
      const dishT = (t - 0.6) / 0.2;
      const angle = dishT * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 6;
      
      // Create parabolic dish shape
      const dishDepth = radius * radius / 16;
      
      positions[i3] = Math.cos(angle) * radius - 3;
      positions[i3 + 1] = Math.sin(angle) * radius + 10;
      positions[i3 + 2] = dishDepth + Math.random() * 0.5;
    } else {
      // Instruments and antennas
      const instrT = (t - 0.8) / 0.2;
      
      if (instrT < 0.5) {
        // Various antennas
        const antennaType = Math.floor(Math.random() * 4);
        const antennaHeight = 2 + Math.random() * 10;
        
        switch (antennaType) {
          case 0: // Whip antenna
            positions[i3] = (Math.random() - 0.5) * 2;
            positions[i3 + 1] = (Math.random() - 0.5) * 2;
            positions[i3 + 2] = 6 + antennaHeight;
            break;
          case 1: // Helical antenna
            const helixAngle = instrT * Math.PI * 8;
            positions[i3] = Math.cos(helixAngle) * 2;
            positions[i3 + 1] = Math.sin(helixAngle) * 2;
            positions[i3 + 2] = 6 + instrT * 8;
            break;
          case 2: // Patch antenna
            positions[i3] = (Math.random() - 0.5) * 4;
            positions[i3 + 1] = (Math.random() - 0.5) * 4;
            positions[i3 + 2] = 8 + Math.random() * 2;
            break;
          default: // Omnidirectional
            const omniAngle = Math.random() * Math.PI * 2;
            const omniRadius = 1 + Math.random() * 2;
            positions[i3] = Math.cos(omniAngle) * omniRadius;
            positions[i3 + 1] = Math.sin(omniAngle) * omniRadius;
            positions[i3 + 2] = 7 + Math.random() * 4;
        }
      } else {
        // Scientific instruments
        const x = (Math.random() - 0.5) * 8;
        const y = (Math.random() - 0.5) * 8;
        const z = 4 + Math.random() * 6;
        
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;
      }
    }
  }
  
  return positions;
}

export function generateEnhancedDashboardShape(particleCount: number): Float32Array {
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const i3 = i * 3;
    
    if (t < 0.3) {
      // Main display screens with realistic layouts
      const screenT = t / 0.3;
      const screenIndex = Math.floor(screenT * 4);
      const localT = (screenT * 4) % 1;
      
      // Different screen regions
      const screens = [
        { x: [-12, 12], y: [4, 12], content: 'primary' },
        { x: [-12, 12], y: [-4, 4], content: 'secondary' },
        { x: [-12, 12], y: [-12, -4], content: 'status' },
        { x: [14, 20], y: [-8, 8], content: 'side' }
      ];
      
      const screen = screens[screenIndex] || screens[0];
      let x, y;
      
      if (screen.content === 'primary') {
        // Create grid pattern for main display
        const gridX = Math.floor(localT * 24);
        const gridY = Math.floor(Math.random() * 8);
        x = screen.x[0] + (gridX / 24) * (screen.x[1] - screen.x[0]);
        y = screen.y[0] + (gridY / 8) * (screen.y[1] - screen.y[0]);
      } else {
        x = screen.x[0] + Math.random() * (screen.x[1] - screen.x[0]);
        y = screen.y[0] + Math.random() * (screen.y[1] - screen.y[0]);
      }
      
      const z = (Math.random() - 0.5) * 1.5;
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    } else if (t < 0.5) {
      // Control panels and buttons
      const controlT = (t - 0.3) / 0.2;
      const panelIndex = Math.floor(controlT * 6);
      
      // Different control panel layouts
      const panels = [
        { x: [-22, -14], y: [-6, 6] },  // Left panel
        { x: [14, 22], y: [-6, 6] },    // Right panel
        { x: [-10, 10], y: [-16, -12] }, // Bottom panel
        { x: [-6, 6], y: [14, 18] },     // Top panel
        { x: [-24, -20], y: [8, 12] },   // Upper left
        { x: [20, 24], y: [8, 12] }      // Upper right
      ];
      
      const panel = panels[panelIndex] || panels[0];
      const x = panel.x[0] + Math.random() * (panel.x[1] - panel.x[0]);
      const y = panel.y[0] + Math.random() * (panel.y[1] - panel.y[0]);
      const z = 1 + Math.random() * 2; // Raised buttons
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    } else if (t < 0.7) {
      // Data visualization - complex graphs
      const vizT = (t - 0.5) / 0.2;
      
      if (vizT < 0.3) {
        // 3D bar charts
        const barIndex = Math.floor(vizT * 40 / 0.3);
        const barX = (barIndex % 20 - 10) * 1.2;
        const barY = Math.floor(barIndex / 20) * 6 - 3;
        const barHeight = (Math.sin(barIndex * 0.3) + 1) * 5;
        const barZ = -8 + Math.random() * barHeight;
        
        positions[i3] = barX;
        positions[i3 + 1] = barY;
        positions[i3 + 2] = barZ;
      } else if (vizT < 0.6) {
        // Network diagrams
        const nodeT = (vizT - 0.3) / 0.3;
        const nodeIndex = Math.floor(nodeT * 20);
        const angle = (nodeIndex / 20) * Math.PI * 2;
        const radius = 8 + Math.sin(nodeIndex * 0.7) * 4;
        
        positions[i3] = Math.cos(angle) * radius;
        positions[i3 + 1] = Math.sin(angle) * radius;
        positions[i3 + 2] = Math.cos(nodeT * Math.PI * 4) * 2;
      } else {
        // Real-time waveforms
        const waveT = (vizT - 0.6) / 0.4;
        const waveX = (waveT - 0.5) * 24;
        const frequency1 = Math.sin(waveT * Math.PI * 12) * 3;
        const frequency2 = Math.cos(waveT * Math.PI * 8) * 2;
        const frequency3 = Math.sin(waveT * Math.PI * 20) * 1;
        const waveY = frequency1 + frequency2 + frequency3;
        
        positions[i3] = waveX;
        positions[i3 + 1] = waveY;
        positions[i3 + 2] = Math.sin(waveT * Math.PI * 6) * 1.5;
      }
    } else {
      // Ambient interface elements and decorations
      const ambientT = (t - 0.7) / 0.3;
      
      if (ambientT < 0.5) {
        // Floating UI elements
        const elementT = ambientT * 2;
        const orbitAngle = elementT * Math.PI * 2 + i * 0.1;
        const orbitRadius = 25 + Math.sin(elementT * Math.PI * 3) * 5;
        
        positions[i3] = Math.cos(orbitAngle) * orbitRadius;
        positions[i3 + 1] = Math.sin(orbitAngle) * orbitRadius;
        positions[i3 + 2] = Math.sin(elementT * Math.PI * 4) * 3;
      } else {
        // Holographic projections
        const holoT = (ambientT - 0.5) * 2;
        const holoAngle = holoT * Math.PI * 2 * 3;
        const holoRadius = 15 + Math.sin(holoT * Math.PI * 6) * 8;
        const holoHeight = Math.sin(holoT * Math.PI * 8) * 6;
        
        positions[i3] = Math.cos(holoAngle) * holoRadius;
        positions[i3 + 1] = Math.sin(holoAngle) * holoRadius + holoHeight;
        positions[i3 + 2] = Math.cos(holoT * Math.PI * 5) * 4;
      }
    }
  }
  
  return positions;
}