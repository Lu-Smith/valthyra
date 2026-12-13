import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

type DeerKind = 'rudolph' | 'light' | 'dark' | 'spotted'

type DeerSpec = {
  kind: DeerKind
  width: number
  left: number
  standingLeft: number
  flying: boolean
}

const furColors: Record<DeerKind, { main: string; shade: string; cream: string; antler: string }> = {
  rudolph: { main: '#986744', shade: '#513c32', cream: '#d8c1a4', antler: '#6f604d' },
  light: { main: '#bd916b', shade: '#775540', cream: '#eadbc8', antler: '#78674f' },
  dark: { main: '#76513d', shade: '#3e332e', cream: '#c4aa8d', antler: '#54483b' },
  spotted: { main: '#b28c69', shade: '#67503d', cream: '#e5d4bd', antler: '#70614f' },
}

function Limb({ fur, swing = 0 }: { fur: string; swing?: number }) {
  return (
    <group rotation={[0, 0, swing]}>
      <mesh position={[0, -0.31, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.065, 0.7, 12]} />
        <meshStandardMaterial color={fur} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.69, 0.015]} castShadow>
        <sphereGeometry args={[0.105, 12, 8]} />
        <meshStandardMaterial color="#332c27" roughness={0.88} />
      </mesh>
    </group>
  )
}

function AntlerBranch({ points, color, radius }: { points: [number, number, number][]; color: string; radius: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points])
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 18, radius, 8, false), [curve, radius])

  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial color={color} roughness={0.72} metalness={0.02} />
    </mesh>
  )
}

function Antlers({ color, variant, x, y, z }: { color: string; variant: number; x: number; y: number; z: number }) {
  const antlerSets = [
    [
      [[0.08, 0.02, 0], [0.13, 0.38, 0], [0.04, 0.7, 0], [-0.04, 1.12, 0], [-0.24, 1.35, 0]],
      [[0.08, 0.68, 0], [-0.23, 0.77, 0], [-0.42, 0.98, 0]],
      [[0.04, 0.98, 0], [0.28, 1.03, 0], [0.42, 1.25, 0]],
      [[-0.04, 1.12, 0], [-0.31, 1.2, 0], [-0.48, 1.4, 0]],
    ],
    [
      [[0.08, 0.02, 0], [0.2, 0.34, 0], [0.12, 0.72, 0], [-0.02, 1.02, 0], [-0.26, 1.2, 0]],
      [[0.12, 0.62, 0], [-0.16, 0.68, 0], [-0.38, 0.9, 0]],
      [[0.12, 0.85, 0], [0.38, 0.92, 0], [0.48, 1.16, 0]],
      [[-0.02, 1.02, 0], [-0.32, 1.08, 0], [-0.43, 1.27, 0]],
    ],
    [
      [[0.08, 0.02, 0], [0.02, 0.36, 0], [0.18, 0.66, 0], [0.26, 1.02, 0], [0.08, 1.32, 0]],
      [[0.16, 0.64, 0], [-0.12, 0.78, 0], [-0.28, 1.02, 0]],
      [[0.24, 0.88, 0], [0.49, 0.92, 0], [0.6, 1.15, 0]],
      [[0.24, 1.02, 0], [0.43, 1.17, 0], [0.4, 1.38, 0]],
    ],
  ] as const
  const branches = antlerSets[variant % antlerSets.length]

  return (
    <group position={[x, y, z]}>
      {branches.map((points, index) => (
        <AntlerBranch key={index} points={points as unknown as [number, number, number][]} color={color} radius={index === 0 ? 0.067 : 0.043} />
      ))}
    </group>
  )
}

