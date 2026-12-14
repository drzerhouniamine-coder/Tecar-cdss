#!/usr/bin/env node
/* Génère icons/icon-192.png et icon-512.png (même motif que icon.svg), sans dépendance. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(taille) {
  const s = taille / 512, fond = [0x0b, 0x1a, 0x2b], bleu = [0x6c, 0xb6, 0xff], blanc = [0xf4, 0xf7, 0xfb];
  const raw = Buffer.alloc((taille * 3 + 1) * taille);
  for (let y = 0; y < taille; y++) {
    raw[y * (taille * 3 + 1)] = 0;
    for (let x = 0; x < taille; x++) {
      const d = Math.hypot(x + 0.5 - taille / 2, y + 0.5 - taille / 2) / s;
      const col = d <= 62 ? blanc : (d >= 128 && d <= 172 ? bleu : fond);
      col.forEach((v, i) => { raw[y * (taille * 3 + 1) + 1 + x * 3 + i] = v; });
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(taille, 0); ihdr.writeUInt32BE(taille, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
[192, 512].forEach(t => fs.writeFileSync(path.join(__dirname, '..', 'icons', `icon-${t}.png`), png(t)));
console.log('Icônes générées.');
