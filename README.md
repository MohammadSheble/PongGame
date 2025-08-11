# Pong Game - HTML5 Canvas + Vanilla JavaScript

A faithful recreation of the classic Pong game with AI opponent, built using HTML5 Canvas and vanilla JavaScript (ES6).

## Features

- **Classic Pong gameplay** with authentic physics and scoring
- **Single Player mode** with intelligent AI opponent (3 difficulty levels)
- **Two Player mode** for local multiplayer
- **Responsive design** that scales to fit any screen while maintaining 16:9 aspect ratio
- **Touch controls** for mobile devices
- **Pause/Resume functionality** with auto-pause on window blur
- **Beautiful retro aesthetic** matching classic arcade games

## How to Run

### Option 1: Local Development
1. Simply open `index.html` in your web browser
2. The game will load immediately - no build tools required!

### Option 2: Local Server (Recommended)
For the best experience, serve the files using a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (if you have npx)
npx serve .

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### Option 3: Deploy to Web
The game is ready for deployment to:
- GitHub Pages
- Vercel
- Netlify
- Any static hosting service

## Controls

### Keyboard
- **W/S**: Move left paddle up/down
- **Arrow Up/Down**: Move right paddle up/down (two-player mode)
- **Space**: Pause/Resume game
- **Escape**: End game and return to title

### Touch (Mobile)
- **Left half of screen**: Control left paddle
- **Right half of screen**: Control right paddle (two-player mode)
- **Tap top half**: Move paddle up
- **Tap bottom half**: Move paddle down

## Game Modes

1. **Single Player (vs AI)**: Play against an intelligent AI opponent
   - AI difficulty can be adjusted in the `SETTINGS.ai.difficulty` constant
   - AI has realistic reaction times and makes occasional mistakes

2. **Two Player**: Local multiplayer for two players
   - Player 1: W/S keys
   - Player 2: Arrow Up/Down keys

## Game Rules

- First player to reach 7 points wins
- Ball bounces off paddles and walls
- Ball speed increases slightly with each paddle hit
- Ball angle depends on where it hits the paddle
- Scoring occurs when ball passes a paddle

## Technical Details

- **Canvas Size**: 960×540 (16:9 aspect ratio)
- **Rendering**: HTML5 Canvas with requestAnimationFrame
- **Physics**: Real-time collision detection and response
- **AI**: Predictive ball tracking with configurable difficulty
- **Responsive**: Automatically scales to fit any screen size
- **No Dependencies**: Pure vanilla JavaScript, HTML, and CSS

## Customization

All game settings are easily configurable in the `SETTINGS` constant at the top of `game.js`:

- Paddle dimensions, speed, and colors
- Ball size, speed, and acceleration
- Winning score
- AI difficulty presets
- Countdown timing

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (with touch support)

## License

This project is open source and available under the MIT License.

---

Enjoy the game! 🏓 