import { useState, useCallback, useRef, useEffect } from 'react';
import { generateLogoShape, generatePlaneShape, generateSatelliteShape, generateDashboardShape } from '../utils/shapeGenerators';

const PARTICLE_COUNT = 2500;

export function useParticleAnimation() {
  const [currentShape, setCurrentShape] = useState<string>('logo');
  const [currentStage, setCurrentStage] = useState<string>('Company Logo');
  const [targetPositions, setTargetPositions] = useState<Float32Array>(new Float32Array());
  const [isAnimating, setIsAnimating] = useState(false);
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize with logo shape
  useEffect(() => {
    const logoPositions = generateLogoShape(PARTICLE_COUNT);
    setTargetPositions(logoPositions);
  }, []);

  const updateShape = useCallback((shape: string, positions: Float32Array, stage: string) => {
    setCurrentShape(shape);
    setCurrentStage(stage);
    setTargetPositions(positions);
  }, []);

  const showLogo = useCallback(() => {
    const positions = generateLogoShape(PARTICLE_COUNT);
    updateShape('logo', positions, 'Company Logo');
  }, [updateShape]);

  const showPlane = useCallback(() => {
    const positions = generatePlaneShape(PARTICLE_COUNT);
    updateShape('plane', positions, 'Airplane');
  }, [updateShape]);

  const showSatellite = useCallback(() => {
    const positions = generateSatelliteShape(PARTICLE_COUNT);
    updateShape('satellite', positions, 'Satellite');
  }, [updateShape]);

  const showDashboard = useCallback(() => {
    const positions = generateDashboardShape(PARTICLE_COUNT);
    updateShape('dashboard', positions, 'Dashboard Interface');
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
      sequenceTimeoutRef.current = setTimeout(nextStep, 3500);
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
