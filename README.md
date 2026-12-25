# Abdulbosit · AI tools and Earth observation

[Explore my portfolio](https://abdulbosit1215.github.io/) · [Visit my GitHub profile](https://github.com/Abdulbosit1215)

[![A CubeSat concept above Tashkent at sunset](assets/portfolio.png)](https://abdulbosit1215.github.io/)

I build tools for coding agents and use satellite images to study how New Tashkent is growing. This site brings together my software, engineering notes and hardware projects.

[First Light](https://abdulbosit1215.github.io/#first-light) · [O‘zbekcha](https://abdulbosit1215.github.io/?lang=uz) · [Résumé](https://abdulbosit1215.github.io/assets/Abdulbosit-Resume.pdf) · [GitHub Discussions](https://github.com/Abdulbosit1215/abdulbosit1215.github.io/discussions/3)

## Things to try

- Choose a 2023 image in [First Light](https://abdulbosit1215.github.io/#first-light). Drag the divider to identify the change in 2025. Finish A, B and C to rank the sites and save a PNG postcard. Bonus D is separate from the 10.91 hectares flagged across the three main sites. The flight is simulated. The images are archived Sentinel-2 observations.
- The sky setting and survey answers stay in this tab across language changes and refreshes when session storage is available. Reset survey clears the answers. Closing the tab ends the session.
- Separate the components of the 3U concept and select the camera, arrays, battery or flight computer.
- Open the Tashkent clock for the estimated sunrise and sunset, a time slider and a 12-second day. Drag the sun or moon, or choose a sky from the four buttons. Automatic mode follows local time. The time-lapse button is hidden when reduced motion is enabled.
- Read [how I got started](https://abdulbosit1215.github.io/#about), explore [more tools](https://abdulbosit1215.github.io/#more) or pick a [First Light image](https://abdulbosit1215.github.io/#first-light). The whole page is available in English and Uzbek.
- [Reproduce a responsive pin bug](https://abdulbosit1215.github.io/#try-pin). Select Launch, choose Before fix, switch width and compare the sent style with Fixed. The simulation stays in the browser.
- [Inspect an actual render](https://abdulbosit1215.github.io/#inspect-type), [review the VAL-02 miss](https://abdulbosit1215.github.io/#review-example), [trace initials](https://abdulbosit1215.github.io/#cnc), [estimate filament length](https://abdulbosit1215.github.io/#spool) or decode the transmission in the footer.
- [Watch a simulated satellite pass](https://abdulbosit1215.github.io/#orbit) over central Tashkent. The example assumes a 520 km circular orbit at 51.6° inclination. The filament tool uses the material mass without the spool and assumes a constant diameter and density. All workshop drawings are concept illustrations.
- Drag the satellite or focus it and use the arrow keys. Press Home to reset. A static rendering is available without WebGL.
- Watch the 68-second VibeStudio walkthrough. The video starts only when selected.
- Drag the line across a Sentinel-2 image, select a different site and follow the link to the same site on the public review map.
- Switch between motion, text and the combined scene. The interactive example illustrates the technique. The linked comparison is the actual renderer output.
- Compare the changed area and queue position at each site, check the render times or expand the field notes for the original tests and limitations.
- Scroll past the skyline to follow the timeline. Open the chapter name to jump to a project or use the arrows to move between sections. Drag the satellite image divider to take control, then choose Follow scroll to reconnect it.
- Resize the simulated VibeStudio preview to see the selected button’s style change at 720 px. Pause the Hybrid SVG illustration and scrub through 180 frames with the picture, text or both visible.

## Motion

The three skyline sprites have two rows each. The moving sun and moon sit between the sky and the mountains. CSS blends the layers, so you can change direction mid-transition. The automatic setting estimates daily sunrise and sunset at 41.31° N, 69.28° E using the [NOAA fractional-year equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) and UTC+5. Window lights turn on in three groups. The paths of the sun, moon and satellite are illustrative.

The satellite and camera button drift together. Three.js renders on demand while you rotate, reset or separate the model. With reduced motion enabled, the sky and controls switch directly and the idle animations stop.

## Editing

Open `index.html` in a browser to preview the site locally. The fonts, video, illustrations, satellite imagery and 3D renderer are included. On GitHub Pages the site also reads a weekly activity report from the profile repository. A dated copy is available offline.

Edit copy in `index.html` and `language.js`, and layout in `style.css`, `extras.css` and `flight.css`. The new interactions live in `mission.js`, `postcard.js`, `solar.js` and `workshop.js`. The Three.js model lives in `src/satellite.js`. To regenerate the compiled script, use `npm ci` and `npm run build`. Run `python src/skyline.py` to draw the Tashkent skyline. Run `python src/package.py` to make a portable HTML page and source archive in `preview/`.

GitHub Pages serves the static site from the root of `main`. Commit regenerated assets alongside their source files.

## Credits

The workshop drawings and 3U satellite depict concepts. The flight patch, imagery and demo come from Abdulbosit’s GitHub profile and VibeStudio. The comparisons contain modified Copernicus Sentinel data for 2023 and 2025. The bonus site is [CHG-0010](https://github.com/Abdulbosit1215/cosmonova-construction-review/tree/main/frontend/public/sites). The magnifier uses frame 16 of [the original Hybrid SVG Video comparison](https://github.com/Abdulbosit1215/Hybrid-SVG-VIDEO/blob/64217f2/assets/hero_comparison.gif). VibeStudio narration was created with ElevenLabs. Three.js and local font credits are included in the assets directory.
