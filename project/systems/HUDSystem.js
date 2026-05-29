/**
 * DOM-based in-game heads-up display.
 *
 * The HUD is rendered by the browser compositor above the WebGL canvas. It does
 * not create scene geometry, shaders, lights, or WebGL draw calls, making it a
 * cheap place to show gameplay status such as health and carried cargo.
 */
export class HUDSystem {
    constructor(gameState, options = {}) {
        this.gameState = gameState;
        this.enabled = options.enabled ?? true;
        this.maxHealth = options.maxHealth ?? gameState?.initialHealth ?? 100;
        this.root = null;
        this.hpFill = null;
        this.hpText = null;
        this.hayCount = null;
        this.deliveredCount = null;
        this.scoreText = null;
        this.damageChip = null;
        this.healChip = null;
        this._lastValues = {};

        if (this.enabled) this._createDom();
    }

    /** Creates the HUD once and reuses the same DOM nodes every frame. */
    _createDom() {
        if (typeof document === 'undefined') return;

        // Avoid duplicate overlays after hot reloads or scene reconstruction.
        document.getElementById('prairie-game-hud')?.remove?.();

        this.root = document.createElement('div');
        this.root.id = 'prairie-game-hud';
        Object.assign(this.root.style, {
            position: 'fixed',
            left: '50%',
            top: '18px',
            transform: 'translateX(-50%)',
            zIndex: '13',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '9px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.35)',
            background: 'rgba(16, 20, 14, 0.66)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
            backdropFilter: 'blur(3px)',
            color: '#f9f3df',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: '13px',
            fontWeight: '700',
            letterSpacing: '0.01em',
            pointerEvents: 'none',
            userSelect: 'none'
        });

        const hpPanel = this._createPanel({ minWidth: '190px' });
        const hpLabel = document.createElement('div');
        hpLabel.textContent = 'HP';
        Object.assign(hpLabel.style, {
            marginBottom: '5px',
            color: '#eaf8d5',
            textShadow: '0 0 8px rgba(135,255,135,0.25)'
        });

        const hpBar = document.createElement('div');
        Object.assign(hpBar.style, {
            position: 'relative',
            height: '14px',
            width: '168px',
            overflow: 'hidden',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.16)',
            boxShadow: 'inset 0 0 8px rgba(0,0,0,0.35)'
        });

        this.hpFill = document.createElement('div');
        Object.assign(this.hpFill.style, {
            height: '100%',
            width: '100%',
            borderRadius: '999px',
            background: 'linear-gradient(90deg, #39d45c, #b9f26c)',
            boxShadow: '0 0 10px rgba(91,230,96,0.45)',
            transition: 'width 120ms linear, background 120ms linear'
        });

        this.hpText = document.createElement('div');
        Object.assign(this.hpText.style, {
            position: 'absolute',
            inset: '0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            color: '#ffffff',
            textShadow: '0 1px 3px rgba(0,0,0,0.7)'
        });

        hpBar.appendChild(this.hpFill);
        hpBar.appendChild(this.hpText);
        hpPanel.appendChild(hpLabel);
        hpPanel.appendChild(hpBar);

        const hayPanel = this._createPanel();
        const hayRow = document.createElement('div');
        Object.assign(hayRow.style, {
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        });
        hayRow.appendChild(this._createHayIcon());

        const hayText = document.createElement('div');
        hayText.innerHTML = '<div style="font-size:11px;color:#f3d98b;line-height:1">CARGO</div>';
        this.hayCount = document.createElement('div');
        Object.assign(this.hayCount.style, {
            fontSize: '17px',
            lineHeight: '1.15',
            color: '#ffe28a',
            textShadow: '0 0 9px rgba(255,205,74,0.35)'
        });
        hayText.appendChild(this.hayCount);
        hayRow.appendChild(hayText);
        hayPanel.appendChild(hayRow);

        const deliveredPanel = this._createSmallStat('DELIVERED', '#9ee7ff');
        this.deliveredCount = deliveredPanel.value;

        const scorePanel = this._createSmallStat('TIME', '#ffffff');
        this.scoreText = scorePanel.value;

        this.damageChip = this._createFeedbackChip('#ff6b5e', 'DMG');
        this.healChip = this._createFeedbackChip('#62ff91', 'HEAL');

