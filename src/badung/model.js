import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const ink = '#153e38'
export const cream = '#ffebbd'
export const blue = '#1547eb'
export const gold = '#ffb13f'
export const clay = '#df562b'
export const wood = '#c77738'
export const halfPi = Math.PI / 2

// Merge the pieces of each rigid part into a single draw call. Moving parts
// keep their own pivots. Paper coordinates follow the object as it turns.
export function part(parent, material, position = [0, 0, 0]) {
  const group = new Group()
  parent.add(group)
  group.position.set(...position)
  const pieces = []

  function add(geometry, color, at, rotation, scale) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    if (scale) g.scale(...scale)
    if (rotation) g.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(...rotation)))
    g.translate(...at)
    const { position: p, normal } = g.attributes
    const colors = new Float32Array(p.count * 3)
    const uv = new Float32Array(p.count * 2)
    const tint = new Color(color)
    for (let i = 0; i < p.count; i++) {
      tint.toArray(colors, i * 3)
      // Dominant-axis paper mapping, including horizontal surfaces.
      const side = Math.abs(normal.getX(i)) > 0.68
      uv[i * 2] = (side ? p.getZ(i) : p.getX(i)) * 0.42
      uv[i * 2 + 1] = (Math.abs(normal.getY(i)) > 0.68 ? p.getZ(i) : p.getY(i)) * 0.42
    }
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    pieces.push(g)
  }
  function box(color, size, at, radius = 0, rotation) {
    add(radius ? new RoundedBoxGeometry(...size, 1, radius) : new BoxGeometry(...size), color, at, rotation)
  }
  function drum(color, top, bottom, h, at, sides = 24, rotation) {
    add(new CylinderGeometry(top, bottom, h, sides), color, at, rotation)
  }
  function bead(color, scale, at, rotation) {
    add(new SphereGeometry(1, 12, 8), color, at, rotation, scale)
  }
  function ring(color, radius, width, at, rotation) {
    add(new TorusGeometry(radius, width, 7, 24), color, at, rotation)
  }
  function wire(color, radius, coords) {
    const curve = new CatmullRomCurve3(coords.map((v) => new Vector3(...v)))
    add(new TubeGeometry(curve, coords.length * 4, radius, 6), color, [0, 0, 0])
  }
  function fold(color, points) {
    const shape = new BufferGeometry()
    shape.setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
    shape.computeVertexNormals()
    add(shape, color, [0, 0, 0])
  }
  function finish() {
    const mesh = new Mesh(mergeGeometries(pieces), material)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    pieces.length = 0
    return group
  }
  return { group, box, drum, bead, ring, wire, fold, finish }
}

export function marker(parent, x, y, z) {
  const point = new Object3D()
  point.position.set(x, y, z)
  parent.add(point)
  return point
}

export function plant(p, x, y, z, size, orange = false) {
  const { drum, fold } = p
  drum('#b84525', 0.24 * size, 0.16 * size, 0.36 * size, [x, y + 0.18 * size, z], 10)
  drum('#f18e45', 0.26 * size, 0.25 * size, 0.08 * size, [x, y + 0.36 * size, z], 10)
  drum('#433e26', 0.21 * size, 0.21 * size, 0.02 * size, [x, y + 0.4 * size, z])
  const colors = ['#065f47', '#42964a', '#188359', '#72aa46', '#0d6147']
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.4
    const height = 0.44 + (i % 5) * 0.21
    const reach = 0.72 - height * 0.33
    const point = (r, h, w = 0) => [
      x + size * (r * Math.cos(angle) - w * Math.sin(angle)),
      y + size * (h + 0.39),
      z + size * (r * Math.sin(angle) + w * Math.cos(angle)),
    ]
    const a = point(0, 0)
    const b = point(reach * 0.46, height * 0.74)
    const tip = point(reach, height)
    const width = 0.1 + (i % 3) * 0.03
    for (const d of [-1, 1]) {
      const c = point(reach * 0.42, height * 0.62, d * width)
      const edge = point(reach * 0.77, height * 0.94, d * width * 0.72)
      fold(colors[(i + d + 2) % 5], [a, b, c, c, b, edge, edge, b, tip])
    }
  }
  if (orange) {
    for (let i = -1; i <= 1; i++) {
      p.bead(
        i === 0 ? gold : '#fb5c19',
        [0.058 * size, 0.23 * size, 0.046 * size],
        [x + i * 0.094 * size, y + (1.56 - 0.13 * Math.abs(i)) * size, z],
        [0, 0, -i * 0.54],
      )
    }
  }
}

