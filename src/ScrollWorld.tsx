import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { gsap } from 'gsap'

interface ScrollWorldProps {
  progress: number
  openingProgress: number
  panelCount: number
}

type BlockKind = 'pine' | 'redBauble' | 'goldBauble' | 'gift' | 'star' | 'bell' | 'sleigh' | 'lantern'

interface ChristmasBlock {
  kind: BlockKind
  instanceIndex: number
  scale: number
  phase: number
}

interface Locomotive {
  group: THREE.Group
  carriages: THREE.Group[]
  wheels: THREE.Mesh[]
  rods: THREE.Mesh[]
  smoke: THREE.Points
}

interface RailwayRoute {
  curve: THREE.CurvePath<THREE.Vector3>
  sectionStops: number[]
  length: number
}

interface SceneLayout {
  centerX: number
  width: number
  centerY: number
  height: number
  z: number
}

const viewHeight = 10
const paperHeight = 8.2
const rollRadius = 0.42
const blockCount = 1400
const railSegments = 560
const railRadialSegments = 7
const paperUSegments = 180
const paperVSegments = 28
const blockKinds: BlockKind[] = [
  'pine',
  'redBauble',
  'goldBauble',
  'gift',
  'star',
  'bell',
  'sleigh',
  'lantern',
]
const chapterNumbers = ['I', 'II', 'III', 'IV', 'V', 'VI']

const blockMaterials: Record<BlockKind, THREE.MeshStandardMaterialParameters> = {
  pine: { color: 0x31543b, roughness: 0.82, metalness: 0.08, emissive: 0x4b8c5a, emissiveIntensity: 1.8 },
  redBauble: { color: 0x9c3328, roughness: 0.2, metalness: 0.54, emissive: 0x9c3328, emissiveIntensity: 1.6 },
  goldBauble: { color: 0xd7ae5e, roughness: 0.18, metalness: 0.78, emissive: 0xd7ae5e, emissiveIntensity: 1.6 },
  gift: { color: 0x8e2c2d, roughness: 0.5, metalness: 0.2, emissive: 0x8e2c2d, emissiveIntensity: 1.6 },
  star: { color: 0xf0cb75, roughness: 0.26, metalness: 0.72, emissive: 0xf0cb75, emissiveIntensity: 1.8 },
  bell: { color: 0xcaa052, roughness: 0.25, metalness: 0.82, emissive: 0xcaa052, emissiveIntensity: 1.6 },
  sleigh: { color: 0x77302a, roughness: 0.42, metalness: 0.36, emissive: 0x77302a, emissiveIntensity: 1.6 },
  lantern: { color: 0xe9a957, roughness: 0.3, metalness: 0.34, emissive: 0xe9a957, emissiveIntensity: 1.8 },
}

function smoothstep(start: number, end: number, value: number) {
  const amount = THREE.MathUtils.clamp((value - start) / (end - start), 0, 1)
  return amount * amount * (3 - 2 * amount)
}

function makeRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function makePaperTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Unable to create the parchment texture canvas.')
  }

  const pigment = context.createLinearGradient(0, 0, canvas.width, canvas.height)
  pigment.addColorStop(0, '#69452b')
  pigment.addColorStop(0.16, '#a47143')
  pigment.addColorStop(0.44, '#d0a873')
  pigment.addColorStop(0.72, '#ad7946')
  pigment.addColorStop(1, '#573720')
  context.fillStyle = pigment
  context.fillRect(0, 0, canvas.width, canvas.height)

  const age = makeRandom(9137)
  for (let index = 0; index < 64; index += 1) {
    const x = age() * canvas.width
    const y = age() * canvas.height
    const radius = 24 + age() * 135
    const stain = context.createRadialGradient(x, y, 0, x, y, radius)
    stain.addColorStop(0, `rgba(44, 23, 12, ${0.035 + age() * 0.12})`)
    stain.addColorStop(1, 'rgba(44, 23, 12, 0)')
    context.fillStyle = stain
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  for (let index = 0; index < 5200; index += 1) {
    const shade = age() > 0.52 ? '255, 225, 175' : '41, 24, 14'
    context.fillStyle = `rgba(${shade}, ${age() * 0.1})`
    context.fillRect(age() * canvas.width, age() * canvas.height, 1, 1)
  }

  for (let index = 0; index < 110; index += 1) {
    const x = age() * canvas.width
    const y = age() * canvas.height
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + 5 + age() * 30, y + (age() - 0.5) * 3)
    context.strokeStyle = `rgba(40, 23, 13, ${0.05 + age() * 0.13})`
    context.lineWidth = 0.4 + age()
    context.stroke()
  }

  const edgeDarkening = context.createLinearGradient(0, 0, 0, canvas.height)
  edgeDarkening.addColorStop(0, 'rgba(24, 14, 9, 0.82)')
  edgeDarkening.addColorStop(0.08, 'rgba(54, 31, 16, 0.2)')
  edgeDarkening.addColorStop(0.49, 'rgba(255, 215, 151, 0.03)')
  edgeDarkening.addColorStop(0.92, 'rgba(54, 31, 16, 0.24)')
  edgeDarkening.addColorStop(1, 'rgba(24, 14, 9, 0.84)')
  context.fillStyle = edgeDarkening
  context.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.anisotropy = 4
  return texture
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Unable to create the atmospheric glow texture.')
  }

  const glow = context.createRadialGradient(32, 32, 1, 32, 32, 32)
  glow.addColorStop(0, 'rgba(255, 249, 225, 0.94)')
  glow.addColorStop(0.17, 'rgba(255, 214, 143, 0.62)')
  glow.addColorStop(0.52, 'rgba(199, 171, 130, 0.12)')
  glow.addColorStop(1, 'rgba(199, 171, 130, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

function makeMistTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the atmospheric mist texture.')

  const clouds = [
    [78, 118, 84, 0.2],
    [145, 92, 75, 0.16],
    [164, 151, 92, 0.13],
    [91, 178, 76, 0.11],
  ] as const
  for (const [x, y, radius, opacity] of clouds) {
    const cloud = context.createRadialGradient(x, y, 2, x, y, radius)
    cloud.addColorStop(0, `rgba(185, 198, 202, ${opacity})`)
    cloud.addColorStop(0.52, `rgba(145, 163, 171, ${opacity * 0.42})`)
    cloud.addColorStop(1, 'rgba(95, 116, 128, 0)')
    context.fillStyle = cloud
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  return new THREE.CanvasTexture(canvas)
}

function makeLogoMask() {
  return makeMask(1100, 300, (context, width) => {
    context.font = '700 166px Georgia, serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText('VALTHYRA', width / 2, 150, width - 80)
  }, 301)
}

function drawPine(context: CanvasRenderingContext2D, x: number, base: number, width: number, height: number) {
  context.beginPath()
  context.moveTo(x, base - height)
  context.lineTo(x - width / 2, base - height * 0.42)
  context.lineTo(x - width * 0.23, base - height * 0.43)
  context.lineTo(x - width * 0.57, base - height * 0.06)
  context.lineTo(x + width * 0.57, base - height * 0.06)
  context.lineTo(x + width * 0.23, base - height * 0.43)
  context.lineTo(x + width / 2, base - height * 0.42)
  context.closePath()
  context.fill()
  context.fillRect(x - width * 0.07, base - height * 0.08, width * 0.14, height * 0.12)
}

function drawCabin(context: CanvasRenderingContext2D, x: number, base: number, width: number, height: number) {
  context.fillRect(x, base - height * 0.58, width, height * 0.58)
  context.beginPath()
  context.moveTo(x - width * 0.12, base - height * 0.56)
  context.lineTo(x + width * 0.5, base - height)
  context.lineTo(x + width * 1.12, base - height * 0.56)
  context.closePath()
  context.fill()
  context.fillRect(x + width * 0.45, base - height * 0.34, width * 0.14, height * 0.34)
}

// Scene silhouettes are sampled only for object positions; their canvases are never rendered.
function makeSceneMask(scene: number) {
  return makeMask(440, 300, (context, width) => {
    context.fillStyle = '#fff'

    if (scene === 0) {
      context.fillRect(8, 280, width - 16, 8)
      drawPine(context, 18, 280, 72, 177)
      drawPine(context, 82, 280, 58, 118)
      drawPine(context, 350, 280, 70, 168)
      drawPine(context, 300, 280, 54, 112)
      drawCabin(context, 143, 280, 77, 68)
      drawCabin(context, 239, 280, 84, 82)
    } else if (scene === 1) {
      context.beginPath()
      context.lineWidth = 22
      context.lineCap = 'round'
      context.arc(226, 190, 130, Math.PI, 0)
      context.lineTo(356, 275)
      context.moveTo(96, 190)
      context.lineTo(96, 275)
      context.strokeStyle = '#fff'
      context.stroke()
      context.beginPath()
      context.ellipse(226, 214, 36, 27, 0, 0, Math.PI * 2)
      context.fill()
      context.beginPath()
      context.moveTo(192, 276)
      context.lineTo(205, 222)
      context.lineTo(247, 222)
      context.lineTo(263, 276)
      context.closePath()
      context.fill()
      context.beginPath()
      context.arc(226, 171, 23, 0, Math.PI * 2)
      context.fill()
      context.fillRect(25, 278, width - 50, 9)
    } else if (scene === 2) {
      context.beginPath()
      context.moveTo(220, 22)
      context.bezierCurveTo(132, 74, 140, 157, 188, 190)
      context.lineTo(200, 277)
      context.lineTo(253, 277)
      context.lineTo(252, 188)
      context.bezierCurveTo(303, 154, 303, 76, 220, 22)
      context.closePath()
      context.fill()
      context.beginPath()
      context.moveTo(52, 277)
      context.lineTo(82, 195)
      context.lineTo(112, 277)
      context.closePath()
      context.fill()
      context.beginPath()
      context.moveTo(328, 277)
      context.lineTo(359, 185)
      context.lineTo(394, 277)
      context.closePath()
      context.fill()
      context.fillRect(15, 278, width - 30, 8)
    } else if (scene === 3) {
      context.beginPath()
      context.moveTo(206, 279)
      context.bezierCurveTo(204, 207, 183, 142, 153, 78)
      context.bezierCurveTo(198, 104, 221, 130, 227, 161)
      context.bezierCurveTo(244, 98, 277, 59, 317, 35)
      context.bezierCurveTo(291, 98, 271, 152, 259, 278)
      context.closePath()
      context.fill()
      context.beginPath()
      context.ellipse(214, 109, 124, 66, -0.08, 0, Math.PI * 2)
      context.fill()
      context.beginPath()
      context.ellipse(134, 150, 61, 43, 0.18, 0, Math.PI * 2)
      context.ellipse(293, 142, 64, 48, -0.16, 0, Math.PI * 2)
      context.fill()
      for (const x of [65, 348]) {
        context.beginPath()
        context.arc(x, 245, 13, 0, Math.PI * 2)
        context.fill()
        context.fillRect(x - 10, 257, 20, 35)
      }
    } else if (scene === 4) {
      context.fillRect(22, 276, width - 44, 13)
      drawPine(context, 220, 280, 186, 239)
      drawPine(context, 75, 280, 90, 151)
      drawPine(context, 365, 280, 91, 158)
    } else if (scene === 5) {
      context.fillRect(10, 280, width - 20, 8)
      drawPine(context, 220, 270, 166, 230)
      drawPine(context, 76, 270, 83, 150)
      drawPine(context, 365, 270, 90, 158)
      for (const [x, y] of [[185, 112], [248, 157], [218, 198], [263, 84]]) {
        context.beginPath()
        context.arc(x, y, 11, 0, Math.PI * 2)
        context.fill()
      }
      drawCabin(context, 18, 270, 76, 61)
      drawCabin(context, 340, 270, 83, 68)
    } else {
      for (let index = 0; index < 10; index += 1) {
        drawPine(context, 22 + index * 44, 282, 65, 92 + ((index * 29) % 65))
      }
      context.beginPath()
      context.moveTo(54, 108)
      context.lineTo(159, 46)
      context.lineTo(190, 110)
      context.lineTo(269, 37)
      context.lineTo(254, 118)
      context.lineTo(370, 73)
      context.lineTo(309, 145)
      context.lineTo(373, 151)
      context.lineTo(277, 191)
      context.lineTo(211, 176)
      context.lineTo(147, 215)
      context.lineTo(159, 160)
      context.closePath()
      context.fill()
      context.beginPath()
      context.ellipse(241, 148, 77, 34, 0, 0, Math.PI * 2)
      context.fill()
    }
  }, 101 + scene)
}

function makeMask(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D, width: number, height: number) => void,
  seed: number,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the Christmas-object layout mask.')
  draw(context, width, height)
  const pixels = context.getImageData(0, 0, width, height).data
  const candidates: THREE.Vector2[] = []

  for (let y = 2; y < height - 2; y += 3) {
    for (let x = 2; x < width - 2; x += 3) {
      if (pixels[(y * width + x) * 4 + 3] > 72) {
        candidates.push(new THREE.Vector2(x / width, y / height))
      }
    }
  }

  const random = makeRandom(seed)
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]]
  }

  if (candidates.length < blockCount) {
    throw new Error(`The Christmas-object mask contains only ${candidates.length} points.`)
  }

  return candidates.slice(0, blockCount)
}

function createSleighGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(-0.15, -0.04)
  shape.lineTo(0.13, -0.04)
  shape.quadraticCurveTo(0.2, -0.03, 0.21, 0.04)
  shape.lineTo(0.08, 0.11)
  shape.lineTo(-0.12, 0.1)
  shape.quadraticCurveTo(-0.19, 0.06, -0.15, -0.04)
  return new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 })
}

