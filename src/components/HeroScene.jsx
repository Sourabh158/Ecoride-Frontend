import { Canvas } from '@react-three/fiber';
import { useGLTF, Stage, PresentationControls, Float, PerspectiveCamera } from '@react-three/drei';
import { Suspense } from 'react';

function Model() {
  const { scene } = useGLTF('/models/lamborghini-aventador/source/car.glb'); 
  
  scene.traverse((child) => {
    if (child.isMesh) {
      // Emerald / Dark Grey Body for contrast on white
      if (child.name.toLowerCase().includes("body") || child.name.toLowerCase().includes("paint")) {
        child.material.color.set('#10B981'); 
        child.material.metalness = 0.8;
        child.material.roughness = 0.2;
      }
    }
  });

  return <primitive object={scene} scale={2} />;
}

const HeroScene = () => {
  return (
    <div style={{ height: "100%", width: "100%", background: "#FFFFFF" }}>
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[4, 2, 5]} fov={40} />
        {/* Intense lighting for white environment */}
        <ambientLight intensity={1.5} />
        <spotLight position={[10, 10, 10]} intensity={2} castShadow />
        
        <Suspense fallback={null}>
          <Stage environment="apartment" intensity={0.5} contactShadow={true}>
            <PresentationControls speed={1} global zoom={0.7} polar={[-0.1, Math.PI / 4]}>
              <Float speed={1} rotationIntensity={0.1} floatIntensity={0.2}>
                <Model />
              </Float>
            </PresentationControls>
          </Stage>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroScene;