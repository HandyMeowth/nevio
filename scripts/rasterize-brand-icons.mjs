import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const MARK_PATH = "M4 27.08V4.92h4.98L22.46 21.17V4.92H28v22.16h-4.98L8.98 10.83V27.08H4Z";
const VIOLET = [0x7b, 0x5c, 0xff];
const WHITE = [255, 255, 255];

function parsePath(d) {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const points = [];
  let i = 0;
  let x = 0;
  let y = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === "M" || command === "L") {
      x = num();
      y = num();
      points.push([x, y]);
    } else if (command === "H") {
      x = num();
      points.push([x, y]);
    } else if (command === "h") {
      x += num();
      points.push([x, y]);
    } else if (command === "V") {
      y = num();
      points.push([x, y]);
    } else if (command === "v") {
      y += num();
      points.push([x, y]);
    } else if (command === "Z" || command === "z") {
      continue;
    } else {
      throw new Error(`Unsupported path command: ${command}`);
    }
  }
  return points;
}

const mark = parsePath(MARK_PATH);

function insidePolygon(px, py, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    const crosses = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

function insideRoundRect(px, py, size, radius) {
  if (px < 0 || py < 0 || px > size || py > size) return false;
  const left = px < radius;
  const right = px > size - radius;
  const top = py < radius;
  const bottom = py > size - radius;
  if (!left && !right) return true;
  if (!top && !bottom) return true;
  const cx = left ? radius : size - radius;
  const cy = top ? radius : size - radius;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const name = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}

function png(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function raster(size) {
  const samples = 4;
  const radius = size * (7 / 32);
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let violet = 0;
      let white = 0;
      const total = samples * samples;
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;
          if (!insideRoundRect(px, py, size, radius)) continue;
          const markX = (px / size) * 32;
          const markY = (py / size) * 32;
          if (insidePolygon(markX, markY, mark)) white += 1;
          else violet += 1;
        }
      }
      const offset = (y * size + x) * 4;
      const covered = violet + white;
      if (covered === 0) continue;
      const mix = white / covered;
      pixels[offset] = Math.round(VIOLET[0] * (1 - mix) + WHITE[0] * mix);
      pixels[offset + 1] = Math.round(VIOLET[1] * (1 - mix) + WHITE[1] * mix);
      pixels[offset + 2] = Math.round(VIOLET[2] * (1 - mix) + WHITE[2] * mix);
      pixels[offset + 3] = Math.round((covered / total) * 255);
    }
  }
  return png(size, size, pixels);
}

const targets = [
  ["public/brand/favicon/favicon-16.png", 16],
  ["public/brand/favicon/favicon-32.png", 32],
  ["public/brand/favicon/apple-touch-icon.png", 180],
];

for (const [file, size] of targets) {
  writeFileSync(file, raster(size));
}