function createStarGeometry() {
  const shape = new THREE.Shape()
  const points = 10
  for (let index = 0; index < points; index += 1) {
    const radius = index % 2 === 0 ? 0.15 : 0.067
    const angle = (index / points) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (index === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 })
}

function mergeObjectParts(parts: THREE.BufferGeometry[]) {
  const geometry = mergeGeometries(parts, true)
  if (!geometry) throw new Error('Unable to build a detailed Christmas-object geometry.')
  return geometry
}

function createPineTreeGeometry() {
  const tiers = [
    new THREE.ConeGeometry(0.19, 0.25, 9, 2).translate(0, -0.02, 0),
    new THREE.ConeGeometry(0.16, 0.24, 9, 2).translate(0, 0.11, 0),
    new THREE.ConeGeometry(0.12, 0.21, 9, 2).translate(0, 0.235, 0),
    new THREE.CylinderGeometry(0.035, 0.045, 0.13, 8).translate(0, -0.19, 0),
  ]
  return mergeObjectParts(tiers)
}

function createBaubleGeometry() {
  const sphere = new THREE.SphereGeometry(0.135, 18, 16)
  const cap = new THREE.CylinderGeometry(0.046, 0.058, 0.065, 10).translate(0, 0.14, 0)
  const loop = new THREE.TorusGeometry(0.036, 0.009, 7, 16)
  loop.rotateX(Math.PI / 2)
  loop.translate(0, 0.184, 0)
  return mergeObjectParts([sphere, cap, loop])
}

function createGiftGeometry() {
  const box = new THREE.BoxGeometry(0.22, 0.2, 0.2)
  const ribbonAcross = new THREE.BoxGeometry(0.235, 0.035, 0.055).translate(0, 0.02, 0)
  const ribbonUp = new THREE.BoxGeometry(0.055, 0.035, 0.215).translate(0, 0.02, 0)
  const bowLeft = new THREE.TorusGeometry(0.047, 0.012, 7, 16, Math.PI * 1.65)
  bowLeft.scale(1, 0.65, 1)
  bowLeft.rotateZ(Math.PI * 0.22)
  bowLeft.translate(-0.035, 0.055, 0)
  const bowRight = new THREE.TorusGeometry(0.047, 0.012, 7, 16, Math.PI * 1.65)
  bowRight.scale(1, 0.65, 1)
  bowRight.rotateZ(-Math.PI * 0.22)
  bowRight.translate(0.035, 0.055, 0)
  return mergeObjectParts([box, ribbonAcross, ribbonUp, bowLeft, bowRight])
}

function createBellGeometry() {
  const profile = [
    new THREE.Vector2(0, 0.17),
    new THREE.Vector2(0.06, 0.13),
    new THREE.Vector2(0.09, 0.02),
    new THREE.Vector2(0.145, -0.08),
    new THREE.Vector2(0.16, -0.13),
    new THREE.Vector2(0.14, -0.17),
    new THREE.Vector2(0.035, -0.17),
    new THREE.Vector2(0, -0.14),
  ]
  const bell = new THREE.LatheGeometry(profile, 18)
  const lip = new THREE.TorusGeometry(0.142, 0.018, 8, 24)
  lip.translate(0, -0.12, 0)
  const clapper = new THREE.SphereGeometry(0.037, 10, 8)
  clapper.translate(0, -0.205, 0)
  return mergeObjectParts([bell, lip, clapper])
}

function createLanternGeometry() {
  const glass = new THREE.BoxGeometry(0.13, 0.17, 0.12)
  const top = new THREE.BoxGeometry(0.19, 0.035, 0.18).translate(0, 0.11, 0)
  const bottom = new THREE.BoxGeometry(0.16, 0.035, 0.15).translate(0, -0.105, 0)
  const postA = new THREE.BoxGeometry(0.025, 0.18, 0.025).translate(-0.073, 0, 0)
  const postB = postA.clone()
  postB.translate(0.146, 0, 0)
  const postC = new THREE.BoxGeometry(0.025, 0.18, 0.025).translate(0, 0, -0.067)
  const postD = postC.clone()
  postD.translate(0, 0, 0.134)
  const handle = new THREE.TorusGeometry(0.052, 0.012, 6, 14, Math.PI)
  handle.rotateZ(Math.PI)
  handle.translate(0, 0.14, 0)
  return mergeObjectParts([glass, top, bottom, postA, postB, postC, postD, handle])
}

function createRoll(texture: THREE.Texture, color: number, length: number, radius: number) {
  const group = new THREE.Group()
  const wraps = [
    { radius, color },
    { radius: radius * 0.86, color: 0x987044 },
    { radius: radius * 0.71, color: 0x795431 },
  ]

  wraps.forEach((wrap, index) => {
    const material = new THREE.MeshStandardMaterial({
      color: wrap.color,
      map: texture,
      roughness: 0.7 + index * 0.04,
      metalness: 0.04,
    })
    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(wrap.radius, wrap.radius, length * (1 - index * 0.012), 56, 2),
      material,
    )
    cylinder.castShadow = true
    cylinder.receiveShadow = true
    group.add(cylinder)
  })

  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, length * 0.96, 36),
    new THREE.MeshStandardMaterial({ color: 0x29190f, roughness: 0.86 }),
  )
  group.add(core)

  const bronze = new THREE.MeshStandardMaterial({ color: 0x99713e, roughness: 0.35, metalness: 0.62 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xc49b56, roughness: 0.28, metalness: 0.78 })
  for (const y of [-length * 0.49, length * 0.49]) {
    const endRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, 0.035, 10, 48), bronze)
    endRing.rotation.x = Math.PI / 2
    endRing.position.y = y
    group.add(endRing)
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.73, 0.019, 8, 44), gold)
    innerRing.rotation.x = Math.PI / 2
    innerRing.position.y = y
    group.add(innerRing)
  }

  for (const y of [-length * 0.32, -length * 0.11, length * 0.11, length * 0.32]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.99, 0.014, 8, 48), gold)
    band.rotation.x = Math.PI / 2
    band.position.y = y
    group.add(band)
  }

  return group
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

