#!/usr/bin/env node
/** Buat ikon PWA + aset sumber Capacitor dari satu SVG. Jalankan: npm run icons */
import fs from 'node:fs';
import sharp from 'sharp';

const icon = (pad = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${pad ? 0 : 112}" fill="#121212"/>
  <g transform="translate(256 250) scale(${pad ? 0.78 : 1}) translate(-256 -250)">
    <rect x="96" y="118" width="320" height="232" rx="34" fill="#fff" transform="rotate(-6 256 234)"/>
    <line x1="132" y1="176" x2="380" y2="150" stroke="#d4141c" stroke-width="7" stroke-linecap="round"/>
    <circle cx="176" cy="268" r="30" fill="#1f5fd6"/>
    <circle cx="256" cy="260" r="30" fill="#c81e1e"/>
    <circle cx="336" cy="252" r="30" fill="#13853f"/>
    <rect x="96" y="392" width="320" height="16" rx="8" fill="#d4141c"/>
    <rect x="96" y="414" width="320" height="16" rx="8" fill="#f5c400"/>
  </g>
</svg>`;

const out = async (svg, size, file) => {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
  console.log('✓', file);
};

fs.writeFileSync('public/favicon.svg', icon());
await out(icon(), 192, 'public/icons/icon-192.png');
await out(icon(), 512, 'public/icons/icon-512.png');
await out(icon(1), 512, 'public/icons/icon-maskable-512.png');
await out(icon(1), 180, 'public/apple-touch-icon.png');
// Sumber untuk `npx @capacitor/assets generate` (ikon & splash Android/iOS)
await out(icon(1), 1024, 'resources/icon.png');
await out(icon(1), 1024, 'resources/icon-foreground.png');
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#121212' } }).png().toFile('resources/icon-background.png');
const splash = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732"><rect width="2732" height="2732" fill="#121212"/><g transform="translate(1066 1066)">${icon(1).replace(/<\/?svg[^>]*>/g, '').replace('<rect width="512" height="512" rx="0" fill="#121212"/>', '')}</g></svg>`;
await sharp(Buffer.from(splash)).resize(2732, 2732).png().toFile('resources/splash.png');
await sharp(Buffer.from(splash)).resize(2732, 2732).png().toFile('resources/splash-dark.png');
console.log('✓ resources/splash.png');
