import { useParticleAnimation } from '../hooks/useParticleAnimation';

export default function StageInfo() {
  const { currentShape, currentStage } = useParticleAnimation();

  const getStageTitle = (shape: string) => {
    switch (shape) {
      case 'logo': return 'Company Logo';
      case 'plane': return 'Airplane';
      case 'satellite': return 'Satellite';
      case 'dashboard': return 'Dashboard Interface';
      default: return 'Animation System';
    }
  };

  return (
    <div className="absolute top-6 right-6 z-20 text-gray-300 backdrop-blur-md bg-black/30 p-5 rounded-lg border border-white/10 min-w-[250px]">
      <div className="text-cyan-400 font-bold text-lg mb-2">
        {currentStage || getStageTitle(currentShape)}
      </div>
      <div className="text-sm opacity-80">
        Sequence: Logo → Plane → Satellite → Dashboard
      </div>
      <div className="mt-3 text-xs opacity-60">
        Ultra-small particles: 2500+<br />
        Optimized morphing algorithms
      </div>
    </div>
  );
}
