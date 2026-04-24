# LERP and Tweening Canvas Demo

An interactive React component that demonstrates Linear Interpolation (LERP) and tweening with HTML5 Canvas.

## Features

- **4-Phase State Machine**: Setup → Drawing A → Drawing B → Tweening
- **Interactive Canvas Drawing**: Click to place vertices for two polylines
- **Smooth Animation**: Animate interpolation between polylines using requestAnimationFrame
- **Manual Control**: Use arrow keys to manually adjust interpolation parameter (t)
- **Minimal Design**: Clean, white interface with neutral colors
- **Responsive**: Adapts to different screen sizes

## Project Structure

```
src/
├── components/
│   ├── LerpTweeningDemo.jsx          # Main component
│   └── LerpTweeningDemo.module.css   # Component styles
├── utils/
│   ├── lerpHelper.js                 # LERP and canvas drawing utilities
│   └── constants.js                  # Configuration constants
├── styles/
│   └── globals.css                   # Global styles
├── App.jsx                           # Root component
└── index.jsx                         # Entry point

public/
└── index.html                        # HTML template

package.json
vite.config.js
```

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Opens the app in browser at http://localhost:3000

## Build

```bash
npm run build
```

Generates optimized production build in `dist/` folder.

## How to Use

1. **Setup Phase**: Enter the number of vertices (2-10) for each polyline
2. **Drawing A Phase**: Click on canvas to place vertices for the first polyline (blue)
3. **Drawing B Phase**: Click on canvas to place vertices for the second polyline (red)
4. **Tweening Phase**:
   - Press "Toggle Animation" to animate interpolation from 0→1→0
   - Use Left/Right arrow keys to manually adjust the interpolation value (t)
   - Green polyline shows the interpolated result

## Technical Details

- **Framework**: React 18 with Hooks
- **Build Tool**: Vite
- **Styling**: CSS Modules
- **Fonts**: Poppins (400, 500) and Montserrat (600, 700) from Google Fonts
- **Canvas Rendering**: HTML5 Canvas API with requestAnimationFrame for smooth animation
