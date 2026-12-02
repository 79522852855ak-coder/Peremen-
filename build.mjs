// Собирает приложение: встраивает тексты гексаграмм в один index.html
// и кладёт сайт в www/ (для GitHub Pages и для Android-сборки).
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';

const parts = ['d1', 'd2', 'd3', 'd4'].map(f => readFileSync(`src/data/${f}.js`, 'utf8'));
const data = parts.join('\n');
const html = readFileSync('src/app.html', 'utf8').replace('/*DATA*/', () => data);

// Проверка данных: 64 гексаграммы, по 6 черт, все фигуры разные
const H = [];
new Function('H', data)(H);
const T = [[1,1,1],[1,1,0],[1,0,1],[1,0,0],[0,1,1],[0,1,0],[0,0,1],[0,0,0]];
const keys = new Set(H.map(h => T[h.lo].join('') + T[h.up].join('')));
if (H.length !== 64 || keys.size !== 64 || H.some((h, i) => h.n !== i + 1 || h.l.length !== 6)) {
  throw new Error('Ошибка в данных гексаграмм');
}

writeFileSync('index.html', html);

const version = Date.now().toString(36);
const sw = readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version);

rmSync('www', { recursive: true, force: true });
mkdirSync('www', { recursive: true });
writeFileSync('www/index.html', html);
writeFileSync('www/sw.js', sw);
writeFileSync('sw.js', sw);
cpSync('manifest.webmanifest', 'www/manifest.webmanifest');
cpSync('icons', 'www/icons', { recursive: true });
console.log(`Готово: 64 гексаграммы, index.html ${(html.length / 1024).toFixed(0)} КБ, версия ${version}`);
