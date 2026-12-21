// Draws the app icon in the sizes a phone asks for. The picture is the row of answer keys seen as a
// scale: eight bars rising from the first step to its octave, the two tonics in brass, the third and
// the fifth lighter than the rest, and the half steps standing closer together.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const STEPS = [0, 2, 4, 5, 7, 9, 11, 12], W = 36, WHOLE = 16, HALF = 6, BASE = 401;
function bars() {
  let x = 0;
  const out = [];
  STEPS.forEach((s, i) => {
    if (i) x += STEPS[i] - STEPS[i - 1] === 1 ? HALF : WHOLE;
    const h = 110 + s * 15, fill = s % 12 === 0 ? '#E2B552' : s === 4 || s === 7 ? '#B3BDD6' : '#5E6A9A';
    out.push('<rect x="' + x + '" y="' + (BASE - h) + '" width="' + W + '" height="' + h + '" rx="12" fill="' + fill + '"/>');
    x += W;
  });
  return { width: x, svg: out.join('') };
}
/* round: corners for places that show the picture as it is; scale: how much of the square the bars fill */
function svg(round, scale) {
  const b = bars(), dx = (512 - b.width * scale) / 2, dy = 256 - 256 * scale;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="' + round + '" fill="#1A2142"/>'
    + '<g transform="translate(' + dx + ' ' + dy + ') scale(' + scale + ')">' + b.svg + '</g></svg>';
}

(async () => {
  const root = path.join(__dirname, '..');
  const make = (file, size, round, scale) => sharp(Buffer.from(svg(round, scale)), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(path.join(root, file));
  await make('icon-192.png', 192, 104, 1);
  await make('icon-512.png', 512, 104, 1);
  await make('icon-maskable.png', 512, 0, 0.76);       // phones cut this one to their own shape: keep the bars inside the safe middle
  await make('apple-touch-icon.png', 180, 0, 0.94);   // the iPhone rounds the corners itself
  console.log('icons written');
})();
