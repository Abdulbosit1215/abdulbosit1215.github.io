# Abdulbosit · AI tools and Earth observation

[Explore my portfolio](https://abdulbosit1215.github.io/) · [Visit my GitHub profile](https://github.com/Abdulbosit1215)

[![A CubeSat concept above Tashkent at sunset](assets/portfolio.png)](https://abdulbosit1215.github.io/)

I build tools for coding agents and use satellite images to study how New Tashkent is growing. This site brings together my software, engineering notes and hardware projects.

[First Light](https://abdulbosit1215.github.io/#flight-B) · [O‘zbekcha](https://abdulbosit1215.github.io/?lang=uz) · [Résumé](https://abdulbosit1215.github.io/assets/Abdulbosit-Resume.pdf) · [GitHub Discussions](https://github.com/Abdulbosit1215/abdulbosit1215.github.io/discussions)

## Things to try

- Open the camera and choose one of three First Light targets. Each correct answer reveals the 2025 image in the gallery. Finish all three to see the total changed area. Progress stays in the open page and resets on reload. The flight is simulated and the comparisons use archived Sentinel-2 imagery.
- Separate the components of the 3U concept and select the camera, arrays, battery or flight computer.
- Choose the sun, sunset or crescent to preview the Tashkent skyline. The clock button follows local time by default. Clicking the city name advances to the next visible sky.
- Read [how I got started](https://abdulbosit1215.github.io/#about), explore [more tools](https://abdulbosit1215.github.io/#more) or pick a [First Light image](https://abdulbosit1215.github.io/#first-light). The whole page is available in English and Uzbek.
- Try a simulated feedback pin, move a CNC spindle or decode the transmission at the bottom of the page.
- Drag the satellite or focus it and use the arrow keys. Press Home to reset. A static rendering is available without WebGL.
- Watch the 68-second VibeStudio walkthrough. The video starts only when selected.
- Drag the line across a Sentinel-2 image, select a different site and follow the link to the same site on the public review map.
- Switch between motion, text and the combined scene. The interactive example illustrates the technique. The linked comparison is the actual renderer output.
- Compare the changed area and queue position at each site, check the render times or expand the field notes for the original tests and limitations.
- Scroll past the skyline to follow the timeline. Open the chapter name to jump to a project or use the arrows to move between sections. Drag the satellite image divider to take control, then choose Follow scroll to reconnect it.
- Resize the simulated VibeStudio preview to see the selected button’s style change at 720 px. Pause the Hybrid SVG illustration and scrub through 180 frames with the picture, text or both visible.

## Motion

The three skyline sprites have two rows each. The moving sun and moon sit between the sky and the mountains. CSS blends the layers, so you can change direction mid-transition. The automatic setting uses the Tashkent clock with fixed morning and evening hours.

The satellite and camera button drift together. Three.js renders on demand while you rotate, reset or separate the model. With reduced motion enabled, the sky and controls switch directly and the idle animations stop.

## Editing

Open `index.html` in a browser to preview the site locally. The fonts, video, illustrations, satellite imagery and 3D renderer are included. On GitHub Pages the site also reads a weekly activity report from the profile repository. A dated copy is available offline.

Edit the copy in `index.html` and layout in `style.css`. The Three.js model lives in `src/satellite.js`. To regenerate the compiled script, use `npm ci` and `npm run build`. Run `python src/skyline.py` to draw the Tashkent skyline. Run `python src/package.py` to make a portable HTML page and source archive in `preview/`.

GitHub Pages serves the static site from the root of `main`. Commit regenerated assets alongside their source files.

## Credits

The workshop drawings and 3U satellite depict concepts. The flight patch, imagery and demo come from Abdulbosit’s GitHub profile and VibeStudio. The map comparison contains modified Copernicus Sentinel data for 2023 and 2025. VibeStudio narration was created with ElevenLabs. Three.js and local font credits are included in the assets directory.
