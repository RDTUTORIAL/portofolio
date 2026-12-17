import { useLayoutEffect, useRef } from 'react';
import { SECRET_CONTENT, SECRET_UNLOCK_TARGET } from '../../data/secretContent';
import { useSecrets } from '../../context/SecretsContext';
import '../../styles/DraftRoomOverlay.scss';
import { draftCards } from '../../data/drafts';

const DraftRoomOverlay = () => {
    const {
        discoveredSecrets,
        secretCount,
        secretTotal,
        isBlueprintActive,
        isBlueprintUnlocked,
        isDraftRoomOpen,
        closeDraftRoom,
        toggleBlueprintMode,
    } = useSecrets();

    const dialog = useRef();
    useLayoutEffect(() => {
        if (!isDraftRoomOpen) return;
        const element = dialog.current;
        const trigger = document.activeElement;
        element.showModal();
        return () => {
            element.close();
            const target = trigger?.isConnected && trigger !== document.body
                ? trigger : document.querySelector('.draft-room-btn');
            target?.focus({ preventScroll: true });
        };
    }, [isDraftRoomOpen]);

    if (!isDraftRoomOpen) return null;

    const discoveredItems = discoveredSecrets
        .map((id) => SECRET_CONTENT[id])
        .filter(Boolean);

    const stopSceneInput = (event) => {
        event.stopPropagation();
    };

    return (
        <dialog
            ref={dialog}
            className="draft-room-overlay"
            onCancel={event => { event.preventDefault(); closeDraftRoom(); }}
            onClick={event => { if (event.target === event.currentTarget) closeDraftRoom(); }}
            aria-label="The Draft Room"
            onWheelCapture={stopSceneInput}
            onTouchStartCapture={stopSceneInput}
            onTouchMoveCapture={stopSceneInput}
            onPointerDownCapture={stopSceneInput}
            onPointerMoveCapture={stopSceneInput}
        >
            <section className="draft-room-panel">
                <div className="draft-room-header">
                    <div>
                        <span className="draft-room-kicker">Unlocked archive</span>
                        <h2>The Draft Room</h2>
                    </div>
                    <button className="draft-room-close" type="button" onClick={closeDraftRoom} aria-label="Close The Draft Room">
                        <svg viewBox="0 0 24 24">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="draft-room-hero">
                    <div className="draft-room-copy">
                        <p>
                            Danis is a developer from Badung whose main lane is web development, but the real story
                            is wider: AI, cybersecurity, IoT, software systems, and years of private builds that quietly
                            trained the craft before the polished work appeared.
                        </p>
                        <div className="draft-room-actions">
                            <button type="button" onClick={toggleBlueprintMode}>
                                {isBlueprintActive ? 'Exit Blueprint View' : 'Enter Blueprint View'}
                            </button>
                            <span>{secretCount}/{secretTotal} secrets found</span>
                        </div>
                    </div>

                    <div className="draft-room-progress" aria-label="Draft Room unlock progress">
                        <span>{secretCount >= SECRET_UNLOCK_TARGET ? 'Archive open' : 'Archive warming up'}</span>
                        <strong>{Math.min(secretCount, secretTotal)}</strong>
                        <em>of {secretTotal}</em>
                    </div>
                </div>

                <div className="draft-room-grid">
                    {draftCards.map((card) => (
                        <article key={card.title} className="draft-card">
                            <span>{card.tag}</span>
                            <h3>{card.title}</h3>
                            <p>{card.body}</p>
                        </article>
                    ))}
                </div>

                <div className="draft-room-fragments">
                    <div className="fragments-title">
                        <span>Recovered fragments</span>
                        <strong>{isBlueprintUnlocked ? 'Blueprint key active' : 'Keep exploring'}</strong>
                    </div>

                    <div className="fragment-list">
                        {discoveredItems.map((secret) => (
                            <div key={secret.id} className="fragment-item">
                                <span>{secret.shortLabel}</span>
                                <p>{secret.line}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </dialog>
    );
};

export default DraftRoomOverlay;
