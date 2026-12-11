# Church animation

Archived from the `.cpic` illustration in `#cerkev` in
`public/myfriends.html` and `public/en/myfriends.html` at commit `0a43d86`.
Both versions retain the inline SVG paths, gradients, clipping and animation
timings, as well as the localized caption and accessible name.
These previews preserve the illustration previously shown in that section.

Open `index.html` for Slovene or `en.html` for English. To serve the previews
locally with the shared assets, run `python3 -m http.server 8766 --bind 127.0.0.1`
from the repository root and browse to `/archive/myfriends-animations/church/`.
The paths and lights animate within the SVG, and a CSS keyframe runs the
barber pole. With reduced motion enabled, the script presents a static glow.

To reuse it, copy the `.cpic` element, load `animation.css` and
`animation.js`, and keep the SVG's internal IDs unique on the page. The
preview sets a narrow wrapper and keeps the original scroll reveal with the
`.js` class on the document. The shared palette and wrapper come from
`public/assets/resources-layout.css`, and the caption uses the self-hosted
fonts from `public/assets/fonts.css` and `public/assets/fonts/`. No separate
artwork or script library is needed.
