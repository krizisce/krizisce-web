# Morse-code animation

Archived from the `#jezik` section of `public/myfriends.html` and
`public/en/myfriends.html` at commit `0a43d86`. Both localized versions retain
the inline SVG, copy, captions, and accessible names.

Open `index.html` for Slovene or `en.html` for English. To serve the previews
locally with the shared assets, run `python3 -m http.server 8766 --bind 127.0.0.1`
from the repository root and browse to `/archive/myfriends-animations/morse-code/`.
Use the two buttons to see the key sending Morse code and the person carrying
the message. The preview alternates states automatically until a button is
pressed. With reduced motion enabled, both states remain available manually.

To reuse it, copy the `.morse` section and load `animation.css` followed by
`animation.js` after the section is in the DOM. Keep `#mf` and `#mftabs`
unique on the page. The stylesheet uses the site's palette and wrapper from
`public/assets/resources-layout.css`, fonts from `public/assets/fonts.css`
and `public/assets/fonts/`, and label triangle from `public/assets/shapes.css`.
The SVG and the CSS keyframes are included here. No separate artwork or
script library is needed.
