/**
 * Lightweight DOM overlay for non-rendered gameplay screens.
 *
 * The overlay is intentionally outside WebGL. It adds start/game-over feedback
 * without increasing scene geometry, shader work, or draw-call count.
 */
export class OverlaySystem {
    constructor(gameState) {
        this.gameState = gameState;
        this.root = null;
        this.startPanel = null;
        this.gameOverPanel = null;
        this.finalScore = null;
        this.finalBales = null;
        this._createDom();
    }

    /** Creates the overlay nodes once and reuses them for the whole session. */
    _createDom() {
        if (typeof document === 'undefined') return;

        this.root = document.createElement('div');
        this.root.id = 'prairie-game-overlay';
        Object.assign(this.root.style, {
            position: 'fixed',
            inset: '0',
            zIndex: '20',
            pointerEvents: 'none',
            fontFamily: 'Arial, Helvetica, sans-serif',
            color: '#f9f3df'
        });

        this.startPanel = this._createPanel({
            title: 'Prairie Survival',
            lines: [
                'Collect hay bales and deliver them to the barn to survive.',
                'W/A/D steer and accelerate, S brakes, P picks up hay, L drops or delivers.',
                'Press Enter or Space to start.'
            ]
        });

        this.gameOverPanel = this._createPanel({
            title: 'Game Over',
            lines: [
                'The wagon ran out of health.',
                'Press R to restart, or Enter / Space to restart immediately.'
            ]
        });

        this.finalScore = document.createElement('div');
        this.finalBales = document.createElement('div');
        Object.assign(this.finalScore.style, this._statStyle());
        Object.assign(this.finalBales.style, this._statStyle());
        this.gameOverPanel.appendChild(this.finalScore);
        this.gameOverPanel.appendChild(this.finalBales);

        this.root.appendChild(this.startPanel);
        this.root.appendChild(this.gameOverPanel);
        document.body.appendChild(this.root);
        this.update();
    }

    _createPanel({ title, lines }) {
        const panel = document.createElement('div');
        Object.assign(panel.style, {
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'min(560px, calc(100vw - 48px))',
            padding: '28px 34px',
            border: '1px solid rgba(255, 225, 150, 0.5)',
            borderRadius: '18px',
            background: 'linear-gradient(180deg, rgba(31, 26, 16, 0.88), rgba(13, 20, 16, 0.90))',
            boxShadow: '0 18px 60px rgba(0,0,0,0.45), inset 0 0 24px rgba(255,210,120,0.08)',
            textAlign: 'center',
            backdropFilter: 'blur(4px)'
        });

        const heading = document.createElement('div');
        heading.textContent = title;
        Object.assign(heading.style, {
            fontSize: '34px',
            fontWeight: '800',
            letterSpacing: '0.04em',
            marginBottom: '14px',
            textShadow: '0 2px 12px rgba(255, 206, 104, 0.35)'
        });
        panel.appendChild(heading);

        for (const line of lines) {
            const paragraph = document.createElement('div');
            paragraph.textContent = line;
            Object.assign(paragraph.style, {
                fontSize: '16px',
                lineHeight: '1.45',
                marginTop: '8px',
                color: '#f3e7c7'
            });
            panel.appendChild(paragraph);
        }

        return panel;
    }

    _statStyle() {
        return {
            marginTop: '14px',
            fontSize: '18px',
            fontWeight: '700',
            color: '#9ee7ff',
            textShadow: '0 0 10px rgba(75, 190, 255, 0.45)'
        };
    }

    /**
     * Synchronizes overlay visibility and final-score text with GameState.
     *
     * The overlay never changes gameplay state; keyboard handling in the scene
     * decides when a run starts or restarts.
     */
    update() {
        if (!this.root || !this.gameState) return;

        const status = this.gameState.status ?? (this.gameState.gameOver ? 'gameover' : 'running');
        this.startPanel.style.display = status === 'start' ? 'block' : 'none';
        this.gameOverPanel.style.display = status === 'gameover' ? 'block' : 'none';

        if (status === 'gameover') {
            this.finalScore.textContent = `Final score: ${Math.floor(this.gameState.score)} seconds`;
            this.finalBales.textContent = `Bales delivered: ${this.gameState.deliveredBales}`;
        }
    }
}
