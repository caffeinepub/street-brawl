# Street Brawl

## Current State
New project. Empty Motoko backend and scaffolded React frontend.

## Requested Changes (Diff)

### Add
- A 2D canvas-based fighting game with two characters (Player vs CPU)
- Health bars for both fighters at the top of the screen
- Player character controlled by keyboard (WASD + attack keys)
- CPU opponent with basic AI
- Punch, kick, jump, block mechanics
- Win/lose state detection when health reaches 0
- Round timer
- Game states: menu, fighting, round over, game over
- Simple stage background
- Basic animations (idle, walk, attack, hit, block)

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan
1. No backend needed -- pure frontend game
2. Build game loop using Canvas API + requestAnimationFrame
3. Fighter class with position, velocity, health, state
4. Keyboard input handler for P1, basic AI for P2
5. Collision detection for hit boxes
6. HUD overlay: health bars, timer, round info
7. Game state machine: menu → fighting → roundEnd → gameOver
8. Landing page wrapping the game canvas
