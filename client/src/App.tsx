import { Canvas } from "@react-three/fiber";
import React, { Suspense, useEffect, useState, Component, ReactNode } from "react";
import "@fontsource/inter";
import * as THREE from "three";
import PhysicsParticleSystem from "./components/PhysicsParticleSystem";
import Canvas2DFallback from "./components/Canvas2DFallback";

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
        <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black">
        </div>
      );
    }
    return this.props.children;
  }
}

// Robust WebGL2 detection (Three.js r163+ requires WebGL2)
function checkWebGLSupport(): { supported: boolean; webgl2: boolean } {
  try {
    const canvas = document.createElement('canvas');
    
    // Test WebGL2 only (required for modern Three.js)
    try {
      const webgl2Context = canvas.getContext('webgl2', {
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
        preserveDrawingBuffer: false,
        stencil: false,
        depth: true,
        failIfMajorPerformanceCaveat: false,
      });
      
      if (webgl2Context) {
        console.log('WebGL2 context available - will use Three.js');
        return { supported: true, webgl2: true };
      }
    } catch (e) {
      console.log('WebGL2 not available:', e);
    }
    
    console.log('WebGL2 not supported - will use Canvas2D fallback');
    return { supported: false, webgl2: false };
  } catch (e) {
    console.log('WebGL detection failed:', e);
    return { supported: false, webgl2: false };
  }
}

function App() {
  const [webglInfo, setWebglInfo] = useState<{ supported: boolean; webgl2: boolean } | null>(null);

  useEffect(() => {
    // Robust WebGL detection on mount
    const info = checkWebGLSupport();
    setWebglInfo(info);
    
    if (!info.supported) {
      console.log('WebGL not supported, will use Canvas2D fallback');
    } else {
      console.log(`WebGL supported: ${info.webgl2 ? 'WebGL2' : 'WebGL1'}`);
    }
  }, []);

  // Show loading state during detection
  if (!webglInfo) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      </div>
    );
  }

  // Use Canvas2D fallback if WebGL is not supported
  if (!webglInfo.supported) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black">
        <Canvas2DFallback />
      </div>
    );
  }

  return (
    <div className="w-full h-screen relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black">
      {/* Three.js Canvas with Error Boundary */}
      <WebGLErrorBoundary>
        <Canvas
          camera={{
            position: [0, 0, 30],
            fov: 75,
            near: 0.1,
            far: 1000,
          }}
          dpr={[1, 1]} // Fixed DPR to reduce GPU memory pressure
          gl={(canvas) => {
            // Use WebGL2 with defensive creation (Three.js r163+ requires WebGL2)
            try {
              const contextAttributes = {
                antialias: false,
                alpha: true,
                powerPreference: "low-power" as const,
                preserveDrawingBuffer: false,
                stencil: false,
                depth: true,
                failIfMajorPerformanceCaveat: false,
              };
              
              // Three.js r163+ requires WebGL2
              const context = canvas.getContext('webgl2', contextAttributes) as WebGL2RenderingContext;
              if (!context) {
                throw new Error('Failed to create WebGL2 context');
              }
              
              console.log('Successfully created WebGL2 renderer');
              return new THREE.WebGLRenderer({ canvas, context, ...contextAttributes });
            } catch (error) {
              console.error('WebGL2 renderer creation failed:', error);
              throw error;
            }
          }}
          style={{ background: 'transparent' }}
          onCreated={({ gl }) => {
            // Add WebGL context loss handlers
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              console.log('WebGL context lost, preventing default');
            }, false);
            canvas.addEventListener('webglcontextrestored', () => {
              console.log('WebGL context restored');
            }, false);
          }}
          onError={(error) => {
            console.error('Canvas error:', error);
            // Don't throw to avoid error boundary loops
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
    </div>
  );
}

export default App;
