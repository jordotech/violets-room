# Violet’s Room

[Explore the room](https://jordotech.github.io/violets-room/) · [See the poster](https://jordotech.github.io/violets-room/#poster) · [Four-color print](https://jordotech.github.io/violets-room/#kitty) · [Sloth garland](https://jordotech.github.io/violets-room/#sloths) · [Framed Hello!! print](https://jordotech.github.io/violets-room/#hello)

A miniature bedroom built in Blender and viewed with Three.js. Drag to orbit, pinch or scroll to zoom, and select **Reset view** to return to the cutaway. Tap **Hide controls** or press Escape for an unobstructed view. **Show controls** brings the buttons back without resetting your view or the lights. The drawer opens on **Animations** for room effects, lights and sounds. Choose **Camera** for close-ups and window views. Switch tabs without moving the camera or interrupting an effect. The poster uses illustrated keepsakes.

[Watch the sunlight on the rug](https://jordotech.github.io/violets-room/#sunlight) · [Watch the moonlight](https://jordotech.github.io/violets-room/#moonlight) · [Watch the fireflies](https://jordotech.github.io/violets-room/#fireflies) · [Look through the windows](https://jordotech.github.io/violets-room/#windows)

Watch the leaves flutter in the breeze, or drag left and right to see the branches shift behind the window frames. At night, fireflies drift between the branches and blink at different times. Both the breeze and the fireflies pause with Reduce Motion enabled. Tap either window or curtain to draw or part that pair. **Curtains** moves both pairs together. Each pair narrows its own patch of light on the floor. Tap **Night** to watch the sunlight fade into soft blue moonlight as the oak’s shadows sway across the rug. **Windows** returns to the oak view without moving the curtains.

Tap the sound machine or **Pink noise** to fade in continuous pink noise with the pink glow. Tap again to fade it out. The closet, trundle, curtains, flower box, lamp and main light have individual sounds. The projector is silent. The speaker button controls all sounds, including the wand. **Reset view** stops playback and opens the curtains.

[Play the wand spell](https://jordotech.github.io/violets-room/#magic) · [Find the wand on the vanity](https://jordotech.github.io/violets-room/#vanity)

Tap the wand or its flower stand, or press **Magic** to cast with sound. Successive casts cycle through blue stardust, sweeping lasers, a rainbow ribbon and fireworks. The speaker button mutes or restores the effects during the spell. The automatic preview starts silently until you tap the speaker or cast again.

The camera follows the wand as it rises, then pulls back to show the trails and falling sparkles. Drag to take over the view. Use **Reset view** to end the spell early, or wait about 13 seconds to cast again.

Choose **Camera** and select **Snow globe** for the kimono figurine or **Baby** for the sleeping doll. The viewer builds both models in `scene/keepsakes.mjs` using the positions of the Blender placeholders.

Tap the snow globe beside the pickle on the vanity or press **Floor is lava**. Glowing lava rises over the floor, and the projector and vanity chair bob before sinking. Tap again or use **Reset view** to watch the lava spiral down the center drain and see both objects return. Reduce Motion switches directly between the two floor states.

Press **Fairies** or open the flower box to release three tiny fairies. Pink visits the pickle, purple checks on the bedtime doll, and gold dips toward the unicorn. Each lights up nearby objects and leaves a trail of matching dust. Press **Fairies** again after they leave to replay the visit.

[Turn on the stars at night](https://jordotech.github.io/violets-room/#stars) · [Inspect the projector](https://jordotech.github.io/violets-room/#projector)

Click the planetarium on the rug, the reading lamp or the switch by the entrance. **Stars**, **Lamp** and **Main light** operate the same three controls. **Night** leaves all three controls independent. **Pendant** shows or hides the ceiling fixture so you can see past it. The fixture itself also toggles the main light. **Reset view** turns all lights off and restores daylight.

![A cutaway of the bedroom with an arched bed, a miniature vanity and the pink bow shelf](scene/Room.png)

## Open the project

- Open `docs/index.html` directly in a browser with WebGL 2. The page contains the model, textures and viewer.
- Open `scene/Little Room.blend` in Blender. The two nearest walls are hidden for the still. Use Alt+H in the viewport to reveal hidden objects. Frame 1 shows the closed trundle and frame 48 shows it extended.
- The viewer hides the two walls nearest the camera as you rotate. Use **Poster** for the pinboard on the closet wall, **Sloths** for the garland over the bed, and **Hello** for the print above the vanity.

## Rebuild

The build uses Blender 5.3.1, Node.js and npm. Run from the repository root.

```sh
npm ci
./build.sh
```

Set `BLENDER` to the Blender executable if it is installed outside the default macOS location. The build **overwrites** the saved scene, preview and published HTML. Save any manual Blender edits separately before running it.

For touch controls, curtains, sounds and the wand spell, run `node --test test/*.test.mjs`. The tests exercise the same Three.js controls as the page, including multi-finger interruptions and off-center pinches. On a tablet, check portrait and landscape, pinch over a toy, drag away and back, then tap **Reset view**. The room should stay reachable and a gesture should never activate a toy.

For layout checks, open the fireflies view at 1024 × 768, rotate to 768 × 1024 and back without reloading, and repeat with the controls hidden. Both windows should remain in view. Check that each curtain responds independently before and after rotation. Try 320 × 568 and 568 × 320 to cover the smallest layouts. The canvas fills the viewport through CSS. Keep the third argument of `setSize` false so an old inline width cannot enlarge the mobile viewport after rotation.

The scene generator uses inches. Edit `scene/build.py` for layout, `scene/poster.py` for the lettering and shelf, `scene/pop_print.py` for the four-panel print, and `scene/gherkin.py` for the pickle. The script checks the closet, trundle, vanity, pickle and poster before bundling the viewer. The model and controls share object names in `scene/viewer.js`.

The garland is modeled in `scene/garland.py`. The frame in `scene/hello.py` uses `assets/hello.png`. If you edit the vector artwork in `assets/hello.svg`, export it as a 1500 × 760 PNG before rebuilding.

The planetarium is built by `scene/planetarium.py`. It uses `assets/planetarium.png`, exported from the SVG at 1000 × 1100. Lighting interactions run in the HTML viewer. The projection in `scene/stars.js` uses surface positions relative to the dome so the pattern stays fixed while orbiting.

The wand and stand are modeled in `scene/wand.py`. The browser animates the wand, strokes and falling sparkles in `scene/magic.mjs`. The spell uses the exported `Spell_tip` marker for its trails and samples the visible room surfaces when the strokes burst.

The window frames and pleats are built in `scene/windows.py`. Frame 1 shows the curtains open and frame 48 shows them drawn. Both windows look out at one 3D oak built in `scene/oak.py`. Its distances are estimated from the reference photo. In Blender, reveal the hidden window wall and its children to inspect the tree. In the viewer, `scene/oak.mjs` uses a stencil to show the exterior only through the openings, keeping the rest of the cutaway clear. Blender exports each leaf’s offset from its stem as `_bend`. The browser uses that offset to flutter each leaf while its branch sways. Keep `export_attributes=True` when rebuilding. The browser animates the two curtain pairs independently in `scene/curtains.mjs`.

Sunlight and moonlight share a fixed angle in `scene/sunlight.mjs`. A small offscreen pass projects the same moving oak through both windows, even when the wall is hidden in the cutaway. The window openings follow the drape widths. Check the rug with each curtain open, then both closed, Night on and Reduce Motion enabled.

The room effects are embedded from `assets/room.wav` as ten consecutive 1.4-second clips. Preserve the order in `scene/room-sounds.mjs` when editing the reel. The same module generates a seamless pink noise loop on demand.

The original sound effects in `assets/wand.mp3` are embedded in the HTML. The 13.4-second mix follows the three flicks at 1.94, 2.62 and 3.38 seconds and the burst at 6.8 seconds. If you change the animation timing, update the mix too. `scene/sound.mjs` keeps playback aligned with the animation and stops it on reset.

GitHub Pages serves `docs/` on `main`. Rebuild and commit the updated HTML with source changes. Three.js is distributed under its [MIT license](docs/three-license.txt).
