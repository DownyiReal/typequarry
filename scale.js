/** Fluid type tokens between 360 and 1440 CSS pixels at the default root size. */
(function (root) {
  const names = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];
  const round = (x) => +x.toFixed(6);
  function scale({small = 16, large = 20, from = 1.18, to = 1.36} = {}) {
    if (![small, large, from, to].every(x => Number.isFinite(x) && x > 0))
      throw new RangeError('Sizes and ratios must be positive numbers.');
    return names.map((name, i) => {
      const minScreen = small * from ** (i - 2);
      const maxScreen = large * to ** (i - 2);
      const slope = (maxScreen - minScreen) / (1440 - 360);
      const intercept = (minScreen - 360 * slope) / 16;
      const calc = round(intercept) + 'rem ' + (slope < 0 ? '- ' : '+ ') + round(Math.abs(slope * 100)) + 'vw';
      const lo = round(Math.min(minScreen, maxScreen) / 16);
      const hi = round(Math.max(minScreen, maxScreen) / 16);
      return {
        name, minScreen, maxScreen,
        css: lo === hi ? lo+'rem' : 'clamp('+lo+'rem, '+calc+', '+hi+'rem)',
        at: width => minScreen + Math.min(1080, Math.max(0, width - 360)) * slope
      };
    });
  }
  function sheet(tokens) {
    return ':root {\n' + tokens.map(t => '  --text-'+t.name+': '+t.css+';').join('\n') + '\n}\n';
  }
  function group(samples) {
    const ranges = [];
    for (const {width, lines} of samples) {
      const previous = ranges[ranges.length-1];
      if (previous && previous.lines === lines) previous.end = width;
      else ranges.push({start:width, end:width, lines});
    }
    return ranges;
  }
  const api = {scale, sheet, group};
  if (typeof module !== 'undefined') module.exports = api;
  else root.Typequarry = api;
})(globalThis);
