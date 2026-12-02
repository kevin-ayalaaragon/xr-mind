# XR Mind

A browser-based holographic display prototype. Each scene renders in real time to four rotated views, laid out for a four-sided Pepper's ghost pyramid set on a screen, so the reflections combine into a floating 3D image. The pyramid stands in for a true holographic display while the content and interaction are developed.

Built with React Three Fiber, Three.js (WebGL), and Vite.

## Scenes

Seven interactive scenes, each with a tap action:

| Scene | Interaction |
|---|---|
| XR Mind | Tap to morph a procedurally generated neural-network graph into an exploded view of six XR hardware subsystems (display, sensors, compute, camera, battery, IMU) |
| Astrophage | Tap to pulse |
| Arc Reactor | Tap to surge |
| Nano Suit | Tap to reassemble the particle swarm into a suit |
| Rocky | Tap to shatter |
| Charmander | Tap to ignite |
| Shrine | Tap to fill the sky with embers |

The character scenes are fan art; the characters belong to their respective owners.

## How it works

- **Four-view layout** (`src/PeppersGhost.jsx`): one scene is mounted in four React Three Fiber canvases arranged in a 2x2 grid and rotated 0°, 180°, 90°, and -90°, one per pyramid face.
- **Synchronized views**: each canvas mounts its own copy of the scene, so particle data comes from a seeded generator (`src/seededRandom.js`) and the XR Mind graph is generated once per load. All four faces show the same thing.
- **Particle systems**: the ember, shatter, swarm, and orb effects update per-particle position, size, color, and opacity every frame in `useFrame`.
- **Frame-rate-independent motion**: the XR Mind exploded-view transition uses `THREE.MathUtils.damp` with the frame delta, so it runs at the same speed on any display.
- **Input**: click or tap for the scene action, arrow keys or a horizontal swipe to change scenes, and a fullscreen mode for the display device.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

Open the dev server URL, enter from the title screen, and use **Fullscreen** before placing the pyramid on the screen.

## Status

A first prototype. Each view is a separate WebGL context, it targets a flat screen under a reflective pyramid rather than a headset, and it does not use WebXR.
