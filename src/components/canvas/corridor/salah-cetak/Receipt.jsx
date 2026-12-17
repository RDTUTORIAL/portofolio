import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, SRGBColorSpace, Vector3 } from 'three';
import { CAT_POSES, catFrame } from './story';

function printStrip() {
    const paper = document.createElement('canvas');
    paper.width = 128;
    paper.height = 1024;
    const ctx = paper.getContext('2d');
    ctx.fillStyle = '#fffaed';
    ctx.fillRect(0, 0, 128, 1024);
    ctx.fillStyle = '#3b302a';
    ctx.fillRect(0, 0, 4, 1024);
    ctx.fillRect(124, 0, 4, 1024);
    for (let row = 0; row < 52; row++) {
        const y = row * 20;
        if (row % 14 < 5) continue;
        ctx.fillRect(16, y, 30 + row * 19 % 40, 4);
        ctx.fillRect(94, y, 17, 4);
    }
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#204fae' : '#282320';
        for (let y = 10; y < 80; y += 13 + y % 5) ctx.fillRect(15, 280 * i + y, 98, 4 + y % 6);
    }
    const map = new CanvasTexture(paper);
    map.colorSpace = SRGBColorSpace;
    return map;
}

// Only the portion between the printer and the illustrated tail is geometry.
// Reuse the centerline, vertices and ink for the entire animation.
const DIVISIONS = 48;

function makeStrip() {
    const geometry = new BufferGeometry();
    const points = new Float32Array((DIVISIONS + 1) * 6);
    const indices = [];
    const uv = [];
    for (let i = 0; i <= DIVISIONS; i++) {
        const j = 2 * i;
        uv.push(0, i / DIVISIONS, 1, i / DIVISIONS);
        if (i) indices.push(j - 2, j - 1, j, j - 1, j + 1, j);
    }
    geometry.setIndex(indices);
    geometry.setAttribute('position', new BufferAttribute(points, 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    return geometry;
}

function bendStrip(strip, curve, width) {
    const { position, uv } = strip.attributes;
    const point = new Vector3();
    const tangent = new Vector3();
    const previous = new Vector3();
    let length = 0;
    for (let i = 0; i <= DIVISIONS; i++) {
        const t = i / DIVISIONS;
        curve.getPoint(t, point);
        curve.getTangent(t, tangent);
        const k = width / Math.max(0.01, Math.hypot(tangent.x, tangent.y));
        const { x, y, z } = point;
        position.setXYZ(2 * i, x + tangent.y * k, y - tangent.x * k, z);
        position.setXYZ(2 * i + 1, x - tangent.y * k, y + tangent.x * k, z);
        if (i) length += point.distanceTo(previous);
        previous.copy(point);
        uv.setY(2 * i, length);
        uv.setY(2 * i + 1, length);
    }
    // Keep the printed bars equally spaced around tight bends.
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / length);
    position.needsUpdate = uv.needsUpdate = true;
}

export default function Receipt({ story, slot, cat }) {
    const mesh = useRef();
    const strip = useMemo(() => makeStrip(), []);
    const curve = useMemo(() => new CatmullRomCurve3(Array.from({ length: 6 }, () => new Vector3())), []);
    const ink = useMemo(() => printStrip(), []);
    useEffect(() => () => {
        ink.dispose();
        strip.dispose();
    }, [ink, strip]);
    const last = useRef();

    useFrame(() => {
        if (!story.current.visible) return;
        const { fold } = story.current;
        const { tail } = CAT_POSES[catFrame(story.current)];
        mesh.current.visible = !!tail;
        if (!tail || last.current === fold) return;
        last.current = fold;
        const { x, y, z } = cat.current.position;
        const [sx, sy] = slot.current;
        const tipX = x + tail[0];
        const tipY = y + tail[1];
        const [a, b, c, d, e, f] = curve.points;
        a.set(sx, sy, 0.042);
        b.set(sx + 0.015, sy - 0.27, 0.18);
        const low = 0.16 + (1 - fold) * 0.18;
        c.set(sx + 0.1, low + 0.24, 0.17);
        d.set(sx + 0.3, low, 0.18);
        e.set(tipX - 0.09, 0.13, z + 0.055);
        f.set(tipX, tipY + 0.02, z + 0.005);
        bendStrip(mesh.current.geometry, curve, 0.092);
    });
    return (
        <mesh ref={mesh} raycast={() => null} geometry={strip} frustumCulled={false}>
            <meshBasicMaterial map={ink} side={DoubleSide} toneMapped={false} />
        </mesh>
    );
}
