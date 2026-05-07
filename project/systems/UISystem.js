export class UISystem {
    constructor(gameState, gui = null, options = {}) {
        this.gameState = gameState;
        this.gui = null;
        this.folder = null;

        this.options = {
            maxHealthDisplay: options.maxHealthDisplay ?? 300,
            maxDamageDisplay: options.maxDamageDisplay ?? 50,
            maxHealDisplay: options.maxHealDisplay ?? 150,
            maxDeliveredBalesDisplay: options.maxDeliveredBalesDisplay ?? 50,
            maxScoreDisplay: options.maxScoreDisplay ?? 600
        };

        this.displayValues = {
            currentHealth: 0,
            instantDamage: 0,
            instantHeal: 0,
            deliveredBales: 0,
            score: 0
        };

        this.controllers = {};

        if (gui) {
            this.initGui(gui);
        }
    }

    initGui(gui) {
        this.gui = gui;

        this.folder = gui.addFolder('Game Interface');

        this.controllers.health = this.folder
            .add(this.displayValues, 'currentHealth', 0, this.options.maxHealthDisplay, 1)
            .name('Current HP')
            .listen();

        this.controllers.damage = this.folder
            .add(this.displayValues, 'instantDamage', 0, this.options.maxDamageDisplay, 1)
            .name('Instant Damage')
            .listen();

        this.controllers.heal = this.folder
            .add(this.displayValues, 'instantHeal', 0, this.options.maxHealDisplay, 1)
            .name('Instant Heal')
            .listen();

        this.controllers.bales = this.folder
            .add(this.displayValues, 'deliveredBales', 0, this.options.maxDeliveredBalesDisplay, 1)
            .name('Bales Delivered')
            .listen();

        this.controllers.score = this.folder
            .add(this.displayValues, 'score', 0, this.options.maxScoreDisplay, 1)
            .name('Score / Time')
            .listen();

        this.folder.open();

        this.styleGui();
        this.update();
    }

    styleGui() {
        this.styleController(this.controllers.health, {
            background: 'rgba(255,255,255,0.16)',
            foreground: '#21c95a',
            text: '#d9ffe4'
        });

        this.styleController(this.controllers.damage, {
            background: 'rgba(255,255,255,0.16)',
            foreground: '#d93636',
            text: '#ffdede'
        });

        this.styleController(this.controllers.heal, {
            background: 'rgba(255,255,255,0.16)',
            foreground: '#35d86a',
            text: '#e4ffec'
        });

        this.styleController(this.controllers.bales, {
            background: 'rgba(255,255,255,0.16)',
            foreground: '#e0b743',
            text: '#fff5cf'
        });

        this.styleController(this.controllers.score, {
            background: 'rgba(255,255,255,0.16)',
            foreground: '#4aa3ff',
            text: '#dceeff'
        });
    }

    styleController(controller, colors) {
        if (!controller || !controller.domElement) return;

        const row = controller.domElement;
        const slider = row.querySelector('.slider');
        const foreground = row.querySelector('.slider-fg');
        const input = row.querySelector('input');

        if (slider) {
            slider.style.background = colors.background;
        }

        if (foreground) {
            foreground.style.background = colors.foreground;
            foreground.style.boxShadow = `0 0 8px ${colors.foreground}`;
        }

        if (input) {
            input.style.color = colors.text;
            input.style.fontWeight = 'bold';
        }
    }

    update() {
        if (!this.gameState) return;

        this.displayValues.currentHealth = Math.round(this.gameState.health);
        this.displayValues.instantDamage = Math.round(this.gameState.instantDamage);
        this.displayValues.instantHeal = Math.round(this.gameState.instantHeal);
        this.displayValues.deliveredBales = this.gameState.deliveredBales;
        this.displayValues.score = Math.floor(this.gameState.score);
    }
}
