// Builds the page twice from the same source:
//   index.html        stands on its own on the web. GitHub Pages serves it from this folder, together
//                     with manifest.webmanifest, sw.js and the icons beside it.
//   dist/index.html   the version that runs inside Claude, where a page may not use the microphone.
// In src/page.html, <!--only:web--> ... <!--end--> and <!--only:claude--> ... <!--end--> mark what only
// one of them gets. The scripts see which one they are in through the constant BUILD.
const fs = require('fs');
const path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');

const js = ['core.js', 'audio.js', 'pitch.js', 'mic.js', 'ui.js'].map(src).join('\n');
if (js.includes('</script')) throw new Error('script text would close the script tag');
const page = src('page.html');
if (!page.includes('<!--SCRIPTS-->')) throw new Error('marker missing');

function build(variant, file) {
  const html = page
    .replace(/<!--only:(\w+)-->([\s\S]*?)<!--end-->(\n?)/g, (all, who, body, nl) => (who === variant ? body + nl : ''))
    .replace('<!--SCRIPTS-->', () => '<script>\nconst BUILD = ' + JSON.stringify(variant) + ';\n' + js + '</script>');
  if (/<!--(only:|end-->)/.test(html)) throw new Error('a conditional block was not closed');
  fs.mkdirSync(path.dirname(path.join(__dirname, file)), { recursive: true });
  fs.writeFileSync(path.join(__dirname, file), html);
  console.log(file, (html.length / 1024).toFixed(1) + ' KB');
}

build('web', 'index.html');
build('claude', 'dist/index.html');
