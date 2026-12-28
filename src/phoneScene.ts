import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const SCREEN_W = 2
const SCREEN_H = SCREEN_W * (1300 / 626)
const RECORDS = ['Order', 'Payment', 'Visit', 'Order', 'Check-in']

// Built from distinct points: repeated ones break the bevel and it renders black.
function roundedRect(w: number, h: number, r: number) {
  const points: THREE.Vector2[] = []
  const corners = [[1, -1], [1, 1], [-1, 1], [-1, -1]]
  corners.forEach(([sx, sy], c) => {
    for (let i = 0; i <= 14; i++) {
      const a = ((c - 1 + i / 14) * Math.PI) / 2
      points.push(new THREE.Vector2(sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r))
    }
  })
  return new THREE.Shape(points)
}

/** Flat rounded rectangle whose texture covers it exactly once. */
function face(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r))
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

function slab(w: number, h: number, r: number, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 5,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

function recordTexture(title: string, online: boolean) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 176
  const x = c.getContext('2d')!
  x.fillStyle = online ? '#ffffff' : '#ffb224'
  x.fillRect(0, 0, 512, 176)
  x.fillStyle = online ? '#0b7a55' : '#1a140a'
  x.beginPath()
  x.arc(84, 88, 40, 0, Math.PI * 2)
  x.fill()
  x.strokeStyle = online ? '#ffffff' : '#ffb224'
  x.lineWidth = 10
  x.lineCap = x.lineJoin = 'round'
  x.beginPath()
  const icon = online ? [[66, 90], [79, 103], [103, 75]] : [[84, 64], [84, 90], [101, 100]]
  for (const [px, py] of icon) x.lineTo(px, py)
  x.stroke()
  x.fillStyle = '#0e1b24'
  x.font = '650 50px "Instrument Sans Variable", sans-serif'
  x.fillText(title, 152, 82)
  x.font = '500 36px "Instrument Sans Variable", sans-serif'
  x.fillText(online ? 'Synced' : 'Saved on phone', 152, 130)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Scene lit the same way for every model on the page. */
function studio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  const key = new THREE.DirectionalLight('#ffffff', 2)
  key.position.set(3, 4, 6)
  scene.add(key)
  return { scene, pmrem, env }
}

function phoneMaker() {
  const bodyGeo = slab(SCREEN_W + 0.06, SCREEN_H + 0.06, 0.24, 0.12, 0.05)
  const screenGeo = face(SCREEN_W, SCREEN_H, 0.21)
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#1b2a34', metalness: 0.85, roughness: 0.28 })
  return (map: THREE.Texture | null) => {
    const group = new THREE.Group()
    const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map, toneMapped: false }))
    screen.position.z = 0.112
    group.add(new THREE.Mesh(bodyGeo, bodyMat), screen)
    return { group, screen }
  }
}

/** A rounded cube with the app icon on every side you can see. */
function makeBox() {
  const size = 1.7
  const look = { roughness: 0.4 }
  const group = new THREE.Group()
  const body = new THREE.Mesh(slab(size - 0.2, size - 0.2, 0.1, size - 0.2, 0.1), new THREE.MeshStandardMaterial(look))
  const screen = new THREE.Mesh(face(1.3, 1.3, 0.05), new THREE.MeshStandardMaterial(look))
  group.add(body)
  for (const [x, y] of [[0, 0], [0, 1], [0, 2], [0, 3], [-1, 0]]) {
    const side = new THREE.Mesh(screen.geometry, screen.material)
    side.rotation.set((x * Math.PI) / 2, (y * Math.PI) / 2, 0)
    side.translateZ(size / 2 + 0.002)
    group.add(side)
  }
  return { group, screen, body }
}

/** The icon centred on a square of its own background colour, so it blends into the box. */
async function loadIcon(url: string) {
  const img = await new THREE.ImageLoader().loadAsync(url)
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d', { willReadFrequently: true })!
  x.fillStyle = '#ffffff'
  x.fillRect(0, 0, 512, 512)
  x.drawImage(img, 0, 0, 512, 512)
  const [red, green, blue] = x.getImageData(256, 14, 1, 1).data
  const color = `rgb(${red}, ${green}, ${blue})`
  x.fillStyle = color
  x.fillRect(0, 0, 512, 512)
  const scale = 500 / Math.max(img.width, img.height)
  x.drawImage(img, 256 - (img.width * scale) / 2, 256 - (img.height * scale) / 2, img.width * scale, img.height * scale)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return { map, color }
}

