import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  DoubleSide,
  MathUtils,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
} from 'three'
import { ArrowCounterClockwise, ArrowsHorizontal, Plus, Sparkle, Check } from '@phosphor-icons/react'
import { usePerformance } from '../context/PerformanceContext'
import { useSecrets } from '../context/SecretsContext'
import { SECRET_IDS } from '../data/secretContent'
import { coffee } from './coffee'
import { tour } from './tour'
import { warehouse } from './warehouse'
import paper from './paper.webp'

const models = { iragacoffe: coffee, eastlandbalitour: tour, mahaputra: warehouse }
const objects = {
  iragacoffe: [
    [SECRET_IDS.CORRIDOR_COFFEE, 'Cangkir'],
    [SECRET_IDS.CORRIDOR_FRAME, 'Mesin kopi'],
    [SECRET_IDS.CORRIDOR_404, 'Lampu'],
  ],
  eastlandbalitour: [
    [SECRET_IDS.ABOUT_AIRPLANE, 'Matahari'],
    [SECRET_IDS.ABOUT_AVATAR, 'Paviliun'],
  ],
  mahaputra: [
    [SECRET_IDS.ABOUT_IOT, 'Forklift'],
    [SECRET_IDS.STUDIO_TERMINAL, 'Panel stok'],
  ],
}
const start = { yaw: 0.32, pitch: 0.285 }

function movePin(element, point, camera, size, position) {
  if (!element || !point) return
  point.getWorldPosition(position).project(camera)
  element.style.left = ((position.x + 1) * size.width) / 2 + 'px'
  element.style.top = ((1 - position.y) * size.height) / 2 + 'px'
}

function Diorama({ id, step, controlsRef, pin, discoveries, searching, onReady, blueprint, paused }) {
  const invalidate = useThree((state) => state.invalidate)
  const { motion, tier } = usePerformance()
  const pivot = useRef(null)
  const state = useRef(null)

  useLayoutEffect(() => {
    const group = pivot.current
    const material = new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.95,
      side: DoubleSide,
    })
    const model = models[id](material)
    group.add(model.root)
    state.current = {
      model,
      material,
      screen: new Vector3(),
      action: 0,
      opening: 0,
      yaw: start.yaw + (motion.animate ? 0.26 : 0),
      pitch: start.pitch,
      ready: false,
    }
    // Match the same-origin CSS background request so the browser reuses its image.
    const texture = new TextureLoader().setCrossOrigin(undefined).load(paper, () => {
      if (state.current?.model !== model) return
      texture.wrapS = texture.wrapT = RepeatWrapping
      texture.colorSpace = SRGBColorSpace
      material.map = texture
      material.needsUpdate = true
      invalidate()
    })
    invalidate()
    return () => {
      group.remove(model.root)
      model.root.traverse((child) => child.geometry?.dispose())
      texture.dispose()
      material.dispose()
      state.current = null
    }
  }, [id, invalidate, motion.animate])

  useEffect(() => {
    if (!state.current) return
    const { material } = state.current
    material.wireframe = blueprint
    material.color.set(blueprint ? '#8acbff' : '#ffffff')
    material.vertexColors = !blueprint
    material.needsUpdate = true
    invalidate()
  }, [blueprint, invalidate, id, motion.animate])

  useLayoutEffect(() => {
    controlsRef.current = { ...start }
    invalidate()
  }, [id, controlsRef, invalidate])

  useEffect(() => {
    invalidate()
  }, [step, searching, paused, invalidate])

  // A resize can be the only frame rendered when motion is reduced.
  // Read its dimensions directly from the renderer on that same frame.
  useFrame(({ camera, size }, delta) => {
    const s = state.current
    if (!s || paused) return
    let moving = false
    const approach = (property, target, speed) => {
      const next = MathUtils.damp(s[property], target, speed, Math.min(delta, 0.05))
      const done = !motion.animate || Math.abs(next - target) < 0.0005
      s[property] = done ? target : next
      if (!done) moving = true
    }
    const { yaw, pitch, dragging } = controlsRef.current
    approach('action', step > 0 ? 1 : 0, 6)
    approach('opening', step === 2 ? 1 : 0, 7)
    approach('yaw', yaw, dragging ? 32 : 10)
    approach('pitch', pitch, dragging ? 32 : 10)
    const elevation = s.pitch + 0.14 * s.opening
    const height = 2.32 - 0.38 * s.opening
    const radius = 14 * Math.cos(elevation)
    camera.position.set(Math.sin(s.yaw) * radius, height + 14 * Math.sin(elevation), Math.cos(s.yaw) * radius)
    camera.lookAt(0, height, 0)
    const headroom = Math.max(0, s.pitch - start.pitch) * 5.3
    camera.zoom = Math.min(size.width / (7.65 + s.opening), size.height / (6.18 + 1.32 * s.opening + headroom))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    s.model.animate(s.action, s.opening)
    movePin(pin.current, step === 0 ? s.model.target : s.model.panel, camera, size, s.screen)
    if (searching)
      s.model.secrets.forEach((point, i) => {
        movePin(discoveries.current[i], point, camera, size, s.screen)
      })
    if (!s.ready) {
      s.ready = true
      onReady(true)
    }
    if (moving) invalidate()
  })

  return (
    <>
      <hemisphereLight color="#fffaf2" groundColor="#f8c692" intensity={1.73} />
      <directionalLight
        position={[-3.6, 7, 4.4]}
        color="#fff2d8"
        intensity={2.2}
        castShadow={tier !== 'LOW'}
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.012}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-far={22}
      />
      <directionalLight position={[4, 3, -3]} intensity={1.15} color="#fff9df" />
      <group ref={pivot} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <shadowMaterial color="#623317" opacity={0.16} transparent />
      </mesh>
    </>
  )
}

