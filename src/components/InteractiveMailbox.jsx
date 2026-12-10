import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

function MailboxModel({ isOpen, onToggle, sent }) {
  const doorRef = useRef()
  const flagRef = useRef()
  const letterRef = useRef()
  const clock = useRef(-1) // seconds since "Send wish" was pressed

  useEffect(() => {
    clock.current = sent ? 0 : -1
  }, [sent])

  useFrame((_, dt) => {
    if (clock.current >= 0) clock.current += dt
    const s = clock.current
    const sending = s > 0.15 && s < 2.0 // door stays open while the letter goes in

    if (doorRef.current) {
      const target = isOpen || sending ? 1.4 : 0
      doorRef.current.rotation.x = THREE.MathUtils.lerp(doorRef.current.rotation.x, target, 0.1)
    }
    if (flagRef.current) {
      const target = s > 2.2 ? 0 : -1.45 // flag goes up once the wish is delivered
      flagRef.current.rotation.x = THREE.MathUtils.lerp(flagRef.current.rotation.x, target, 0.12)
    }
    if (letterRef.current) {
      const live = s > 0.5 && s < 2.0
      letterRef.current.visible = live
      if (live) {
        const k = Math.min(1, (s - 0.5) / 1.4)
        const drop = Math.min(1, k * 2) // fall onto the open door...
        const slide = Math.max(0, k * 2 - 1) // ...then slide in
        letterRef.current.position.set(0, 1.7 - 1.4 * drop, 2.0 - 1.7 * slide)
        letterRef.current.rotation.z = (1 - drop) * 0.5
      }
    }
  })

  const redPaint = { color: '#c81e1e', roughness: 0.3, metalness: 0.2 }
  const darkInterior = { color: '#1a1a1a', roughness: 0.9 }
  const metalTrim = { color: '#d1d5db', roughness: 0.3, metalness: 0.8 }
  const woodPost = { color: '#7c4a27', roughness: 0.8 }

  return (
    <group
      position={[0, -0.3, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
    >
      {/* MAILBOX BODY */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[1, 0.6, 2.2]} />
        <meshStandardMaterial {...redPaint} />
      </mesh>
      <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.5, 2.2, 32]} />
        <meshStandardMaterial {...redPaint} />
      </mesh>
      <mesh position={[0, 0.3, 1.09]}>
        <boxGeometry args={[0.88, 0.52, 0.05]} />
        <meshStandardMaterial {...darkInterior} />
      </mesh>
      <mesh position={[0, 0.56, 1.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.05, 32]} />
        <meshStandardMaterial {...darkInterior} />
      </mesh>

      {/* HINGED FRONT DOOR */}
      <group ref={doorRef} position={[0, 0, 1.11]}>
        <mesh position={[0, 0.3, 0.02]} castShadow>
          <boxGeometry args={[1.02, 0.6, 0.06]} />
          <meshStandardMaterial {...redPaint} />
        </mesh>
        <mesh position={[0, 0.6, 0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.51, 0.51, 0.06, 32]} />
          <meshStandardMaterial {...redPaint} />
        </mesh>
        <mesh position={[0, 0.92, 0.08]} castShadow>
          <boxGeometry args={[0.16, 0.06, 0.08]} />
          <meshStandardMaterial {...metalTrim} />
        </mesh>
      </group>

      {/* SIDE FLAG */}
      <group ref={flagRef} position={[0.53, 0.45, 0.3]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.04, 0.65, 0.06]} />
          <meshStandardMaterial {...metalTrim} />
        </mesh>
        <mesh position={[0, 0.55, 0.12]} castShadow>
          <boxGeometry args={[0.04, 0.18, 0.22]} />
          <meshStandardMaterial color="#ffd166" roughness={0.4} />
        </mesh>
      </group>

      {/* THE WISH */}
      <mesh ref={letterRef} visible={false} castShadow>
        <boxGeometry args={[0.62, 0.02, 0.8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>

      {/* WOODEN POST */}
      <mesh position={[0, -1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 2.2, 0.25]} />
        <meshStandardMaterial {...woodPost} />
      </mesh>
    </group>
  )
}

export default function InteractiveMailbox({ sent = false }) {
  const [isOpen, setIsOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const wrap = useRef(null)
  const touch = window.matchMedia('(pointer: coarse)').matches

  // Don't render 3D while it's off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className="mbx3d">
      <Canvas shadows dpr={[1, 2]} frameloop={visible ? 'always' : 'never'} camera={{ position: [2.8, 1.4, 3.6], fov: 40 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 5]} intensity={1.4} castShadow />
        <directionalLight position={[-5, 2, -5]} intensity={0.4} />
        <MailboxModel isOpen={isOpen} onToggle={() => setIsOpen((p) => !p)} sent={sent} />
        <ContactShadows position={[0, -2.5, 0]} opacity={0.4} blur={2} />
        {/* On phones, dragging the mailbox would block page scrolling */}
        <OrbitControls enableZoom={false} enablePan={false} enabled={!touch} />
      </Canvas>
    </div>
  )
}
