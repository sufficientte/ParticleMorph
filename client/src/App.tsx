import { Canvas } from "@react-three/fiber";
import React, { Suspense, useEffect, useState, Component, ReactNode } from "react";
import "@fontsource/inter";
import PhysicsParticleSystem from "./components/PhysicsParticleSystem";
import Controls from "./components/Controls";
import StageInfo from "./components/StageInfo";

// Types for the error boundary
interface WebGLErrorBoundaryProps {
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

// WebGL Error Boundary Component
class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): WebGLErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('WebGL Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black flex flex-col items-center justify-center text-center p-8">
          <div className="text-red-400 text-2xl font-bold mb-4">WebGL Not Available</div>
          <div className="text-gray-300 text-lg mb-6 max-w-2xl">
            Your browser or device doesn't support WebGL, which is required for the 3D particle animation.
          </div>
          <div className="text-gray-400 text-sm max-w-xl">
            Please try using a different browser (Chrome, Firefox, Edge) or enable hardware acceleration in your browser settings.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Function to check WebGL support
function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!context;
  } catch (e) {
    return false;
  }
}

function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    // Check WebGL support before showing canvas
    const supported = checkWebGLSupport();
    setWebglSupported(supported);
    
    if (supported) {
      setShowCanvas(true);
    }
  }, []);

  if (!webglSupported) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black flex flex-col items-center justify-center text-center p-8">
        <div className="text-red-400 text-2xl font-bold mb-4">WebGL Not Supported</div>
        <div className="text-gray-300 text-lg mb-6 max-w-2xl">
          Your browser doesn't support WebGL, which is required for the 3D particle animation.
        </div>
        <div className="text-gray-400 text-sm max-w-xl mb-8">
          Please try using a different browser (Chrome, Firefox, Edge) or enable hardware acceleration.
        </div>
        <div className="backdrop-blur-md bg-black/30 p-4 rounded-lg border border-white/10">
          <div className="font-bold text-white mb-2">Expected Animation Features:</div>
          <div className="text-gray-300 text-sm">
            • Ultra-small particle morphing (2500+ particles)<br/>
            • Logo → Plane → Satellite → Dashboard transitions<br/>
            • Smooth animations with turbulence effects<br/>
            • Interactive controls for shape switching
          </div>
        </div>
      </div>
    );
  }

  if (!showCanvas) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Initializing WebGL...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black">
      {/* Info Panel */}
      <div className="absolute top-6 left-6 z-20 text-gray-300 text-sm backdrop-blur-md bg-black/30 p-4 rounded-lg border border-white/10">
        <div className="font-bold text-white">3D Hero Animation</div>
        <div>Logo → Particles → Shapes → Logo</div>
        <div className="mt-2 text-xs opacity-80">
          Dark theme optimized<br />
          Premium particle effects
        </div>
      </div>

      {/* Stage Info */}
      <StageInfo />

      {/* Three.js Canvas with Error Boundary */}
      <WebGLErrorBoundary>
        <Canvas
          camera={{
            position: [0, 0, 30],
            fov: 75,
            near: 0.1,
            far: 1000,
          }}
          gl={{
            antialias: false, // Disable for better compatibility
            alpha: true,
            powerPreference: "default", // Use default instead of high-performance
            preserveDrawingBuffer: false,
            stencil: false,
            depth: true,
            failIfMajorPerformanceCaveat: false,
          }}
          style={{ background: 'transparent' }}
          onError={(error) => {
            console.error('Canvas error:', error);
            throw new Error('Failed to initialize WebGL context');
          }}
        >
          <color attach="background" args={["#000000"]} />
          
          {/* Ambient lighting for subtle illumination */}
          <ambientLight intensity={0.2} />
          <directionalLight position={[10, 10, 5]} intensity={0.5} />

          <Suspense 
            fallback={
              <mesh>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color="cyan" wireframe />
              </mesh>
            }
          >
            <PhysicsParticleSystem />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      {/* Controls */}
      <Controls />

      {/* Reference */}
      <div className="absolute bottom-4 right-4 z-20">
        <a 
          href="https://scale.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-gray-400 hover:text-cyan-400 text-xs transition-colors duration-200 backdrop-blur-md bg-black/20 px-2 py-1 rounded border border-white/10"
        >
          scale.com
        </a>
      </div>
    </div>
  );
}

export default App;
