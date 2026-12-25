# Abdulbosit · AI tools and Earth observation

[Explore my portfolio](https://abdulbosit1215.github.io/) · [Visit my GitHub profile](https://github.com/Abdulbosit1215)

[![A CubeSat concept above Tashkent at sunset](assets/portfolio.png)](https://abdulbosit1215.github.io/)

I build tools for coding agents and use satellite images to study how New Tashkent is growing. This site brings together my software, engineering notes and hardware projects.

[First Light](https://abdulbosit1215.github.io/#flight-B) · [O‘zbekcha](https://abdulbosit1215.github.io/?lang=uz) · [Résumé](https://abdulbosit1215.github.io/assets/Abdulbosit-Resume.pdf) · [GitHub Discussions](https://github.com/Abdulbosit1215/abdulbosit1215.github.io/discussions)

## Things to try

- Open the camera and choose one of three First Light targets. The flight is simulated and the comparisons use archived Sentinel-2 imagery.
- Separate the components of the 3U concept and select the camera, arrays, battery or flight computer.
- Switch between English and Uzbek. Click the location to preview day, dusk and night. The default follows the clock in Tashkent.
- Try a simulated feedback pin, move a CNC spindle or decode the transmission at the bottom of the page.


- Drag the satellite or focus it and use the arrow keys. Press Home to reset. A static rendering is available without WebGL.
- Watch the 68-second VibeStudio walkthrough. The video starts only when selected.
- Drag the line across a Sentinel-2 image, select a different site and follow the link to the same site on the public review map.
- Switch between motion, text and the combined scene. The interactive example illustrates the technique. The linked comparison is the actual renderer output.
- Expand the notes to read about the responsive style fix and the project measurements.

## Editing

Open `index.html` in a browser to preview the site locally. The fonts, video, illustrations, satellite imagery and 3D renderer are included. On GitHub Pages the site also reads a weekly activity report from the profile repository. A dated copy is available offline.

Edit the copy in `index.html` and layout in `style.css`. The Three.js model lives in `src/satellite.js`. To regenerate the compiled script, use `npm ci` and `npm run build`. Run `python src/skyline.py` to draw the Tashkent skyline. Run `python src/package.py` to make a portable HTML page and source archive in `preview/`.

GitHub Pages serves the static site from the root of `main`. Commit regenerated assets alongside their source files.

## Credits

The workshop drawings and 3U satellite depict concepts. The flight patch, imagery and demo come from Abdulbosit’s GitHub profile and VibeStudio. The map comparison contains modified Copernicus Sentinel data for 2023 and 2025. VibeStudio narration was created with ElevenLabs. Three.js and local font credits are included in the assets directory.
