// Both the initial reveal and room transitions use the same torn paper geometry.
export function createPaperTear() {
  const segments = 12;
  const points = [[50, 0]];
  for (let i = 1; i < segments; i++) {
    points.push([50 + (Math.random() - 0.5) * 6, i * 100 / segments]);
  }
  points.push([50, 100]);

  const edge = points.map(([x, y]) => `${x}% ${y}%`);
  return {
    svgPathData: points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' '),
    leftClipPoly: `polygon(0% 0%, ${edge.join(', ')}, 0% 100%)`,
    rightClipPoly: `polygon(100% 0%, 100% 100%, ${edge.reverse().join(', ')})`,
  };
}
