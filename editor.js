const $ = id => document.getElementById(id);
const presets = [
  { small: 16, large: 20, from: 1.18, to: 1.36 },
  { small: 15, large: 17, from: 1.125, to: 1.20 },
  { small: 18, large: 22, from: 1.22, to: 1.42 }
];
const settings = {...presets[0]};
let tokens;
const fields = [
  ['small','Body size',14,22,1,' px','Mobile · 360 px'],
  ['from','Scale ratio',1.05,1.4,0.005,'×'],
  ['large','Body size',14,26,1,' px','Desktop · 1440 px'],
  ['to','Scale ratio',1.05,1.5,0.005,'×']
];
for (const [id,label,lo,hi,step,unit,legend] of fields) {
  const block = document.createElement('div');
  block.innerHTML = (legend ? '<p class="kicker">'+legend+'</p>' : '') +
    '<label for="'+id+'"><span class="spread">'+label+'<output id="'+id+'Value" for="'+id+'"></output></span></label>' +
    '<input type="range" id="'+id+'" min="'+lo+'" max="'+hi+'" step="'+step+'">';
  $('settings').append(block);
  $(id).oninput = e => {settings[id] = +e.target.value; render()};
}

// Layered sine waves form an engraved tidal chart on the sample cover.
let contours = '';
for (let i=0; i<56; i++) {
  let d = '';
  for (let x=0; x<=1000; x+=4) {
    const z = i/55;
    const y = 52 + z*162 + Math.sin(x*.007+z*2.7)*31 + Math.sin(x*.016-z*4)*16 +
      Math.sin(x*.011+z*6.8)*20 + 10*Math.cos(x*.023+z*4.5);
    d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
  }
  contours += '<path d="'+d+'"/>';
}
$('wave').innerHTML = '<svg viewBox="0 0 1000 260" stroke="currentColor" fill="none" stroke-width="1.45">'+contours+'</svg>';

function fit() {
  if ($('frame').hidden) return;
  const width = Number($('view').value);
  const factor = Math.min(1, $('frame').clientWidth / width);
  const w = width * factor;
  const book = $('book');
  book.style.width = width+'px';
  book.style.padding = (width*.055)+'px';
  book.style.left = (($('frame').clientWidth-w)/2)+'px';
  book.style.transform = 'scale('+factor+')';
  $('frame').style.height = Math.ceil(book.offsetHeight * factor) + 'px';
}
function render() {
  tokens = Typequarry.scale(settings);
  const width = Number($('view').value);
  $('meter').value = width+' px';
  for (const [id,,,,,unit] of fields) {
    $(id).value = settings[id];
    $(id+'Value').value = settings[id] + unit;
  }
  document.querySelectorAll('[data-preset]').forEach((el,i) => {
    el.setAttribute('aria-pressed', Object.keys(settings).every(k => settings[k] === presets[i][k]));
  });
  const font = $('family').value;
  $('book').style.fontFamily = font;
  for (const [selector,k] of [['.issue',0], ['h2',8], ['h3',5], ['p',2]]) {
    $('book').querySelector(selector).style.fontSize = tokens[k].at(width)+'px';
  }
  const sample = $('list');
  sample.style.fontFamily = font;
  sample.replaceChildren();
  for (const token of tokens.slice().reverse()) {
    const line = document.createElement('div');
    line.className = 'sample';
    line.style.fontSize = token.at(width)+'px';
    line.innerHTML = '<span class="detail">--text-'+token.name+'<br>'+token.at(width).toFixed(1)+' px</span><span>Aa 09</span>';
    sample.append(line);
  }
  fit();
}
document.querySelectorAll('[data-preset]').forEach((el, i) => {
  el.onclick = () => { Object.assign(settings,presets[i]); render() };
});
document.querySelectorAll('[data-mode]').forEach(el => {
  el.onclick = () => {
    $('frame').hidden = el.dataset.mode !== 'book';
    $('list').hidden = !$('frame').hidden;
    document.querySelectorAll('[data-mode]').forEach(other => other.setAttribute('aria-pressed', el === other));
    render();
  };
});
document.querySelectorAll('[data-width]').forEach(el => {
  el.onclick = () => { $('view').value = el.dataset.width; render() };
});
$('reset').onclick = () => {
  Object.assign(settings, presets[0]);
  $('title').textContent = 'Tidal Atlas';
  $('view').value = window.innerWidth < 740 ? Math.max(360,window.innerWidth) : 960;
  $('family').selectedIndex = 0;
  render();
};
$('view').oninput = $('family').onchange = render;
$('title').oninput = fit;
window.addEventListener('resize', fit);
$('code').onclick = () => {
  const field = $('source').querySelector('textarea');
  field.value = Typequarry.sheet(tokens);
  $('source').showModal();
  field.select();
};
$('close').onclick = () => $('source').close();
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([Typequarry.sheet(tokens)], {type:'text/css'}));
  a.download = 'typequarry.css';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
let timer;
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(Typequarry.sheet(tokens));
    $('status').textContent = 'Nine sizes copied';
    clearTimeout(timer);
    timer = setTimeout(() => $('status').textContent = '', 2000);
  } catch { $('code').click() }
};
if (window.innerWidth < 740) $('view').value = Math.max(360,window.innerWidth);
render();
