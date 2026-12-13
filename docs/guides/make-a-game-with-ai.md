---
title: "Make a Game with AI"
description: "A practical loop for turning a written brief into a playable build, with checkpoints, screenshots and physics that feel right."
date: 2026-12-13
author: "OpenMind Foundation"
hero: "/images/guides/make-a-game-with-ai/featured.webp"
heroAlt: "A dark studio desk with a widescreen monitor showing a real-time 3D game engine viewport and a laptop showing a code editor."
---

# Make a Game with AI

![A photo-realistic studio desk with a widescreen monitor showing a game engine viewport and a laptop showing a code editor](/images/guides/make-a-game-with-ai/featured.webp)

AI can write a game. It cannot tell whether the game is any good.

That gap is the whole job. A model will happily produce a thousand lines of plausible code, wire up a scene, and announce success while the player is stuck inside a wall. The useful skill is not prompting harder; it is building a loop where the engine, the screenshots and the tests can disagree with the model.

This guide is that loop. It covers the prompts that produce a playable slice rather than a demo, the harness that keeps an agent honest, practical bridges into Blender, Godot and Unreal, and the physics and feel that separate a prototype from something someone wants to play.

## The loop that works

1. Write a short technical brief with one core loop, fixed units and a definition of done.
2. Put the rules and commands in a project file the agent reads every time.
3. Make the agent work in small, reversible steps with a Git checkpoint after each one.
4. Run automated checks and capture a screenshot. Read the output, not the summary.
5. Look at the frame yourself, then ask for one specific change.
6. Repeat until the slice is playable, then tag it and stop.

Six steps, no magic. The rest of this guide is the detail.

## 1. Write prompts like a technical brief

A game prompt fails in the same places a bad ticket fails: nobody agreed what "done" means, the units are ambiguous, and the acceptance test is "it works".

### Start with a vertical slice

A vertical slice is one complete path through the game. One mechanic, one space, one win condition, one failure condition. Not a menu, not a save system, not five enemy types.

For a first slice, choose a sentence like: "The player moves a character around one room, collects three objects, and leaves through a door that opens when all three are collected." That is testable. "Make a fun platformer" is not.

Write down what is explicitly out of scope. Agents are optimistic; a short "do not build" list saves hours:

- No inventory, crafting, levelling or shop.
- No menus beyond a pause overlay.
- No save system unless the slice is about saving.
- No generated textures until the mechanics work.

### Pin down units and scale

Every engine has a default, and they disagree. State the numbers in the prompt and repeat them in the rules file.

- Player height: 1.8 metres (180 cm in Unreal).
- Door height: 2.1 metres; doorway width: 1 metre.
- Room: 8 by 6 metres, ceiling at 3 metres.
- Gravity: 9.81 metres per second squared, or 980 cm/s² in Unreal.
- Movement speed: 4.5 m/s walk, 7 m/s run.
- Jump height: 1.1 metres, measured from the feet.
- Camera field of view: 70 degrees, near plane 0.1, far plane 200.
- Fixed physics step: 60 Hz.

Units are not pedantry. A 1.8-metre capsule in a scene authored in centimetres will fall through the floor or float a hundred metres above it, and the agent will call that a camera bug.

### State the coordinate convention

Name the axes once and hold everyone to them:

- Blender: Z up, front view looks along −Y. Export to glTF as Y up, −Z forward.
- Godot: Y up, −Z forward, metres.
- Unreal: Z up, X forward, left-handed, centimetres.
- glTF: Y up, −Z forward, metres.

Then say what that means for the code: "In this Godot project, forward is −Z. The player's facing vector must use −Z. Do not use +Z forward." An agent that mixes conventions will produce a character that walks backwards, and every later animation inherits the mistake.

If the asset pipeline crosses engines, add one sentence about scale: "Blender exports at 1 unit = 1 metre; Unreal imports at 100× to convert metres to centimetres." Write it down before the first import.

### Ask for proof, not assurances

The model's most expensive habit is saying "the implementation is complete" without running anything. Make evidence part of the task:

- Run the project in the engine, not just the tests.
- Print the player's position, velocity and grounded state every second for ten seconds.
- Capture a screenshot at 1280×720 and at 390×844.
- Show the last 30 lines of the engine log.
- List every file changed.
- If a check fails, stop and report the failure; do not work around it silently.

A prompt can demand this in one paragraph. A rules file makes it the default.

### A prompt you can reuse

This is deliberately plain. Copy it, change the slice, keep the structure.

