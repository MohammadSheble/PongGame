/**
 * Pong Game - HTML5 Canvas + Vanilla JavaScript
 * A faithful recreation of the classic Pong game with AI opponent
 */

// ============================================================================
// GAME SETTINGS & CONSTANTS
// ============================================================================

const SETTINGS = {
    canvasWidth: 960,
    canvasHeight: 540,
    paddle: { 
        width: 14, 
        height: 100, 
        speed: 7, 
        leftColor: '#1E3A8A', 
        rightColor: '#DC2626' 
    },
    ball: { 
        radius: 8, 
        speed: 6, 
        speedGrowth: 1.04, 
        maxSpeed: 14 
    },
    winningScore: 7,
    countdownMs: 1000,
    ai: {
        difficulty: 'normal', // easy | normal | hard
        presets: {
            easy:   { reactionMs: 180, maxSpeed: 5, jitter: 0.9 },
            normal: { reactionMs: 120, maxSpeed: 7, jitter: 0.6 },
            hard:   { reactionMs:  70, maxSpeed: 9, jitter: 0.3 }
        }
    }
};

// ============================================================================
// GAME STATE ENUMERATIONS
// ============================================================================

const GameState = {
    TITLE: 'title',
    MODE_SELECT: 'mode_select',
    COUNTDOWN: 'countdown',
    PLAYING: 'playing',
    PAUSED: 'paused',
    SCORING: 'scoring',
    GAME_OVER: 'game_over'
};

const GameMode = {
    SINGLE_PLAYER: 'single_player',
    TWO_PLAYER: 'two_player'
};

// ============================================================================
// GAME CLASSES
// ============================================================================

class Paddle {
    constructor(x, y, width, height, color, isAI = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = SETTINGS.paddle.speed;
        this.isAI = isAI;
        this.targetY = y;
        this.aiSettings = SETTINGS.ai.presets[SETTINGS.ai.difficulty];
    }

    update(deltaTime, ball = null) {
        if (this.isAI && ball) {
            this.updateAI(ball, deltaTime);
        }
        
        // Move towards target position
        const diff = this.targetY - this.y;
        if (Math.abs(diff) > 1) {
            const moveSpeed = Math.min(this.speed, Math.abs(diff));
            this.y += Math.sign(diff) * moveSpeed;
        }
        
        // Keep paddle within canvas bounds
        this.y = Math.max(0, Math.min(SETTINGS.canvasHeight - this.height, this.y));
    }

    updateAI(ball, deltaTime) {
        // Predict where the ball will be when it reaches the paddle
        if (ball.velocity.x > 0) { // Ball moving towards AI paddle
            const timeToReach = (this.x - ball.x) / ball.velocity.x;
            const predictedY = ball.y + ball.velocity.y * timeToReach;
            
            // Add some jitter to make AI beatable
            const jitter = (Math.random() - 0.5) * this.aiSettings.jitter * 20;
            this.targetY = predictedY + jitter;
            
            // Center the target within paddle bounds
            this.targetY = Math.max(this.height / 2, 
                Math.min(SETTINGS.canvasHeight - this.height / 2, this.targetY));
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    moveUp() {
        this.targetY = Math.max(0, this.targetY - this.speed);
    }

    moveDown() {
        this.targetY = Math.min(SETTINGS.canvasHeight - this.height, this.targetY + this.speed);
    }

    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }
}

class Ball {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = SETTINGS.canvasWidth / 2;
        this.y = SETTINGS.canvasHeight / 2;
        this.velocity = { x: 0, y: 0 };
        this.speed = SETTINGS.ball.speed; // Reset to base speed
        this.radius = SETTINGS.ball.radius;
    }

    serve() {
        // Random direction (left or right)
        const direction = Math.random() < 0.5 ? -1 : 1;
        const angle = (Math.random() - 0.5) * Math.PI / 3; // ±30 degrees
        
        this.velocity.x = Math.cos(angle) * this.speed * direction;
        this.velocity.y = Math.sin(angle) * this.speed;
    }

    update(deltaTime) {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
    }

