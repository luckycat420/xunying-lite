import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [target] = process.argv.slice(2);
if (!target) {
  console.error('Usage: node bundle.mjs <standalone.html>');
  process.exit(1);
}
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const code = ['demo-data.js', 'search.js', 'app.js'].map(file =>
  read(file)
    .replace(/^import \{[^\n]+\} from '\.\/(?:demo-data|search)\.js';\n/gm, '')
    .replace(/^export (?=(?:const|function) )/gm, '')
).join('\n');
const script = '\n(() => {\n' + code + '\n})();\n';
const css = '\n' + read('style.css') + '\n';
if (/<\/\s*(?:script|style)/i.test(script + css)) throw new Error('Unsafe eager closing tag in inline asset');
const hash = content => "'sha256-" + createHash('sha256').update(content, 'utf8').digest('base64') + "'";
const replace = (source, find, withText) => {
  if (!source.includes(find)) throw new Error('Missing bundle marker: ' + find);
  return source.replace(find, () => withText);
};
let html = replace(read('index.html'), 'style-src \'self\'; script-src \'self\'', 'style-src ' + hash(css) + '; script-src ' + hash(script));
html = replace(html, '<head>', '<!--\n' + read('LICENSE').trimEnd() + '\n-->\n<head>');
html = replace(html, '<link rel="stylesheet" href="./style.css">', '<style>' + css + '</style>');
html = replace(html, '  <script type="module" src="./app.js"></script>\n', '');
html = replace(html, '</body>', '<script>' + script + '</script>\n</body>');
writeFileSync(resolve(target), html, { encoding: 'utf8', flag: 'wx' });
console.log('Standalone demo written to ' + resolve(target));
