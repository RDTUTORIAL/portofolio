import { Html } from '@react-three/drei';
import './room-notes.scss';

const topLeft = () => [0, 0];

// Anchor real links to the viewport, leaving the rest of the canvas draggable.
export default function RoomNotes({ children, className }) {
    return (
        <Html position={[0, 0, -8]} calculatePosition={topLeft} zIndexRange={[5, 5]}
            style={{ pointerEvents: 'none' }}>
            <div className={'room-notes ' + className}>{children}</div>
        </Html>
    );
}
