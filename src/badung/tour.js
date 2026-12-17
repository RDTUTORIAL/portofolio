import { base, part, marker, clay, gold, ink, cream, wood, halfPi } from './model.js'

function palm(p, x, y, z, h, lean) {
  const tx = x + lean
  const ty = y + h
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9
    const r = 0.108 - 0.046 * t
    p.drum(i % 2 ? '#a9602e' : wood, r, r + 0.022, h / 8, [x + lean * t * t, y + t * h, z], 9, [
      0,
      0,
      -Math.atan((2 * lean * t) / h),
    ])
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    const length = h * (i % 3 ? 0.54 : 0.42)
    const point = (t, w) => [
      tx + length * t * Math.cos(a) - w * Math.sin(a),
      ty + 0.36 * Math.sin(t * Math.PI) - 0.22 * t + (i % 3) * 0.19 * t - Math.abs(w) * 0.52,
      z + length * t * Math.sin(a) + w * Math.cos(a),
    ]
    for (let n = 0; n < 6; n++) {
      const t = n / 6
      const u = (n + 1) / 6
      for (const side of [-1, 1]) {
        const w = side * length * 0.16
        const b = point(t + 0.1, w * Math.sin(Math.PI * t))
        const c = point(Math.min(1, u + 0.078), w * Math.sin(Math.PI * u))
        p.fold(['#7ab645', '#17834c', '#086747'][(i + side + 2) % 3], [
          point(t, 0),
          point(u, 0),
          b,
          b,
          point(u, 0),
          c,
        ])
      }
    }
  }
  for (const off of [-0.12, 0, 0.12])
    p.bead('#b96826', [0.092, 0.122, 0.092], [tx + off, ty - 0.08 + Math.abs(off), z + 0.06])
}

function pavilion(p) {
  const x = -1.52,
    z = -0.51
  p.box('#7e4830', [1.2, 0.27, 1.16], [x, 1.76, z], 0.04)
  p.box('#db8545', [1.03, 0.11, 1.06], [x, 1.96, z])
  for (const d of [-1, 1])
    for (const e of [-1, 1]) p.box(wood, [0.095, 0.66, 0.095], [x + d * 0.373, 2.29, z + e * 0.36])
  p.box(clay, [0.32, 0.42, 0.2], [x, 2.21, z])
  for (let i = 0; i < 5; i++) {
    const y = 2.53 + i * 0.343
    const r = 1.09 - i * 0.151
    p.drum('#a75926', r, r - 0.09, 0.079, [x, y - 0.04, z], 4, [0, 0.785, 0])
    p.drum(ink, r * 0.47, r, 0.252, [x, y + 0.124, z], 4, [0, 0.785, 0])
    p.drum('#e89747', r * 0.47, r * 0.46, 0.106, [x, y + 0.29, z], 4, [0, 0.785, 0])
  }
  p.drum('#673c23', 0.015, 0.113, 0.246, [x, 4.31, z], 8)
  p.bead(gold, [0.062, 0.062, 0.062], [x, 4.46, z])
}