export function base(material, accent) {
  const root = new Group()
  const p = part(root, material)
  p.box('#b37242', [5.98, 0.22, 3.13], [0, 0.135, 0], 0.105)
  p.box('#efaf68', [6.14, 0.67, 3.23], [0, 0.43, 0], 0.17)
  p.box(cream, [6.18, 0.17, 3.27], [0, 0.775, 0], 0.08)
  p.box('#e5a35c', [6.1, 0.05, 3.2], [0, 0.85, 0], 0.02)
  const board = part(root, material, [0, 0.43, 1.61])
  // A sliding tray reveals the three connected stages in the walkthrough.
  board.box(wood, [5.38, 0.24, 1.43], [0, -0.06, -0.74], 0.04)
  board.box('#076451', [5.25, 0.055, 1.34], [0, 0.083, -0.74], 0.025)
  for (const side of [-1, 1]) {
    board.box(cream, [0.82, 0.12, 0.88], [side * 1.95, 0.17, -0.72], 0.07)
    board.box(accent, [0.63, 0.045, 0.64], [side * 1.95, 0.24, -0.76], 0.045)
    for (let i = -1; i <= 1; i++) {
      board.box(gold, [1.15, 0.025, 0.045], [side, 0.12, -0.72 + i * 0.17])
      board.box(cream, [0.04, 0.028, 0.32], [side * 1.95 + i * 0.12, 0.27, -0.76])
    }
    for (let i = -3; i <= 3; i++) {
      board.box(gold, [0.075, 0.048, 0.16], [i * 0.13, 0.16, -0.72 + side * 0.43])
    }
  }
  board.box('#1d2f33', [1, 0.19, 0.76], [0, 0.19, -0.72], 0.058)
  board.drum(gold, 0.19, 0.19, 0.025, [0, 0.29, -0.72])
  board.box(ink, [5.49, 0.5, 0.14], [0, 0, 0], 0.065)
  board.box('#074537', [1.16, 0.49, 0.05], [0, 0, 0.09], 0.04)
  board.box('#253735', [0.56, 0.33, 0.08], [0, 0, 0.15], 0.035)
  for (let i = -2; i <= 2; i++) {
    for (const d of [-1, 1]) board.box(gold, [0.038, 0.069, 0.04], [i * 0.1, d * 0.18, 0.13])
  }
  for (const d of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const h = i * 0.09
      board.wire('#ffac57', 0.018, [
        [d * 0.3, h, 0.12],
        [d * 0.65, h, 0.09],
        [d * 0.81, h + 0.065, 0.1],
        [d * 2.35, h + 0.065, 0.1],
      ])
      board.drum(gold, 0.045, 0.045, 0.04, [d * 2.35, h + 0.065, 0.1], 12, [halfPi, 0, 0])
    }
  }
  board.wire(accent, 0.048, [
    [0.36, -0.08, 0.13],
    [1.23, -0.08, 0.15],
    [1.37, -0.03, 0.14],
    [1.42, 0.23, 0.08],
  ])
  const signal = part(board.group, material)
  signal.bead('#ffdb66', [0.058, 0.058, 0.055], [0, 0, 0])
  signal.finish()
  board.finish()
  p.finish()
  const panel = marker(board.group, 0, 0, 0.19)
  return {
    root,
    panel,
    reveal(t, progress) {
      board.group.position.z = 1.61 + progress * 1.49
      board.group.rotation.x = progress * 0.24
      signal.group.position.set(1.36 * (1 - t), -0.066, 0.21)
      signal.group.visible = t > 0 && t < 1
    },
  }
}
