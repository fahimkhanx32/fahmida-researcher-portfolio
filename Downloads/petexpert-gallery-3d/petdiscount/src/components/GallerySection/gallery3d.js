// ---------------------------------------------------------------------------
// The 3D gallery: a ring-shaped corridor with photos on both walls. The camera walks along the curve,
// glides up to a photo when it is clicked and reports when a focused photo is opened.
// This file only draws and moves things (three.js); the buttons and text around it live in GallerySection.jsx.
// ---------------------------------------------------------------------------
import * as THREE from 'three'

const TWO_PI = Math.PI * 2
const R = 18 // outer wall radius (m)
const RIN = 12.2 // inner pillar radius
const WALL_H = 6.2
const PW = 1.36 // photo width
const PH = (PW * 763) / 567 // photo height (portrait)
const PY = 1.95 // photo centre height
const OUTER_N = 36
const INNER_N = 24
const STEP = TWO_PI / OUTER_N

const easeOutCubic = (t) => 1 - (1 - t) ** 3
const easeOutQuad = (t) => 1 - (1 - t) ** 2
const easeOutQuart = (t) => 1 - (1 - t) ** 4
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))
const lerp = (a, b, t) => a + (b - a) * t

function verticalGradient(stops, height = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, height)
  stops.forEach(([at, color]) => g.addColorStop(at, color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 4, height)
  return canvas
}

function radialCanvas(size, innerR, outerR, stops) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, innerR, size / 2, size / 2, outerR)
  stops.forEach(([at, color]) => g.addColorStop(at, color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return canvas
}

function toTexture(canvas, renderer) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return tex
}

// A paw print drawn with circles, used on the placeholder photos
function drawPaw(ctx, cx, cy, s, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(cx, cy + 0.2 * s, 0.34 * s, 0.28 * s, 0, 0, TWO_PI)
  ctx.fill()
  ;[[-0.4, -0.12, 0.15], [-0.15, -0.42, 0.16], [0.15, -0.42, 0.16], [0.4, -0.12, 0.15]].forEach(([dx, dy, r]) => {
    ctx.beginPath()
    ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TWO_PI)
    ctx.fill()
  })
}

// The photo itself. Until the real file loads (or if it is missing) a soft coloured card with a paw is shown.
function makePrintCanvas(item, index, pal) {
  const canvas = document.createElement('canvas')
  canvas.width = 560
  canvas.height = Math.round((560 * 763) / 567)
  const ctx = canvas.getContext('2d')
  const [c1, c2] = pal.tones[index % pal.tones.length]
  const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  g.addColorStop(0, c1)
  g.addColorStop(1, c2)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  drawPaw(ctx, canvas.width / 2, canvas.height / 2, 200, pal.paw)
  ctx.strokeStyle = pal.paw
  ctx.lineWidth = 3
  ctx.globalAlpha = 0.5
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44)
  ctx.globalAlpha = 1
  return canvas
}