export function tour(material) {
  const stand = base(material, '#04b4be')
  const p = part(stand.root, material)
  p.box('#109abc', [6.015, 0.134, 3.13], [0, 0.938, 0], 0.06)
  p.box('#16c0bd', [5.89, 0.03, 2.62], [0, 1.016, -0.183], 0.012)
  for (let i = 0; i < 4; i++) {
    const r = 1.32 - i * 0.083
    p.drum(
      ['#f3d58e', '#c69257', '#b97847', '#85b751'][i],
      r - 0.035,
      r,
      0.18,
      [-1.53, 1.085 + i * 0.155, -0.28],
      10,
    )
  }
  for (let i = 0; i < 3; i++)
    p.drum(
      ['#ffe49e', '#f4c374', '#94bb43'][i],
      1.07 - i * 0.12,
      1.11 - i * 0.12,
      0.11,
      [1.76, 1.09 + i * 0.099, -0.39],
      12,
    )
  for (let i = 0; i < 5; i++) p.box(cream, [0.48, 0.085, 0.155], [-1.48, 1.63 - i * 0.091, 0.23 + i * 0.142])
  pavilion(p)
  // Folded mountain silhouettes and a round sun above the shoreline.
  for (const [x, h, r, color] of [
    [-0.48, 1.8, 1, '#2c8072'],
    [0.31, 1.35, 0.77, '#6da753'],
    [1.07, 1, 0.7, '#308958'],
  ]) {
    p.drum(color, 0.025, r, h, [x, 1.04 + h / 2, -1.04], 6)
  }
  p.drum('#f8a42e', 0.56, 0.56, 0.08, [0.5, 3.37, -1.28], 40, [halfPi, 0, 0])
  for (const [x, y, z] of [
    [-0.36, 3.42, -0.98],
    [1.13, 3.83, -1.14],
  ]) {
    for (let i = 0; i < 3; i++)
      p.bead('#fffae7', [0.278, 0.1 + (i % 2) * 0.093, 0.099], [x + (i - 1) * 0.23, y + (i % 2) * 0.06, z])
  }
  palm(p, 1.65, 1.34, -0.57, 1.94, 0.32)
  palm(p, 2.23, 1.32, -0.05, 1.22, -0.25)
  palm(p, -2.38, 1.49, -0.11, 1.03, -0.09)
  for (let i = 0; i < 18; i++)
    p.bead(
      i % 2 ? '#488c45' : '#89ba48',
      [0.21, 0.178, 0.19],
      [
        i < 9 ? -2.35 + (i % 9) * 0.16 : 1.12 + (i % 9) * 0.17,
        1.31 + (i % 4) * 0.064,
        -0.24 + Math.sin(i * 1.8) * 0.27,
      ],
    )
  for (let i = 0; i < 13; i++) {
    const x = -2.73 + i * 0.45
    const z = i % 2 ? 1.43 : 1.26
    p.wire(i % 3 ? '#a6f3df' : cream, 0.019, [
      [x, 1.03, z],
      [x + 0.13, 1.036, z - 0.052],
      [x + 0.28, 1.03, z],
    ])
  }
  const shore = 1.195
  for (const x of [-1.64, 1.75]) p.drum(cream, 0.075, 0.075, 0.022, [x, 1.058, shore])
  const boat = part(stand.root, material)
  boat.box('#b64127', [1, 0.16, 0.35], [0, 0.088, 0], 0.065)
  boat.box(cream, [1.067, 0.064, 0.39], [0, 0.186, 0], 0.029)
  boat.drum(wood, 0.02, 0.031, 1.17, [0, 0.74, 0], 9)
  boat.fold('#fff8df', [
    [0.054, 0.246, 0],
    [0.53, 0.26, 0],
    [0.05, 1.16, 0],
  ])
  boat.fold('#ff7744', [
    [-0.065, 0.27, 0],
    [-0.055, 1.02, 0],
    [-0.412, 0.27, 0],
  ])
  boat.fold(clay, [
    [0, 1.32, 0],
    [-0.32, 1.21, 0],
    [0, 1.16, 0],
  ])
  boat.finish()
  p.finish()
  return {
    ...stand,
    target: marker(boat.group, 0.14, 0.48, 0.075),
    secrets: [marker(stand.root, 0.5, 3.37, -1.23), marker(stand.root, -1.52, 2.4, 0)],
    animate(t, opened) {
      const u = t * t
      boat.group.position.set(
        1.75 - 3.39 * u,
        1.04 + 0.05 * Math.sin(4 * Math.PI * u),
        shore + 0.095 * Math.sin(Math.PI * u),
      )
      boat.group.rotation.y = 0.25 * Math.cos(Math.PI * u)
      boat.group.rotation.z = 0.055 * Math.sin(Math.PI * 4 * u)
      stand.reveal(t, opened)
    },
  }
}