function ReindeerModel({ kind, variant, flying, walkDelay, arrivalTime, noseLight }: {
  kind: DeerKind
  variant: number
  flying: boolean
  walkDelay: number
  arrivalTime: { current: number | null }
  noseLight: boolean
}) {
  const colors = furColors[kind]
  const legs = useRef<THREE.Group[]>([])
  const body = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const arrivedAt = arrivalTime.current
    const now = performance.now() / 1000
    const walking = arrivedAt !== null && now - arrivedAt >= walkDelay && now - arrivedAt < walkDelay + 2.25
    legs.current.forEach((leg, index) => {
      if (leg) leg.rotation.z = walking ? Math.sin(time * 8 + index * Math.PI) * 0.42 : 0
    })
    if (tail.current) tail.current.rotation.z = Math.sin(time * (walking ? 8 : 1.6)) * (walking ? 0.22 : 0.06)
    if (body.current) {
      body.current.position.y = flying ? 1.7 + Math.sin(time * 2.5) * 0.08 : 0.52 + (walking ? Math.abs(Math.sin(time * 8)) * 0.035 : 0)
      body.current.rotation.z = flying ? -0.09 : 0
    }
  })

  return (
    <group ref={body}>
      <mesh position={[-0.05, 0.02, 0]} scale={[1.02, 0.58, 0.48]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color={colors.main} roughness={0.92} />
      </mesh>
      <mesh position={[-0.22, -0.1, 0.27]} scale={[0.59, 0.44, 0.22]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={colors.cream} roughness={1} />
      </mesh>
      <mesh position={[-0.25, -0.14, -0.27]} scale={[0.55, 0.4, 0.2]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={colors.cream} roughness={1} />
      </mesh>
      <mesh position={[-1.03, 0.27, 0]} rotation={[0, 0, 0.28]} scale={[0.31, 0.18, 0.2]} castShadow>
        <sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color={colors.main} roughness={0.95} />
      </mesh>
      <mesh position={[-1.13, 0.23, 0.12]} scale={[0.12, 0.09, 0.07]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color={colors.cream} roughness={1} />
      </mesh>
      <group ref={tail} position={[-1.02, 0.3, 0]}>
        <mesh position={[-0.14, 0.04, 0]} rotation={[0, 0, -0.5]} scale={[0.22, 0.12, 0.13]}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color={colors.shade} roughness={1} />
        </mesh>
        <mesh position={[-0.29, -0.03, 0]} rotation={[0, 0, -0.6]} scale={[0.14, 0.08, 0.09]}>
          <sphereGeometry args={[1, 16, 10]} />
          <meshStandardMaterial color={colors.cream} roughness={1} />
        </mesh>
      </group>

      {[[-0.65, 0.17, -0.26], [0.54, 0.13, -0.27], [-0.65, 0.17, 0.29], [0.54, 0.13, 0.3]].map((position, index) => (
        <group
          key={index}
          ref={(node) => { if (node) legs.current[index] = node }}
          position={position as [number, number, number]}
          rotation={[0, 0, index === 1 ? 0.08 : index === 2 ? -0.06 : 0]}
        >
          <Limb fur={index < 2 ? colors.shade : colors.main} />
        </group>
      ))}

      <mesh position={[0.69, 0.56, 0]} rotation={[0, 0, -0.35]} scale={[0.28, 0.67, 0.3]} castShadow>
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color={colors.main} roughness={0.9} />
      </mesh>
      <mesh position={[0.91, 1.02, 0]} scale={[0.39, 0.42, 0.31]} castShadow>
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color={colors.main} roughness={0.88} />
      </mesh>
      <mesh position={[1.18, 0.84, 0.055]} rotation={[0, 0, 0.24]} scale={[0.35, 0.19, 0.235]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={colors.cream} roughness={0.95} />
      </mesh>
      <mesh position={[1.43, 0.88, 0.07]} scale={[noseLight ? 0.12 : 0.075, 0.09, 0.09]} castShadow>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial
          color={noseLight ? '#f32737' : '#392e29'}
          emissive={noseLight ? '#ed1525' : '#000000'}
          emissiveIntensity={noseLight ? 2.2 : 0}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0.61, 1.24, 0.2]} scale={[0.14, 0.28, 0.075]} rotation={[0, 0, 0.46]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color={colors.shade} roughness={1} />
      </mesh>
      <mesh position={[0.59, 1.25, 0.25]} scale={[0.085, 0.19, 0.035]} rotation={[0, 0, 0.46]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#a97e68" roughness={1} />
      </mesh>
      <mesh position={[0.61, 1.24, -0.2]} scale={[0.14, 0.28, 0.075]} rotation={[0, Math.PI, 0.46]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color={colors.shade} roughness={1} />
      </mesh>
      <mesh position={[0.59, 1.25, -0.25]} scale={[0.085, 0.19, 0.035]} rotation={[0, Math.PI, 0.46]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#a97e68" roughness={1} />
      </mesh>
      <mesh position={[1.14, 1.12, 0.286]}>
        <sphereGeometry args={[0.037, 16, 12]} />
        <meshStandardMaterial color="#171614" roughness={0.25} />
      </mesh>
      <mesh position={[1.15, 1.14, 0.313]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshBasicMaterial color="#fff3dd" />
      </mesh>
      <mesh position={[1.14, 1.12, -0.286]}>
        <sphereGeometry args={[0.037, 16, 12]} />
        <meshStandardMaterial color="#171614" roughness={0.25} />
      </mesh>
      <mesh position={[1.15, 1.14, -0.313]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshBasicMaterial color="#fff3dd" />
      </mesh>

      {kind === 'spotted' && Array.from({ length: 7 }, (_, index) => (
        <mesh key={index} position={[-0.65 + (index % 4) * 0.29, 0.15 + Math.floor(index / 4) * 0.2, 0.411]} scale={[0.075, 0.12, 0.018]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#ead8c1" roughness={1} />
        </mesh>
      ))}
      {kind === 'dark' && (
        <mesh position={[-0.57, 0.02, 0.415]} scale={[0.5, 0.38, 0.025]}>
          <sphereGeometry args={[1, 22, 16]} />
          <meshStandardMaterial color="#49372f" roughness={1} />
        </mesh>
      )}

      <Antlers color={colors.antler} variant={variant} x={0.9} y={1.35} z={0.22} />
      <Antlers color={colors.antler} variant={(variant + 1) % 3} x={0.55} y={1.32} z={-0.22} />
    </group>
  )
}

function HerdScene({ flying, companionsArrived }: { flying: boolean; companionsArrived: boolean }) {
  const { size } = useThree()
  const timeArrived = useRef<number | null>(null)
  const actors = useRef<THREE.Group[]>([])
  const turn = useRef(0)
  const specs = useMemo((): DeerSpec[] => {
    const mobile = size.width <= 760
    const tiny = size.width <= 430
    const mainWidth = mobile ? Math.min(180, Math.max(130, size.width * 0.35)) : Math.min(260, Math.max(180, size.width * 0.2))
    const friendWidth = mobile ? Math.min(180, Math.max(130, size.width * 0.35)) : Math.min(260, Math.max(180, size.width * 0.2))
    const friendLefts = mobile ? [0, 20, 40] : [5, 23, 42]
    const friend3Left = mobile ? 40 : 42
    const friend3Width = friendWidth * 0.97
    const noseOffset = (mainWidth * 0.427 + friend3Width * 0.427 + (friend3Width - mainWidth) * 0.5) / size.width * 100
    const mainLeft = companionsArrived
      ? friend3Left + noseOffset
      : mobile ? tiny ? 1 : 12 : 50
    const standingMainLeft = mobile ? tiny ? 1 : 12 : 50
    const flyingLeft = mobile ? 27 : 48

    return [
      {
        kind: 'rudolph',
        width: mainWidth,
        left: flying ? flyingLeft : mainLeft,
        standingLeft: standingMainLeft,
        flying,
      },
      ...friendLefts.map((left, index) => ({
        kind: (['light', 'dark', 'spotted'] as const)[index],
        width: friendWidth * [0.94, 1, 0.97][index],
        left,
        standingLeft: left,
        flying: false,
      })),
    ]
  }, [companionsArrived, flying, size.width])

  useEffect(() => {
    if (companionsArrived) timeArrived.current = performance.now() / 1000
    else timeArrived.current = null
  }, [companionsArrived])

  useFrame(() => {
    const now = performance.now() / 1000
    const elapsed = timeArrived.current === null ? -1 : now - timeArrived.current
    const targetTurn = companionsArrived && elapsed > 2.15 ? Math.PI : 0
    turn.current += (targetTurn - turn.current) * 0.045

    specs.forEach((spec, index) => {
      const actor = actors.current[index]
      if (!actor) return
      const scale = spec.width / 3.35
      const desiredLeft = (spec.left / 100) * size.width
      const entryDelay = index === 1 ? 0 : index === 2 ? 0.38 : index === 3 ? 0.76 : 0
      let left = desiredLeft
      let walk = false

      if (index === 0 && companionsArrived) {
        const turnProgress = Math.max(0, Math.min(1, (elapsed - 2.15) / 0.85))
        const easedTurn = 1 - (1 - turnProgress) ** 3
        const startX = (spec.standingLeft / 100) * size.width
        left = THREE.MathUtils.lerp(startX, desiredLeft, easedTurn)
      }

      if (index > 0) {
        const progress = elapsed < entryDelay ? 0 : Math.min(1, (elapsed - entryDelay) / 2.25)
        const eased = 1 - (1 - progress) ** 3
        left = THREE.MathUtils.lerp(-spec.width - 35, desiredLeft, eased)
        walk = progress < 1
      }

      if (flying && index === 0) {
        const flightStart = timeArrived.current === null ? now : timeArrived.current
        const flight = (now - flightStart) / 1000
        actor.position.y = -size.height / 2 + size.height * 0.55 + Math.sin(flight * 2.5) * 8
      } else {
        const mobile = size.width <= 760
        const bottom = mobile ? size.height * 0.04 : 0
        actor.position.y = -size.height / 2 + bottom + scale * 0.42 + (walk ? Math.abs(Math.sin(now * 8 + index)) * 2 : 0)
      }

      actor.position.x = left + spec.width / 2 - size.width / 2
      actor.scale.setScalar(scale)
      actor.rotation.z = spec.flying ? -0.08 : walk ? Math.sin(now * 8 + index) * 0.015 : 0
      actor.rotation.y = index === 0 ? turn.current : 0
    })
  })

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[-180, 300, 450]} intensity={2.25} color="#fff0d9" />
      <directionalLight position={[150, 100, -250]} intensity={0.9} color="#b9d1df" />
      <pointLight position={[0, 180, 180]} intensity={companionsArrived ? 0.7 : 0.25} color="#ffdca9" distance={700} />
      {specs.map((spec, index) => {
        const delay = index === 1 ? 0 : index === 2 ? 0.38 : index === 3 ? 0.76 : 0
        return (
          <group key={spec.kind} ref={(node) => { if (node) actors.current[index] = node }}>
            <ReindeerModel
              kind={spec.kind}
              variant={index === 0 ? 0 : index}
              flying={spec.flying}
              walkDelay={delay}
              arrivalTime={timeArrived}
              noseLight={index === 0 && spec.flying}
            />
          </group>
        )
      })}
    </>
  )
}

export default function Reindeer3D({ flying, companionsArrived }: { flying: boolean; companionsArrived: boolean }) {
  return (
    <Canvas
      className="herd-canvas"
      orthographic
      camera={{ position: [0, 0, 1000], left: -640, right: 640, top: 360, bottom: -360, near: 0.1, far: 2000, zoom: 1 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      dpr={[1, 1.5]}
      shadows
      onCreated={({ camera, size, gl }) => {
        const ortho = camera as THREE.OrthographicCamera
        ortho.left = -size.width / 2
        ortho.right = size.width / 2
        ortho.top = size.height / 2
        ortho.bottom = -size.height / 2
        ortho.position.set(0, 0, 1000)
        ortho.lookAt(0, 0, 0)
        ortho.updateProjectionMatrix()
        gl.setClearColor(0x000000, 0)
      }}
    >
      <HerdScene flying={flying} companionsArrived={companionsArrived} />
    </Canvas>
  )
}
