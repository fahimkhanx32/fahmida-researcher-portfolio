import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

// A slowly turning globe made of curved, rounded photo tiles (three.js).
//   photos – list of image URLs. A photo that is missing shows a themed colour card instead, so the globe is never empty.
//   theme  – 'light' | 'dark'. Colours follow the site theme (see ThemeChanger/Theme.jsx) and change live when it is toggled.
// Behaviour: tiles build up from the bottom ring when the globe scrolls into view, it turns by itself, spins with
// the page scroll and can be dragged (it keeps its momentum). Reduced motion: fully built, no automatic turning.

// Page colours the tiles fade into at the rim (same as bg-canvas / dark:bg-night in index.css)
const PALETTE = {
  light: { paper: '#f4f5f2', disc: ['#e9efee', '#dce8e7'], tones: [['#dce8e7', '#e9efee'], ['#e3d6bd', '#dce8e7'], ['#e9efee', '#e0cfae']], paw: 'rgba(126,99,56,0.5)' },
  dark: { paper: '#0e1217', disc: ['#1b212b', '#141922'], tones: [['#262d38', '#171c24'], ['#323843', '#1a2029'], ['#1a2029', '#2c333f']], paw: 'rgba(228,228,231,0.32)' },
}

const BANDS = [11, 14, 17, 21, 24, 21, 17, 14, 11] // degrees, top to bottom
const GAP = 2.1
const DEG = Math.PI / 180
const TILT = 0.2
const IDLE_SPIN = 0.16 // rad/s while nothing else moves it

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vFacing = clamp(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)), 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec4 uRect;
  uniform float uAspect;
  uniform float uOpacity;
  uniform vec3 uPaper;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vec2 hs = vec2(uAspect, 1.0) * 0.5;
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float r = 0.085;
    vec2 q = abs(p) - hs + r;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    float w = 1.2 * fwidth(d);
    float mask = 1.0 - smoothstep(-w, w, d);
    vec3 col = texture2D(uMap, uRect.xy + vUv * uRect.zw).rgb;
    col = mix(col, uPaper, pow(1.0 - vFacing, 2.2) * 0.62);
    float a = mask * uOpacity;
    if (a < 0.003) discard;
    gl_FragColor = vec4(col * a, a);
  }