```text
Build a playable vertical slice in Godot 4 (or Unreal 5 / a browser engine).

Core loop
- One room, 8 x 6 m, ceiling 3 m.
- The player walks and jumps, collects three glowing cubes, and exits through a door.
- The door opens only when all three cubes are collected.
- A HUD shows "Cubes 0/3" and a short prompt when the door opens.

Fixed numbers
- Player capsule: 1.8 m tall, 0.6 m diameter. Feet at the capsule base.
- Walk 4.5 m/s, run 7 m/s, jump 1.1 m from the feet.
- Gravity 9.81 m/s². Fixed physics step 60 Hz.
- Camera: third person, 70° FOV, 4 m behind, 2 m above, smooth follow.
- World axes: Y up, -Z forward. Use metres everywhere.

Scope
- No menus, save system, inventory, shop or generated textures.
- Use engine primitives and one flat material per object.
- Keep the project runnable with one command.

Definition of done
- The project launches and the player can complete the loop.
- A headless check asserts: player starts grounded; jump apex is 1.1 m ± 0.1; collecting three cubes opens the door; the exit triggers a win state.
- Commit after each passing check.
- Capture one screenshot at 1280x720 and one at 390x844. Show me the paths.
- Report the exact commands you ran and the last 30 lines of output.
```

Notice what is absent: adjectives. "Fun", "polished" and "AAA" are review notes, not instructions. Replace them with mechanics, numbers and checks.

## 2. Build the agent harness

The harness is the difference between a demo that happened once and a project that survives a week of changes. It has five parts.

### Rules the agent cannot ignore

Put a short `AGENTS.md` (or `CLAUDE.md`) at the repository root. Keep it under a page. It should contain:

- The one command to run the game, and the one command to test it.
- The engine version and renderer.
- Units, axes and the fixed timestep.
- The file map: where scenes, scripts, assets and generated files live.
- The definition of done for the current slice.
- The rule that the agent must show command output and screenshots.
- The rule that generated assets are never hand-edited.

The file is read at the start of every session, so it is the cheapest place to prevent the same mistake twice.

### Git checkpoints

Agents are confident editors. Git is how you disagree safely.

- Create a branch per slice: `git switch -c slice/collect-and-exit`.
- Ask for a commit at every green check, not at the end: `checkpoint: player movement and grounded state`.
- Tag the first playable build: `git tag playable-01`.
- Never let the agent rewrite history or force-push.
- If a change goes sideways, reset to the last checkpoint and restate the failing check.

A clean checkpoint makes the next prompt smaller: "The last commit passes movement. Add pickup collision only; do not touch the player controller."

### MCP and CLI bridges

Most engines expose two doors: an MCP server for interactive control and a command-line interface for repeatable work. Use both.