    checkWallCollision() {
        // Top and bottom walls
        if (this.y - this.radius <= 0 || this.y + this.radius >= SETTINGS.canvasHeight) {
            this.velocity.y = -this.velocity.y;
            this.y = Math.max(this.radius, Math.min(SETTINGS.canvasHeight - this.radius, this.y));
        }
    }

    checkPaddleCollision(leftPaddle, rightPaddle) {
        const ballBounds = {
            left: this.x - this.radius,
            right: this.x + this.radius,
            top: this.y - this.radius,
            bottom: this.y + this.radius
        };

        // Check left paddle collision
        if (this.velocity.x < 0 && this.checkPaddleHit(ballBounds, leftPaddle.getBounds())) {
            this.handlePaddleHit(leftPaddle, 1);
        }
        
        // Check right paddle collision
        if (this.velocity.x > 0 && this.checkPaddleHit(ballBounds, rightPaddle.getBounds())) {
            this.handlePaddleHit(rightPaddle, -1);
        }
    }

    checkPaddleHit(ballBounds, paddleBounds) {
        return ballBounds.left < paddleBounds.right &&
               ballBounds.right > paddleBounds.left &&
               ballBounds.top < paddleBounds.bottom &&
               ballBounds.bottom > paddleBounds.top;
    }

    handlePaddleHit(paddle, direction) {
        // Reverse horizontal direction
        this.velocity.x = -this.velocity.x;
        
        // Calculate bounce angle based on where ball hits paddle
        const hitPosition = (this.y - paddle.y) / paddle.height; // 0 to 1
        const normalizedHit = (hitPosition - 0.5) * 2; // -1 to 1
        
        // Increase speed after each paddle hit
        this.speed = Math.min(this.speed * SETTINGS.ball.speedGrowth, SETTINGS.ball.maxSpeed);
        
        // Set new velocity with angle based on hit position and current speed
        const angle = normalizedHit * Math.PI / 3; // ±60 degrees
        this.velocity.x = Math.cos(angle) * this.speed * direction;
        this.velocity.y = Math.sin(angle) * this.speed;
    }

    isOutOfBounds() {
        return this.x - this.radius < 0 || this.x + this.radius > SETTINGS.canvasWidth;
    }

    getScorer() {
        if (this.x - this.radius < 0) return 2; // Right player scores
        if (this.x + this.radius > SETTINGS.canvasWidth) return 1; // Left player scores
        return 0;
    }

    draw(ctx) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

class InputHandler {
    constructor() {
        this.keys = {};
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Prevent default for game keys
            if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown', 'Space', 'Escape'].includes(e.code)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Focus/blur events for auto-pause
        window.addEventListener('blur', () => {
            if (game.state === GameState.PLAYING) {
                game.pause();
            }
        });

        // Touch events for mobile
        this.setupTouchControls();
    }

