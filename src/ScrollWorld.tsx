import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'

interface ScrollWorldProps {
  progress: number
  panelCount: number
}

interface Locomotive {
  group: THREE.Group
  wheels: THREE.Mesh[]
  headlamp: THREE.PointLight
}

const viewHeight = 10
const paperHeight = 8.2
const rollRadius = 0.42
const trackY = -3.72
const railSegments = 420
const railRadialSegments = 8
const paperUSegments = 180
const paperVSegments = 24

function makePaperTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Unable to create the parchment texture canvas.')
  }

  const base = context.createLinearGradient(0, 0, canvas.width, canvas.height)
  base.addColorStop(0, '#80552f')
  base.addColorStop(0.22, '#bc8750')
  base.addColorStop(0.52, '#d0a46d')
  base.addColorStop(0.78, '#9a673a')
  base.addColorStop(1, '#573720')
  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  const edgeShade = context.createLinearGradient(0, 0, 0, canvas.height)
  edgeShade.addColorStop(0, 'rgba(24, 14, 9, 0.68)')
  edgeShade.addColorStop(0.09, 'rgba(54, 31, 16, 0.22)')
  edgeShade.addColorStop(0.48, 'rgba(255, 215, 151, 0.06)')
  edgeShade.addColorStop(0.91, 'rgba(54, 31, 16, 0.24)')
  edgeShade.addColorStop(1, 'rgba(24, 14, 9, 0.72)')
  context.fillStyle = edgeShade
  context.fillRect(0, 0, canvas.width, canvas.height)

  for (let index = 0; index < 70; index += 1) {
    const x = Math.random() * canvas.width
    const y = Math.random() * canvas.height
    const radius = 18 + Math.random() * 110
    const stain = context.createRadialGradient(x, y, 0, x, y, radius)
    stain.addColorStop(0, `rgba(44, 23, 12, ${0.04 + Math.random() * 0.13})`)
    stain.addColorStop(1, 'rgba(44, 23, 12, 0)')
    context.fillStyle = stain
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  for (let index = 0; index < 12000; index += 1) {
    const shade = Math.random() > 0.52 ? '255, 225, 175' : '41, 24, 14'
    context.fillStyle = `rgba(${shade}, ${Math.random() * 0.12})`
    context.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1)
  }

  for (let index = 0; index < 90; index += 1) {
    const x = Math.random() * canvas.width
    const y = Math.random() * canvas.height
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + 4 + Math.random() * 24, y + (Math.random() - 0.5) * 2)
    context.strokeStyle = `rgba(40, 23, 13, ${0.08 + Math.random() * 0.12})`
    context.lineWidth = 0.5 + Math.random()
    context.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.repeat.set(1, 1)
  texture.anisotropy = 4
  return texture
}

function makeSoftParticleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Unable to create the atmospheric particle texture.')
  }

  const glow = context.createRadialGradient(32, 32, 1, 32, 32, 32)
  glow.addColorStop(0, 'rgba(255, 245, 221, 1)')
  glow.addColorStop(0.16, 'rgba(255, 217, 153, 0.68)')
  glow.addColorStop(0.5, 'rgba(202, 180, 151, 0.16)')
  glow.addColorStop(1, 'rgba(202, 180, 151, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

function addBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function createRoll(texture: THREE.Texture, color: number) {
  const group = new THREE.Group()
  const height = paperHeight + 0.18
  const wrapMaterial = new THREE.MeshStandardMaterial({
    color,
    map: texture,
    roughness: 0.74,
    metalness: 0.05,
  })
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0x25170f,
    roughness: 0.83,
  })
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(rollRadius * 0.68, rollRadius * 0.68, height, 48),
    coreMaterial,
  )
  group.add(core)

  const outerWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(rollRadius, rollRadius, height * 0.985, 64, 3),
    wrapMaterial,
  )
  outerWrap.castShadow = true
  outerWrap.receiveShadow = true
  group.add(outerWrap)

  const bronze = new THREE.MeshStandardMaterial({
    color: 0x9b713c,
    roughness: 0.37,
    metalness: 0.58,
  })
  const gold = new THREE.MeshStandardMaterial({
    color: 0xc49b56,
    roughness: 0.3,
    metalness: 0.72,
  })

  for (const y of [-height * 0.49, height * 0.49]) {
    const endRing = new THREE.Mesh(
      new THREE.TorusGeometry(rollRadius * 0.92, 0.035, 10, 48),
      bronze,
    )
    endRing.rotation.x = Math.PI / 2
    endRing.position.y = y
    group.add(endRing)
  }

  for (const y of [-1.6, -0.55, 0.55, 1.6]) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(rollRadius * 0.99, 0.012, 8, 48),
      gold,
    )
    band.rotation.x = Math.PI / 2
    band.position.y = y
    group.add(band)
  }

  group.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true
      object.receiveShadow = true
    }
  })

  return group
}

