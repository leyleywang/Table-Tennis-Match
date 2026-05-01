import { GameConfig, PlayerColors } from './config.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        const gameWrapper = this.canvas.parentElement;
        const containerWidth = gameWrapper.clientWidth;
        const containerHeight = window.innerHeight * 0.7;
        
        const aspectRatio = GameConfig.CANVAS_WIDTH / GameConfig.CANVAS_HEIGHT;
        
        let canvasWidth = containerWidth;
        let canvasHeight = canvasWidth / aspectRatio;
        
        if (canvasHeight > containerHeight) {
            canvasHeight = containerHeight;
            canvasWidth = canvasHeight * aspectRatio;
        }
        
        this.canvas.width = GameConfig.CANVAS_WIDTH;
        this.canvas.height = GameConfig.CANVAS_HEIGHT;
        
        this.canvas.style.width = canvasWidth + 'px';
        this.canvas.style.height = canvasHeight + 'px';
    }
    
    clear() {
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawCourt() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 2;
        
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, 0);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(2, 2, this.canvas.width - 4, this.canvas.height - 4);
    }
    
    drawPaddle(paddle, effectsMode) {
        this.ctx.save();
        
        if (effectsMode && paddle.glowIntensity > 0) {
            this.ctx.shadowColor = paddle.color;
            this.ctx.shadowBlur = 30 * paddle.glowIntensity;
        }
        
        this.ctx.fillStyle = paddle.color;
        
        this.ctx.beginPath();
        const radius = 5;
        this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, radius);
        this.ctx.fill();
        
        const gradient = this.ctx.createLinearGradient(
            paddle.x, paddle.y,
            paddle.x + paddle.width, paddle.y
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    drawBall(ball, effectsMode) {
        this.ctx.save();
        
        if (effectsMode && ball.trail.length > 0) {
            ball.trail.forEach((point, index) => {
                const alpha = point.alpha * 0.5;
                const size = ball.radius * (1 - index / ball.trail.length);
                
                this.ctx.beginPath();
                this.ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                this.ctx.fill();
            });
        }
        
        if (effectsMode && ball.glowIntensity > 0) {
            const gradient = this.ctx.createRadialGradient(
                ball.x, ball.y, 0,
                ball.x, ball.y, ball.radius * 3
            );
            gradient.addColorStop(0, `rgba(255, 255, 255, ${0.4 * ball.glowIntensity})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            this.ctx.beginPath();
            this.ctx.arc(ball.x, ball.y, ball.radius * 3, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
        }
        
        const ballGradient = this.ctx.createRadialGradient(
            ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 0,
            ball.x, ball.y, ball.radius
        );
        ballGradient.addColorStop(0, '#ffffff');
        ballGradient.addColorStop(0.7, '#cccccc');
        ballGradient.addColorStop(1, '#999999');
        
        this.ctx.beginPath();
        this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = ballGradient;
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(
            ball.x - ball.radius * 0.3, 
            ball.y - ball.radius * 0.3, 
            ball.radius * 0.3, 
            0, Math.PI * 2
        );
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    draw(player1, player2, ball, effectManager, effectsMode) {
        this.clear();
        this.drawCourt();
        
        if (effectsMode && effectManager) {
            effectManager.draw(this.ctx, this.canvas.width, this.canvas.height);
        }
        
        this.drawPaddle(player1, effectsMode);
        this.drawPaddle(player2, effectsMode);
        this.drawBall(ball, effectsMode);
    }
}
