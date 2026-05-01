import { GameConfig, PlayerColors, EffectTypes } from './config.js';

class Particle {
    constructor(x, y, color, type) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.type = type;
        this.life = 1;
        this.maxLife = 1;
        
        if (type === EffectTypes.SPARK) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.size = Math.random() * 4 + 2;
            this.decay = 0.03;
        } else if (type === EffectTypes.EXPLOSION) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 1;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.size = Math.random() * 6 + 3;
            this.decay = 0.02;
        }
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.vx *= 0.98;
        this.vy *= 0.98;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.size;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    isDead() {
        return this.life <= 0;
    }
}

export class EffectManager {
    constructor() {
        this.particles = [];
        this.screenFlash = { active: false, alpha: 0, color: '#ffffff' };
    }
    
    createHitEffect(x, y, isPlayer1) {
        const color = isPlayer1 ? PlayerColors.PLAYER1 : PlayerColors.PLAYER2;
        
        for (let i = 0; i < GameConfig.PARTICLE_COUNT; i++) {
            this.particles.push(new Particle(x, y, color, EffectTypes.SPARK));
        }
        
        for (let i = 0; i < GameConfig.PARTICLE_COUNT / 2; i++) {
            this.particles.push(new Particle(x, y, color, EffectTypes.EXPLOSION));
        }
        
        this.screenFlash = {
            active: true,
            alpha: 0.3,
            color: color
        };
    }
    
    createScoreEffect(winner) {
        const color = winner === 1 ? PlayerColors.PLAYER1 : PlayerColors.PLAYER2;
        const x = winner === 1 ? 100 : GameConfig.CANVAS_WIDTH - 100;
        const y = GameConfig.CANVAS_HEIGHT / 2;
        
        for (let i = 0; i < 40; i++) {
            this.particles.push(new Particle(x, y, color, EffectTypes.EXPLOSION));
        }
    }
    
    update() {
        this.particles = this.particles.filter(particle => {
            particle.update();
            return !particle.isDead();
        });
        
        if (this.screenFlash.active) {
            this.screenFlash.alpha -= 0.01;
            if (this.screenFlash.alpha <= 0) {
                this.screenFlash.active = false;
                this.screenFlash.alpha = 0;
            }
        }
    }
    
    draw(ctx, canvasWidth, canvasHeight) {
        if (this.screenFlash.active) {
            ctx.save();
            ctx.globalAlpha = this.screenFlash.alpha;
            ctx.fillStyle = this.screenFlash.color;
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
            ctx.restore();
        }
        
        this.particles.forEach(particle => {
            particle.draw(ctx);
        });
    }
    
    clear() {
        this.particles = [];
        this.screenFlash = { active: false, alpha: 0, color: '#ffffff' };
    }
}