function createLocomotive(): Locomotive {
  const group = new THREE.Group()
  const iron = new THREE.MeshStandardMaterial({ color: 0x201c1a, roughness: 0.48, metalness: 0.72 })
  const red = new THREE.MeshStandardMaterial({ color: 0x642226, roughness: 0.43, metalness: 0.28 })
  const brass = new THREE.MeshStandardMaterial({
    color: 0xb48a49,
    roughness: 0.34,
    metalness: 0.78,
    emissive: 0x281707,
  })
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffc765,
    emissive: 0xff9d36,
    emissiveIntensity: 1.25,
    roughness: 0.25,
  })
  const wheels: THREE.Mesh[] = []

  addBox(group, [1.32, 0.17, 0.54], [0, -0.06, 0], iron)
  addBox(group, [0.48, 0.4, 0.5], [-0.39, 0.24, 0], red)
  addBox(group, [0.56, 0.08, 0.57], [-0.39, 0.49, 0], brass)

  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.78, 28), red)
  boiler.rotation.z = Math.PI / 2
  boiler.position.set(0.13, 0.19, 0)
  boiler.castShadow = true
  group.add(boiler)

  const boilerBand = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.025, 8, 28), brass)
  boilerBand.rotation.y = Math.PI / 2
  boilerBand.position.set(0.38, 0.19, 0)
  group.add(boilerBand)

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.22, 16), iron)
  chimney.position.set(0.27, 0.4, 0)
  group.add(chimney)
  addBox(group, [0.13, 0.045, 0.13], [0.27, 0.52, 0], brass)

  const headlamp = new THREE.PointLight(0xffca72, 0, 6, 2)
  headlamp.position.set(0.69, 0.13, 0.13)
  group.add(headlamp)
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), glass)
  lamp.position.set(0.63, 0.13, 0.1)
  group.add(lamp)

  const cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.34, 4), iron)
  cowcatcher.rotation.z = -Math.PI / 2
  cowcatcher.scale.set(0.68, 0.7, 0.7)
  cowcatcher.position.set(0.73, -0.08, 0)
  group.add(cowcatcher)

  for (const x of [-0.45, -0.05, 0.4]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 20), iron)
    wheel.rotation.x = Math.PI / 2
    wheel.position.set(x, -0.18, 0.24)
    wheel.castShadow = true
    group.add(wheel)
    wheels.push(wheel)

    const farWheel = wheel.clone()
    farWheel.position.z = -0.24
    group.add(farWheel)
    wheels.push(farWheel)
  }

  for (const x of [-0.2, -0.95, -1.7]) {
    const carriage = new THREE.Group()
    addBox(carriage, [0.67, 0.37, 0.45], [0, 0.12, 0], red)
    addBox(carriage, [0.7, 0.045, 0.49], [0, 0.34, 0], brass)

    for (const windowX of [-0.2, 0, 0.2]) {
      addBox(carriage, [0.09, 0.13, 0.018], [windowX, 0.13, 0.235], glass)
    }

    const carriageWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16),
      iron,
    )
    carriageWheel.rotation.x = Math.PI / 2
    for (const wheelX of [-0.21, 0.21]) {
      const nearWheel = carriageWheel.clone()
      nearWheel.position.set(wheelX, -0.12, 0.2)
      carriage.add(nearWheel)
      const farWheel = carriageWheel.clone()
      farWheel.position.set(wheelX, -0.12, -0.2)
      carriage.add(farWheel)
      wheels.push(nearWheel, farWheel)
    }

    carriage.position.x = x
    group.add(carriage)
  }

  group.scale.setScalar(0.72)
  return { group, wheels, headlamp }
}

