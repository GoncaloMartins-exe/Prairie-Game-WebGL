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

**Prairie Survival** is an interactive 3D survival scene built with WebCGF. The scene represents a spring prairie landscape with an elevated terrain, dirt paths, dense grass and flower fields, scattered rocks, hay bales, a barn, and a controllable covered wagon.

The objective of the game is to keep the wagon driver alive for as long as possible. The wagon starts near the barn with an initial amount of health points. Health decreases over time, rocks damage the wagon on collision, and hay bales can be collected and delivered to the barn area to restore health.

The scene combines procedural modelling, hierarchical modelling, textured materials, shaders, animation, collision detection, and real-time interaction.

---

## How to Run

The project must be served through a local HTTP server because it uses JavaScript modules and external assets such as textures, shaders, and OBJ models.

### Requirements

- A modern browser with WebGL support.
- Python 3, Node.js, or any equivalent local HTTP server.

### Launch Instructions

From the repository root, run one of the following commands:

```bash
python3 -m http.server 8000
```

or, on systems where Python is invoked as `python`:

```bash
python -m http.server 8000
```

Then open the project page in the browser:

```text
http://localhost:8000/project/
```

---

## Keyboard Controls

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Start the game from the start screen; restart after game over |
| `W` | Accelerate forward |
| `S` | Reduce speed / brake |
| `A` | Steer left |
| `D` | Steer right |
| `P` | Pick up a nearby hay bale |
| `L` | Deliver hay bales when inside the barn delivery zone; otherwise drop one carried bale |
| `C` | Cycle camera modes, including the loose camera |
| `Y` | Toggle collision hitbox debug view |
| `R` | Restart the game |

---

## Implemented Features

### Environment

- Large sky dome with prairie sky texture.
- Cloud layer above the terrain.
- Sun and scene lighting setup.
- Heightmap-based terrain with subtle elevation.
- Dirt path texture mapped over the terrain.
- Horizon ring used to improve the distant prairie background.

### Prairie Details

- Dense procedural grass fields.
- Procedural flower patches with varied placement.
- Wind-like shader animation applied to grass and vegetation.
- Dead/drier field areas through terrain and ground texture variation.
- Scattered rocks distributed across the terrain.
- Reusable procedural rock presets to avoid generating every rock mesh independently.

### Wagon

- Hierarchical covered wagon model.
- Wooden wagon bed, cloth cover, wheels, front tongue, and horse/mule models.
- Animated wheel rotation based on wagon movement.
- Front steering behavior controlled by keyboard input.
- Multiple camera modes, including a restored loose camera mode.

### Barn and Delivery Area

- Barn model with textured wooden surfaces and roof.
- Circular hay delivery zone in front of the barn.
- Delivery zone visual feedback when the wagon is carrying hay and enters the area.
- Manual hay delivery through the `L` key.

### Gameplay

- Start screen and game-over screen.
- Health points that decrease over time during active gameplay.
- Rock collision damage using simplified circular hitboxes.
- Hay bale collection using proximity detection.
- Hay bale delivery to restore health.
- Hay bale respawning after pickup.
- Rocks remain static and do not respawn.
- Score based on survival time.
- Collision debug visualization.

### User Interface

- Top HUD with health display, health bar, carried hay count, delivered hay count, score, and recent damage/healing feedback.
- Lightweight minimap positioned at the top-left of the screen.
- Minimap displays the path map, wagon, barn, delivery zone, rocks, and active hay bales.
- DOM-based overlays and HUD elements are drawn above the WebGL canvas without adding extra WebGL draw calls.

### Shaders and Visual Effects

- Wind shader for grass and vegetation animation.
- Animated glowing arrow markers for hay bale location hints.
- Visual feedback effects for the delivery zone.
- Refined shader parameters for clearer gameplay readability.

### Optimization Work

- Reusable procedural rock presets.
- Flora batching to reduce draw calls while preserving dense grass and flower coverage.
- Shared shader resources for vegetation.
- Configurable world scaling and spawn boundaries.
- Lightweight DOM-based HUD, overlay, and minimap.

---

## Advanced / Bonus Features

The project includes the following advanced features:

- Procedural generation of rocks and scatter elements.
- Dense procedural vegetation placement.
- Wind-like vegetation shader.
- Glowing animated arrow shader for hay bale markers.
- Lightweight gameplay HUD and minimap overlay.
- Optimized reusable rock meshes generated once and reused across the scene.

---

## Known Issues and Limitations

- The scene is visually dense and may still be demanding on lower-end hardware, especially because of animated vegetation and imported OBJ models.
- Collision uses simplified circular proxies instead of exact mesh collision, which keeps gameplay stable but may not perfectly match every visual model.
- The minimap is an approximate top-down gameplay aid and does not render the 3D scene directly.
- If a large number of hay bales is carried, the HUD count remains accurate, while the visible cargo representation may be simplified to avoid excessive clipping inside the wagon.
- Final screenshot paths and student numbers still need to be completed before submission.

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

The initial versions of the scene, main models, gameplay ideas, and project structure were developed by the group. AI tools were used as support during later development stages to help refine and debug specific parts of the project.

AI assistance was used for:

- Suggestions and assistance with texture-pack selection and visual asset refinement.
- Help refining shader behavior and shader parameters, especially for the vegetation wind effect, delivery-zone feedback, and hay bale arrow markers.
- Assistance implementing and polishing the HUD, start overlay, game-over overlay, and minimap.
- Debugging gameplay behavior such as hay bale pickup, delivery, respawn logic, rock collisions, hitbox visualization, and map boundary issues.
- Refactoring parts of the codebase for clearer separation of concerns.
- Adding and improving professional code comments.

All generated or AI-assisted suggestions were reviewed, adapted, and integrated by the group. Final implementation decisions, testing, visual tuning, and submission preparation remained the responsibility of the group members.
