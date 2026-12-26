# Abdulbosit · AI tools and Earth observation

[Explore my portfolio](https://abdulbosit1215.github.io/) · [Visit my GitHub profile](https://github.com/Abdulbosit1215)

[![A CubeSat concept above Tashkent at sunset](assets/portfolio.png)](https://abdulbosit1215.github.io/)

I build tools for coding agents and use satellite images to study how New Tashkent is growing. This site brings together my software, engineering notes and hardware projects.

[First Light](https://abdulbosit1215.github.io/#first-light) · [O‘zbekcha](https://abdulbosit1215.github.io/?lang=uz) · [Résumé](https://abdulbosit1215.github.io/assets/Abdulbosit-Resume.pdf) · [GitHub Discussions](https://github.com/Abdulbosit1215/abdulbosit1215.github.io/discussions/3)

## Free tools

[Image Compare Studio](https://abdulbosit1215.github.io/tools/compare/) opens a pair of New Tashkent satellite images. Choose two PNG, JPEG or WebP files, drag the divider, zoom, add numbered pins and export a PNG or copy a Markdown report. The browser processes the files in memory. Reloading, changing languages or clearing the comparison discards your images and notes.

[Smart Spool Pro](https://abdulbosit1215.github.io/tools/spool/) accepts the remaining filament mass or subtracts an empty reel from the scale reading. The reserve is a percentage of the slicer estimate. A 220 g print with a 10% reserve requires 242 g. The cost estimate uses only the slicer mass and the optional UZS/kg price. Check your actual material density before relying on a length estimate.

Press **Ctrl K** or **Command K** to search for tools and projects. [All tools](https://abdulbosit1215.github.io/#tools) includes a QR generator, a README writer, an SVG monogram designer, a mission passport and downloads. Downloaded badges in a generated README use Shields.io when the Markdown is rendered. The SVGs are sketches without machine instructions.

The [sky planner](https://abdulbosit1215.github.io/tools/sky-plan/) estimates sunrise and sunset in central Tashkent. Calendar events use UTC for the corresponding Tashkent time. The [ISS tracker](https://abdulbosit1215.github.io/tools/passes/) uses [CelesTrak GP elements](https://celestrak.org/NORAD/documentation/gp-data-formats.php) and satellite.js SGP4. It shows estimated intervals above 10° elevation for the next 48 hours and the time of peak elevation. These are geometric predictions. Daylight, shadow and weather affect visibility. The observer is fixed in Tashkent. The separate CubeSat demonstration simulates a circular orbit.

On the hosted site, opening the ISS tracker can request an updated element set at most once per two hours per browser with storage. Elements older than 72 hours are suppressed. The portable version uses a dated snapshot and offers a manual refresh. Under Downloads, choose **Save offline** to cache the hosted tools, sample assets and fonts on this browser. Videos and outbound links still require a connection. Clear the site's stored data to remove the cache.

## Things to try

- Choose a 2023 image in [First Light](https://abdulbosit1215.github.io/#first-light). Drag the divider to identify the change in 2025. Finish A, B and C to rank the sites and save a PNG postcard. Bonus D is separate from the 10.91 hectares flagged across the three main sites. The flight is simulated. The images are archived Sentinel-2 observations.
- The sky setting and survey answers stay in this tab across language changes and refreshes when session storage is available. Reset survey clears the answers. Closing the tab ends the session.
- Separate the components of the 3U concept and select the camera, arrays, battery or flight computer.
- Open the Tashkent clock for the estimated sunrise and sunset, a time slider and a 12-second day. Drag the sun or moon, or choose a sky from the four buttons. Automatic mode follows local time. The time-lapse button is hidden when reduced motion is enabled.
- Read [how I got started](https://abdulbosit1215.github.io/#about), explore [more tools](https://abdulbosit1215.github.io/#more) or pick a [First Light image](https://abdulbosit1215.github.io/#first-light). The whole page is available in English and Uzbek.
- [Reproduce a responsive pin bug](https://abdulbosit1215.github.io/#try-pin). Select Launch, choose Before fix, switch width and compare the sent style with Fixed. The simulation stays in the browser.
- [Inspect an actual render](https://abdulbosit1215.github.io/#inspect-type), [review the VAL-02 miss](https://abdulbosit1215.github.io/#review-example), [trace initials](https://abdulbosit1215.github.io/#cnc), [estimate filament length](https://abdulbosit1215.github.io/#spool) or decode the transmission in the footer.
- [Watch a simulated satellite pass](https://abdulbosit1215.github.io/#orbit) over central Tashkent. The example starts with a 520 km circular orbit at 51.6° inclination. Choose another altitude to compare speed and period. Filament length assumes a constant diameter and density. All workshop drawings are concept illustrations.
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

The tools use kit.js and kit.css, with individual tools in compare.js, makers.js and sky-tools.js. The opt-in cache is defined in offline.js. Run `npm ci` and `npm run build:kit` after changing src/kit-libs.js. Run `python src/share.py` with Playwright Chromium to rebuild the English and Uzbek social cards. Set CHROMIUM_PATH to your Chromium executable if needed.

Edit copy in `index.html` and `language.js`, and layout in `style.css`, `extras.css` and `flight.css`. The new interactions live in `mission.js`, `postcard.js`, `solar.js` and `workshop.js`. The Three.js model lives in `src/satellite.js`. To regenerate the compiled script, use `npm ci` and `npm run build`. Run `python src/skyline.py` to draw the Tashkent skyline. Run `python src/package.py` to make a portable HTML page and source archive in `preview/`.

GitHub Pages serves the static site from the root of `main`. Commit regenerated assets alongside their source files.

## Credits

The workshop drawings and 3U satellite depict concepts. The flight patch, imagery and demo come from Abdulbosit’s GitHub profile and VibeStudio. The comparisons contain modified Copernicus Sentinel data for 2023 and 2025. The bonus site is [CHG-0010](https://github.com/Abdulbosit1215/cosmonova-construction-review/tree/main/frontend/public/sites). The magnifier uses frame 16 of [the original Hybrid SVG Video comparison](https://github.com/Abdulbosit1215/Hybrid-SVG-VIDEO/blob/64217f2/assets/hero_comparison.gif). VibeStudio narration was created with ElevenLabs. Three.js and local font credits are included in the assets directory.
