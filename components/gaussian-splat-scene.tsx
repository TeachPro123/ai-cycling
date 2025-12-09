"use client"

import { useMemo, Suspense, useState, useEffect } from "react"
import { Canvas, useLoader } from "@react-three/fiber"
import { OrbitControls, PerspectiveCamera } from "@react-three/drei"
import { TextureLoader } from "three"
import * as THREE from "three"

interface GaussianSplatSceneProps {
  panoramaImage: string
  isDaytime: boolean
}

// 全景图背景 - 高质量渲染
function PanoramaBackground({ imageUrl }: { imageUrl: string }) {
  const texture = useLoader(TextureLoader, imageUrl)

  // 优化纹理设置以提高清晰度
  useMemo(() => {
    if (texture) {
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      texture.minFilter = THREE.LinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.generateMipmaps = true
      texture.anisotropy = 16 // 提高各向异性过滤以获得更好的清晰度
    }
  }, [texture])

  return (
    <mesh>
      {/* 增加球面细分度以获得更平滑的渲染 (64x64 分段) */}
      <sphereGeometry args={[50, 64, 64]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  )
}

// 主场景组件
function SceneContent({ panoramaImage, isDaytime }: GaussianSplatSceneProps) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 0]} fov={75} />
      <OrbitControls
        enableZoom={true}
        enablePan={false}
        minDistance={1}
        maxDistance={10}
        autoRotate={false}
        enableDamping={true}
        dampingFactor={0.05}
      />
      
      {/* 全景图背景 - 清晰渲染 */}
      <PanoramaBackground imageUrl={panoramaImage} />
      
      {/* 环境光 - 根据白天/夜晚调整 */}
      <ambientLight intensity={isDaytime ? 1.0 : 0.4} />
    </>
  )
}

export function GaussianSplatScene({ panoramaImage, isDaytime }: GaussianSplatSceneProps) {
  const [dpr, setDpr] = useState(1)

  useEffect(() => {
    // 在客户端设置设备像素比
    setDpr(Math.min(window.devicePixelRatio || 1, 2))
  }, [])

  return (
    <div className="w-full h-full bg-black">
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
        }}
        dpr={dpr}
        camera={{ position: [0, 0, 0], fov: 75 }}
      >
        <Suspense fallback={null}>
          <SceneContent panoramaImage={panoramaImage} isDaytime={isDaytime} />
        </Suspense>
      </Canvas>
    </div>
  )
}
