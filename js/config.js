export const GameConfig = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 500,
    PADDLE_WIDTH: 15,
    PADDLE_HEIGHT: 120,
    PADDLE_SPEED: 8,
    BALL_RADIUS: 12,
    BALL_SPEED: 6,
    WINNING_SCORE: 10,
    PADDLE_MARGIN: 30,
    TRAIL_LENGTH: 15,
    PARTICLE_COUNT: 20,
};

export const PlayerColors = {
    PLAYER1: '#00ffff',
    PLAYER2: '#ff00ff',
};

export const EffectTypes = {
    SPARK: 'spark',
    EXPLOSION: 'explosion',
    TRAIL: 'trail',
    GLOW: 'glow',
};

export const GameStates = {
    MENU: 'menu',
    PLAYING: 'playing',
    GAME_OVER: 'game_over',
};