function createLocomotive(glowTexture: THREE.Texture): Locomotive {
  const group = new THREE.Group()
  const iron = new THREE.MeshStandardMaterial({ color: 0x211c1a, roughness: 0.42, metalness: 0.76 })
  const red = new THREE.MeshStandardMaterial({ color: 0x712329, roughness: 0.39, metalness: 0.34 })
  const brass = new THREE.MeshStandardMaterial({
    color: 0xc29a50,
    roughness: 0.3,
    metalness: 0.78,
  })
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffc46a,
    roughness: 0.22,
  })
  const wheels: THREE.Mesh[] = []
  const rods: THREE.Mesh[] = []

  addBox(group, [1.48, 0.18, 0.58], [0, -0.08, 0], iron)
  addBox(group, [0.48, 0.43, 0.54], [-0.46, 0.22, 0], red)
  addBox(group, [0.54, 0.075, 0.6], [-0.46, 0.475, 0], brass)
  addBox(group, [0.16, 0.08, 0.58], [-0.74, 0.03, 0], brass)

  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 32), red)
  boiler.rotation.z = Math.PI / 2
  boiler.position.set(0.12, 0.18, 0)
  boiler.castShadow = true
  group.add(boiler)

  for (const x of [-0.17, 0.23, 0.44]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.025, 8, 32), brass)
    band.rotation.y = Math.PI / 2
    band.position.set(x, 0.18, 0)
    group.add(band)
  }

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.09, 0.24, 18), iron)
  chimney.position.set(0.27, 0.42, 0)
  group.add(chimney)
  addBox(group, [0.17, 0.05, 0.17], [0.27, 0.56, 0], brass)

  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), glass)
  lamp.position.set(0.71, 0.14, 0.1)
  group.add(lamp)

  const cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.42, 4), iron)
  cowcatcher.rotation.z = -Math.PI / 2
  cowcatcher.scale.set(0.7, 0.72, 0.72)
  cowcatcher.position.set(0.86, -0.09, 0)
  group.add(cowcatcher)

  const wheelMaterial = iron
  for (const x of [-0.49, -0.04, 0.42]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.095, 24), wheelMaterial)
    wheel.rotation.x = Math.PI / 2
    wheel.position.set(x, -0.19, 0.31)
    wheel.castShadow = true
    group.add(wheel)
    wheels.push(wheel)
    const farWheel = wheel.clone()
    farWheel.position.z = -0.31
    group.add(farWheel)
    wheels.push(farWheel)
  }

  for (const side of [-0.34, 0.34]) {
    const rod = addBox(group, [0.92, 0.025, 0.025], [-0.035, -0.18, side], brass)
    rods.push(rod)
  }

  const carriageMaterial = new THREE.MeshStandardMaterial({ color: 0x5d2225, roughness: 0.42, metalness: 0.34 })
  const carriages: THREE.Group[] = []

  for (let index = 0; index < 4; index += 1) {
    const carriage = new THREE.Group()
    addBox(carriage, [0.72, 0.075, 0.54], [0, 0.05, 0], iron)
    addBox(carriage, [0.67, 0.24, 0.49], [0, 0.17, 0], carriageMaterial)
    addBox(carriage, [0.72, 0.055, 0.54], [0, 0.31, 0], brass)
    addBox(carriage, [0.7, 0.055, 0.06], [0, 0.23, 0.24], brass)
    addBox(carriage, [0.7, 0.055, 0.06], [0, 0.23, -0.24], brass)
    addBox(carriage, [0.06, 0.055, 0.46], [-0.31, 0.23, 0], brass)
    addBox(carriage, [0.06, 0.055, 0.46], [0.31, 0.23, 0], brass)

    for (const windowX of [-0.2, 0.05, 0.27]) {
      const window = addBox(carriage, [0.09, 0.1, 0.018], [windowX, 0.18, 0.252], glass)
      window.position.z = 0.252
    }

    for (const wheelX of [-0.22, 0.22]) {
      for (const sideZ of [-0.22, 0.22]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.065, 18), iron)
        wheel.rotation.x = Math.PI / 2
        wheel.position.set(wheelX, -0.02, sideZ)
        carriage.add(wheel)
        wheels.push(wheel)
      }
    }

    carriage.scale.setScalar(0.72)
    carriages.push(carriage)
  }

  const smokePositions = new Float32Array(24 * 3)
  const smoke = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({
      color: 0xd6c6ad,
      map: glowTexture,
      size: 0.36,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  )
  smoke.geometry.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3).setUsage(THREE.DynamicDrawUsage))
  group.add(smoke)

  group.scale.setScalar(0.72)
  return { group, carriages, wheels, rods, smoke }
}

function createBlockInstances(scene: THREE.Scene) {
  const geometries: Record<BlockKind, THREE.BufferGeometry> = {
    pine: createPineTreeGeometry(),
    redBauble: createBaubleGeometry(),
    goldBauble: createBaubleGeometry(),
    gift: createGiftGeometry(),
    star: createStarGeometry(),
    bell: createBellGeometry(),
    sleigh: createSleighGeometry(),
    lantern: createLanternGeometry(),
  }

  const blocks: ChristmasBlock[] = []
  const meshes = new Map<BlockKind, THREE.InstancedMesh>()
  const indices = new Map<BlockKind, number>()

  for (const kind of blockKinds) {
    const count = Math.floor(blockCount / blockKinds.length) + (blockKinds.indexOf(kind) < blockCount % blockKinds.length ? 1 : 0)
    const material: THREE.Material | THREE.Material[] =
      kind === 'redBauble' || kind === 'goldBauble'
        ? [
            new THREE.MeshStandardMaterial(blockMaterials[kind]),
            new THREE.MeshStandardMaterial({
              color: 0xd7b66e,
              roughness: 0.28,
              metalness: 0.78,
              emissive: 0xd7ae5e,
              emissiveIntensity: 1.6,
            }),
          ]
        : kind === 'gift'
          ? [
              new THREE.MeshStandardMaterial(blockMaterials.gift),
              new THREE.MeshStandardMaterial({
                color: 0xe7bf70,
                roughness: 0.32,
                metalness: 0.52,
                emissive: 0xe7bf70,
                emissiveIntensity: 1.6,
              }),
            ]
          : kind === 'bell'
            ? [
                new THREE.MeshStandardMaterial(blockMaterials.bell),
                new THREE.MeshStandardMaterial({
                  color: 0x7d3029,
                  roughness: 0.34,
                  metalness: 0.42,
                  emissive: 0x7d3029,
                  emissiveIntensity: 1.6,
                }),
              ]
            : kind === 'lantern'
              ? [
                  new THREE.MeshStandardMaterial({
                    color: 0xe8a954,
                    emissive: 0xb94f11,
                    emissiveIntensity: 1.8,
                    roughness: 0.28,
                    metalness: 0.18,
                  }),
                  new THREE.MeshStandardMaterial({
                    color: 0x483021,
                    roughness: 0.38,
                    metalness: 0.66,
                    emissive: 0x483021,
                    emissiveIntensity: 0.55,
                  }),
                ]
              : new THREE.MeshStandardMaterial(blockMaterials[kind])
    const mesh = new THREE.InstancedMesh(geometries[kind], material, count)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.castShadow = false
    mesh.receiveShadow = true
    scene.add(mesh)
    meshes.set(kind, mesh)
    indices.set(kind, 0)
  }

  const random = makeRandom(44119)
  for (let index = 0; index < blockCount; index += 1) {
    const kind = blockKinds[index % blockKinds.length]
    const instanceIndex = indices.get(kind) ?? 0
    indices.set(kind, instanceIndex + 1)
    blocks.push({
      kind,
      instanceIndex,
      scale: 0.46 + random() * 0.28,
      phase: random() * Math.PI * 2,
    })
  }

  return { blocks, meshes, geometries }
}

