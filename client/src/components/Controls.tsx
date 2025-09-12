import { useParticleAnimation } from '../hooks/useParticleAnimation';

export default function Controls() {
  const { 
    currentShape, 
    showLogo, 
    showPlane, 
    showSatellite, 
    showDashboard, 
    startSequence, 
    resetAnimation,
    isAnimating 
  } = useParticleAnimation();

  const buttons = [
    { label: 'Logo', action: showLogo, shape: 'logo' },
    { label: 'Start Sequence', action: startSequence, shape: 'sequence' },
    { label: 'Plane', action: showPlane, shape: 'plane' },
    { label: 'Satellite', action: showSatellite, shape: 'satellite' },
    { label: 'Dashboard', action: showDashboard, shape: 'dashboard' },
    { label: 'Reset', action: resetAnimation, shape: 'reset' },
  ];

  return (
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
      <div className="flex gap-4 flex-wrap justify-center">
        {buttons.map((button) => (
          <button
            key={button.label}
            onClick={button.action}
            disabled={isAnimating && button.shape === 'sequence'}
            className={`
              px-6 py-3 rounded-full font-semibold text-sm transition-all duration-300
              backdrop-blur-md border border-white/20
              ${currentShape === button.shape || (button.shape === 'sequence' && isAnimating)
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30'
                : 'bg-black/30 text-gray-300 hover:bg-black/50 hover:text-white hover:border-white/40'
              }
              ${isAnimating && button.shape === 'sequence' ? 'opacity-50 cursor-not-allowed' : 'hover:transform hover:scale-105'}
            `}
          >
            {button.label}
          </button>
        ))}
      </div>
    </div>
  );
}
