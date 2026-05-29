# Prairie Survival — Computer Graphics Final Project

## Group Information

**Course:** Computer Graphics / Computação Gráfica — L.EIC, FEUP  
**Academic Year:** 2025/2026  
**Class Section:** TXX  
**Group:** GXX

| Name | Student Number |
| --- | --- |
| Gonçalo Martins | upXXXXXXXXX |
| Guilherme Sá | upXXXXXXXXX |
| Henrique Vilarinho | upXXXXXXXXX |

---

## Project Description

**Prairie Survival** is an interactive 3D survival scene developed with WebCGF. The scene represents a spring prairie landscape with a heightmapped terrain, dirt paths, dense grass and flower fields, a sky dome, rotating cloud layer, distant horizon, scattered rocks, collectible hay bales, a barn, and a controllable covered wagon.

The gameplay objective is to survive for as long as possible. The wagon starts near the barn with an initial amount of health points. Health decreases over time while the game is running. The player can collect hay bales across the prairie and deliver them to the barn delivery zone to restore health. Rocks act as obstacles and damage the wagon on collision.

The project combines explicit geometric modelling, hierarchical modelling, texture mapping, shaders, animation, keyboard interaction, collision detection, procedural placement, and DOM-based gameplay interface elements.

---

## How to Run

The project must be served through a local HTTP server because it uses JavaScript modules and external assets such as textures, shaders, and OBJ models.

### Requirements

- A modern browser with WebGL support.
- Python 3, Node.js, or another local HTTP server.

### Launch Instructions

From the repository root, run:

```bash
python3 -m http.server 8000
```