function makeRailwayRoute(panelCount: number, worldWidth: number): RailwayRoute {
  const curve = new THREE.CurvePath<THREE.Vector3>()
  const sectionStops = [0]
  const trackHeight = -2.35
  let distance = 0

  for (let section = 0; section < panelCount - 1; section += 1) {
    const startX = section * worldWidth - worldWidth * 0.42
    const endX = (section + 1) * worldWidth - worldWidth * 0.42
    const start = new THREE.Vector3(startX, trackHeight, 0.18)
    const end = new THREE.Vector3(endX, trackHeight, 0.18)
    const hasLoop = section > 0 && section % 2 === 1
    const segmentCurves: THREE.Curve<THREE.Vector3>[] = []

    if (hasLoop) {
      const centerX = (startX + endX) / 2
      const radiusX = Math.min(worldWidth * 0.11, 1.2)
      const radiusY = 1.05
      const entry = new THREE.Vector3(centerX, trackHeight - radiusY, 0.18)
      const approach = new THREE.CubicBezierCurve3(
        start,
        new THREE.Vector3(startX + worldWidth * 0.32, trackHeight + 0.18, 0.18),
        new THREE.Vector3(centerX - radiusX * 0.62, entry.y, 0.18),
        entry,
      )
      const loopPoints: THREE.Vector3[] = []
      for (let index = 0; index < 40; index += 1) {
        const angle = -Math.PI / 2 + (index / 40) * Math.PI * 2
        loopPoints.push(new THREE.Vector3(
          centerX + Math.cos(angle) * radiusX,
          trackHeight + Math.sin(angle) * radiusY,
          0.18 + Math.sin(angle * 2) * 0.08,
        ))
      }
      const loop = new THREE.CatmullRomCurve3(loopPoints, true, 'centripetal')
      const exit = new THREE.CubicBezierCurve3(
        entry,
        new THREE.Vector3(centerX + radiusX * 0.62, entry.y, 0.18),
        new THREE.Vector3(endX - worldWidth * 0.32, trackHeight - 0.18, 0.18),
        end,
      )
      segmentCurves.push(approach, loop, exit)
    } else {
      const bend = section % 2 === 0 ? 0.82 : -0.82
      segmentCurves.push(new THREE.CubicBezierCurve3(
        start,
        new THREE.Vector3(startX + worldWidth * 0.3, trackHeight + bend, 0.18),
        new THREE.Vector3(endX - worldWidth * 0.3, trackHeight - bend, 0.18),
        end,
      ))
    }

    segmentCurves.forEach((segmentCurve) => {
      curve.add(segmentCurve)
      distance += segmentCurve.getLength()
    })
    sectionStops.push(distance)
  }

  return { curve, sectionStops, length: distance }
}

function makeOffsetRailCurve(curve: THREE.Curve<THREE.Vector3>, offset: number, segments: number) {
  const points: THREE.Vector3[] = []
  for (let index = 0; index <= segments; index += 1) {
    const progress = index / segments
    const point = curve.getPointAt(progress)
    const tangent = curve.getTangentAt(progress)
    const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize()
    points.push(point.addScaledVector(normal, offset))
  }
  return new THREE.CatmullRomCurve3(points, false, 'centripetal')
}

function layoutForPanel(panelIndex: number, panelCount: number, aspect: number): SceneLayout {
  if (panelIndex === 0 || panelIndex === panelCount - 1) {
    const height = aspect < 0.75 ? 2.1 : 3.2
    const worldWidth = viewHeight * aspect
    const width = Math.min(worldWidth * 0.92, height * (1100 / 300)) / worldWidth
    return {
      centerX: 0.5,
      width,
      centerY: 0,
      height,
      z: 0.84,
    }
  }

  if (aspect < 0.75) {
    return { centerX: 0.5, width: 0.82, centerY: 3, height: 2.5, z: 0.78 }
  }
  return { centerX: 0.32, width: 0.46, centerY: 0.72, height: 6.1, z: 0.78 }
}

function panelPoint(
  point: THREE.Vector2,
  panelIndex: number,
  worldWidth: number,
  centerX: number,
  width: number,
  centerY: number,
  height: number,
  z: number,
) {
  const panelLeft = panelIndex * worldWidth - worldWidth * 0.92
  return new THREE.Vector3(
    panelLeft + worldWidth * (centerX + (point.x - 0.5) * width),
    centerY + (0.5 - point.y) * height,
    z,
  )
}

interface RouteFrame {
  point: THREE.Vector3
  tangent: THREE.Vector3
  normal: THREE.Vector3
  angle: number
}

function routeFrameAtDistance(route: RailwayRoute, distance: number): RouteFrame {
  const progress = THREE.MathUtils.clamp(distance / Math.max(route.length, 0.001), 0, 1)
  const point = route.curve.getPointAt(progress)
  const tangent = route.curve.getTangentAt(progress).normalize()
  const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize()
  return { point, tangent, normal, angle: Math.atan2(tangent.y, tangent.x) }
}

function routeDistanceAtStage(route: RailwayRoute, stage: number, panelCount: number) {
  const section = Math.min(panelCount - 2, Math.floor(stage))
  const fraction = THREE.MathUtils.clamp(stage - section, 0, 1)
  const start = route.sectionStops[section]
  const end = route.sectionStops[section + 1]
  return THREE.MathUtils.lerp(start, end, fraction)
}

function cargoPoint(blockIndex: number, carriageFrames: RouteFrame[]) {
  const carriageIndex = blockIndex % carriageFrames.length
  const slot = Math.floor(blockIndex / carriageFrames.length)
  const column = slot % 10
  const row = Math.floor(slot / 10)
  const frame = carriageFrames[carriageIndex]
  const localX = (column - 4.5) * 0.048
  const localY = 0.35 + row * 0.045
  return frame.point.clone()
    .addScaledVector(frame.tangent, localX)
    .addScaledVector(frame.normal, localY)
    .add(new THREE.Vector3(0, 0, 0.42 + (row % 2) * 0.08))
}

