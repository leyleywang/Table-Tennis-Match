import { GameConfig, PlayerColors } from './config.js';

export class Paddle {
    constructor(x, y, width, height, color, isPlayer1) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.isPlayer1 = isPlayer1;
        this.speed = GameConfig.PADDLE_SPEED;
        this.glowIntensity = 0;
    }
    
    move(direction, canvasHeight) {
        this.y += direction * this.speed;
        
        if (this.y < 0) {
            this.y = 0;
        }
        
        if (this.y + this.height > canvasHeight) {
            this.y = canvasHeight - this.height;
        }
    }
    
    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height,
        };
    }
    
    hitEffect() {
        this.glowIntensity = 1;
    }
    
    update() {
        if (this.glowIntensity > 0) {
            this.glowIntensity -= 0.05;
        }
    }
}

export class Ball {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.vx = 0;
        this.vy = 0;
        this.baseSpeed = GameConfig.BALL_SPEED;
        this.trail = [];
        this.glowIntensity = 0;
    }
    
    reset(canvasWidth, canvasHeight, direction = 1) {
        this.x = canvasWidth / 2;
        this.y = canvasHeight / 2;
        this.trail = [];
        
        const angle = (Math.random() * 60 - 30) * Math.PI / 180;
        const speed = this.baseSpeed;
        
        this.vx = Math.cos(angle) * speed * direction;
        this.vy = Math.sin(angle) * speed;
    }
    
    update() {
        this.trail.unshift({ x: this.x, y: this.y, alpha: 1 });
        
        if (this.trail.length > GameConfig.TRAIL_LENGTH) {
            this.trail.pop();
        }
        
        this.trail.forEach((point, index) => {
            point.alpha = 1 - (index / this.trail.length);
        });
        
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.glowIntensity > 0) {
            this.glowIntensity -= 0.03;
        }
    }
    
    getBounds() {
        return {
            left: this.x - this.radius,
            right: this.x + this.radius,
            top: this.y - this.radius,
            bottom: this.y + this.radius,
        };
    }
    
    checkWallCollision(canvasHeight) {
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvasHeight) {
            this.vy = -this.vy;
            this.y = this.y - this.radius <= 0 ? this.radius : canvasHeight - this.radius;
            return true;
        }
        return false;
    }
    
    checkPaddleCollision(paddle) {
        const ballBounds = this.getBounds();
        const paddleBounds = paddle.getBounds();
        
        if (ballBounds.right > paddleBounds.left && 
            ballBounds.left < paddleBounds.right &&
            ballBounds.bottom > paddleBounds.top && 
            ballBounds.top < paddleBounds.bottom) {
            
            const hitPos = (this.y - paddle.y) / paddle.height;
            const angle = (hitPos - 0.5) * 100 * Math.PI / 180;
            
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            const newSpeed = Math.min(speed * 1.05, this.baseSpeed * 2.5);
            
            const direction = this.vx > 0 ? -1 : 1;
            this.vx = Math.cos(angle) * newSpeed * direction;
            this.vy = Math.sin(angle) * newSpeed;
            
            if (direction < 0) {
                this.x = paddleBounds.left - this.radius;
            } else {
                this.x = paddleBounds.right + this.radius;
            }
            
            this.glowIntensity = 1;
            
            return true;
        }
        return false;
    }
}