function drawCover(ctx, img, w, h) {
  const scale = Math.max(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

// The label under each photo: group, title and a counter
function makeLabelCanvas(item, pal, fonts) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 260
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = pal.ink
  ctx.textBaseline = 'alphabetic'
  ctx.font = `500 54px ${fonts.body}`
  ctx.fillText(item.groupLabel, 30, 82)
  // shrink long titles until they fit
  let size = 54
  ctx.font = `italic 400 ${size}px ${fonts.display}`
  while (ctx.measureText(item.title).width > 580 && size > 28) {
    size -= 2
    ctx.font = `italic 400 ${size}px ${fonts.display}`
  }
  ctx.fillText(item.title, 30, 150)
  ctx.globalAlpha = 0.7
  ctx.font = `400 30px ${fonts.mono}`
  ctx.fillText(item.counter, 30, 215)
  return canvas
}

export function createGallery({ host, items, palette: pal, fonts, reduceMotion, wheelAllowed, callbacks, startTarget = null }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  const dom = renderer.domElement
  dom.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'
  host.appendChild(dom)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(pal.wall)
  scene.fog = new THREE.Fog(pal.wall, 10, 46)
  const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100)
  scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55), new THREE.AmbientLight(0xfff6e6, 0.55))

  const disposables = []
  const track = (x) => {
    disposables.push(x)
    return x
  }
  const basic = (opts) => track(new THREE.MeshBasicMaterial(opts))

  // ---- the room ----
  const outerTex = track(toTexture(verticalGradient(pal.outer), renderer))
  const outer = new THREE.Mesh(track(new THREE.CylinderGeometry(R, R, WALL_H, 160, 1, true)), basic({ map: outerTex, side: THREE.BackSide }))
  outer.position.y = WALL_H / 2
  const innerTex = track(toTexture(verticalGradient(pal.inner), renderer))
  const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(RIN, RIN, WALL_H, 120, 1, true)), basic({ map: innerTex, side: THREE.FrontSide }))
  pillar.position.y = WALL_H / 2
  const floorTex = track(toTexture(radialCanvas(1024, 512 * (RIN / R), 512, pal.floor), renderer))
  const floor = new THREE.Mesh(track(new THREE.CircleGeometry(R, 160)), basic({ map: floorTex }))
  floor.rotation.x = -Math.PI / 2
  const ceiling = new THREE.Mesh(track(new THREE.CircleGeometry(R, 160)), basic({ color: pal.ceiling, side: THREE.BackSide }))
  ceiling.rotation.x = -Math.PI / 2
  ceiling.position.y = WALL_H
  scene.add(outer, pillar, floor, ceiling)

  // ---- shared pieces for the framed photos ----
  const haloTex = track(toTexture(radialCanvas(256, 0, 128, [[0, `rgba(${pal.halo},${pal.haloA})`], [0.35, `rgba(${pal.halo},${pal.haloA})`], [1, `rgba(${pal.halo},0)`]]), renderer))
  const shadowTex = track(toTexture(radialCanvas(256, 0, 128, [[0, `rgba(${pal.shadow},${pal.shadowA})`], [0.25, `rgba(${pal.shadow},${pal.shadowA})`], [1, `rgba(${pal.shadow},0)`]]), renderer))
  const haloMat = basic({ map: haloTex, transparent: true, depthWrite: false })
  const shadowMat = basic({ map: shadowTex, transparent: true, depthWrite: false })
  const frameMat = basic({ color: pal.frame })
  const haloGeo = track(new THREE.PlaneGeometry(2.1 * PW, 1.75 * PH))
  const shadowGeo = track(new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH))
  const frameGeo = track(new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06))
  const printGeo = track(new THREE.PlaneGeometry(PW, PH))
  const labelGeo = track(new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640))

  // one texture and material per photo, shared by every copy of it on the walls
  const printCanvases = items.map((item, i) => makePrintCanvas(item, i, pal))
  const printTextures = printCanvases.map((c) => track(toTexture(c, renderer)))
  const printMats = printTextures.map((map) => basic({ map }))
  const labelMats = items.map((item) => basic({ map: track(toTexture(makeLabelCanvas(item, pal, fonts), renderer)), transparent: true, depthWrite: false }))

  // load the real photos into the canvases when they exist
  let disposed = false
  items.forEach((item, i) => {
    if (!item.image) return
    const img = new Image()
    img.onload = () => {
      if (disposed) return
      drawCover(printCanvases[i].getContext('2d'), img, printCanvases[i].width, printCanvases[i].height)
      printTextures[i].needsUpdate = true
    }
    img.src = item.image
  })

  const printMeshes = []
  const N = items.length
  function addPrint(index, radius, angle, faceOut, wall) {
    const group = new THREE.Group()
    group.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle))
    if (faceOut) group.lookAt(group.position.x * 2, 0, group.position.z * 2)
    else group.lookAt(0, 0, 0)
    const halo = new THREE.Mesh(haloGeo, haloMat)
    halo.position.set(0, PY + 0.05, 0.005)
    const shadow = new THREE.Mesh(shadowGeo, shadowMat)
    shadow.position.set(0.05, PY - 0.06, 0.01)
    const frame = new THREE.Mesh(frameGeo, frameMat)
    frame.position.set(0, PY, 0.045)
    const print = new THREE.Mesh(printGeo, printMats[index])
    print.position.set(0, PY, 0.077)
    print.userData = { index, angle, wall }
    const label = new THREE.Mesh(labelGeo, labelMats[index])
    label.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02)
    group.add(halo, shadow, frame, print, label)
    scene.add(group)
    printMeshes.push(print)
  }
  if (N > 0) {
    for (let s = 0; s < OUTER_N; s += 1) addPrint(s % N, 17.98, (s * TWO_PI) / OUTER_N, false, 'outer')
    for (let k = 0; k < INNER_N; k += 1) addPrint((k + 4) % N, 12.22, ((k + 0.5) * TWO_PI) / INNER_N, true, 'inner')
  }

  // ---- camera poses: (th, r, yaw, y, pitch). th is the angle round the ring; forward is th getting smaller ----
  let width = 1
  let height = 1
  const portrait = () => height > width
  const walkPose = (th) => (portrait() ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 } : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 })
  const D = () => (portrait() ? 0.14 + 0.9 * STEP : 0.14)
  const focusPose = (mesh, currentTh) => {
    const off = portrait() ? 5.2 : 4.26
    const th = mesh.userData.angle + TWO_PI * Math.round((currentTh - mesh.userData.angle) / TWO_PI) // the short way round
    const y = PY - (portrait() ? 1.05 : 0.52)
    return mesh.userData.wall === 'outer' ? { th, r: R - off, yaw: Math.PI / 2, y, pitch: 0 } : { th, r: RIN + off, yaw: -Math.PI / 2, y, pitch: 0 }
  }

  let target = startTarget ?? D() // where the walk is heading
  let pose = walkPose(target)
  let mode = 'walk' // 'walk' | 'glide' | 'focus'
  let tween = null
  let focused = null // the focused photo mesh
  let visible = true
  const walking = () => mode === 'walk' || (mode === 'glide' && !focused)

  function applyPose(p) {
    const tx = Math.sin(p.th)
    const tz = -Math.cos(p.th)
    const nx = Math.cos(p.th)
    const nz = Math.sin(p.th)
    const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * nx
    const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * nz
    camera.position.set(p.r * Math.cos(p.th), p.y, p.r * Math.sin(p.th))
    camera.lookAt(camera.position.x + dx, camera.position.y + p.pitch, camera.position.z + dz)
  }

  const GLIDE_EASE = { th: easeOutQuart, yaw: easeOutQuad, r: easeOutCubic, y: easeOutCubic, pitch: easeOutCubic }
  function glide(to, ms, ease, done) {
    if (reduceMotion) {
      pose = { ...to }
      tween = null
      done?.()
      return
    }
    tween = { from: { ...pose }, to, ms, t0: performance.now(), ease, done }
    mode = 'glide'
  }

  function focusOn(mesh) {
    focused = mesh
    glide(focusPose(mesh, pose.th), 950, GLIDE_EASE, () => {
      mode = 'focus'
    })
    if (reduceMotion) mode = 'focus'
    callbacks.onFocus?.(mesh.userData.index)
  }

  function stepBack() {
    if (mode === 'walk') return false
    target = pose.th + D()
    focused = null
    callbacks.onHover?.({ over: false })
    glide(walkPose(target), 950, GLIDE_EASE, () => {
      mode = 'walk'
      pose = walkPose(target)
    })
    if (reduceMotion) {
      mode = 'walk'
      pose = walkPose(target)
    }
    callbacks.onFocus?.(null)
    return true
  }

  function snap(dir) {
    if (!walking()) {
      stepBack()
      return
    }
    target = (Math.round((target - D()) / STEP) - dir) * STEP + D()
  }

  function printRect(mesh) {
    mesh.updateWorldMatrix(true, false)
    camera.updateMatrixWorld()
    const rect = dom.getBoundingClientRect()
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => new THREE.Vector3((sx * PW) / 2, (sy * PH) / 2, 0).applyMatrix4(mesh.matrixWorld).project(camera))
    const xs = pts.map((v) => rect.left + ((v.x + 1) / 2) * rect.width)
    const ys = pts.map((v) => rect.top + ((1 - v.y) / 2) * rect.height)
    return { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }
  }

  // ---- input ----
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  function pick(e) {
    const rect = dom.getBoundingClientRect()
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    return ray.intersectObjects(printMeshes, false)[0]?.object ?? null
  }

  let down = null
  let dragging = false
  const onPointerDown = (e) => {
    down = { x: e.clientX, y: e.clientY, target }
    dragging = false
    host.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (down) {
      const dx = e.clientX - down.x
      const dy = e.clientY - down.y
      if (!dragging && Math.hypot(dx, dy) > 6) {
        dragging = true
        host.style.cursor = 'grabbing'
        if (!walking()) stepBack()
      }
      if (dragging && walking()) target = down.target + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (width < 820 ? 0.0042 : 0.0022)
      return
    }
    const hit = pick(e)
    host.style.cursor = hit ? 'pointer' : 'grab'
    callbacks.onHover?.({ over: !!hit && mode === 'focus' && hit === focused, x: e.clientX, y: e.clientY })
  }
  const onPointerUp = (e) => {
    const wasDrag = dragging
    down = null
    dragging = false
    host.style.cursor = 'grab'
    host.releasePointerCapture?.(e.pointerId)
    if (wasDrag) return
    const hit = pick(e)
    if (hit) {
      if (mode === 'focus' && hit === focused) callbacks.onOpen?.(hit.userData.index, printRect(hit))
      else focusOn(hit)
    } else if (!walking()) stepBack()
  }
  const onWheel = (e) => {
    if (!wheelAllowed()) return
    e.preventDefault()
    if (!walking()) {
      stepBack()
      return
    }
    target += -e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0016
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      snap(1)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      snap(-1)
    }
  }
  host.addEventListener('pointerdown', onPointerDown)
  host.addEventListener('pointermove', onPointerMove)
  host.addEventListener('pointerup', onPointerUp)
  host.addEventListener('pointercancel', onPointerUp)
  host.addEventListener('wheel', onWheel, { passive: false })
  host.addEventListener('keydown', onKey)
  host.style.cursor = 'grab'

  // ---- size ----
  function resize() {
    width = Math.max(1, host.clientWidth)
    height = Math.max(1, host.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = width >= height ? 56 : 70
    camera.updateProjectionMatrix()
    if (mode === 'walk' && !tween) pose = walkPose(pose.th)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  // ---- intro: a gentle step forward into the passage ----
  if (!reduceMotion && startTarget === null) {
    pose = { ...walkPose(target), th: target + 0.16, r: walkPose(target).r - 0.35 }
    const ease = { th: easeOutExpo, yaw: easeOutExpo, r: easeOutExpo, y: easeOutExpo, pitch: easeOutExpo }
    tween = { from: { ...pose }, to: walkPose(target), ms: 1400, t0: performance.now(), ease, done: () => (mode = 'walk') }
    mode = 'glide'
  }

  // ---- loop ----
  let last = performance.now()
  let raf = 0
  function frame(now) {
    raf = requestAnimationFrame(frame)
    if (!visible) {
      last = now
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.ms)
      Object.keys(GLIDE_EASE).forEach((k) => {
        pose[k] = lerp(tween.from[k], tween.to[k], (tween.ease[k] ?? easeOutCubic)(t))
      })
      if (t >= 1) {
        const { done } = tween
        tween = null
        done?.()
      }
    } else if (mode === 'walk') {
      pose.th = reduceMotion ? target : pose.th + (target - pose.th) * (1 - Math.exp(-dt / 0.36))
      const w = walkPose(pose.th)
      pose = { ...w }
    }
    applyPose(pose)
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)
  callbacks.onReady?.()

  return {
    focusIndex: (i) => {
      const copies = printMeshes.filter((m) => m.userData.index === i && m.userData.wall === 'outer')
      if (!copies.length) return
      const dist = (m) => Math.abs(((m.userData.angle - pose.th + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI)
      focusOn(copies.sort((a, b) => dist(a) - dist(b))[0])
    },
    next: () => snap(1),
    prev: () => snap(-1),
    stepBack,
    isFocused: () => mode !== 'walk',
    printRect: () => (focused ? printRect(focused) : null),
    setVisible: (v) => {
      visible = v
    },
    getTarget: () => target,
    setTarget: (t) => {
      target = t
      pose = walkPose(t)
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerup', onPointerUp)
      host.removeEventListener('pointercancel', onPointerUp)
      host.removeEventListener('wheel', onWheel)
      host.removeEventListener('keydown', onKey)
      disposables.forEach((d) => d.dispose?.())
      renderer.dispose()
      dom.remove()
    },
  }
}