or, on systems where Python is invoked as `python`:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/project/
```

---

## Keyboard Controls

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Start the game from the start screen; restart after game over |
| `W` | Accelerate forward |
| `S` | Brake / reduce speed |
| `A` | Steer left |
| `D` | Steer right |
| `P` | Pick up a nearby hay bale |
| `L` | Deliver carried hay bales inside the delivery zone; drop one carried bale outside the zone |
| `C` | Cycle camera modes, including the loose camera |
| `Y` | Toggle collision hitbox debug view |
| `R` | Restart the game |

---

## Main Implemented Features

### World and Environment

- Large inward-facing sky dome using a custom sky shader.
- Rotating transparent cloud layer above the prairie.
- Animated cloud shader with multiple moving UV layers for soft cloud motion.
- Horizon ring around the map to improve the distant landscape background.
- Directional sun-like light setup with warm diffuse lighting and ambient fill.
- Heightmapped terrain with subtle prairie elevation.
- Ground texture blended with the authored path map through the terrain shader.
- Safe world-layout helper used to keep terrain size, map scale, barn position, delivery zone, wagon start, spawning, and minimap coordinates consistent.

### Terrain, Grass, and Flowers

- Dense grass field generated procedurally from repeated billboard blades.
- Pink and white flower fields generated using the same batched vegetation system with different textures and parameters.
- Wind-like vegetation shader that displaces grass and flower billboards over time.
- Vegetation height placement based on the terrain heightmap.
- Distance culling for far vegetation chunks.
- Flora batching to reduce draw calls while preserving dense local grass and flower coverage.
- Edge clipping to prevent vegetation billboards from floating outside the scaled terrain.

### Barn and Delivery Area

- Textured barn with wooden body, roof, trims, door, windows, sign, stable, and surrounding props.
- Barn props including hay stacks, crates, barrels, water trough, lanterns, roof vent, weather vane, front ramp, and wagon tracks.
- Circular delivery zone placed in front of the barn.
- Delivery zone ring, dirt patch, stones, posts, and transparent aura.
- Delivery zone shader with animated vertical bands and color change between idle and ready states.
- Green delivery feedback effect after successful hay delivery.

### Covered Wagon

- Hierarchical covered wagon model with body, wooden bed, side walls, canvas cover, axles, front tongue, wheels, and horses.
- Four textured wheels with rotating animation based on wagon speed.
- Front steering assembly that rotates with the steering angle.
- Front tongue/horse assembly connected to the steering behavior.
- Imported OBJ horse/mule animation frames.
- Animated horse frame cycling while the wagon moves.
- Terrain-following wagon movement with height sampling and pitch approximation.
- Multiple camera modes: follow camera, orbit camera, fixed camera, and loose camera.

### Gameplay

- Start overlay before gameplay begins.
- Game-over overlay with final score and delivered bale count.
- Health points decrease over time while the game is running.
- Survival score based on elapsed gameplay time.
- Rocks damage the wagon on collision.
- Rock collision uses simplified circular hitboxes for stable gameplay.
- Barn collision uses box hitboxes.
- Wagon collision uses front and rear circular proxies.
- Hay bales spawn across the terrain and can appear both on and off paths.
- Hay bales can be collected with `P` when the wagon is close enough.
- Carried hay bales are tracked by the wagon and shown in the HUD.
- Hay bales can be delivered with `L` inside the delivery zone to restore health.
- Hay bales can be dropped with `L` outside the delivery zone.
- Hay bales respawn after pickup, while rocks remain static until reset.
- Collision debug visualization with radius rings and barn hitboxes.

### Gameplay Interface

- DOM-based top HUD rendered above the WebGL canvas.
- Health bar and numeric HP display.
- Carried hay bale count with hay icon.
- Delivered bale count.
- Score/time display.
- Temporary damage and healing feedback chips.
- Lightweight DOM/canvas minimap at the top-left of the screen.
- Minimap displays the path map, wagon direction, barn, delivery zone, rocks, and active hay bales.
- DOM overlays and minimap do not add WebGL draw calls.

### Procedural and Optimization Work

- Procedural rock placement across the map.
- Rocks can spawn both on and off paths.
- Rock meshes are generated from a small reusable preset bank and reused by all placed rocks.
- Each rock varies by position, scale, height, rotation, texture, and preset seed.
- Hay and rock placement uses terrain-aware spacing checks to avoid unfair overlaps near the barn, wagon start, or other objects.
- Dense vegetation keeps the intended look but is batched into larger GPU meshes.
- Shared vegetation shader resources reduce duplicate texture and shader setup.
- Configurable world scale reduces the overall map footprint while keeping authored layout positions consistent.

---

## Shaders and Animated Effects

| Shader / Effect | Files | Purpose |
| --- | --- | --- |
| Sky shader | `assets/shaders/sky.vert`, `assets/shaders/sky.frag` | Produces the sky dome color gradient. |
| Cloud shader | `assets/shaders/cloud.vert`, `assets/shaders/cloud.frag` | Animates layered cloud texture coordinates while the cloud dome also rotates slowly. |
| Terrain shader | `assets/shaders/elevation.vert`, `assets/shaders/elevation.frag` | Applies terrain/path texturing and ground visual blending. |
| Vegetation wind shader | `assets/shaders/grassTexture.vert`, `assets/shaders/grassTexture.frag` | Displaces grass and flower billboards over time to simulate wind. |
| Delivery aura shader | `assets/shaders/deliveryAura.vert`, `assets/shaders/deliveryAura.frag` | Creates the animated transparent delivery-zone aura and delivery feedback. |
| Arrow glow shader | `assets/shaders/arrowGlow.vert`, `assets/shaders/arrowGlow.frag` | Creates the glowing blue hay-bale marker arrows. |

---

## Advanced / Bonus Features

The project includes the following advanced features:

- Procedural generation and placement of rocks and collectable hay bales.
- Reusable procedural rock mesh presets generated once and reused across the scene.
- Dense procedural vegetation placement.
- Wind-like shader animation over grass and flowers.
- Animated cloud layer with shader-based texture drift and geometric rotation.
- Animated glowing arrow shader for hay bale markers.
- Animated delivery-zone shader feedback.
- Lightweight HUD, start overlay, game-over overlay, and minimap.
- Flora batching and culling for performance.
- Multiple camera modes, including loose camera.

---

## Known Issues and Limitations

- The scene is visually dense and may still be demanding on lower-end hardware, especially because of dense animated vegetation and imported OBJ horse models.
- Collision uses simplified gameplay proxies rather than exact mesh collision. This improves stability but can differ slightly from the visual mesh boundaries.
- The minimap is an approximate 2D gameplay aid. It reuses the path map and entity positions, but it is not a second 3D render.
- Carrying many hay bales is supported by gameplay logic and the HUD, but the visible wagon cargo is simplified to avoid excessive clipping inside the wagon.
- Final screenshot links and class/group identifiers still need to be completed before submission.

---

## Screenshots

> Replace the placeholders below with the final submitted images or repository-relative links.

### Screenshot 1 — Overall Scene Overview

![Overall scene overview](screenshots/project-tXXgXX-1.png)

### Screenshot 2 — Flowers, Rocks, and Floor Detail

![Flowers, rocks, and floor detail](screenshots/project-tXXgXX-2.png)

### Screenshot 3 — Wagon Close-up

![Wagon close-up](screenshots/project-tXXgXX-3.png)

### Screenshot 4 — Shader Animation

![Shader animation](screenshots/project-tXXgXX-4.gif)

### Screenshot 5 — Gameplay / Delivery / Interface

![Gameplay and interface](screenshots/project-tXXgXX-5.png)

---

## AI Use Declaration

The initial versions of the scene, main models, gameplay ideas, and project structure were developed by the group. AI tools were used as support during later development stages to help refine, debug, and document specific parts of the project.

AI assistance was used for:

- Suggestions and assistance with texture-pack selection and visual asset refinement.
- Help refining shader behavior and shader parameters, especially for vegetation wind, cloud motion, delivery-zone feedback, and hay bale arrow markers.
- Assistance implementing and polishing the HUD, start overlay, game-over overlay, and minimap.
- Debugging gameplay behavior such as hay bale pickup, hay delivery, hay respawn logic, rock collisions, hitbox visualization, and map-boundary consistency.
- Refactoring parts of the codebase for clearer separation of concerns.
- Removing unused placeholder code and improving professional code comments.

All generated or AI-assisted suggestions were reviewed, adapted, and integrated by the group. Final implementation decisions, testing, visual tuning, and submission preparation remained the responsibility of the group members.
