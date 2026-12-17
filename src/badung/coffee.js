import { base, part, marker, plant, clay, wood, gold, blue, ink, cream, halfPi } from './model.js'

function espresso(p) {
  const { box, drum, ring } = p
  box('#826449', [1.41, 0.12, 0.82], [-0.99, 2.02, 0.25], 0.045)
  box('#edcb97', [1.36, 0.91, 0.4], [-0.99, 2.47, -0.01], 0.08)
  box('#194b3c', [1.27, 0.53, 0.066], [-0.99, 2.38, 0.212], 0.02)
  box('#fff1ce', [1.51, 0.39, 0.82], [-0.99, 2.79, 0.25], 0.085)
  box(ink, [1.4, 0.05, 0.77], [-0.99, 3, 0.25], 0.02)
  for (const x of [-1.36, -0.82]) {
    drum('#a86c38', 0.115, 0.09, 0.16, [x, 2.54, 0.47])
    drum(ink, 0.045, 0.045, 0.29, [x + 0.16, 2.5, 0.58], 12, [halfPi, 0.88, 0])
    drum(ink, 0.075, 0.075, 0.075, [x, 2.8, 0.681], 20, [halfPi, 0, 0])
    drum(gold, 0.047, 0.047, 0.08, [x, 2.8, 0.695], 20, [halfPi, 0, 0])
    drum('#e9c097', 0.105, 0.08, 0.135, [x, 3.09, 0.21])
    ring(cream, 0.064, 0.018, [x + 0.097, 3.09, 0.21])
  }
  for (let i = 0; i < 8; i++) box(ink, [0.056, 0.018, 0.32], [-1.54 + 0.15 * i, 2.085, 0.42])
  box('#be5027', [0.16, 0.075, 0.025], [-0.49, 2.8, 0.681], 0.012)
  drum('#32483b', 0.15, 0.2, 0.54, [-1.98, 2.235, 0.19])
  drum('#875433', 0.21, 0.12, 0.27, [-1.98, 2.63, 0.19])
  drum('#273d30', 0.23, 0.23, 0.06, [-1.98, 2.78, 0.19])
}

function canopy(p) {
  const { box, drum, bead, wire } = p
  for (const x of [-2.18, 2.16]) box(wood, [0.115, 2.93, 0.13], [x, 2.32, -0.99], 0.018)
  box('#cc7a35', [4.52, 0.155, 0.18], [0, 3.79, -0.99], 0.02)
  for (let i = 0; i < 9; i++) {
    const x = -2.41 + i * 0.347
    box('#aa421e', [0.36, 0.09, 1.78], [x, 4.02, -0.62], 0, [0.41, 0, 0])
    for (let j = 0; j < 3; j++) {
      const z = -1.16 + j * 0.53
      const y = 4.1 + (j * -1 + 1) * 0.23
      const color = [clay, '#ed632d', '#f17837', '#d84b26'][(i + j * 2) % 4]
      box(color, [0.34, 0.08, 0.61], [x, y, z], 0.024, [0.41, 0, 0])
      drum('#ea652c', 0.069, 0.076, 0.606, [x + 0.13, y + 0.04, z], 8, [halfPi + 0.41, 0, 0])
    }
    box(wood, [0.118, 0.098, 1.82], [x, 3.94, -0.62], 0, [0.41, 0, 0])
  }
  box('#8d4625', [3.16, 0.12, 0.12], [-1.02, 3.65, 0.061], 0.014)
  // Perforated screen of folded clay-coloured flowers.
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const x = -2 + i * 0.43,
        y = 1.72 + j * 0.43
      box(wood, [0.43, 0.032, 0.12], [x, y + 0.2, -0.97])
      box('#b85527', [0.032, 0.43, 0.12], [x - 0.2, y, -0.97])
      for (let n = 0; n < 4; n++) {
        const a = n * halfPi
        bead(
          '#c55428',
          [0.058, 0.115, 0.053],
          [x + 0.105 * Math.sin(a), y + 0.105 * Math.cos(a), -0.97],
          [0, 0, -a],
        )
      }
    }
  for (const x of [0.55, 1.48]) {
    const y = x > 1 ? 2.99 : 3.12
    wire('#644730', 0.016, [
      [x, 3.75, -0.99],
      [x, 3.63, -0.65],
      [x, y, -0.63],
    ])
    drum('#985526', 0.06, 0.075, 0.14, [x, y + 0.08, -0.63], 10)
    drum(gold, 0.107, 0.251, 0.21, [x, y, -0.63], 12)
    drum('#ffda6b', 0.251, 0.246, 0.052, [x, y - 0.13, -0.63], 12)
    bead('#fff7af', [0.107, 0.112, 0.107], [x, y - 0.15, -0.63])
  }
}