export default function World({ id, step, dispatch, paused, searching, onDiscovery }) {
  const { settings, tier } = usePerformance()
  const { isBlueprintActive: blueprint, discoveredSecrets } = useSecrets()
  const controlsRef = useRef({ ...start })
  const discoveries = useRef([])
  const render = useRef(null)
  const pin = useRef(null)
  const [ready, setReady] = useState(false)
  const [lost, setLost] = useState(false)

  function turn(yaw, pitch) {
    controlsRef.current.yaw = yaw
    controlsRef.current.pitch = MathUtils.clamp(pitch, 0.08, 0.72)
    render.current?.()
  }

  function drag(event) {
    const c = controlsRef.current
    if (c.pointer !== event.pointerId) return
    const dx = c.x - event.clientX
    const dy = event.clientY - c.y
    if (!c.dragging && Math.hypot(dx, dy) < 5) return
    c.dragging = true
    turn(c.yaw + dx * 0.011, c.pitch + dy * 0.008)
    c.x = event.clientX
    c.y = event.clientY
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    // Capture on the original button so a tap still reaches its click handler.
    const target = event.target.closest('button') || event.currentTarget
    target.setPointerCapture(event.pointerId)
    Object.assign(controlsRef.current, {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      didDrag: false,
    })
  }

  function release(event) {
    const c = controlsRef.current
    if (c.pointer !== event.pointerId) return
    c.pointer = null
    c.didDrag = c.dragging || event.type === 'pointercancel'
    c.dragging = false
    render.current?.()
  }

  function key(event) {
    const { yaw, pitch } = controlsRef.current
    switch (event.key) {
      case 'ArrowRight':
        turn(yaw + 0.29, pitch)
        break
      case 'ArrowLeft':
        turn(yaw - 0.29, pitch)
        break
      case 'ArrowUp':
        turn(yaw, pitch + 0.12)
        break
      case 'ArrowDown':
        turn(yaw, pitch - 0.12)
        break
      case 'Home':
        turn(start.yaw, start.pitch)
        break
      default:
        return
    }
    event.preventDefault()
  }

  if (lost)
    return (
      <div className="bd-unavailable">
        <p>Tampilan 3D terputus. Kamu masih bisa mencoba simulasi atau membaca profil.</p>
        <a href="/?view=text#portfolio">Baca profil lengkap</a>
      </div>
    )

  return (
    <div className="bd-world">
      <div
        className="bd-view"
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerUp={release}
        onClickCapture={(event) => {
          if (event.detail && (controlsRef.current.didDrag || event.detail > 1)) {
            event.stopPropagation()
            event.preventDefault()
          }
        }}
      >
        <div
          className="bd-model"
          tabIndex={0}
          role="group"
          aria-label="Putar maket dengan tombol panah. Tekan Home untuk mengatur ulang."
          onKeyDown={key}
        >
          <Canvas
            flat
            orthographic
            frameloop="demand"
            dpr={settings.dpr}
            shadows={tier !== 'LOW'}
            gl={{ antialias: settings.antialias, powerPreference: settings.powerPreference, alpha: true }}
            onCreated={(state) => {
              render.current = state.invalidate
              state.gl.domElement.addEventListener('webglcontextlost', () => setLost(true), { once: true })
            }}
          >
            <Diorama
              {...{ id, step, controlsRef, pin, paused, blueprint, discoveries, searching }}
              onReady={setReady}
            />
          </Canvas>
        </div>
        {!ready && (
          <span className="bd-loading" role="status">
            Menyiapkan maket…
          </span>
        )}
        <button
          ref={pin}
          className="bd-pin"
          data-object={id}
          hidden={!ready || searching || step === 2}
          aria-label={step ? 'Buka bagian dalam maket' : 'Coba objek interaktif'}
          onClick={() => dispatch(step ? 'explain' : 'activate')}
        >
          <Plus size={19} weight="bold" />
        </button>
        {searching &&
          objects[id].map(([secret, label], i) => (
            <button
              key={secret}
              ref={(node) => {
                discoveries.current[i] = node
              }}
              className="bd-pin bd-find"
              hidden={!ready}
              aria-label={'Telusuri ' + label}
              onClick={() => onDiscovery(secret)}
            >
              {discoveredSecrets.includes(secret) ? <Check weight="bold" /> : <Sparkle weight="fill" />}
            </button>
          ))}
      </div>
      <div className="bd-instruction">
        <ArrowsHorizontal size={18} /> Geser untuk memutar
        <button
          onClick={() => turn(start.yaw, start.pitch)}
          title="Atur ulang sudut"
          aria-label="Atur ulang sudut"
        >
          <ArrowCounterClockwise size={18} />
        </button>
      </div>
    </div>
  )
}
