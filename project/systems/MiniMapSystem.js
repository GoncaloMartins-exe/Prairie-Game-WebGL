import { TEXTURES, WORLD } from '../core/SceneConstants.js';
import { worldToMapUV } from '../core/WorldLayout.js';

const DEFAULT_MARKER_COLORS = {
    rock: '#77756d',
    hay: '#f1c65b',
    barn: '#d65a3a',
    wagon: '#46a5ff',
    deliveryReady: '#5cff91',
    deliveryIdle: '#9bdcff'
};

/**
 * Lightweight 2D minimap rendered on a DOM canvas above the WebGL canvas.
 *
 * The minimap reuses the authored path-map texture as its background and draws
 * simple 2D markers for gameplay objects. It deliberately does not use a second
 * WebGL camera, which keeps the UI cheap even when the 3D scene is dense.
 */
export class MiniMapSystem {
    constructor(options = {}) {
        this.size = options.size ?? 176;
        this.updateInterval = options.updateInterval ?? 0.12;
        this.enabled = options.enabled ?? true;
        this.colors = { ...DEFAULT_MARKER_COLORS, ...(options.colors ?? {}) };

        this.accumulator = 0;
        this.canvas = null;
        this.ctx = null;
        this.pathImage = null;

        this._createDom();
    }

    /** Creates the persistent minimap DOM elements and loads the path texture. */
    _createDom() {
        if (typeof document === 'undefined') return;

        // Prevent duplicate minimaps when the scene is reconstructed by reloads.
        document.getElementById('prairie-minimap')?.remove?.();

        const wrapper = document.createElement('div');
        wrapper.id = 'prairie-minimap';
        Object.assign(wrapper.style, {
            position: 'fixed',
            left: '18px',
            top: '18px',
            width: `${this.size}px`,
            height: `${this.size}px`,
            zIndex: '12',
            padding: '8px',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.35)',
            background: 'rgba(16, 20, 14, 0.62)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
            backdropFilter: 'blur(3px)',
            pointerEvents: 'none'
        });

        this.canvas = document.createElement('canvas');
        this.canvas.width = this.size;
        this.canvas.height = this.size;
        Object.assign(this.canvas.style, {
            display: 'block',
            width: `${this.size}px`,
            height: `${this.size}px`,
            borderRadius: '10px',
            background: '#24351f'
        });

        wrapper.appendChild(this.canvas);
        document.body.appendChild(wrapper);
        this.ctx = this.canvas.getContext('2d');

        this.pathImage = new Image();
        this.pathImage.src = TEXTURES.TERRAIN.PATH_MAP;
    }

    /** Draws the minimap at a throttled rate to avoid per-frame canvas work. */
    update(context = {}, dt = 0) {
        if (!this.enabled || !this.ctx) return;

        this.accumulator += dt;
        if (this.accumulator < this.updateInterval) return;
        this.accumulator = 0;

        this.draw(context);
    }

    /**
     * Renders the current gameplay state to the minimap canvas.
     *
     * Draw order mirrors gameplay priority: map background first, static hazards,
     * collectables, delivery area, barn landmark, then the wagon on top.
     */
    draw({ wagon, barn, deliveryZone, hayBales = [], rocks = [], terrainSize = WORLD.TERRAIN_SIZE }) {
        const ctx = this.ctx;
        const s = this.size;
        ctx.clearRect(0, 0, s, s);

        this._drawBackground(ctx, s);
        this._drawBorder(ctx, s);

        for (const rock of rocks) {
            this._drawPoint(ctx, rock.position, terrainSize, this.colors.rock, 2.3);
        }

        for (const bale of hayBales) {
            if (bale.pickedUp) continue;
            this._drawPoint(ctx, bale.position, terrainSize, this.colors.hay, 3.2);
        }

        this._drawDeliveryZone(ctx, deliveryZone, terrainSize);
        this._drawBarn(ctx, barn, terrainSize);

        if (wagon?.position) {
            this._drawWagon(ctx, wagon, terrainSize);
        }
    }

    /** Draws the path map image if available, otherwise a solid fallback field. */
    _drawBackground(ctx, size) {
        if (this.pathImage?.complete && this.pathImage.naturalWidth > 0) {
            ctx.drawImage(this.pathImage, 0, 0, size, size);
            ctx.fillStyle = 'rgba(10, 22, 10, 0.28)';
            ctx.fillRect(0, 0, size, size);
            return;
        }

        ctx.fillStyle = '#274020';
        ctx.fillRect(0, 0, size, size);
    }

    /** Draws a subtle outline around the minimap canvas. */
    _drawBorder(ctx, size) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, size - 2, size - 2);
    }

    /** Draws a filled circular marker for point-like map entities. */
    _drawPoint(ctx, position, terrainSize, color, radius) {
        const p = this._toCanvas(position, terrainSize);
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
    }

    /** Draws the delivery zone with color reflecting its ready/idle state. */
    _drawDeliveryZone(ctx, deliveryZone, terrainSize) {
        if (!deliveryZone?.position) return;

        const p = this._toCanvas(deliveryZone.position, terrainSize);
        const radius = Math.max(4, (deliveryZone.radius ?? 8) / terrainSize * this.size);
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = deliveryZone.active ? this.colors.deliveryReady : this.colors.deliveryIdle;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    /** Draws the barn as a square landmark marker. */
    _drawBarn(ctx, barn, terrainSize) {
        if (!barn?.getPosition) return;

        const p = this._toCanvas(barn.getPosition(), terrainSize);
        ctx.fillStyle = this.colors.barn;
        ctx.fillRect(p.x - 4, p.y - 4, 8, 8);
    }

    /**
     * Draws the wagon as a directional triangular marker.
     *
     * World heading 0 moves the wagon along +Z. On the minimap, +Z maps down
     * the canvas, so the marker rotation must include a 180-degree offset from
     * the local triangle's upward-facing default orientation.
     */
    _drawWagon(ctx, wagon, terrainSize) {
        const p = this._toCanvas(wagon.position, terrainSize);
        const heading = wagon.direction ?? 0;
        const markerSize = 8;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI - heading);
        ctx.beginPath();
        ctx.moveTo(0, -markerSize);
        ctx.lineTo(markerSize * 0.65, markerSize * 0.75);
        ctx.lineTo(-markerSize * 0.65, markerSize * 0.75);
        ctx.closePath();
        ctx.fillStyle = this.colors.wagon;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    /** Converts current world X/Z coordinates into minimap canvas coordinates. */
    _toCanvas(position, terrainSize) {
        const [u, v] = worldToMapUV(position[0], position[2], terrainSize);
        return {
            x: Math.max(0, Math.min(1, u)) * this.size,
            y: Math.max(0, Math.min(1, v)) * this.size
        };
    }
}