export function coffee(material) {
  const stand = base(material, blue)
  const p = part(stand.root, material)
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 7; j++) {
      const x = (i - 6.5) * 0.42,
        z = (j - 3) * 0.43
      p.box((i + j) % 2 === 0 ? '#fff0cc' : '#ffdb99', [0.417, 0.033, 0.427], [x, 0.89, z])
      if (j === 6 || i === 0 || i === 13) p.box('#be6738', [0.12, 0.01, 0.12], [x, 0.91, z], 0, [0, 0.785, 0])
    }
  p.box('#124c39', [4.7, 0.96, 1.37], [0, 1.38, 0.19], 0.16)
  for (let i = 0; i < 28; i++) {
    const x = -2.23 + i * 0.165
    p.drum(i % 3 ? '#067053' : '#10805d', 0.096, 0.096, 0.86, [x, 1.4, 0.857], 7)
  }
  p.box('#854a26', [4.89, 0.09, 1.61], [0, 1.845, 0.2], 0.045)
  p.box('#edac5c', [4.97, 0.13, 1.64], [0, 1.928, 0.2], 0.055)
  p.box('#deb06d', [4.63, 0.1, 0.14], [0, 1, 0.96], 0.022)
  canopy(p)
  espresso(p)
  plant(p, 2.56, 0.915, -0.55, 1.62, true)
  plant(p, -2.56, 0.91, 0.19, 1.09)
  plant(p, 2.6, 0.91, 0.75, 0.53)
  p.drum(cream, 0.32, 0.25, 0.047, [0.15, 2.007, 0.56])
  p.drum('#fff4d6', 0.209, 0.138, 0.218, [0.15, 2.142, 0.56])
  p.drum('#9a4825', 0.178, 0.178, 0.012, [0.15, 2.254, 0.56])
  p.ring(cream, 0.106, 0.024, [0.357, 2.149, 0.56])
  for (const d of [-1, 1])
    p.bead('#ffe8ab', [0.046, 0.008, 0.085], [0.15 + d * 0.034, 2.263, 0.56], [0, d * 0.5, 0])
  p.finish()

  const reader = part(stand.root, material, [1.41, 1.995, 0.44])
  reader.box('#09258a', [0.84, 0.15, 0.65], [0, 0.075, 0], 0.055)
  reader.box(blue, [0.78, 0.37, 0.43], [0, 0.255, -0.063], 0.045)
  reader.box(blue, [0.84, 0.84, 0.135], [0, 0.48, 0.074], 0.048, [-0.46, 0, 0])
  const screen = part(reader.group, material, [0, 0.48, 0.074])
  screen.group.rotation.x = -0.46
  screen.box('#061d64', [0.701, 0.7, 0.034], [0, 0, 0.074], 0.025)
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      screen.box(cream, [0.117, 0.032, 0.022], [x * 0.196, y * 0.248, 0.1])
      screen.box(cream, [0.032, 0.117, 0.022], [x * 0.248, y * 0.196, 0.1])
    }
  screen.bead(cream, [0.127, 0.17, 0.015], [0, 0, 0.112], [0, 0, -0.62])
  screen.wire(ink, 0.014, [
    [-0.087, -0.119, 0.133],
    [0.016, 0, 0.133],
    [0.084, 0.12, 0.133],
  ])
  screen.finish()
  reader.finish()
  const slip = part(reader.group, material, [0, 0.82, -0.19])
  slip.box('#fffbe4', [0.57, 0.66, 0.014], [0, 0.31, 0])
  for (let i = 0; i < 4; i++) slip.box(ink, [i % 2 ? 0.23 : 0.38, 0.024, 0.012], [0, 0.19 + i * 0.088, 0.014])
  slip.box(clay, [0.37, 0.064, 0.012], [0, 0.555, 0.014])
  slip.finish()
  return {
    ...stand,
    target: marker(screen.group, 0, 0, 0.14),
    secrets: [
      marker(stand.root, 0.15, 2.19, 0.56),
      marker(stand.root, -1.35, 2.81, 0.74),
      marker(stand.root, 1.48, 2.91, -0.61),
    ],
    animate(t, opened) {
      reader.group.rotation.x = Math.sin(t * Math.PI) * 0.13
      slip.group.visible = t > 0.05
      slip.group.scale.y = Math.max(0.001, t)
      slip.group.rotation.x = -0.17 * t
      stand.reveal(t, opened)
    },
  }
}