async function loadShot(url: string, renderer: THREE.WebGLRenderer) {
  const t = await new THREE.TextureLoader().loadAsync(url)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return t
}

/** Where the pointer is on the page (-1 to 1), and how far the canvas was dragged. */
function trackPointer(canvas: HTMLCanvasElement) {
  const p = { x: 0, y: 0, spin: 0, dispose }
  let dragX: number | null = null
  const onMove = (e: PointerEvent) => {
    p.x = (e.clientX / innerWidth) * 2 - 1
    p.y = (e.clientY / innerHeight) * 2 - 1
    if (dragX !== null) {
      p.spin = THREE.MathUtils.clamp(p.spin + (e.clientX - dragX) * 0.008, -1.1, 1.1)
      dragX = e.clientX
    }
  }
  const onDown = (e: PointerEvent) => {
    dragX = e.clientX
  }
  const onUp = () => {
    dragX = null
    p.spin = 0
  }
  addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', onUp)
  function dispose() {
    removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerdown', onDown)
    removeEventListener('pointerup', onUp)
    removeEventListener('pointercancel', onUp)
  }
  return p
}

function makeShared() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  const { scene } = studio(renderer)
  const phone = phoneMaker()(null)
  const box = makeBox()
  scene.add(phone.group, box.group)
  return { renderer, scene, phone, box, camera: new THREE.PerspectiveCamera(28, 1, 0.1, 50) }
}
// One renderer draws every app box and phone and copies the picture out, because
// browsers limit how many live 3D canvases a page may have. Kept until the page closes.
let shared: ReturnType<typeof makeShared> | undefined

/** One app box or phone on a plain 2D canvas. */
export async function createModel(canvas: HTMLCanvasElement, kind: 'box' | 'phone', src: string, tilt: number, still: boolean) {
  const { renderer, scene, phone, box, camera } = (shared ??= makeShared())
  const { map, color } = kind === 'box' ? await loadIcon(src) : { map: await loadShot(src, renderer), color: '' }
  const model = kind === 'box' ? box : phone
  const [viewW, viewH] = kind === 'box' ? [2.7, 2.7] : [3, 4.6]
  const ctx = canvas.getContext('2d')!
  const pointer = still ? null : trackPointer(canvas)
  const lean = kind === 'box' ? 0.35 : 0.05
  // A phone turns to face you as it opens.
  let turn = still || kind === 'box' ? tilt : tilt - 2.4
  let nod = lean
  let lift = 0
  let raf = 0
  let last = 0

  function draw() {
    const { width: w, height: h } = canvas
    if (!w || !h) return
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Keep the whole model in view, whichever side is tighter.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    camera.position.z = Math.max(viewH / 2 / half, viewW / 2 / half / camera.aspect) + 0.4
    camera.updateProjectionMatrix()
    // Dimmer surroundings, so the sides of a white box still show.
    scene.environmentIntensity = kind === 'box' ? 0.4 : 1
    box.group.visible = kind === 'box'
    phone.group.visible = kind === 'phone'
    if (color) box.body.material.color.set(color)
    if (!model.screen.material.map) model.screen.material.needsUpdate = true
    model.screen.material.map = map
    model.group.rotation.set(nod, turn, 0)
    model.group.position.y = lift
    renderer.render(scene, camera)
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(renderer.domElement, 0, 0)
  }
  function frame(now: number) {
    const ease = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 5)
    last = now
    turn = THREE.MathUtils.lerp(turn, tilt + Math.sin(now * 0.0007) * 0.1 + pointer!.x * 0.25 + pointer!.spin, ease)
    nod = THREE.MathUtils.lerp(nod, lean + pointer!.y * 0.1, ease)
    if (kind === 'box') lift = Math.sin(now * 0.0013 + tilt * 9) * 0.13
    draw()
    raf = requestAnimationFrame(frame)
  }
  const ro = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    draw()
  })
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf)
    if (still || !e.isIntersecting) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  })
  io.observe(canvas)

  return {
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      pointer?.dispose()
      map.dispose()
    },
  }
}