`

const easeOut = (t) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

// Draws the colour card used while a photo is missing or still loading
function drawFallback(canvas, index, theme) {
  const p = PALETTE[theme]
  const ctx = canvas.getContext('2d')
  const [a, b] = p.tones[index % p.tones.length]
  const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.rotate(((index * 37) % 50) * DEG - 25 * DEG)
  ctx.fillStyle = p.paw
  const s = canvas.width / 28
  ctx.beginPath()
  ctx.ellipse(0, 6 * s * 0.42, 9 * s * 0.42, 7.5 * s * 0.42, 0, 0, Math.PI * 2)
  ;[[-10, -3, 4.2], [-4, -10.5, 4.4], [4, -10.5, 4.4], [10, -3, 4.2]].forEach(([x, y, rad]) => {
    ctx.moveTo(x * s * 0.42 + rad * s * 0.42, y * s * 0.42)
    ctx.arc(x * s * 0.42, y * s * 0.42, rad * s * 0.42, 0, Math.PI * 2)
  })
  ctx.fill()
  ctx.restore()
}

export default function PhotoGlobe({ photos, theme = 'light', label = 'A slowly turning globe of photographs. Drag to spin it.', className = '' }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const themeRef = useRef(theme)
  const applyThemeRef = useRef(null)
  const [noWebgl, setNoWebgl] = useState(false)

  // Theme changes: recolour the tiles' rim fade and the colour cards without rebuilding the globe
  useEffect(() => {
    themeRef.current = theme
    applyThemeRef.current?.(theme)
  }, [theme])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      setNoWebgl(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(2 * Math.asin(1 / 3.7) * (180 / Math.PI) * 1.015, 1, 0.1, 20)
    camera.position.z = 3.7
    const group = new THREE.Group()
    scene.add(group)

    // ---- textures: one per photo, with a themed colour card until (or instead of) the real image
    const items = photos.map((url, i) => {
      const card = document.createElement('canvas')
      card.width = card.height = 256
      drawFallback(card, i, themeRef.current)
      const texture = new THREE.CanvasTexture(card)
      return { url, card, texture, isCard: true, aspect: 1, tiles: [] }
    })
    let pending = items.length
    let started = false
    let visible = false
    let startTimer
    const begin = () => {
      if (started) return
      started = true
      clearTimeout(startTimer)
      startT = performance.now()
    }
    const maybeBegin = () => {
      if (visible && pending <= 0) begin()
    }
    items.forEach((it) => {
      const img = new Image()
      img.onload = () => {
        const old = it.texture
        it.texture = new THREE.Texture(img)
        it.texture.needsUpdate = true
        it.isCard = false
        it.aspect = img.naturalWidth / img.naturalHeight
        it.tiles.forEach((t) => {
          t.material.uniforms.uMap.value = it.texture
          t.material.uniforms.uRect.value.copy(cropRect(t.aspect, it.aspect))
        })
        old.dispose()
        pending--
        maybeBegin()
      }
      img.onerror = () => {
        pending--
        maybeBegin()
      }
      img.src = it.url
    })

    // UV sub-rectangle: inset 3.5%, then centre-crop to the tile's aspect
    function cropRect(tileAspect, imgAspect) {
      const inset = 0.035
      let w = 1 - inset * 2
      let h = 1 - inset * 2
      const a = imgAspect
      if (tileAspect > a) h = (w * a) / tileAspect
      else w = (h * tileAspect) / a
      return new THREE.Vector4(0.5 - w / 2, 0.5 - h / 2, w, h)
    }

    // ---- tile layout
    const rand = seeded(20261113)
    const paper = new THREE.Color(PALETTE[themeRef.current].paper)
    const totalStack = BANDS.reduce((s, h) => s + h, 0) + GAP * (BANDS.length - 1)
    let theta = (180 - totalStack) / 2
    const tiles = []
    let n = 0
    BANDS.forEach((h, ring) => {
      const top = theta
      const center = (top + h / 2) * DEG
      const sinC = Math.sin(center)
      const widths = []
      let total = 0
      const gap = GAP / sinC
      while (total < 360) {
        const w = (h * (0.82 + rand() * 0.62)) / sinC
        widths.push(w)
        total += w + gap
      }
      if (total - 360 > (widths[widths.length - 1] + gap) / 2) {
        total -= widths.pop() + gap
      }
      const k = 360 / total
      let lon = rand() * 360
      widths.forEach((w0, idx) => {
        const w = w0 * k
        let tTop = top
        let tH = h
        if (rand() < 0.45) {
          tH = h * (1 - rand() * 0.2)
          if (rand() < 0.5) tTop = top + (h - tH)
        } else {
          rand()
        }
        const mid = (tTop + tH / 2) * DEG
        const aspect = (w * DEG * Math.sin(mid)) / (tH * DEG)
        const segW = Math.max(6, Math.round(w / 3))
        const segH = Math.max(6, Math.round(tH / 3))
        const geo = new THREE.SphereGeometry(1, segW, segH, lon * DEG, w * DEG, tTop * DEG, tH * DEG)
        const item = items[n % items.length]
        const material = new THREE.ShaderMaterial({
          vertexShader: VERT,
          fragmentShader: FRAG,
          transparent: true,
          premultipliedAlpha: true,
          depthWrite: true,
          side: THREE.FrontSide,
          uniforms: {
            uMap: { value: item.texture },
            uRect: { value: cropRect(aspect, item.aspect) },
            uAspect: { value: aspect },
            uOpacity: { value: reduced ? 1 : 0 },
            uPaper: { value: paper },
          },
        })
        const mesh = new THREE.Mesh(geo, material)
        if (!reduced) mesh.scale.setScalar(0.9)
        group.add(mesh)
        const tile = { mesh, material, aspect, delay: (BANDS.length - 1 - ring) * 0.2 + (idx / widths.length) * 0.42 }
        item.tiles.push(tile)
        tiles.push(tile)
        lon += (w + gap * k) % 360
        n++
      })
      theta += h + GAP
    })
    const buildEnd = Math.max(...tiles.map((t) => t.delay)) + 0.5
    let built = reduced

    // ---- theme hook (recolours cards and rim fade)
    applyThemeRef.current = (name) => {
      paper.set(PALETTE[name].paper)
      items.forEach((it, i) => {
        if (!it.isCard) return
        drawFallback(it.card, i, name)
        it.texture.needsUpdate = true
      })
      // cards that were replaced by photos keep their image; paper is shared by every tile
      wake()
    }

    // ---- size
    const resize = () => {
      const w = wrap.clientWidth || 1
      const h = wrap.clientHeight || w
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      wake()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    // ---- state
    let rotY = -0.6
    let tilt = TILT
    let vel = 0
    let dragging = false
    let lastX = 0
    let lastY = 0
    let lastMove = 0
    let dragVel = 0
    let startT = 0
    let last = performance.now()
    let raf = 0
    let lastScroll = window.scrollY
    let running = false

    if (reduced) {
      group.scale.set(1, 1, 1)
      group.position.y = 0
    } else {
      group.scale.set(0.42, 0.42 * 0.22, 0.42)
      group.position.y = -0.62
      // safety net: begin after 4s even if some photos never answer
      startTimer = undefined
    }

    const frame = (now) => {
      raf = 0
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      let active = false

      // intro
      if (!reduced && started) {
        const t = (now - startT) / 1000
        const p = easeOut(t / 1.1)
        const s = 0.42 + 0.58 * p
        group.scale.set(s, s * (0.22 + 0.78 * p), s)
        group.position.y = -(1 - p) * 0.62
        rotY += (1 - p) ** 2 * 2.6 * dt
        if (!built) {
          if (t >= buildEnd) {
            tiles.forEach((tl) => {
              tl.material.uniforms.uOpacity.value = 1
              tl.mesh.scale.setScalar(1)
            })
            built = true
          } else {
            tiles.forEach((tl) => {
              const e = easeOut((t - tl.delay) / 0.5)
              tl.material.uniforms.uOpacity.value = e
              tl.mesh.scale.setScalar(0.9 + 0.1 * e)
            })
          }
        }
        if (p < 1 || !built) active = true
      } else if (!reduced && !started) {
        group.scale.set(0.42, 0.42 * 0.22, 0.42)
      }

      // motion
      if (!dragging) {
        rotY += vel * dt
        vel *= Math.exp(-2.6 * dt)
        if (!reduced && started) rotY += IDLE_SPIN * dt
        tilt += (TILT - tilt) * (1 - Math.exp(-2.2 * dt))
      }
      group.rotation.set(tilt, rotY, 0)

      if (visible || active || dragging) {
        renderer.render(scene, camera)
        raf = requestAnimationFrame(frame)
        running = true
      } else {
        running = false
      }
    }
    function wake() {
      if (running && raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
      running = true
    }

    // ---- visibility: render only while on screen (the build-up starts when first seen)
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) {
          if (!started && !reduced) startTimer = startTimer || setTimeout(begin, 4000)
          if (reduced) started = true
          maybeBegin()
          wake()
        }
      },
      { rootMargin: '120px' },
    )
    io.observe(wrap)

    // ---- scroll coupling
    const onScroll = () => {
      const y = window.scrollY
      const d = y - lastScroll
      lastScroll = y
      if (reduced || !visible) return
      vel = clamp(vel + d * 0.0042, -6, 6)
      wake()
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    // ---- drag
    const onDown = (e) => {
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      lastMove = performance.now()
      dragVel = 0
      vel = 0
      canvas.setPointerCapture?.(e.pointerId)
      wrap.classList.add('is-dragging')
      wake()
    }
    const onMove = (e) => {
      if (!dragging) return
      const now = performance.now()
      const k = 2.6 / wrap.clientWidth
      const dx = (e.clientX - lastX) * k
      const dy = (e.clientY - lastY) * k * 0.8
      rotY += dx
      tilt = clamp(tilt + dy, -0.55, 0.75)
      const dtm = Math.max((now - lastMove) / 1000, 0.001)
      dragVel = 0.6 * dragVel + 0.4 * (dx / dtm)
      lastX = e.clientX
      lastY = e.clientY
      lastMove = now
    }
    const onUp = (e) => {
      if (!dragging) return
      dragging = false
      // a pause before release means the user stopped, so no fling
      vel = performance.now() - lastMove > 120 ? 0 : clamp(dragVel, -6, 6)
      canvas.releasePointerCapture?.(e.pointerId)
      wrap.classList.remove('is-dragging')
      wake()
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    resize()
    wake()

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(startTimer)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      applyThemeRef.current = null
      tiles.forEach((t) => {
        t.mesh.geometry.dispose()
        t.material.dispose()
      })
      items.forEach((it) => it.texture.dispose())
      renderer.dispose()
    }
  }, [photos])

  return (
    <div ref={wrapRef} className={`photo-globe relative mx-auto aspect-square w-full ${className}`}>
      {/* Soft disc behind the tiles: gives the globe a body in both themes, and is the fallback if WebGL cannot start */}
      <span
        aria-hidden="true"
        className={`absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#e9efee,#dce8e7_70%)] dark:bg-[radial-gradient(circle_at_35%_30%,#1b212b,#141922_70%)] ${noWebgl ? 'opacity-100' : 'opacity-60'}`}
      />
      <canvas ref={canvasRef} role="img" aria-label={label} className="relative block size-full cursor-grab touch-pan-y [.is-dragging_&]:cursor-grabbing" />
    </div>
  )
}
