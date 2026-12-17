import useDecoration from '../../../hooks/useDecoration';

// Optional printed scenery never joins the room's Suspense boundary or hit tests.
export default function Illustration({ url, width, fog = true, opacity = 1, depthWrite = false, ...props }) {
    const map = useDecoration(url);
    if (!map) return null;
    return (
        <mesh {...props} raycast={() => null}>
            <planeGeometry args={[width, width * map.image.height / map.image.width]} />
            <meshBasicMaterial map={map} fog={fog} opacity={opacity} transparent depthWrite={depthWrite} alphaTest={depthWrite ? 0.25 : 0.02} toneMapped={false} />
        </mesh>
    );
}
