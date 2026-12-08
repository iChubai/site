import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import React, { Suspense, useEffect } from 'react'
import { SpotLight, Text, ScrollControls } from '@react-three/drei'
import { LoopingScroll, LoopItem } from './LoopingScroll.jsx'
import Motto from './Motto.jsx'
import { EXHIBIT_SPACING, getLoopLength } from './loop.mjs'
import { EffectComposer, Vignette } from '@react-three/postprocessing'
import { TextureLoader, Vector3, sRGBEncoding } from 'three'

const ART_PIECES = [
  {
    title: '在雨后醒来',
    artist: '艾志恒Asen',
    imgPath: '/zai-yu-hou-xing-lai.jpg',
  },
  {
    title: 'Life After Small Town',
    artist: '艾志恒Asen',
    imgPath: '/life-after-small-town.jpg',
  },
  {
    title: 'NESA',
    artist: '艾志恒Asen',
    imgPath: '/nesa.jpg',
  },
  {
    title: 'Small Town Kid',
    artist: '艾志恒Asen',
    imgPath: '/small-town-kid.jpg',
  },
  {
    title: 'Small Town Legend',
    artist: '艾志恒Asen',
    imgPath: '/small-town-legend.jpg',
  },
  {
    title: '2014 Forest Hills Drive',
    artist: 'J. Cole',
    imgPath: '/2014-forest-hills-drive.jpg',
  },
  {
    title: '4 Your Eyez Only',
    artist: 'J. Cole',
    imgPath: '/4-your-eyez-only.jpg',
  },
  {
    title: 'The Off-Season',
    artist: 'J. Cole',
    imgPath: '/the-off-season.jpg',
  },
  {
    title: 'GNX',
    artist: 'Kendrick Lamar',
    imgPath: '/gnx.jpg',
  },
  {
    title: 'ATLANTIS',
    artist: 'GALI',
    imgPath: '/atlantis.jpg',
  },
]

const WallArt = (props) => {
  const { art, i } = props
  const { viewport, gl } = useThree()
  const { width: w, height: h } = viewport
  const x = (i + 1) * EXHIBIT_SPACING
  const coverSize = Math.min(3.5, w * 0.84, h * 0.48)
  const coverY = 0.24
  const plaqueWidth = Math.min(2.7, coverSize * 0.88)
  const plaqueHeight = 0.64
  const plaqueY = coverY - coverSize / 2 - 0.56
  const texture = useLoader(TextureLoader, art.imgPath)

  useEffect(() => {
    texture.encoding = sRGBEncoding
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    texture.needsUpdate = true
  }, [texture, gl])

  return (
    <>
      <group>
        <SpotLight
          position={[x - Math.min(w / 4, 2.2), coverY + coverSize / 2 + 0.72, 1.2]}
          penumbra={1}
          angle={0.65}
          attenuation={1}
          anglePower={5}
          intensity={4.2}
          distance={10}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          color={0xffffff}
        />
        <mesh castShadow position={[x, coverY, 0]}>
          <boxBufferGeometry attach="geometry" args={[coverSize, coverSize, 0.08]} />
          <meshStandardMaterial attach="material-0" color="#161616" roughness={0.75} metalness={0.1} />
          <meshStandardMaterial attach="material-1" color="#161616" roughness={0.75} metalness={0.1} />
          <meshStandardMaterial attach="material-2" color="#161616" roughness={0.75} metalness={0.1} />
          <meshStandardMaterial attach="material-3" color="#161616" roughness={0.75} metalness={0.1} />
          <meshStandardMaterial
            attach="material-4"
            map={texture}
            color="#ececec"
            roughness={0.68}
            metalness={0.08}
          />
          <meshStandardMaterial attach="material-5" color="#161616" roughness={0.75} metalness={0.1} />
        </mesh>

        <mesh position={[x, plaqueY, 0]}>
          <planeGeometry args={[plaqueWidth, plaqueHeight]} />
          <meshStandardMaterial color={0xFAEBD7} roughness={0.9} metalness={0.04} />
          <Text
            position={[0, 0.1, 0.01]}
            fontSize={0.175}
            maxWidth={plaqueWidth - 0.24}
            color="#181715"
            anchorX="center"
            anchorY="middle"
            font="../fonts/noto-serif-sc-gallery-600.woff"
          >
            {art.title}
          </Text>
          <Text
            position={[0, -0.145, 0.01]}
            fontSize={0.115}
            maxWidth={plaqueWidth - 0.24}
            letterSpacing={0.03}
            color="#5e574e"
            anchorX="center"
            anchorY="middle"
            font="../fonts/noto-serif-sc-gallery-400.woff"
          >
            {art.artist}
          </Text>
        </mesh>
      </group>
    </>
  )
}

const Scene = () => {
  const { width: screenWidth } = useThree((state) => state.viewport);
  const loopLength = getLoopLength(ART_PIECES.length)
  const textScale = screenWidth < 5.5 ? 2 : 4

  return (
    <Suspense fallback={null}>
      <ScrollControls infinite horizontal damping={4} pages={1 + loopLength / screenWidth} distance={1}>
        <LoopingScroll>
          <LoopItem anchor={0} length={loopLength}>
            <Motto textScale={textScale} />
          </LoopItem>

          {ART_PIECES.map((art, i) => {
            return (
              <LoopItem key={art.imgPath} anchor={(i + 1) * EXHIBIT_SPACING} length={loopLength}>
                <WallArt i={i} art={art} />
              </LoopItem>
            )
          })
          }
        </LoopingScroll>
      </ScrollControls>
    </Suspense >
  )
}

const Rig = () => {
  const { camera, mouse } = useThree()
  const vec = new Vector3()
  return useFrame(() => camera.position.lerp(vec.set(mouse.x * 0.5, mouse.y * 0.5, camera.position.z), 0.2))
}

function App() {
  return (
    <Canvas shadows camera >
      <ambientLight intensity={0.48} color={0xffffff} />

      {/* This is the wall that supports shadows */}
      <mesh
        position={[0, 0, -0.1]}
        receiveShadow
      >
        <planeGeometry args={[20, 15]} />
        <meshStandardMaterial color={0x000000} />
      </mesh>
      <Scene />

      <EffectComposer>
        {/* <Noise opacity={0.01} /> */}
        <Vignette eskil={false} offset={0.1} darkness={0.5} />
      </EffectComposer>

      <Rig />
    </Canvas>
  )
}

export default App;