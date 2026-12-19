const fs = require('fs');
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const buf = fs.readFileSync(inDir + '/' + name);
const len = buf.length;
let out = Buffer.allocUnsafe(len * 2 + 64);
let o = 0;
let i = 0;
function invalid(c1, c2) {
  out[o++] = c1; out[o++] = c2; out[o++] = 32;
  out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
  out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
}
while (i < len) {
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  let h = 0;
  let c1 = 88;
  let c2 = 88;
  let d1 = 0;
  let d2 = 0;
  let state = 0;
  while (h < 4 && i < len) {
    const b = buf[i++];
    if (b === 10) { state = 1; break; }
    if (b === 32) continue;
    h++;
    if (h <= 2) {
      let c = b;
      if (c >= 97 && c <= 122) c -= 32;
      if (c < 65 || c > 90) { state = 2; break; }
      if (h === 1) c1 = c; else c2 = c;
    } else if (b < 48 || b > 57) {
      state = 3;
      break;
    } else if (h === 3) {
      d1 = b - 48;
    } else {
      d2 = b - 48;
    }
  }
  if (state === 2 || state === 3) {
    if (state === 2) invalid(88, 88); else invalid(c1, c2);
    const j = buf.indexOf(10, i);
    i = j < 0 ? len : j + 1;
    continue;
  }
  if (state === 1 || h < 4) {
    if (h < 2) invalid(88, 88); else invalid(c1, c2);
    continue;
  }
  let n = 4;
  let acc = 0;
  let cyc = 0;
  let bad = false;
  while (i < len) {
    const b = buf[i++];
    if (b >= 48 && b <= 57) {
      if (++n > 34) { bad = true; break; }
      acc = acc * 10 + (b - 48);
      if (++cyc === 6) { acc %= 97; cyc = 0; }
    } else if (b === 10) {
      break;
    } else if (b === 32) {
      continue;
    } else {
      let c = b;
      if (c >= 97 && c <= 122) c -= 32;
      if (c < 65 || c > 90 || ++n > 34) { bad = true; break; }
      acc = acc * 100 + (c - 55);
      if (++cyc === 6) { acc %= 97; cyc = 0; }
    }
  }
  if (bad) {
    invalid(c1, c2);
    const j = buf.indexOf(10, i);
    i = j < 0 ? len : j + 1;
    continue;
  }
  let valid = false;
  if (n >= 15) {
    const head = ((c1 - 55) * 100 + (c2 - 55)) * 100 + d1 * 10 + d2;
    valid = ((acc % 97) * 27 + head) % 97 === 1;
  }
  if (valid) {
    out[o++] = c1; out[o++] = c2; out[o++] = 32;
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73;
    out[o++] = 68; out[o++] = 10;
  } else {
    invalid(c1, c2);
  }
}
fs.writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
