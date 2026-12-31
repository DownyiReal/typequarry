const {scale,sheet} = require('./scale.js');
const test = require('node:test');
const assert = require('node:assert/strict');

test('base size matches endpoint constraints and interpolates linearly', () => {
  const tokens = scale();
  assert.equal(tokens.length,9);
  assert.deepEqual([0,360,900,1440,1920].map(tokens[2].at),[16,16,18,20,20]);
  assert.equal(tokens[3].at(360),16*1.18);
});
test('CSS expressions agree with increasing and decreasing scales', () => {
  for (const params of [{},{small:22,large:14,from:1.35,to:1.05},{small:16,large:16,from:1.2,to:1.2}]) {
    const tokens = scale(params);
    for (const t of tokens) {
      for (const width of [320,360,495,812,1440,1800]) {
        const match = t.css.match(/^clamp\(([.\d]+)rem, ([-.\d]+)rem ([-+]) ([.\d]+)vw, ([.\d]+)rem\)$/);
        const size = match ? Math.min(+match[5]*16, Math.max(+match[1]*16,
          +match[2]*16+(match[3]==='-'?-1:1)*match[4]*width/100)) : parseFloat(t.css)*16;
        assert.ok(Math.abs(size-t.at(width))<0.0001);
      }
    }
    assert.equal(sheet(tokens).match(/--text-/g).length,9);
  }
});
test('invalid input fails early', () => {
  for (const large of [0, -1, Infinity, NaN]) assert.throws(() => scale({large}),RangeError);
});
test('wrap groups keep nonadjacent repetitions separate', () => {
  const {group}=require('./scale.js');
  assert.deepEqual(group([1,1,2,1].map((lines,i)=>({width:360+12*i,lines}))),[
    {start:360,end:372,lines:1},{start:384,end:384,lines:2},{start:396,end:396,lines:1}
  ]);
  assert.deepEqual(group([]),[]);
});
