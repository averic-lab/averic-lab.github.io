// 굽기: 브라우저 안에서 장면을 만들어 OUT 폴더에 쓴다. 쓰는 법 → README.md
import fs from 'fs'; import zlib from 'zlib';
const D = new URL('.', import.meta.url).pathname, O = process.env.OUT;
export default async p => { p.on('pageerror', e => console.log('오류', e.message, e.stack?.slice(0, 600))); fs.mkdirSync(O, { recursive: true }); const log = []; for (const q of [process.env.Q]) { await p.goto(`file://${D}bake.html?${q}`); const o = await p.evaluate(() => window.bake()); for (const k in o) { const b = Buffer.from(o[k].d, 'base64'), z = zlib.gzipSync(b, { level: 9 }); fs.writeFileSync(`${O}/${k}-${q}.bin`, z); log.push(`${k}-${q} ${(b.length / 1024).toFixed(0)}KB → ${(z.length / 1024).toFixed(0)}KB ` + JSON.stringify(o[k].r)) } } return log.join('\n') }
