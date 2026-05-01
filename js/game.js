import { GameConfig, PlayerColors, GameStates } from './config.js';
import { Paddle, Ball } from './gameObjects.js';
import { InputHandler } from './input.js';
import { EffectManager } from './effects.js';
import { Renderer } from './renderer.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.renderer = new Renderer(canvas);
        this.input = new InputHandler();
        this.effectManager = new EffectManager();
        
        this.state = GameStates.MENU;
        this.scores = { player1: 0, player2: 0 };
        this.settings = {
            paddleHeight: GameConfig.PADDLE_HEIGHT,
            ballSpeed: GameConfig.BALL_SPEED,
            effectsMode: true,
        };
        
        this.initGameObjects();
        this.setupUI();
    }
    
    initGameObjects() {
        const centerY = GameConfig.CANVAS_HEIGHT / 2 - this.settings.paddleHeight / 2;
        
        this.player1 = new Paddle(
            GameConfig.PADDLE_MARGIN,
            centerY,
            GameConfig.PADDLE_WIDTH,
            this.settings.paddleHeight,
            PlayerColors.PLAYER1,
            true
        );
        
        this.player2 = new Paddle(
            GameConfig.CANVAS_WIDTH - GameConfig.PADDLE_MARGIN - GameConfig.PADDLE_WIDTH,
            centerY,
            GameConfig.PADDLE_WIDTH,
            this.settings.paddleHeight,
            PlayerColors.PLAYER2,
            false
        );
        
        this.ball = new Ball(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2,
            GameConfig.BALL_RADIUS
        );
        
        this.ball.baseSpeed = this.settings.ballSpeed;
    }
    
    setupUI() {
        this.startScreen = document.getElementById('startScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.winnerText = document.getElementById('winnerText');
        this.player1ScoreEl = document.getElementById('player1-score');
        this.player2ScoreEl = document.getElementById('player2-score');
        
        const startBtn = document.getElementById('startBtn');
        const restartBtn = document.getElementById('restartBtn');
        
        startBtn.addEventListener('click', () => this.startGame());
        restartBtn.addEventListener('click', () => this.restartGame());
        
        this.setupSettingsModal();
        this.setupSettings();
    }
    
    setupSettingsModal() {
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModalOverlay = document.getElementById('settingsModalOverlay');
        const closeSettingsBtn = document.getElementById('closeSettingsBtn');
        
        const openModal = () => {
            settingsModalOverlay.classList.remove('hidden');
        };
        
        const closeModal = () => {
            settingsModalOverlay.classList.add('hidden');
        };
        
        settingsBtn.addEventListener('click', openModal);
        closeSettingsBtn.addEventListener('click', closeModal);
        
        settingsModalOverlay.addEventListener('click', (e) => {
            if (e.target === settingsModalOverlay) {
                closeModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !settingsModalOverlay.classList.contains('hidden')) {
                closeModal();
            }
        });
    }
    
    setupSettings() {
        const paddleSizeSlider = document.getElementById('paddleSize');
        const paddleSizeValue = document.getElementById('paddleSizeValue');
        const ballSpeedSlider = document.getElementById('ballSpeed');
        const ballSpeedValue = document.getElementById('ballSpeedValue');
        const effectsModeCheckbox = document.getElementById('effectsMode');
        
        effectsModeCheckbox.checked = this.settings.effectsMode;
        
        paddleSizeSlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            paddleSizeValue.textContent = value + 'px';
            this.settings.paddleHeight = value;
            
            if (this.state === GameStates.MENU) {
                this.player1.height = value;
                this.player2.height = value;
                this.player1.y = GameConfig.CANVAS_HEIGHT / 2 - value / 2;
                this.player2.y = GameConfig.CANVAS_HEIGHT / 2 - value / 2;
            }
        });
        
        ballSpeedSlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            ballSpeedValue.textContent = value;
            this.settings.ballSpeed = value;
            this.ball.baseSpeed = value;
        });
        
        effectsModeCheckbox.addEventListener('change', (e) => {
            this.settings.effectsMode = e.target.checked;
        });
    }
    
    startGame() {
        this.state = GameStates.PLAYING;
        this.hideAllOverlays();
        this.resetGame();
        this.ball.reset(GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT, Math.random() > 0.5 ? 1 : -1);
        this.startLoop();
    }
    
    restartGame() {
        this.scores = { player1: 0, player2: 0 };
        this.updateScoreDisplay();
        this.effectManager.clear();
        this.startGame();
    }
    
    resetGame() {
        this.effectManager.clear();
        
        this.player1.height = this.settings.paddleHeight;
        this.player2.height = this.settings.paddleHeight;
        this.player1.y = GameConfig.CANVAS_HEIGHT / 2 - this.settings.paddleHeight / 2;
        this.player2.y = GameConfig.CANVAS_HEIGHT / 2 - this.settings.paddleHeight / 2;
        
        this.ball.baseSpeed = this.settings.ballSpeed;
    }
    
    hideAllOverlays() {
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
    }
    
    startLoop() {
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
    
    gameLoop() {
        if (this.state !== GameStates.PLAYING) {
            this.render();
            return;
        }
        
        this.update();
        this.render();
        
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        const player1Movement = this.input.getPlayer1Movement();
        const player2Movement = this.input.getPlayer2Movement();
        
        if (player1Movement !== 0) {
            this.player1.move(player1Movement, GameConfig.CANVAS_HEIGHT);
        }
        if (player2Movement !== 0) {
            this.player2.move(player2Movement, GameConfig.CANVAS_HEIGHT);
        }
        
        this.ball.update();
        this.player1.update();
        this.player2.update();
        
        if (this.settings.effectsMode) {
            this.effectManager.update();
        }
        
        this.ball.checkWallCollision(GameConfig.CANVAS_HEIGHT);
        
        if (this.ball.checkPaddleCollision(this.player1)) {
            this.player1.hitEffect();
            if (this.settings.effectsMode) {
                this.effectManager.createHitEffect(this.ball.x, this.ball.y, true);
            }
        }
        
        if (this.ball.checkPaddleCollision(this.player2)) {
            this.player2.hitEffect();
            if (this.settings.effectsMode) {
                this.effectManager.createHitEffect(this.ball.x, this.ball.y, false);
            }
        }
        
        this.checkScoring();
    }
    
    checkScoring() {
        if (this.ball.x - this.ball.radius <= 0) {
            this.scores.player2++;
            this.updateScoreDisplay();
            
            if (this.settings.effectsMode) {
                this.effectManager.createScoreEffect(2);
            }
            
            if (this.scores.player2 >= GameConfig.WINNING_SCORE) {
                this.endGame(2);
            } else {
                this.ball.reset(GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT, -1);
            }
        } else if (this.ball.x + this.ball.radius >= GameConfig.CANVAS_WIDTH) {
            this.scores.player1++;
            this.updateScoreDisplay();
            
            if (this.settings.effectsMode) {
                this.effectManager.createScoreEffect(1);
            }
            
            if (this.scores.player1 >= GameConfig.WINNING_SCORE) {
                this.endGame(1);
            } else {
                this.ball.reset(GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT, 1);
            }
        }
    }
    
    endGame(winner) {
        this.state = GameStates.GAME_OVER;
        cancelAnimationFrame(this.animationId);
        
        this.winnerText.textContent = `玩家${winner} 获胜！`;
        this.gameOverScreen.classList.remove('hidden');
    }
    
    updateScoreDisplay() {
        this.player1ScoreEl.textContent = this.scores.player1;
        this.player2ScoreEl.textContent = this.scores.player2;
    }
    
    render() {
        this.renderer.draw(
            this.player1,
            this.player2,
            this.ball,
            this.effectManager,
            this.settings.effectsMode
        );
    }
}