export async function createPhoneScene(
  canvas: HTMLCanvasElement,
  shots: { front: string; back: string },
  still: boolean,
  startOnline: boolean,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const [front, back] = await Promise.all([
    loadShot(shots.front, renderer),
    loadShot(shots.back, renderer),
    document.fonts.load('650 50px "Instrument Sans Variable"'),
  ])
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))

  const { scene, pmrem, env } = studio(renderer)

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50)
  const rig = new THREE.Group()
  scene.add(rig)

  const phone = phoneMaker()
  const main = phone(front).group
  main.position.set(0.35, 0, 0.5)
  const second = phone(back).group
  rig.add(main, second)
  second.position.set(-1.05, 0.3, -1.1)
  second.rotation.set(0, 0.28, 0.07)

  const chipGeo = slab(1.3, 0.44, 0.12, 0.05, 0.015)
  const chipFace = face(1.3, 0.44, 0.12)
  const chipBody = new THREE.MeshStandardMaterial({ color: '#dfe8ec', roughness: 0.5 })
  const chips = RECORDS.map((title) => {
    const maps = { on: recordTexture(title, true), off: recordTexture(title, false) }
    const mat = new THREE.MeshBasicMaterial({ map: startOnline ? maps.on : maps.off, toneMapped: false })
    const label = new THREE.Mesh(chipFace, mat)
    label.position.z = 0.042
    const g = new THREE.Group()
    g.add(new THREE.Mesh(chipGeo, chipBody), label)
    rig.add(g)
    return { g, mat, maps, last: 1 }
  })
  // Online: records leave the phone and climb away. Offline: they stack on it.
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.6, -1.5, 0.95),
    new THREE.Vector3(1.5, -0.6, 1.2),
    new THREE.Vector3(1.7, 0.8, 1.2),
    new THREE.Vector3(1.9, 2.3, 0.9),
  ])

  let online = startOnline
  let visible = true
  let raf = 0
  let last = 0
  let time = 0
  const pointer = still ? null : trackPointer(canvas)
  const target = new THREE.Vector3()

  function place(snap: boolean, dt: number) {
    const ease = snap ? 1 : 1 - Math.exp(-dt * 5)
    chips.forEach((c, i) => {
      let scale = 1
      let jump = snap
      if (online) {
        const t = (time * 0.09 + i / chips.length + 0.1) % 1
        jump ||= t < c.last
        c.last = t
        path.getPointAt(t, target)
        scale = Math.min(1, t * 7, (1 - t) * 5)
      } else {
        c.last = 1
        target.set(1.15 + (i % 2) * 0.1, -1.55 + i * 0.52, 1.05 + Math.sin(time * 1.2 + i) * 0.03)
      }
      if (jump) c.g.position.copy(target)
      else c.g.position.lerp(target, ease)
      const s = jump ? scale : THREE.MathUtils.lerp(c.g.scale.x, scale, ease)
      c.g.scale.setScalar(Math.max(s, 0.001))
    })
    rig.rotation.y = THREE.MathUtils.lerp(rig.rotation.y, -0.3 + (pointer ? pointer.x * 0.22 + pointer.spin : 0), ease)
    rig.rotation.x = THREE.MathUtils.lerp(rig.rotation.x, 0.06 + (pointer ? pointer.y * 0.1 : 0), ease)
    rig.position.y = still ? 0 : Math.sin(time * 0.8) * 0.05
  }
  const draw = () => renderer.render(scene, camera)
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt
    place(false, dt)
    draw()
    raf = requestAnimationFrame(frame)
  }
  function run() {
    cancelAnimationFrame(raf)
    if (still) {
      place(true, 0)
      draw()
    } else if (visible) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Keep a 4.9 x 4.7 area in view, whichever side is tighter.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    camera.position.set(0.2, 0, Math.max(4.7 / 2 / half, 4.9 / 2 / half / camera.aspect) + 0.6)
    camera.updateProjectionMatrix()
    draw()
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    run()
  })
  io.observe(canvas)

  place(true, 0)
  rig.rotation.set(0.06, -0.3, 0)
  resize()
  run()

  return {
    setOnline(next: boolean) {
      online = next
      for (const c of chips) c.mat.map = next ? c.maps.on : c.maps.off
      if (still) run()
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      pointer?.dispose()
      for (const { maps } of chips) {
        maps.on.dispose()
        maps.off.dispose()
      }
      front.dispose()
      back.dispose()
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
