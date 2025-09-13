import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  generateEnhancedLogoShape, 
  generateEnhancedPlaneShape, 
  generateEnhancedSatelliteShape, 
  generateEnhancedDashboardShape 
} from '../utils/enhancedShapeGenerators';

const PARTICLE_COUNT = 3000;

export function useParticleAnimation() {
  const [currentShape, setCurrentShape] = useState<string>('logo');
  const [currentStage, setCurrentStage] = useState<string>('Company Logo');
  const [targetPositions, setTargetPositions] = useState<Float32Array>(new Float32Array());
  const [isAnimating, setIsAnimating] = useState(false);
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize with enhanced logo shape
  useEffect(() => {
    const logoPositions = generateEnhancedLogoShape(PARTICLE_COUNT);
    setTargetPositions(logoPositions);
  }, []);

  const updateShape = useCallback((shape: string, positions: Float32Array, stage: string) => {
    setCurrentShape(shape);
    setCurrentStage(stage);
    setTargetPositions(positions);
  }, []);

  const showLogo = useCallback(() => {
    const positions = generateEnhancedLogoShape(PARTICLE_COUNT);
    updateShape('logo', positions, 'Company Logo');
  }, [updateShape]);

  const showPlane = useCallback(() => {
    const positions = generateEnhancedPlaneShape(PARTICLE_COUNT);
    updateShape('plane', positions, 'Enhanced Airplane');
  }, [updateShape]);

  const showSatellite = useCallback(() => {
    const positions = generateEnhancedSatelliteShape(PARTICLE_COUNT);
    updateShape('satellite', positions, 'Advanced Satellite');
  }, [updateShape]);

  const showDashboard = useCallback(() => {
    const positions = generateEnhancedDashboardShape(PARTICLE_COUNT);
    updateShape('dashboard', positions, 'Advanced Dashboard');
  }, [updateShape]);

  const startSequence = useCallback(() => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    let step = 0;

    const nextStep = () => {
      switch (step) {
        case 0:
          showLogo();
          break;
        case 1:
          showPlane();
          break;
        case 2:
          showSatellite();
          break;
        case 3:
          showDashboard();
          break;
        case 4:
          showLogo();
          setIsAnimating(false);
          return;
      }
      step++;
      sequenceTimeoutRef.current = setTimeout(nextStep, 1800); // Faster morphing sequence
    };

    nextStep();
  }, [isAnimating, showLogo, showPlane, showSatellite, showDashboard]);

  const resetAnimation = useCallback(() => {
    if (sequenceTimeoutRef.current) {
      clearTimeout(sequenceTimeoutRef.current);
    }
    setIsAnimating(false);
    showLogo();
  }, [showLogo]);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (sequenceTimeoutRef.current) {
        clearTimeout(sequenceTimeoutRef.current);
      }
    };
  }, []);

  return {
    currentShape,
    currentStage,
    targetPositions,
    isAnimating,
    showLogo,
    showPlane,
    showSatellite,
    showDashboard,
    startSequence,
    resetAnimation,
  };
}