export function ScrollWorld({ progress, panelCount }: ScrollWorldProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const targetProgress = useRef({ value: 0 })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const progressTarget = targetProgress.current

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch (error) {
      console.error('Unable to initialize the Valthyra 3D scroll scene.', error)
      host.dataset.unavailable = 'true'
      return
    }

    delete host.dataset.unavailable
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.92
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x080a10)
    scene.fog = new THREE.FogExp2(0x080a10, 0.008)

    const camera = new THREE.OrthographicCamera(-8, 8, viewHeight / 2, -viewHeight / 2, 0.1, 180)
    camera.position.set(0, 0, 22)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.AmbientLight(0x9b805b, 1.05))
    const coldLight = new THREE.DirectionalLight(0x9ca8b0, 1.45)
    coldLight.position.set(-5, 7, 10)
    scene.add(coldLight)
    const parchmentLight = new THREE.DirectionalLight(0xffd79c, 1.7)
    parchmentLight.position.set(1, 3, 8)
    scene.add(parchmentLight)

    const scrollLight = new THREE.SpotLight(0xf4c475, 0, 32, Math.PI / 4.3, 0.72, 1.2)
    scrollLight.position.set(0, 5, 7)
    scrollLight.castShadow = true
    scrollLight.shadow.mapSize.set(512, 512)
    scrollLight.shadow.bias = -0.00015
    scene.add(scrollLight, scrollLight.target)

    const fireLight = new THREE.PointLight(0xff6a24, 0, 8, 2)
    scene.add(fireLight)

    const paperTexture = makePaperTexture()
    const paperGeometry = new THREE.BufferGeometry()
    const vertexCount = (paperUSegments + 1) * (paperVSegments + 1)
    const positions = new Float32Array(vertexCount * 3)
    const uvs = new Float32Array(vertexCount * 2)
    const indices: number[] = []

    for (let uIndex = 0; uIndex <= paperUSegments; uIndex += 1) {
      for (let vIndex = 0; vIndex <= paperVSegments; vIndex += 1) {
        const index = uIndex * (paperVSegments + 1) + vIndex
        const uvIndex = index * 2
        uvs[uvIndex] = 0
        uvs[uvIndex + 1] = vIndex / paperVSegments

        if (uIndex < paperUSegments && vIndex < paperVSegments) {
          const nextRow = index + paperVSegments + 1
          indices.push(index, nextRow, index + 1, nextRow, nextRow + 1, index + 1)
        }
      }
    }

    paperGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage))
    paperGeometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    paperGeometry.setIndex(indices)
    paperGeometry.computeVertexNormals()

    const paperMaterial = new THREE.MeshStandardMaterial({
      map: paperTexture,
      roughness: 0.9,
      metalness: 0.025,
      side: THREE.DoubleSide,
    })
    const parchment = new THREE.Mesh(paperGeometry, paperMaterial)
    parchment.castShadow = true
    parchment.receiveShadow = true
    scene.add(parchment)

    const shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x110b08,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const parchmentShadow = new THREE.Mesh(paperGeometry, shadowMaterial)
    parchmentShadow.position.z = -0.09
    scene.add(parchmentShadow)

    const leadingRoll = createRoll(paperTexture, 0x9a7045)
    const trailingRoll = createRoll(paperTexture, 0x6d482b)
    trailingRoll.scale.setScalar(0.96)
    trailingRoll.position.z = -0.08
    scene.add(leadingRoll, trailingRoll)

    const totalWorldLength = viewHeight * 2.6 * (panelCount - 1)
    const railMaterial = new THREE.MeshStandardMaterial({
      color: 0x282420,
      roughness: 0.37,
      metalness: 0.78,
    })
    const sleeperMaterial = new THREE.MeshStandardMaterial({
      color: 0x4b3020,
      roughness: 0.84,
      metalness: 0.06,
    })
    const railPoints = (offset: number) => {
      const points: THREE.Vector3[] = []
      for (let index = 0; index <= railSegments; index += 1) {
        const x = (index / railSegments) * totalWorldLength
        const bend = Math.sin(x * 0.11) * 0.12 + Math.sin(x * 0.31) * 0.045
        points.push(new THREE.Vector3(x, trackY + offset + bend, 0.14))
      }
      return points
    }

    const rails: THREE.Mesh[] = []
    for (const offset of [-0.28, 0.28]) {
      const curve = new THREE.CatmullRomCurve3(railPoints(offset))
      const geometry = new THREE.TubeGeometry(curve, railSegments, 0.035, railRadialSegments, false)
      const rail = new THREE.Mesh(geometry, railMaterial)
      rail.castShadow = true
      rail.receiveShadow = true
      scene.add(rail)
      rails.push(rail)
    }

    const sleepers: THREE.Mesh[] = []
    const sleeperSpacing = 0.58
    for (let x = 0; x < totalWorldLength; x += sleeperSpacing) {
      const bend = Math.sin(x * 0.11) * 0.12 + Math.sin(x * 0.31) * 0.045
      const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 0.095), sleeperMaterial)
      sleeper.position.set(x, trackY + bend, 0.04)
      sleeper.rotation.z = Math.sin(x * 0.18) * 0.018
      sleeper.castShadow = true
      sleeper.receiveShadow = true
      scene.add(sleeper)
      sleepers.push(sleeper)
    }

    const lanternMaterial = new THREE.MeshStandardMaterial({
      color: 0x4d3020,
      roughness: 0.52,
      metalness: 0.38,
    })
    const lanternGlass = new THREE.MeshStandardMaterial({
      color: 0xffc77a,
      emissive: 0xff9b43,
      emissiveIntensity: 1.1,
      roughness: 0.22,
    })
    const lanterns: Array<{ group: THREE.Group; light: THREE.PointLight; x: number }> = []
    for (let x = 1.8; x < totalWorldLength; x += 3.4) {
      const group = new THREE.Group()
      const bend = Math.sin(x * 0.11) * 0.12 + Math.sin(x * 0.31) * 0.045
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.13), lanternMaterial)
      housing.castShadow = true
      group.add(housing)
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), lanternGlass)
      globe.position.y = 0.02
      group.add(globe)
      group.position.set(x, trackY + bend + 0.48, 0.11)
      const light = new THREE.PointLight(0xffba68, 0, 2.2, 2)
      group.add(light)
      scene.add(group)
      lanterns.push({ group, light, x })
    }

    const locomotive = createLocomotive()
    scene.add(locomotive.group)

    const particleTexture = makeSoftParticleTexture()
    const mistCount = 46
    const mistPositions = new Float32Array(mistCount * 3)
    const mistOffsets: Array<{ x: number; y: number; z: number; speed: number; phase: number }> = []
    for (let index = 0; index < mistCount; index += 1) {
      const offset = {
        x: (Math.random() - 0.5) * 22,
        y: (Math.random() - 0.5) * 9,
        z: -2 - Math.random() * 3,
        speed: 0.08 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      }
      mistOffsets.push(offset)
      mistPositions.set([offset.x, offset.y, offset.z], index * 3)
    }
    const mistGeometry = new THREE.BufferGeometry()
    mistGeometry.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3).setUsage(THREE.DynamicDrawUsage))
    const mist = new THREE.Points(
      mistGeometry,
      new THREE.PointsMaterial({
        color: 0x91a9bc,
        map: particleTexture,
        size: 0.88,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    )
    scene.add(mist)

    const emberCount = 60
    const emberPositions = new Float32Array(emberCount * 3)
    const emberOffsets: Array<{ x: number; y: number; z: number; phase: number; speed: number }> = []
    for (let index = 0; index < emberCount; index += 1) {
      const offset = {
        x: Math.random() * 4 - 2,
        y: Math.random() * 1.8,
        z: 0.3 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 1.3,
      }
      emberOffsets.push(offset)
      emberPositions.set([offset.x, offset.y, offset.z], index * 3)
    }
    const emberGeometry = new THREE.BufferGeometry()
    emberGeometry.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3).setUsage(THREE.DynamicDrawUsage))
    const embers = new THREE.Points(
      emberGeometry,
      new THREE.PointsMaterial({
        color: 0xffa34a,
        map: particleTexture,
        size: 0.17,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    )
    scene.add(embers)

    const resize = () => {
      const width = Math.max(1, host.clientWidth)
      const height = Math.max(1, host.clientHeight)
      const aspect = width / height
      renderer.setSize(width, height, false)
      camera.left = -(viewHeight * aspect) / 2
      camera.right = (viewHeight * aspect) / 2
      camera.top = viewHeight / 2
      camera.bottom = -viewHeight / 2
      camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const intro = { value: reducedMotion ? 1 : 0 }
    const introTween = reducedMotion
      ? null
      : gsap.to(intro, { value: 1, duration: 2.6, ease: 'power2.out' })

    const animationStarted = performance.now()
    let animationFrame = 0

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate)
      const elapsed = (performance.now() - animationStarted) / 1000
      const pageProgress = targetProgress.current.value
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1)
      const worldViewWidth = viewHeight * aspect
      const scrollLength = worldViewWidth * (panelCount - 1)
      const unrolledLength = pageProgress * scrollLength
      const visiblePaperLength = Math.max(0, unrolledLength - rollRadius * 0.82)
      const cylinderX = unrolledLength
      const leadingPosition = 0.42 * Math.min(1, pageProgress / 0.11)
      const cameraX = cylinderX - worldViewWidth * leadingPosition

      camera.position.x = cameraX
      camera.zoom = 1.24 - intro.value * 0.24
      camera.updateProjectionMatrix()
      camera.position.z = 22
      camera.lookAt(cameraX, 0, 0)

      leadingRoll.position.set(cylinderX, 0, 0.18)
      leadingRoll.rotation.y = -unrolledLength / rollRadius
      trailingRoll.position.set(0, 0, -0.08)
      trailingRoll.rotation.y = -unrolledLength / (rollRadius * 0.96)
      trailingRoll.visible = pageProgress < 0.2

      const curlWidth = Math.min(rollRadius * 1.4, visiblePaperLength * 0.38)
      const positionAttribute = paperGeometry.getAttribute('position') as THREE.BufferAttribute
      const uvAttribute = paperGeometry.getAttribute('uv') as THREE.BufferAttribute
      const startX = rollRadius * 0.78
      const flatEndX = Math.max(startX, unrolledLength - rollRadius * 0.9)

      for (let uIndex = 0; uIndex <= paperUSegments; uIndex += 1) {
        const u = uIndex / paperUSegments
        const worldX = startX + (flatEndX - startX) * u
        const curlStart = flatEndX - curlWidth
        const curlT = curlWidth > 0 ? Math.max(0, Math.min(1, (worldX - curlStart) / curlWidth)) : 0

        for (let vIndex = 0; vIndex <= paperVSegments; vIndex += 1) {
          const v = (vIndex / paperVSegments) * 2 - 1
          const edge = Math.pow(Math.abs(v), 5)
          const wrinkle = Math.sin(worldX * 1.8 + v * 8) * 0.025
            + Math.sin(worldX * 0.31 - v * 14) * 0.035
          let x = worldX + edge * Math.sin(worldX * 3.8 + v) * 0.045
          let z = wrinkle + edge * Math.sin(worldX * 2.6 + v * 3) * 0.07

          if (curlT > 0) {
            const angle = Math.PI - curlT * Math.PI * 0.48
            x = cylinderX + Math.cos(angle) * rollRadius
            z = Math.sin(angle) * rollRadius + wrinkle
          }

          const y = v * (paperHeight / 2 + edge * Math.sin(worldX * 2.1) * 0.07)
          const vertexIndex = uIndex * (paperVSegments + 1) + vIndex
          positionAttribute.setXYZ(vertexIndex, x, y, z)
          uvAttribute.setXY(vertexIndex, x / Math.max(worldViewWidth, 0.001), vIndex / paperVSegments)
        }
      }
      positionAttribute.needsUpdate = true
      uvAttribute.needsUpdate = true
      paperGeometry.computeVertexNormals()
      parchment.visible = visiblePaperLength > 0.08
      parchmentShadow.visible = parchment.visible

      const visibleRailRatio = Math.min(1, Math.max(0, unrolledLength / totalWorldLength))
      const visibleRailSections = Math.floor(visibleRailRatio * railSegments)
      for (const rail of rails) {
        rail.geometry.setDrawRange(0, visibleRailSections * railRadialSegments * 6)
      }
      for (const sleeper of sleepers) {
        sleeper.visible = sleeper.position.x < unrolledLength - 0.1
      }
      for (const lantern of lanterns) {
        const isRevealed = lantern.x < unrolledLength
        lantern.group.visible = isRevealed
        lantern.light.intensity = isRevealed ? 0.72 + Math.sin(elapsed * 3 + lantern.x) * 0.12 : 0
      }

      const trainX = Math.max(0.4, unrolledLength - worldViewWidth * 0.66)
      const trainBend = Math.sin(trainX * 0.11) * 0.12 + Math.sin(trainX * 0.31) * 0.045
      locomotive.group.position.set(trainX, trackY + trainBend + 0.25, 0.37)
      locomotive.group.visible = pageProgress > 0.055
      locomotive.headlamp.intensity = locomotive.group.visible ? 3.2 : 0
      for (const wheel of locomotive.wheels) {
        wheel.rotation.z = elapsed * 4 + trainX * 2
      }

      scrollLight.position.set(cylinderX - 0.5, 4.4, 6)
      scrollLight.target.position.set(cylinderX - 0.7, 0, 0)
      scrollLight.intensity = 4.5 + pageProgress * 10
      fireLight.position.set(cylinderX - 0.75, trackY - 0.15, 0.75)
      fireLight.intensity = Math.min(12, pageProgress * 36)

      const mistAttribute = mistGeometry.getAttribute('position') as THREE.BufferAttribute
      for (let index = 0; index < mistCount; index += 1) {
        const offset = mistOffsets[index]
        mistAttribute.setXYZ(
          index,
          cameraX + offset.x + Math.sin(elapsed * offset.speed + offset.phase) * 0.4,
          offset.y + Math.sin(elapsed * offset.speed * 0.7 + offset.phase) * 0.22,
          offset.z,
        )
      }
      mistAttribute.needsUpdate = true

      const emberAttribute = emberGeometry.getAttribute('position') as THREE.BufferAttribute
      for (let index = 0; index < emberCount; index += 1) {
        const offset = emberOffsets[index]
        const rise = (elapsed * offset.speed + offset.phase) % 2.1
        emberAttribute.setXYZ(
          index,
          cylinderX - 0.55 + offset.x + Math.sin(elapsed * 2 + offset.phase) * 0.08,
          trackY + rise + offset.y,
          offset.z,
        )
      }
      emberAttribute.needsUpdate = true
      ;(embers.material as THREE.PointsMaterial).opacity = Math.min(0.82, pageProgress * 2.7)

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      introTween?.kill()
      gsap.killTweensOf(progressTarget)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      paperTexture.dispose()
      particleTexture.dispose()
      renderer.dispose()
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement)
    }
  }, [panelCount])

  useEffect(() => {
    gsap.to(targetProgress.current, {
      value: progress,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: true,
    })
  }, [progress])

  return (
    <div
      ref={hostRef}
      className="scroll-world"
      aria-hidden="true"
    >
      <div className="scroll-world__fallback">
        <div
          className="scroll-world__fallback-paper"
          style={{
            clipPath: `inset(0 ${100 - ((progress * (panelCount - 1) + 1) / panelCount) * 100}% 0 0)`,
            transform: `translate3d(-${progress * (panelCount - 1) * 100}vw, 0, 0)`,
            width: `${panelCount * 100}vw`,
            opacity: Math.min(1, progress * 5),
          }}
        />
        <div
          className="scroll-world__fallback-roll"
          style={{
            left: `${50 + 42 * Math.min(1, progress / 0.11)}%`,
            transform: `translate(-50%, -50%) rotateY(${progress * 940}deg)`,
          }}
        />
      </div>
    </div>
  )
}
