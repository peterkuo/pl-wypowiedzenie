// Project-specific icon: minimal geometric calendar sheet with PL check accent on #2c4c57.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.22;
  const topBar = n * 0.34;
  const stroke = Math.max(2, n * 0.055);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const inBox = x >= pad && x <= n - pad && y >= pad && y <= n - pad;
      const onBorder = inBox && (
        x < pad + stroke || x > n - pad - stroke ||
        y < pad + stroke || y > n - pad - stroke ||
        (y >= topBar && y <= topBar + stroke)
      );
      const onPin = y >= pad - stroke * 1.1 && y < pad && (
        Math.abs(x - n * 0.36) < stroke * 0.65 ||
        Math.abs(x - n * 0.64) < stroke * 0.65
      );
      const cx = n * 0.5;
      const cy = n * 0.62;
      const onPlus = (Math.abs(x - cx) < stroke * 0.55 && Math.abs(y - cy) < n * 0.13) ||
                     (Math.abs(y - cy) < stroke * 0.55 && Math.abs(x - cx) < n * 0.13);
      const ink = onBorder || onPin || onPlus;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x2c4c57, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
