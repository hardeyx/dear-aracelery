# A little Christmas card

A small handmade, interactive card. Plain HTML, CSS and JavaScript with no trackers, no analytics and no server.
Anything typed into it stays in the reader's own browser unless they choose to share it.

## Changing things

Everything that gets published is in `docs/`. Edit, commit to `main`, and GitHub Pages updates in a minute or two.

| To change | Edit |
| --- | --- |
| Words on the pages | `docs/index.html` |
| The list of ideas | `IDEAS` at the top of `docs/js/letterback.js` |
| Hidden notes | `EGG` in `docs/js/main.js` |
| Colours, sizes, fonts | top of `docs/css/style.css` |
| Characters | `art-source/cast.mjs`, then `npm run cast` |
| Everything else drawn | `art-source/props.mjs`, then `npm run build` |

## Working on it locally

```
cd art-source
npm install
node test/serve.mjs run      # http://127.0.0.1:4173/dear-aracelery/
node test/e2e.mjs webkit     # or: android
```

## Credits

Clementine, Figgy, all other artwork, the sound effects and the piano waltz are original to this project.
Fonts: Emilys Candy, Over the Rainbow, Covered By Your Grace and Handlee, under the licences in `art-source/fonts`.