        this.root.appendChild(hpPanel);
        this.root.appendChild(hayPanel);
        this.root.appendChild(deliveredPanel.root);
        this.root.appendChild(scorePanel.root);
        this.root.appendChild(this.damageChip);
        this.root.appendChild(this.healChip);
        document.body.appendChild(this.root);
    }

    /** Creates a reusable translucent panel matching the minimap/overlay style. */
    _createPanel(style = {}) {
        const panel = document.createElement('div');
        Object.assign(panel.style, {
            padding: '8px 10px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: 'inset 0 0 18px rgba(255,255,255,0.035)',
            ...style
        });
        return panel;
    }

    /** Creates one compact labeled statistic block for the top HUD bar. */
    _createSmallStat(label, color) {
        const root = this._createPanel({ minWidth: '72px', textAlign: 'center' });
        const labelNode = document.createElement('div');
        labelNode.textContent = label;
        Object.assign(labelNode.style, {
            fontSize: '11px',
            color: 'rgba(249,243,223,0.76)',
            lineHeight: '1.05',
            marginBottom: '3px'
        });

        const value = document.createElement('div');
        Object.assign(value.style, {
            fontSize: '17px',
            lineHeight: '1.15',
            color,
            textShadow: `0 0 9px ${color}55`
        });

        root.appendChild(labelNode);
        root.appendChild(value);
        return { root, value };
    }

    /** Creates temporary damage/healing feedback chips. */
    _createFeedbackChip(color, label) {
        const chip = document.createElement('div');
        Object.assign(chip.style, {
            display: 'none',
            minWidth: '78px',
            padding: '9px 10px',
            borderRadius: '999px',
            border: `1px solid ${color}88`,
            background: `${color}20`,
            color,
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: '800',
            textShadow: `0 0 10px ${color}66`,
            boxShadow: `0 0 16px ${color}22`
        });
        chip.dataset.label = label;
        return chip;
    }

    /** Builds a small CSS hay-bale icon without loading another texture. */
    _createHayIcon() {
        const icon = document.createElement('div');
        Object.assign(icon.style, {
            position: 'relative',
            width: '34px',
            height: '23px',
            borderRadius: '7px',
            background: 'linear-gradient(135deg, #c4862b, #f2c75f 46%, #9e671e)',
            border: '1px solid rgba(255,230,150,0.72)',
            boxShadow: '0 0 10px rgba(255,198,72,0.28), inset 0 0 8px rgba(89,47,10,0.22)'
        });

        const bandA = document.createElement('div');
        const bandB = document.createElement('div');
        for (const [band, left] of [[bandA, '9px'], [bandB, '22px']]) {
            Object.assign(band.style, {
                position: 'absolute',
                top: '-1px',
                bottom: '-1px',
                left,
                width: '3px',
                background: 'rgba(90,53,15,0.62)',
                boxShadow: '0 0 3px rgba(255,255,255,0.16)'
            });
            icon.appendChild(band);
        }

        return icon;
    }

    /** Synchronizes HUD values with gameplay state and wagon cargo. */
    update({ wagon } = {}) {
        if (!this.enabled || !this.root || !this.gameState) return;

        const status = this.gameState.status ?? 'running';
        this.root.style.opacity = status === 'start' ? '0.72' : '1';

        const health = Math.max(0, this.gameState.health ?? 0);
        const hpScale = Math.max(1, this.maxHealth);
        const hpRatio = Math.max(0, Math.min(1, health / hpScale));
        const displayedHealth = this._formatHealth(health);
        const carried = wagon?.hayBalesCount ?? wagon?.carriedBales?.length ?? 0;
        const delivered = this.gameState.deliveredBales ?? 0;
        const score = Math.floor(this.gameState.score ?? 0);
        const damage = Math.round(this.gameState.instantDamage ?? 0);
        const heal = Math.round(this.gameState.instantHeal ?? 0);

        this._setIfChanged('hpRatio', hpRatio, () => {
            this.hpFill.style.width = `${hpRatio * 100}%`;
            this.hpFill.style.background = this._healthGradient(hpRatio);
        });
        this._setIfChanged('health', displayedHealth, () => {
            this.hpText.textContent = `${displayedHealth} HP`;
        });
        this._setIfChanged('carried', carried, () => {
            this.hayCount.textContent = `${carried}`;
        });
        this._setIfChanged('delivered', delivered, () => {
            this.deliveredCount.textContent = `${delivered}`;
        });
        this._setIfChanged('score', score, () => {
            this.scoreText.textContent = `${score}s`;
        });
        this._setIfChanged('damage', damage, () => {
            this.damageChip.textContent = damage > 0 ? `DMG -${damage}` : 'DMG';
            this.damageChip.style.display = damage > 0 ? 'block' : 'none';
        });
        this._setIfChanged('heal', heal, () => {
            this.healChip.textContent = heal > 0 ? `HEAL +${heal}` : 'HEAL';
            this.healChip.style.display = heal > 0 ? 'block' : 'none';
        });
    }

    /** Formats HP without implying a fixed maximum health cap. */
    _formatHealth(health) {
        return health.toFixed(1);
    }

    _healthGradient(ratio) {
        if (ratio <= 0.25) return 'linear-gradient(90deg, #e24b35, #ff8d54)';
        if (ratio <= 0.5) return 'linear-gradient(90deg, #f0a22f, #ffd35c)';
        return 'linear-gradient(90deg, #39d45c, #b9f26c)';
    }

    /** Avoids unnecessary DOM writes by applying updates only when values change. */
    _setIfChanged(key, value, apply) {
        if (this._lastValues[key] === value) return;
        this._lastValues[key] = value;
        apply();
    }
}