export function ScrollWorld({ progress, openingProgress, panelCount }: ScrollWorldProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const openingTimelineRef = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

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
    renderer.toneMappingExposure = 0.94
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x05070a)
    scene.fog = new THREE.FogExp2(0x05070a, 0.009)

    const camera = new THREE.OrthographicCamera(-8, 8, viewHeight / 2, -viewHeight / 2, 0.1, 180)
    camera.position.set(0, 0, 22)
    camera.lookAt(0, 0, 0)

    const paperTexture = makePaperTexture()
    paperTexture.wrapS = THREE.RepeatWrapping
    paperTexture.needsUpdate = true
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
    const paperMaterial = new THREE.MeshStandardMaterial({
      map: paperTexture,
      roughness: 0.91,
      metalness: 0.015,
      side: THREE.DoubleSide,
    })
    const parchment = new THREE.Mesh(paperGeometry, paperMaterial)
    parchment.castShadow = true
    parchment.receiveShadow = true
    parchment.frustumCulled = false
    scene.add(parchment)

    const shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x100905,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const parchmentShadow = new THREE.Mesh(paperGeometry, shadowMaterial)
    parchmentShadow.position.z = -0.09
    parchmentShadow.frustumCulled = false
    scene.add(parchmentShadow)

    const initialWorldWidth = viewHeight * host.clientWidth / Math.max(host.clientHeight, 1)
    const startRoll = createRoll(paperTexture, 0x8d6338, paperHeight + 0.2, rollRadius)
    startRoll.position.z = 0.44
    scene.add(startRoll)
    const leadingRoll = createRoll(paperTexture, 0x8d6338, paperHeight + 0.2, rollRadius)
    leadingRoll.position.z = 0.44
    scene.add(leadingRoll)

    const railway = new THREE.Group()
    scene.add(railway)
    let routeWidth = initialWorldWidth
    let railwayRoute = makeRailwayRoute(panelCount, routeWidth)
    const railMaterial = new THREE.MeshStandardMaterial({
      color: 0x4c4945,
      roughness: 0.36,
      metalness: 0.82,
      transparent: true,
      opacity: 0.78,
    })
    const sleeperMaterial = new THREE.MeshStandardMaterial({
      color: 0x392c25,
      roughness: 0.82,
      metalness: 0.08,
    })
    const rails: THREE.Mesh[] = []
    for (const offset of [-0.2, 0.2]) {
      const geometry = new THREE.TubeGeometry(
        makeOffsetRailCurve(railwayRoute.curve, offset, railSegments),
        railSegments,
        0.034,
        railRadialSegments,
        false,
      )
      const rail = new THREE.Mesh(geometry, railMaterial)
      rail.castShadow = true
      rail.receiveShadow = true
      railway.add(rail)
      rails.push(rail)
    }

    const sleepers: Array<{ mesh: THREE.Mesh; progress: number }> = []
    const sleeperCount = Math.max(120, Math.ceil(railwayRoute.length / 0.48))
    const sleeperGeometry = new THREE.BoxGeometry(0.76, 0.075, 0.1)
    for (let index = 0; index < sleeperCount; index += 1) {
      const progress = index / Math.max(1, sleeperCount - 1)
      const frame = routeFrameAtDistance(railwayRoute, progress * railwayRoute.length)
      const sleeper = new THREE.Mesh(sleeperGeometry, sleeperMaterial)
      sleeper.position.copy(frame.point)
      sleeper.position.z = 0.12
      sleeper.rotation.z = frame.angle + Math.PI / 2
      sleeper.castShadow = true
      sleeper.receiveShadow = true
      railway.add(sleeper)
      sleepers.push({ mesh: sleeper, progress })
    }

    const lanternMaterial = new THREE.MeshStandardMaterial({
      color: 0x493322,
      roughness: 0.48,
      metalness: 0.42,
    })
    const lanternGlass = new THREE.MeshStandardMaterial({
      color: 0xffcf84,
      roughness: 0.2,
    })
    const lanterns: Array<{ group: THREE.Group; progress: number }> = []
    const lanternCount = panelCount * 2
    for (let index = 0; index < lanternCount; index += 1) {
      const progress = (index + 0.5) / lanternCount
      const group = new THREE.Group()
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.13), lanternMaterial)
      housing.castShadow = true
      group.add(housing)
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), lanternGlass)
      globe.position.y = 0.02
      group.add(globe)
      const frame = routeFrameAtDistance(railwayRoute, progress * railwayRoute.length)
      group.position.copy(frame.point)
      group.position.addScaledVector(frame.normal, 0.46)
      group.position.z = 0.15
      railway.add(group)
      lanterns.push({ group, progress })
    }

    const glowTexture = makeGlowTexture()
    const locomotive = createLocomotive(glowTexture)
    railway.add(locomotive.group)
    locomotive.carriages.forEach((carriage) => railway.add(carriage))

    const logoMask = makeLogoMask()
    const nodeMasks = [logoMask, ...Array.from({ length: 6 }, (_, index) => makeSceneMask(index)), logoMask]
    const { blocks, meshes, geometries } = createBlockInstances(scene)
    const christmasLights = new Map<number, { light: THREE.PointLight; intensity: number }>()
    blocks.forEach((block, blockIndex) => {
      if (!['goldBauble', 'star', 'lantern'].includes(block.kind) || block.instanceIndex % 55 !== 0) return
      const color = block.kind === 'star' ? 0xffe6a1 : block.kind === 'lantern' ? 0xffa64f : 0xffc767
      const intensity = block.kind === 'star' ? 3.2 : 2.6
      const light = new THREE.PointLight(color, intensity, 5.5, 2)
      light.castShadow = false
      scene.add(light)
      christmasLights.set(blockIndex, { light, intensity })
    })
    const dummy = new THREE.Object3D()

    const atmospherePositions = new Float32Array(16 * 3)
    const atmospherePoints: Array<{ x: number; y: number; z: number; phase: number; speed: number }> = []
    const random = makeRandom(1271)
    for (let index = 0; index < 16; index += 1) {
      const particle = {
        x: (random() - 0.5) * 20,
        y: (random() - 0.5) * 7,
        z: 0.54 + random() * 0.16,
        phase: random() * Math.PI * 2,
        speed: 0.05 + random() * 0.12,
      }
      atmospherePoints.push(particle)
      atmospherePositions.set([particle.x, particle.y, particle.z], index * 3)
    }
    const atmosphereGeometry = new THREE.BufferGeometry()
    atmosphereGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(atmospherePositions, 3).setUsage(THREE.DynamicDrawUsage),
    )
    const atmosphereMaterial = new THREE.PointsMaterial({
      color: 0x93a1ad,
      map: glowTexture,
      size: 1.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const atmosphere = new THREE.Points(atmosphereGeometry, atmosphereMaterial)
    scene.add(atmosphere)

    const mistTexture = makeMistTexture()
    const mistMaterial = new THREE.MeshBasicMaterial({
      map: mistTexture,
      color: 0x87979e,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mistMaterial)
    mist.position.z = 0.48
    scene.add(mist)

    const scrollState = { value: 0 }
    const openingState = { value: 0 }
    const masterTimeline = gsap.timeline({ paused: true })
      .to(scrollState, { value: 1, duration: 1, ease: 'none' })
      .addLabel('closed-scroll', 0)
    masterTimeline.addLabel('logo-revealed', 0)
    chapterNumbers.forEach((chapterNumber, index) => {
      masterTimeline.addLabel(`chapter-${chapterNumber.toLowerCase()}`, (index + 1) / (panelCount - 1))
    })
    masterTimeline.addLabel('story-ending', 1)
    timelineRef.current = masterTimeline
    const openingTimeline = gsap.timeline({ paused: true })
      .to(openingState, { value: 1, duration: 1, ease: 'none' })
    openingTimelineRef.current = openingTimeline

    const updateRouteLayout = () => {
      rails.forEach((rail, index) => {
        const geometry = new THREE.TubeGeometry(
          makeOffsetRailCurve(railwayRoute.curve, index === 0 ? -0.2 : 0.2, railSegments),
          railSegments,
          0.034,
          railRadialSegments,
          false,
        )
        rail.geometry.dispose()
        rail.geometry = geometry
      })
      sleepers.forEach(({ mesh, progress }) => {
        const frame = routeFrameAtDistance(railwayRoute, progress * railwayRoute.length)
        mesh.position.copy(frame.point)
        mesh.position.z = 0.12
        mesh.rotation.z = frame.angle + Math.PI / 2
      })
      lanterns.forEach(({ group, progress }) => {
        const frame = routeFrameAtDistance(railwayRoute, progress * railwayRoute.length)
        group.position.copy(frame.point)
        group.position.addScaledVector(frame.normal, 0.46)
        group.position.z = 0.15
      })
    }

    const resize = () => {
      const width = Math.max(1, host.clientWidth)
      const height = Math.max(1, host.clientHeight)
      const aspect = width / height
      const worldWidth = viewHeight * aspect
      renderer.setSize(width, height, false)
      camera.left = -worldWidth / 2
      camera.right = worldWidth / 2
      camera.top = viewHeight / 2
      camera.bottom = -viewHeight / 2
      camera.updateProjectionMatrix()
      if (Math.abs(worldWidth - routeWidth) > 0.01) {
        routeWidth = worldWidth
        railwayRoute = makeRailwayRoute(panelCount, routeWidth)
        updateRouteLayout()
      }
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    const animationStarted = performance.now()
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animationFrame = 0

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate)
      const elapsed = prefersReducedMotion ? 0 : (performance.now() - animationStarted) / 1000
      const currentProgress = scrollState.value
      const stage = currentProgress * (panelCount - 1)
      const openingAmount = openingState.value
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1)
      const worldWidth = viewHeight * aspect
      const unrolledLength = stage * worldWidth
      const cameraX = unrolledLength - worldWidth * 0.42
      const railOffset = aspect < 0.75 ? 0.2 : 0

      camera.position.set(cameraX, 0, 22)
      camera.lookAt(cameraX, 0, 0)
      railway.position.y = railOffset

      const openingLength = rollRadius * 2 + (worldWidth - rollRadius * 2) * openingAmount
      const startX = stage < 0.0001
        ? cameraX - openingLength * 0.5
        : -worldWidth * 0.92
      const paperLength = unrolledLength + openingLength
      const leadingX = startX + paperLength
      const flatEndX = Math.max(startX, leadingX - rollRadius * 0.88)
      const visiblePaperLength = flatEndX - startX
      const curlWidth = Math.min(rollRadius * 1.5, visiblePaperLength * 0.35)
      startRoll.position.set(startX, 0, 0.44)
      leadingRoll.position.set(leadingX, 0, 0.44)
      const rollRotation = (paperLength - rollRadius * 2) / rollRadius
      startRoll.rotation.y = rollRotation
      leadingRoll.rotation.y = -rollRotation
      const positionAttribute = paperGeometry.getAttribute('position') as THREE.BufferAttribute
      const uvAttribute = paperGeometry.getAttribute('uv') as THREE.BufferAttribute

      for (let uIndex = 0; uIndex <= paperUSegments; uIndex += 1) {
        const u = uIndex / paperUSegments
        const worldX = startX + (flatEndX - startX) * u
        const curlStart = flatEndX - curlWidth
        const curl = curlWidth > 0 ? THREE.MathUtils.clamp((worldX - curlStart) / curlWidth, 0, 1) : 0

        for (let vIndex = 0; vIndex <= paperVSegments; vIndex += 1) {
          const v = (vIndex / paperVSegments) * 2 - 1
          const edge = Math.pow(Math.abs(v), 5)
          const crease = Math.sin(worldX * 1.8 + v * 8) * 0.022
            + Math.sin(worldX * 0.31 - v * 14) * 0.031
          let x = worldX + edge * Math.sin(worldX * 3.8 + v) * 0.05
          let z = crease + edge * Math.sin(worldX * 2.6 + v * 3) * 0.075

          if (curl > 0) {
            const angle = Math.PI - curl * Math.PI * 0.49
            x = leadingX + Math.cos(angle) * rollRadius
            z = Math.sin(angle) * rollRadius + crease
          }

          const y = v * (paperHeight / 2 + edge * Math.sin(worldX * 2.1) * 0.08)
          const vertexIndex = uIndex * (paperVSegments + 1) + vIndex
          positionAttribute.setXYZ(vertexIndex, x, y, z)
          uvAttribute.setXY(
            vertexIndex,
            (worldX - startX) / Math.max(worldWidth, 0.001),
            vIndex / paperVSegments,
          )
        }
      }
      positionAttribute.needsUpdate = true
      uvAttribute.needsUpdate = true
      paperGeometry.computeVertexNormals()
      parchment.visible = openingAmount > 0.02 && visiblePaperLength > 0.08
      parchmentShadow.visible = parchment.visible

      const trainDistance = routeDistanceAtStage(railwayRoute, stage, panelCount)
      const routeReveal = smoothstep(0.04, 0.13, currentProgress)
        * (1 - smoothstep(panelCount - 1.8, panelCount - 1, stage))
      const visibleRouteRatio = routeReveal * THREE.MathUtils.clamp(
        (trainDistance + worldWidth * 0.34) / railwayRoute.length,
        0,
        1,
      )
      const visibleRailSections = Math.floor(visibleRouteRatio * railSegments)
      for (const rail of rails) {
        rail.geometry.setDrawRange(0, visibleRailSections * railRadialSegments * 6)
      }
      for (const { mesh, progress } of sleepers) {
        mesh.visible = routeReveal > 0 && progress <= visibleRouteRatio
      }
      for (const lantern of lanterns) {
        const isLit = lantern.progress <= visibleRouteRatio
        lantern.group.visible = isLit && stage > 0.15
      }

      const locomotiveFrame = routeFrameAtDistance(railwayRoute, trainDistance)
      locomotive.group.position.copy(locomotiveFrame.point)
      locomotive.group.position.y += 0.25
      locomotive.group.position.z = 0.46
      locomotive.group.rotation.z = locomotiveFrame.angle
      locomotive.group.visible = stage > 0.64 && stage < panelCount - 1.8
      locomotive.wheels.forEach((wheel) => {
        wheel.rotation.z = -trainDistance * 8
      })
      locomotive.rods.forEach((rod, index) => {
        rod.rotation.z = Math.sin(trainDistance * 8 + index * Math.PI) * 0.1
      })
      const carriageFrames = locomotive.carriages.map((carriage, index) => {
        const frame = routeFrameAtDistance(railwayRoute, Math.max(0, trainDistance - (index + 1) * 0.94))
        carriage.position.copy(frame.point)
        carriage.position.y += 0.24
        carriage.position.z = 0.43
        carriage.rotation.z = frame.angle
        carriage.visible = locomotive.group.visible
        return frame
      })

      const smokeAttribute = locomotive.smoke.geometry.getAttribute('position') as THREE.BufferAttribute
      for (let index = 0; index < 24; index += 1) {
        const life = (elapsed * 0.48 + index / 24) % 1
        smokeAttribute.setXYZ(
          index,
          0.28 + life * 0.38 + Math.sin(index * 2.3 + elapsed) * 0.08,
          0.61 + life * 0.82,
          Math.sin(index * 1.7) * 0.12,
        )
      }
      smokeAttribute.needsUpdate = true
      ;(locomotive.smoke.material as THREE.PointsMaterial).opacity = locomotive.group.visible ? 0.25 : 0

      for (let blockIndex = 0; blockIndex < blocks.length; blockIndex += 1) {
        const block = blocks[blockIndex]
        const sourcePanel = Math.min(panelCount - 1, Math.floor(stage))
        const destinationPanel = Math.min(panelCount - 1, sourcePanel + 1)
        const transition = THREE.MathUtils.clamp(stage - sourcePanel, 0, 1)
        const sourceObjectScale = sourcePanel === 0 || sourcePanel === panelCount - 1 ? 0.52 : 0.48
        const destinationObjectScale = destinationPanel === 0 || destinationPanel === panelCount - 1 ? 0.52 : 0.48
        const detailScale = aspect < 0.75 && sourcePanel > 0 && sourcePanel < panelCount - 1 ? 0.55 : 1
        const sourceLayout = layoutForPanel(sourcePanel, panelCount, aspect)
        const destinationLayout = layoutForPanel(destinationPanel, panelCount, aspect)
        const sourcePosition = panelPoint(
          nodeMasks[sourcePanel][blockIndex],
          sourcePanel,
          worldWidth,
          sourceLayout.centerX,
          sourceLayout.width,
          sourceLayout.centerY,
          sourceLayout.height,
          sourceLayout.z,
        )
        const openingLogoScale = sourcePanel === 0 && stage <= 0.0001
          ? smoothstep(
              Math.abs(sourcePosition.x - cameraX) * 2 / worldWidth - 0.06,
              Math.abs(sourcePosition.x - cameraX) * 2 / worldWidth + 0.04,
              openingAmount,
            )
          : 1
        const destinationPosition = panelPoint(
          nodeMasks[destinationPanel][blockIndex],
          destinationPanel,
          worldWidth,
          destinationLayout.centerX,
          destinationLayout.width,
          destinationLayout.centerY,
          destinationLayout.height,
          destinationLayout.z,
        )
        const cargoPosition = cargoPoint(blockIndex, carriageFrames)
        cargoPosition.y += railOffset
        cargoPosition.y += Math.sin(elapsed * 1.1 + block.phase) * 0.018
        const objectOrder = block.phase / (Math.PI * 2)
        const loadingProgress = smoothstep(objectOrder * 0.12, objectOrder * 0.12 + 0.15, transition)
        const unloadingStart = 0.12 + objectOrder * 0.08
        const unloadingProgress = smoothstep(unloadingStart, unloadingStart + 0.32, transition)
        const loadedPosition = sourcePosition.lerp(cargoPosition, loadingProgress)
        const position = loadedPosition.lerp(destinationPosition, unloadingProgress)
        const cargoScale = THREE.MathUtils.lerp(sourceObjectScale, 0.42, loadingProgress)
        const objectScale = THREE.MathUtils.lerp(cargoScale, destinationObjectScale, unloadingProgress)

        const mesh = meshes.get(block.kind)
        if (!mesh) continue
        dummy.position.copy(position)
        dummy.rotation.set(
          Math.sin(elapsed * 0.4 + block.phase) * 0.035,
          block.phase + stage * 0.28,
          Math.cos(elapsed * 0.36 + block.phase) * 0.035,
        )
        dummy.scale.setScalar(block.scale * objectScale * detailScale * openingLogoScale)
        dummy.updateMatrix()
        mesh.setMatrixAt(block.instanceIndex, dummy.matrix)
        const christmasLight = christmasLights.get(blockIndex)
        if (christmasLight) {
          christmasLight.light.position.copy(position)
          christmasLight.light.position.z += 0.18
          christmasLight.light.intensity = christmasLight.intensity * openingLogoScale
        }
      }
      meshes.forEach((mesh) => {
        mesh.instanceMatrix.needsUpdate = true
      })

      const mistProgress = smoothstep(0.03, 0.32, currentProgress)
      mist.position.set(cameraX + Math.sin(elapsed * 0.14) * 0.2, -2.6, 0.48)
      mist.scale.set(worldWidth * 0.95, viewHeight * 0.48, 1)
      mistMaterial.opacity = mistProgress * 0.56

      const atmosphereAttribute = atmosphereGeometry.getAttribute('position') as THREE.BufferAttribute
      atmospherePoints.forEach((particle, index) => {
        atmosphereAttribute.setXYZ(
          index,
          cameraX + particle.x + Math.sin(elapsed * particle.speed + particle.phase) * 0.34,
          particle.y + Math.sin(elapsed * particle.speed * 0.7 + particle.phase) * 0.16,
          particle.z,
        )
      })
      atmosphereAttribute.needsUpdate = true
      atmosphereMaterial.opacity = smoothstep(0.02, 0.28, currentProgress) * 0.13

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      masterTimeline.kill()
      openingTimeline.kill()
      timelineRef.current = null
      openingTimelineRef.current = null
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.InstancedMesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      geometries.pine.dispose()
      geometries.redBauble.dispose()
      geometries.goldBauble.dispose()
      geometries.gift.dispose()
      geometries.star.dispose()
      geometries.bell.dispose()
      geometries.sleigh.dispose()
      geometries.lantern.dispose()
      paperTexture.dispose()
      glowTexture.dispose()
      mistTexture.dispose()
      renderer.dispose()
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement)
    }
  }, [panelCount])

  useEffect(() => {
    const timeline = timelineRef.current
    if (timeline) {
      timeline.progress(progress)
    }
    const openingTimeline = openingTimelineRef.current
    if (openingTimeline) {
      openingTimeline.progress(openingProgress)
    }
  }, [progress, openingProgress])

  return (
    <div ref={hostRef} className="scroll-world" aria-hidden="true">
      <div className="scroll-world__fallback">
        <div
          className="scroll-world__fallback-paper"
          style={{
            clipPath: `inset(0 ${100 - ((progress * (panelCount - 1) + 1) / panelCount) * 100}% 0 0)`,
            transform: `translate3d(-${progress * (panelCount - 1) * 100 / panelCount}%, 0, 0)`,
            width: `${panelCount * 100}%`,
            opacity: openingProgress,
          }}
        />
        <div
          className="scroll-world__fallback-closed-roll"
          style={{
            left: `${50 - openingProgress * 42}%`,
            height: '82%',
            opacity: 1,
          }}
        />
        <div
          className="scroll-world__fallback-leading-roll"
          style={{
            left: `${50 + 42 * openingProgress}%`,
            opacity: 1,
          }}
        />
      </div>
    </div>
  )
}
