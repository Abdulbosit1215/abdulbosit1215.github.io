# Abdulbosit · AI tools and Earth observation

[Explore my portfolio](https://abdulbosit1215.github.io/) · [Visit my GitHub profile](https://github.com/Abdulbosit1215)

[![A CubeSat concept above Tashkent at sunset](assets/portfolio.png)](https://abdulbosit1215.github.io/)

I build tools for coding agents and use satellite images to study how New Tashkent is growing. This site brings together my software, engineering notes and hardware projects.

## Things to try

- Drag the satellite or focus it and use the arrow keys. Press Home to reset. A static rendering is available without WebGL.
- Watch the 68-second VibeStudio walkthrough. The video starts only when selected.
- Drag the line across a Sentinel-2 image, select a different site and follow the link to the same site on the public review map.
- Switch between motion, text and the combined scene. The interactive example illustrates the technique. The linked comparison is the actual renderer output.
- Expand the notes to read about the responsive style fix and the project measurements.

## Editing

Open `index.html` in a browser to preview the site locally. The fonts, video, illustrations, satellite imagery and 3D renderer are included. External links open GitHub, X or the public COSMONOVA map.

Edit the copy in `index.html` and layout in `style.css`. The Three.js model lives in `src/satellite.js`. To regenerate the compiled script, use `npm ci` and `npm run build`. Run `python src/skyline.py` to draw the Tashkent skyline. Run `python src/package.py` to make a portable HTML page and source archive in `preview/`.

GitHub Pages serves the static site from the root of `main`. Commit regenerated assets alongside their source files.

## Credits

The workshop drawings and 3U satellite depict concepts. The flight patch, imagery and demo come from Abdulbosit’s GitHub profile and VibeStudio. The map comparison contains modified Copernicus Sentinel data for 2023 and 2025. VibeStudio narration was created with ElevenLabs. Three.js and local font credits are included in the assets directory.
