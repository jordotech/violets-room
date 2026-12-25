# Violet’s Room

[Explore the room](https://jordotech.github.io/violets-room/) · [See the poster](https://jordotech.github.io/violets-room/#poster) · [Four-color print](https://jordotech.github.io/violets-room/#kitty)

A miniature bedroom built in Blender and viewed with Three.js. Drag to orbit, pinch or scroll to zoom, and select **Reset view** to return to the cutaway. Try **Trundle**, **Closet**, or **Pink light**. The poster uses illustrated keepsakes.

![A cutaway of the bedroom with an arched bed, a miniature vanity and the pink bow shelf](scene/Room.png)

## Open the project

- Open `docs/index.html` directly in a browser with WebGL 2. The page contains the model, textures and viewer.
- Open `scene/Little Room.blend` in Blender. The two nearest walls are hidden for the still. Use Alt+H in the viewport to reveal hidden objects. Frame 1 shows the closed trundle and frame 48 shows it extended.
- The viewer hides the two walls nearest the camera as you rotate. The **Poster** button moves to the pinboard on the closet wall.

## Rebuild

The build uses Blender 5.3.1, Node.js and npm. Run from the repository root.

```sh
npm ci
./build.sh
```

Set `BLENDER` to the Blender executable if it is installed outside the default macOS location. The build **overwrites** the saved scene, preview and published HTML. Save any manual Blender edits separately before running it.

The scene generator uses inches. Edit `scene/build.py` for layout, `scene/poster.py` for the lettering and shelf, `scene/pop_print.py` for the four-panel print, and `scene/gherkin.py` for the pickle. The script checks the closet, trundle, vanity, pickle and poster before bundling the viewer. The model and controls share object names in `scene/viewer.js`.

GitHub Pages serves `docs/` on `main`. Rebuild and commit the updated HTML with source changes. Three.js is distributed under its [MIT license](docs/three-license.txt).