    setupTouchControls() {
        const canvas = document.getElementById('gameCanvas');
        
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            
            // Convert to canvas coordinates
            const canvasX = (x / rect.width) * SETTINGS.canvasWidth;
            const canvasY = (y / rect.height) * SETTINGS.canvasHeight;
            
            if (game.state === GameState.PLAYING) {
                if (canvasX < SETTINGS.canvasWidth / 2) {
                    // Left side - control left paddle
                    if (canvasY < SETTINGS.canvasHeight / 2) {
                        this.keys['KeyW'] = true;
                    } else {
                        this.keys['KeyS'] = true;
                    }
                } else {
                    // Right side - control right paddle (two-player mode)
                    if (game.gameMode === GameMode.TWO_PLAYER) {
                        if (canvasY < SETTINGS.canvasHeight / 2) {
                            this.keys['ArrowUp'] = true;
                        } else {
                            this.keys['ArrowDown'] = true;
                        }
                    }
                }
            }
        });

        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            // Clear all touch keys
            this.keys['KeyW'] = false;
            this.keys['KeyS'] = false;
            this.keys['ArrowUp'] = false;
            this.keys['ArrowDown'] = false;
        });
    }

    isKeyPressed(keyCode) {
        return this.keys[keyCode] || false;
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.input = new InputHandler();
        
        this.state = GameState.TITLE;
        this.gameMode = null;
        this.scores = [0, 0]; // [player1, player2]
        
        this.leftPaddle = null;
        this.rightPaddle = null;
        this.ball = null;
        
        this.lastTime = 0;
        this.countdownTime = 0;
        this.scoringTime = 0;
        
        this.setupEventListeners();
        this.resizeCanvas();
        
        // Start game loop
        this.gameLoop();
    }

    setupEventListeners() {
        // Button event listeners
        document.getElementById('start-btn').addEventListener('click', () => {
            this.showModeSelect();
        });

        document.getElementById('single-player-btn').addEventListener('click', () => {
            this.startGame(GameMode.SINGLE_PLAYER);
        });

        document.getElementById('two-player-btn').addEventListener('click', () => {
            this.startGame(GameMode.TWO_PLAYER);
        });

        document.getElementById('back-to-title-btn').addEventListener('click', () => {
            this.showTitle();
        });

        document.getElementById('resume-btn').addEventListener('click', () => {
            this.resume();
        });

        document.getElementById('end-game-btn').addEventListener('click', () => {
            this.endGame();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restart();
        });

        document.getElementById('main-menu-btn').addEventListener('click', () => {
            this.showTitle();
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
    }

    resizeCanvas() {
        const container = document.getElementById('game-container');
        const containerRect = container.getBoundingClientRect();
        
        // Calculate scale to fit container while maintaining aspect ratio
        const scaleX = containerRect.width / SETTINGS.canvasWidth;
        const scaleY = containerRect.height / SETTINGS.canvasHeight;
        const scale = Math.min(scaleX, scaleY);
        
        this.canvas.style.width = `${SETTINGS.canvasWidth * scale}px`;
        this.canvas.style.height = `${SETTINGS.canvasHeight * scale}px`;
    }

    showOverlay(overlayId) {
        // Hide all overlays
        document.querySelectorAll('.overlay').forEach(overlay => {
            overlay.classList.remove('active');
        });
        
        // Show target overlay
        document.getElementById(overlayId).classList.add('active');
    }

    showTitle() {
        this.state = GameState.TITLE;
        this.showOverlay('title-overlay');
        document.getElementById('score-display').classList.remove('active');
    }

    showModeSelect() {
        this.state = GameState.MODE_SELECT;
        this.showOverlay('mode-overlay');
    }

    startGame(mode) {
        this.gameMode = mode;
        this.scores = [0, 0];
        
        // Create game objects
        this.leftPaddle = new Paddle(
            20, 
            SETTINGS.canvasHeight / 2 - SETTINGS.paddle.height / 2,
            SETTINGS.paddle.width,
            SETTINGS.paddle.height,
            SETTINGS.paddle.leftColor
        );
        
        this.rightPaddle = new Paddle(
            SETTINGS.canvasWidth - 20 - SETTINGS.paddle.width,
            SETTINGS.canvasHeight / 2 - SETTINGS.paddle.height / 2,
            SETTINGS.paddle.width,
            SETTINGS.paddle.height,
            SETTINGS.paddle.rightColor,
            mode === GameMode.SINGLE_PLAYER
        );
        
        this.ball = new Ball();
        
        // Start countdown
        this.startCountdown();
    }

    startCountdown() {
        this.state = GameState.COUNTDOWN;
        this.countdownTime = 3;
        this.showOverlay('countdown-overlay');
        
        const countdownInterval = setInterval(() => {
            this.countdownTime--;
            document.getElementById('countdown-text').textContent = this.countdownTime;
            
            if (this.countdownTime <= 1) {
                clearInterval(countdownInterval);
                this.startPlaying();
            }
        }, SETTINGS.countdownMs);
    }

    startPlaying() {
        this.state = GameState.PLAYING;
        // Hide all overlays when starting to play
        document.querySelectorAll('.overlay').forEach(overlay => {
            overlay.classList.remove('active');
        });
        document.getElementById('score-display').classList.add('active');
        this.updateScoreDisplay();
        
        // Serve the ball
        this.ball.serve();
    }

    pause() {
        if (this.state === GameState.PLAYING) {
            this.state = GameState.PAUSED;
            this.showOverlay('pause-overlay');
        }
    }

    resume() {
        if (this.state === GameState.PAUSED) {
            this.state = GameState.PLAYING;
            this.showOverlay('pause-overlay'); // Hide pause overlay
        }
    }

    endGame() {
        this.state = GameState.GAME_OVER;
        this.showOverlay('gameover-overlay');
        document.getElementById('score-display').classList.remove('active');
        
        // Update final score
        document.getElementById('final-score-text').textContent = `${this.scores[0]} - ${this.scores[1]}`;
    }

    restart() {
        this.startGame(this.gameMode);
    }

    updateScoreDisplay() {
        document.getElementById('player1-score').textContent = this.scores[0];
        document.getElementById('player2-score').textContent = this.scores[1];
    }

    handleScoring(scorer) {
        this.scores[scorer - 1]++;
        this.updateScoreDisplay();
        
        if (this.scores[scorer - 1] >= SETTINGS.winningScore) {
            this.endGame();
            return;
        }
        
        // Reset ball and serve immediately (no countdown)
        this.ball.reset();
        this.ball.serve();
    }

    update(deltaTime) {
        if (this.state !== GameState.PLAYING) return;
        
        // Handle input
        if (this.input.isKeyPressed('KeyW')) {
            this.leftPaddle.moveUp();
        }
        if (this.input.isKeyPressed('KeyS')) {
            this.leftPaddle.moveDown();
        }
        
        if (this.gameMode === GameMode.TWO_PLAYER) {
            if (this.input.isKeyPressed('ArrowUp')) {
                this.rightPaddle.moveUp();
            }
            if (this.input.isKeyPressed('ArrowDown')) {
                this.rightPaddle.moveDown();
            }
        }
        
        // Handle pause/escape
        if (this.input.isKeyPressed('Space')) {
            this.pause();
        }
        if (this.input.isKeyPressed('Escape')) {
            this.endGame();
        }
        
        // Update game objects
        this.leftPaddle.update(deltaTime, this.ball);
        this.rightPaddle.update(deltaTime, this.ball);
        this.ball.update(deltaTime);
        
        // Check collisions
        this.ball.checkWallCollision();
        this.ball.checkPaddleCollision(this.leftPaddle, this.rightPaddle);
        
        // Check scoring
        if (this.ball.isOutOfBounds()) {
            const scorer = this.ball.getScorer();
            if (scorer > 0) {
                this.handleScoring(scorer);
            }
        }
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, SETTINGS.canvasWidth, SETTINGS.canvasHeight);
        
        // Draw center line
        this.ctx.strokeStyle = '#333';
        this.ctx.setLineDash([5, 15]);
        this.ctx.beginPath();
        this.ctx.moveTo(SETTINGS.canvasWidth / 2, 0);
        this.ctx.lineTo(SETTINGS.canvasWidth / 2, SETTINGS.canvasHeight);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Draw game objects
        if (this.leftPaddle) this.leftPaddle.draw(this.ctx);
        if (this.rightPaddle) this.rightPaddle.draw(this.ctx);
        if (this.ball) this.ball.draw(this.ctx);
    }

    gameLoop(currentTime = 0) {
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// ============================================================================
// GAME INITIALIZATION
// ============================================================================

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the game
    window.game = new Game();
    
    // Add some helpful console info
    console.log('🎮 Pong Game Loaded!');
    console.log('Controls:');
    console.log('- W/S: Move left paddle');
    console.log('- Arrow Up/Down: Move right paddle (two-player mode)');
    console.log('- Space: Pause/Resume');
    console.log('- Escape: End game');
    console.log('- Touch left/right half of screen for mobile controls');
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Helper function to clamp values
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

// Helper function to check if two rectangles overlap
function rectOverlap(rect1, rect2) {
    return rect1.left < rect2.right &&
           rect1.right > rect2.left &&
           rect1.top < rect2.bottom &&
           rect1.bottom > rect2.top;
} 