# Pong Game - HTML5 Canvas + Vanilla JavaScript

A faithful recreation of the classic Pong game to play with a friend or with an AI opponent, built using HTML5 Canvas and vanilla JavaScript (ES6).

## Features

- **Classic Pong gameplay** with authentic physics and scoring
- **Single Player mode** with intelligent AI opponent (3 difficulty levels)
- **Two Player mode** for local multiplayer
- **Touch controls** for mobile devices
- **Pause/Resume functionality** with auto-pause on window blur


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

## Customization

All game settings are easily configurable in the `SETTINGS` constant at the top of `game.js`:

- Paddle dimensions, speed, and colors
- Ball size, speed, and acceleration
- Winning score
- AI difficulty presets
- Countdown timing

## Open playpong.org to enjoy the game!
---

Enjoy the game! 🏓 
