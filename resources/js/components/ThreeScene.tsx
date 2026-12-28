import {
    OrbitControls,
    useTexture,
    ContactShadows,
    Center,
    useGLTF,
    useAnimations,
    Environment,
} from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import React, { Suspense } from 'react';
import * as THREE from 'three';
import DecorationBoundary from '@/components/decoration-boundary';
import { useAppearance } from '@/hooks/use-appearance';
import { useHydrated } from '@/hooks/use-hydrated';
import { useIsMobile } from '@/hooks/use-mobile';

function CarModel() {
    const { scene, animations } = useGLTF('/models/car.glb');
    const { actions } = useAnimations(animations, scene);

    React.useEffect(() => {
        if (actions && Object.keys(actions).length > 0) {
            Object.values(actions).forEach((action) => action?.play());
        }

        scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                if ((child as THREE.Mesh).material) {
                    const mat = (child as THREE.Mesh)
                        .material as THREE.MeshStandardMaterial;

                    if (
                        mat.color &&
                        mat.color.r === 0 &&
                        mat.color.g === 0 &&
                        mat.color.b === 0
                    ) {
                        mat.color.set('#000000');
                    }
                }
            }
        });
    }, [scene, actions]);

    return (
        <group position={[0, 0.2, 0]}>
            <Center>
                <primitive object={scene} scale={1.0} />
            </Center>
        </group>
    );
}

function Floor({ isDark }: { isDark: boolean }) {
    const texture = useTexture('/img/concrete_floor.png');
    // eslint-disable-next-line react-hooks/immutability
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(90, 90);
    // eslint-disable-next-line react-hooks/immutability
    texture.colorSpace = THREE.SRGBColorSpace;

    return (
        <group>
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -0.4, 0]}
                receiveShadow
            >
                <planeGeometry args={[1000, 1000]} />
                <meshStandardMaterial
                    map={texture}
                    color={isDark ? '#222222' : '#888888'}
                    roughness={0.9}
                    metalness={0.1}
                />
            </mesh>
        </group>
    );
}

function Lighting({ isDark }: { isDark: boolean }) {
    return (
        <>
            <ambientLight intensity={isDark ? 0.05 : 1.2} />
            <DecorationBoundary>
                <Environment preset={isDark ? 'night' : 'forest'} blur={0.8} />
            </DecorationBoundary>
            {isDark && (
                <>
                    <spotLight
                        color="#ffffff"
                        position={[0, 10, 0]}
                        angle={0.4}
                        penumbra={0.5}
                        decay={1}
                        distance={50}
                        intensity={150}
                        castShadow
                        shadow-mapSize-width={1024}
                        shadow-mapSize-height={1024}
                    />
                    {/* Subtle rim light for the car */}
                    <pointLight
                        position={[5, 2, 5]}
                        intensity={10}
                        color="#ffffff"
                    />
                    <pointLight
                        position={[-5, 2, -5]}
                        intensity={10}
                        color="#ffffff"
                    />
                </>
            )}
            {!isDark && (
                <directionalLight
                    position={[10, 10, 5]}
                    intensity={1.5}
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                />
            )}
        </>
    );
}

export default function ThreeScene() {
    const { resolvedAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const isMobile = useIsMobile();
    const hydrated = useHydrated();

    React.useEffect(() => {
        useGLTF.preload('/models/car.glb');
    }, []);

    const activeIsDark = hydrated ? isDark : false;

    // SSR Guard: Never render Three.js content on the server to avoid Suspense/Canvas errors
    if (!hydrated) {
        return (
            <div
                className={`h-full w-full ${activeIsDark ? 'bg-[#080808]' : 'bg-white'}`}
            />
        );
    }

    return (
        <div
            className={`h-full w-full ${activeIsDark ? 'bg-[#080808]' : 'bg-white'}`}
        >
            <Canvas
                shadows="percentage"
                dpr={[1, 2]}
                gl={{
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: activeIsDark ? 1.5 : 1.0,
                }}
                camera={{
                    position: [4, 2, 4], // Moved closer for better framing
                    fov: isMobile ? 65 : 45,
                }}
            >
                <color
                    attach="background"
                    args={[activeIsDark ? '#080808' : '#ffffff']}
                />
                {activeIsDark && (
                    <fogExp2 attach="fog" args={['#080808', 0.05]} />
                )}

                <Suspense fallback={null}>
                    <Lighting isDark={activeIsDark} />
                    <CarModel />
                    {activeIsDark && <Floor isDark={activeIsDark} />}
                    <ContactShadows
                        opacity={activeIsDark ? 0.6 : 0.4}
                        scale={10}
                        blur={2.5}
                        far={10}
                        position={[0, -0.39, 0]}
                        resolution={512}
                        color="#000000"
                    />
                </Suspense>

                <OrbitControls
                    makeDefault
                    enableDamping
                    dampingFactor={0.05}
                    autoRotate
                    autoRotateSpeed={activeIsDark ? 1.5 : 1.0}
                    maxPolarAngle={Math.PI / 2 - 0.05}
                    enableZoom={false}
                    target={[0, -0.5, 0]}
                />
            </Canvas>
        </div>
    );
}
