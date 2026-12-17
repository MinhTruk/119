/* Normalises the atlas script line and adds the studio translation + footer link.
   Safe to re-run. */
'use strict';
const fs = require('fs');
let s = fs.readFileSync('1.html', 'utf8');
const lines = s.split('\n');
const idx = lines.findIndex((l) => l.startsWith('<script>window.ATLAS='));
if (idx < 0) throw new Error('atlas line not found');
const line = lines[idx];
const marker = 'window.I18N = ';
const at = line.indexOf(marker);
if (at < 0) throw new Error('i18n marker not found');
const head = line.slice(0, at).replace(/;*$/, ';');
const rest = line.slice(at + marker.length);
const tailMatch = rest.match(/;*<\/script>[^]*$/);
if (!tailMatch) throw new Error('script close not found');
const json = rest.slice(0, rest.length - tailMatch[0].length);
const I = JSON.parse(json);
I.vi = I.vi || {}; I.fr = I.fr || {}; I.ru = I.ru || {};
I.vi['Presentation Studio'] = 'Xưởng trình bày';
I.fr['Presentation Studio'] = 'Studio de présentation';
I.ru['Presentation Studio'] = 'Студия презентаций';
lines[idx] = head + 'window.I18N = ' + JSON.stringify(I) + ';</script>';
s = lines.join('\n');

const foot = '  <a href="assets/countries/image-credits.md">Image credits</a>';
if (s.indexOf(foot) >= 0 && s.indexOf('href="3.html">Presentation Studio') < 0) {
  s = s.replace(foot, '  <a href="3.html">Presentation Studio</a>\n' + foot);
}
fs.writeFileSync('1.html', s);
console.log('1.html updated; marker ok:', s.includes('};window.I18N = '), 'footer link:', s.includes('href="3.html">Presentation Studio'));