- Blender: [BlenderMCP](https://github.com/ahujasid/blender-mcp) connects an agent to a running Blender session for scene inspection and scripting. For repeatable exports, the command line is more reliable: `blender -b scene.blend -P scripts/export_glb.py`.
- Godot: [Godot MCP](https://github.com/Coding-Solo/godot-mcp) and the engine's own CLI. Headless runs are the backbone of the test loop: `godot --headless --path . --script res://tests/smoke.gd`.
- Unreal: editor Python through an [Unreal MCP](https://github.com/chongdashu/unreal-mcp) server for placement and inspection, plus commandlets and automation tests for the deterministic checks.
- Browser builds: [Playwright](https://playwright.dev/) for clicking, typing, screenshotting and reading console errors.

Use MCP when the task needs to look at a live scene. Use the CLI when the task needs to prove something. If an MCP server is flaky, fall back to the CLI rather than letting the agent improvise a GUI workflow it cannot verify.

### Automated checks

Write four kinds of check, and keep them fast:

1. **Import checks.** Every asset loads, has the expected dimensions, and has no missing materials. A five-line script that runs on every import catches more than a long review.
2. **Scene checks.** The main scene loads headless, the player exists, the spawn point is above the floor, and no required node is null.
3. **Behaviour checks.** Simulate the core loop: move, jump, collect three objects, assert the door opens, trigger the exit. Assert numbers, not vibes.
4. **Presentation checks.** Capture frames at desktop and phone sizes; check that the HUD is inside the safe area, text is readable, and nothing overflows.

For a Godot smoke test, a scene script can act as the runner:

```gdscript
# res://tests/smoke.gd
extends SceneTree

func _initialize() -> void:
    var scene := load("res://main.tscn").instantiate()
    root.add_child(scene)
    await process_frame
    var player := scene.get_node("Player")
    assert(player.global_position.y > 0.0, "player spawned below the floor")
    print("SMOKE OK player=", player.global_position)
    quit(0)
```

Run it with `godot --headless --path . --script res://tests/smoke.gd`. A non-zero exit code is the signal. The printed line is the evidence.

### Look at the thing

A passing test can still produce a grey box in a grey room. Capture the frame and inspect it:

- In Godot, wait for the frame, take the viewport texture, and save a PNG.
- In Unreal, use the console screenshot command or Movie Render Queue for a clean frame.
- In a browser build, use Playwright to screenshot the canvas at 1280×720 and 390×844.
- Ask the agent for the file path and a one-sentence description of what changed.
- Compare against the previous frame. A regression is often visual before it is numerical.

![A photo-realistic close-up of a dark 3D modelling viewport with a sculpted head and wireframe overlay on a calibrated monitor](/images/guides/make-a-game-with-ai/harness-blender.webp)

## 3. Hook up Blender, Godot and Unreal

### Blender: get the asset out cleanly

Blender is where scale and orientation go wrong. Fix them at the source.

1. Set the scene unit scale to metres and the unit system to metric.
2. Apply scale and rotation before export. A mesh with a scale of 0.01 will import at the wrong size in every engine.
3. Put the origin where the game needs it: at the feet for characters, at the base for props.
4. Name assets predictably: `SM_` for static meshes, `SK_` for skeletal meshes, `UCX_` for Unreal collision hulls.
5. Export glTF binary (`.glb`) with +Y up and −Z forward. Check the exporter summary, not just the file existence.
6. Validate with a script: dimensions within tolerance, no negative scale, materials assigned, triangle count under budget.

Blender's [command-line arguments](https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html) make the export repeatable:

```bash
blender -b assets/hero.blend -P scripts/validate_asset.py
blender -b assets/hero.blend -P scripts/export_glb.py
```

An MCP bridge is useful for "look at this mesh and fix the origin" conversations. The validation script is what makes the fix stick. The video at the end of this guide shows a full Blender-to-Godot loop with MCP in practice.

### Godot: fast loop, honest headless runs

Godot is the quickest engine for this loop: small project files, readable scenes, and a CLI that behaves.

1. Keep `project.godot` in version control and set the physics tick explicitly (`physics/common/physics_ticks_per_second=60`).
2. Define input actions in the project settings, not scattered across scripts.
3. Build one `main.tscn` with a player, a test room and the collectibles.
4. Run headless on every change: `godot --headless --path . --script res://tests/smoke.gd`.
5. Capture a frame from the running game and save it to a known path.
6. Export to the web or desktop only after the slice passes.

Godot's [command-line tutorial](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html) covers the flags. The important habit is that the same command runs locally and in the agent's loop.

### Unreal: plan for heavier steps

Unreal is slower to iterate, so make each step count.

1. Set the project to centimetres and keep it there. Import metres-based assets at 100×.
2. Use editor Python for repeatable placement: import the mesh, set the material, place the actor, save the level.
3. Use commandlets and automation tests for the checks: `UnrealEditor-Cmd Project.uproject -run=pythonscript -script="scripts/build_slice.py"`.
4. Run automation headless where possible: `-ExecCmds="Automation RunTests Project; Quit" -unattended -nullrhi`.
5. Use Live Coding for C++ edits, but restart the editor after structural changes.
6. Capture a high-resolution screenshot from the console and inspect the actual frame.

Unreal's [documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine) and [automation test framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/automation-test-framework-in-unreal-engine) are the references to keep open. Budget for longer check cycles and checkpoint before every large editor script.

### Engine cheat sheet

| | Blender | Godot | Unreal |
| --- | --- | --- | --- |
| Up axis | Z | Y | Z |
| Forward | −Y (front view) | −Z | +X |
| Handedness | Right | Right | Left |
| Unit | Metre | Metre | Centimetre |
| Physics tick | n/a | 60 Hz default | 60 Hz default |
| Headless check | `blender -b -P` | `godot --headless` | `UnrealEditor-Cmd -run=...` |
| Best agent bridge | MCP + Python | MCP + CLI | MCP + editor Python |

## 4. Real-time physics and visual feel

### Fixed timestep or nothing feels right

Physics that runs on the render frame is physics that changes with the graphics card. Use a fixed step and interpolate:

```text
accumulator += min(frame_delta, 0.25)
while accumulator >= step:
    simulate(step)
    accumulator -= step
render(interpolate(previous_state, current_state, accumulator / step))
```

Sixty hertz is a good default. If fast objects tunnel through walls, enable continuous collision detection or substep the physics, not the whole game. Keep gravity in metres per second squared and document the conversion once; Unreal's −980 cm/s² is the same number in different clothes.

Test the numbers, not the feeling: drop a cube from two metres and assert it settles at half its height above the floor. Jump and assert the apex. Walk into a wall and assert the player does not pass through it. These checks catch the bugs that make a game feel broken before anyone can describe why.

### Camera and input feel

Feel is mostly latency and forgiveness.

- Buffer the jump input for 100–150 ms so a press just before landing still works.
- Allow a short coyote time after leaving a ledge.
- Smooth the camera position, not the player's physics.
- Keep the camera FOV stable; changing it during movement reads as a lurch.
- Add a small landing dip or hit-stop, then take it out if it fights the camera.
- Test with a keyboard and a gamepad; dead zones and inversion belong in settings, not in code comments.

### Study a hard case: the black hole

The [Black Hole Simulator on Edinburgh Design Studio](https://edinburghdesignstudio.com) is a useful reference because it makes the relationship between physics and feel visible: a glowing accretion disk, gravitational lensing, and a camera that has to stay legible while the scene bends around it.

When you build something like it, separate the three problems:

- **The simulation.** Orbital velocity, disk temperature and light bending are numbers. Pick a model you can explain, even if it is simplified.
- **The render.** Screen-space distortion or a raymarched path for lensing; a half-resolution pass with temporal accumulation is often enough. Keep the effect away from the HUD.
- **The feel.** The camera orbit should be slow and predictable. Bloom should suggest brightness, not smear the frame. A still frame should read before anything moves.

Profile the frame, not the intention. A lensing effect that costs 8 ms is a different design decision from one that costs 1 ms. Measure both.

![A photo-realistic widescreen monitor in a dark studio showing a black hole simulation with a glowing accretion disk and a game engine scene hierarchy panel](/images/guides/make-a-game-with-ai/engines-black-hole.webp)

## 5. Ship the slice and learn from it

A slice is finished when someone else can play it without you narrating.

- Build the target you actually need: web, desktop or a packaged engine build.
- Test on the weakest machine you can find, with the frame-time graph visible.
- Check the first thirty seconds: can a new player move, understand the goal and recover from a mistake?
- Add the smallest settings that respect people: volume, fullscreen, remappable controls, subtitles, reduced motion, UI scale.
- Write a five-task playtest script and watch someone who has not seen the game follow it.
- Fix the first thing that confuses them. Ignore the second until the first is fixed.

Then tag it, write down what the next slice is, and start again. The harness is what makes the second slice cheaper than the first.

## Where to go next

- Start with the free first hour in the [learning hub](/learn).
- Find a model, engine plugin or asset tool in the [AI tool directory](/tools).
- Bring a group to an in-person session on the [workshops page](/workshops).
- Ask about a session for your school, library or team on the [booking page](/book).

## Resources

- [Model Context Protocol](https://modelcontextprotocol.io/) — the standard behind most engine and tool bridges.
- [BlenderMCP](https://github.com/ahujasid/blender-mcp) and the [Blender CLI manual](https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html).
- [Godot MCP](https://github.com/Coding-Solo/godot-mcp) and the [Godot command-line tutorial](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html).
- [Unreal MCP](https://github.com/chongdashu/unreal-mcp), the [Unreal documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine) and the [automation test framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/automation-test-framework-in-unreal-engine).
- [glTF](https://www.khronos.org/gltf/) — the interchange format that keeps Blender, Godot and Unreal honest.
- [Playwright](https://playwright.dev/) — screenshots and interaction checks for browser builds.
- [Black Hole Simulator, Edinburgh Design Studio](https://edinburghdesignstudio.com).

<div style="max-width: 720px;">
  <iframe
    src="https://www.youtube.com/embed/QkckeI0tITg"
    title="Claude Fable 5 Makes FULL GAME Using Godot MCP and Blender MCP"
    width="100%"
    style="aspect-ratio: 16 / 9; width: 100%; height: auto; border: 0;"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowfullscreen
  ></iframe>
</div>

Prefer to watch first? [Watch Claude Fable 5 build a full game with Godot MCP and Blender MCP on YouTube](https://www.youtube.com/watch?v=QkckeI0tITg).
