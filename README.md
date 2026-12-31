# Typequarry

Build a fluid type scale from two pairs of numbers. Set a body size and a ratio for mobile and desktop, then test the resulting nine sizes on an editable book cover.

[**Try Typequarry online**](https://downyireal.github.io/DownyiReal/tools/typequarry.html) · [Download ZIP](https://github.com/DownyiReal/typequarry/archive/refs/heads/main.zip) · [MIT license](LICENSE) · Works offline

<picture>
  <source media="(prefers-reduced-motion: no-preference)" srcset="demo.webp">
  <img src="preview.jpg" alt="Typequarry showing the Tidal Atlas specimen" width="100%">
</picture>

Open `index.html` in a browser. Edit the title, pick a preset or adjust the four controls. Switch to **Type scale** to inspect the pixel values. **View CSS** shows the variables and lets you download them. Preview fonts are local system fonts and are excluded from the export.

## Catch surprising line breaks

Drop a local WOFF, WOFF2, TTF or OTF on the editor, or use **Try a local font**. The font is held in memory and excluded from the CSS. Set the title in your chosen typeface. A strip below the cover groups adjacent viewport samples by line count. Click any group to jump to its first sample.

**Fit on one line** reduces both endpoint ratios towards 1.05, testing the real rendered heading at 91 widths from 360 to 1440 pixels. It keeps both body sizes unchanged. If the title is still too long, the settings stay untouched. The proof uses the cover’s available width of 89% and 12 px sampling intervals. It cannot guarantee the result at intermediate widths or inside another layout.

## Use the output

Paste the exported `:root` rule into your CSS. Then reference the variables by name.

```css
body { font-size: var(--text-base); line-height: 1.5; }
h1 { font-size: var(--text-5xl); line-height: 1.04; }
small { font-size: var(--text-sm); }
```

## Generate tokens without the editor

```js
const {scale, sheet} = require('./scale.js')
const tokens = scale({small: 16, large: 20, from: 1.18, to: 1.36})
console.log(tokens[2].at(900)) // 18
console.log(sheet(tokens))
```

The same functions are exposed as `Typequarry.scale` and `Typequarry.sheet` in a classic browser script. No packages or build step are needed.

For a given step n, the endpoint sizes are `small × fromⁿ` and `large × toⁿ`. A straight line connects the endpoints at 360 and 1440 CSS pixels. Each token uses rem bounds and an affine combination of rem and vw, with the smaller bound first even for descending scales. Identical endpoints yield a fixed rem size.

The preview assumes a 16 px root. In a real page changing the root size also shifts the widths at which the bounds apply. Check your final font, line lengths and text zoom on the target page.

Run `node --test` on Node 20+ to check the generated CSS against the numerical scale.
