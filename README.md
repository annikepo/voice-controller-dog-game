Markdown
# 3D Interactive Shiba Inu

An interactive web app featuring an animated 3D Shiba Inu model built with `<model-viewer>`, complete with button controls, keyboard shortcuts, voice commands, and sound effects.

## Features

- **3D Model & Animations:** Powered by `<model-viewer>` using a rigged glTF/GLB Shiba Inu model.
- **Multiple Control Modes:** Trigger actions via on-screen buttons, keyboard shortcuts (`1`–`8`), or voice commands.
- **Hold-Pose Support:** Actions like `Sit` and `Death` freeze cleanly on their final frame until another command is given.
- **Sound Effects:** Custom MP3 audio playback with automatic looping for continuous actions (`Walk`, `Gallop`, `Eating`, `Attack`).
- **Mic Volume Fallback:** Automatically switches to microphone volume-level controls in browsers that block cloud speech recognition (such as Brave or Firefox).

## Controls

| Action | Key | Description |
| :--- | :--- | :--- |
| **Stop** | `1` | Returns to `Idle` and stops looping sounds |
| **Small-jump** | `2` | Plays `Gallop` animation with sound |
| **Big-Jump** | `3` / `Space` | Plays `Gallop_Jump` once and returns to `Idle` |
| **Sit** | `4` | Plays resting pose (`Idle_2_HeadLow`) and holds it |
| **Attack** | `5` | Plays `Attack` animation with barking sound & bubble |
| **Eating** | `6` | Plays looping `Eating` animation with crunching sound |
| **Walk** | `7` | Plays looping `Walk` animation with footsteps |
| **Death** | `8` | Plays `Death` animation and holds the final frame |

## Project Structure

```text
Voice-controller-dog-game/
├── assets/
│   └── puppy.glb
├── scripts/
│   ├── animation.js
│   ├── dogController.js
│   ├── main.js
│   └── puppy.js
├── sounds/
│   ├── bark.mp3
│   ├── death.mp3
│   ├── eat.mp3
│   ├── gallop.mp3
│   ├── jump.mp3
│   ├── sit.mp3
│   └── walk.mp3
├── styles/
│   └── index.css
├── index.html
└── README.md
```

## How to Try It Out

Because browsers block local 3D models (`.glb` files) when opened directly, run it using a local server:
1. Clone this repository:
   ```bash
   git clone https://github.com/annikepo/voice-controller-dog-game.git
   cd https://github.com/annikepo/voice-controller-dog-game.git