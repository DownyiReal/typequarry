// Lay out the actual heading in an invisible, contained area. Batch writes
// before reading any dimensions, so each pass needs a single layout flush.
function inspect(scale, widths) {
  const box = $('lab');
  const title = $('title').innerText || ' ';
  const nodes = widths.map(w => {
    const sample = document.createElement('div');
    sample.style.width = w * 0.89 + 'px';
    sample.style.fontFamily = $('family').value;
    sample.style.fontSize = scale[8].at(w) + 'px';
    sample.textContent = title;
    return sample;
  });
  box.replaceChildren(...nodes);
  return nodes.map((el, i) => ({
    width: widths[i],
    lines: Math.max(1, Math.round(el.offsetHeight / (1.03 * scale[8].at(widths[i]))))
  }));
}

const widths = Array.from({length: 91}, (_, i) => 360 + 12 * i);
let blocks = [];
function pointToWidth() {
  const width = Number($('view').value);
  blocks.forEach(({start, end}, i) => {
    $('intervals').children[i].setAttribute('aria-current', width >= start - 6 && width < end + 6);
  });
}
function measure() {
  blocks = Typequarry.group(inspect(tokens, widths));
  $('intervals').replaceChildren();
  for (const {start, end, lines} of blocks) {
    const button = document.createElement('button');
    button.style.flexGrow = end - start + 12;
    const sub = document.createElement('small');
    sub.textContent = start === end ? start+' px' : start+'–'+end+' px';
    button.append(lines + (lines === 1 ? ' line' : ' lines'), sub);
    button.onclick = () => { $('view').value = start; render(); pointToWidth() };
    $('intervals').append(button);
  }
  pointToWidth();
}
let measureTimer;
function postpone() {
  clearTimeout(measureTimer);
  $('result').textContent = 'Sampled every 12 px. Select a range to preview its first width.';
  measureTimer = setTimeout(measure, 85);
}
$('view').addEventListener('input', pointToWidth);
document.querySelectorAll('[data-width]').forEach(e => e.addEventListener('click', pointToWidth));
document.querySelectorAll('#settings input, #family, #title').forEach(e => e.addEventListener('input', postpone));
document.querySelectorAll('[data-preset], #reset').forEach(e => e.addEventListener('click', postpone));

$('autofit').onclick = () => {
  clearTimeout(measureTimer);
  function passes(k) {
    const draft = {...settings};
    for (const key of ['from','to']) {
      const current = Math.round((settings[key] - 1.05)*200);
      draft[key] = (210 + Math.floor(current*k / 1000))/200;
    }
    const proof = inspect(Typequarry.scale(draft), widths);
    return proof.every(s => s.lines === 1) ? draft : null;
  }
  let best = passes(1000);
  if (best) { $('result').textContent = 'Already on one line at every sampled width.'; measure(); return }
  best = passes(0);
  if (!best) {
    $('result').textContent = 'The title still wraps at the lowest ratios. Try a shorter title or a smaller body size.';
    measure(); return;
  }
  let low = 0, high = 1000;
  while (low+1 < high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = passes(mid);
    if (candidate) { best = candidate; low = mid } else high = mid;
  }
  Object.assign(settings, best);
  render(); measure();
  $('result').textContent = 'Fit across 91 sampled widths. Both body sizes stayed the same.';
};

let fontNumber = 0, currentFace;
async function loadFont(file) {
  if (!file) return;
  const n = ++fontNumber;
  $('fontStatus').textContent = 'Checking font…';
  try {
    if (!/\.(ttf|woff2?|otf)$/i.test(file.name) || file.size > 12*1024*1024) throw Error();
    const family = 'Specimen'+n;
    const face = new FontFace(family, await file.arrayBuffer());
    await face.load();
    if (n !== fontNumber) return;
    if (currentFace) document.fonts.delete(currentFace);
    currentFace = face;
    document.fonts.add(face);
    $('family').querySelector('[data-local]')?.remove();
    const option = new Option('Local font', family);
    option.dataset.local = '1';
    $('family').add(option);
    $('family').value = family;
    $('fontStatus').textContent = 'Local preview only. The font stays out of exports.';
    render(); postpone();
  } catch {
    if (n === fontNumber) $('fontStatus').textContent = 'Choose a valid WOFF2, WOFF, OTF or TTF file up to 12 MB.';
  }
}
$('import').onclick = () => $('font').click();
$('font').onchange = e => { loadFont(e.target.files[0]); e.target.value = '' };
window.addEventListener('dragover', e => {
  if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); document.body.classList.add('dragging') }
});
window.addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dragging') });
window.addEventListener('drop', e => {
  e.preventDefault();
  document.body.classList.remove('dragging');
  loadFont(e.dataTransfer.files[0]);
});
postpone();
