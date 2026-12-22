import { build } from 'esbuild'; import fs from 'node:fs';
const goi = ['wasm', 'js', 'xe', 'vien'].map(k => `<script type="text/plain" id="ai_${k}">${fs.readFileSync(`vendor/nhan-dien/${k}.gz`).toString('base64')}</script>`).join('\n');
const pkg = JSON.parse(fs.readFileSync('package.json')); // tenBan: tên ngắn của bản, đổi mỗi lần phát hành
const o = { bundle: true, minify: true, write: false, loader: { '.woff2': 'dataurl', '.wasm': 'binary' }, external: ['module', 'fs', 'path', 'url'] };
const js = (await build({ ...o, entryPoints: ['src/main.js'], format: 'esm', target: 'es2022' })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const css = (await build({ ...o, entryPoints: ['src/style.css'] })).outputFiles[0].text;
fs.writeFileSync('DungVideo.html', fs.readFileSync('src/index.html', 'utf8').replaceAll('__VER__', pkg.version).replaceAll('__TEN__', pkg.tenBan).replace('<!--AI-->', () => goi).replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log((fs.statSync('DungVideo.html').size / 1e6).toFixed(1) + ' MB');
