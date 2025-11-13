'use client';

import { useEffect, useRef } from 'react';

function drawHills(ctx, width, height) {
  const baseY = height * 0.65;
  const layers = [
    { color: '#0b3d28', offset: 0, amp: 40, freq: 0.004, alpha: 0.9 },
    { color: '#115839', offset: 25, amp: 55, freq: 0.003, alpha: 0.8 },
    { color: '#17734a', offset: 55, amp: 70, freq: 0.0025, alpha: 0.75 }
  ];

  layers.forEach((layer, i) => {
    ctx.save();
    ctx.globalAlpha = layer.alpha;
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    let y = 0;
    for (let x = 0; x <= width; x += 4) {
      y = baseY + layer.offset + Math.sin(x * layer.freq) * layer.amp + Math.cos(x * layer.freq * 0.6) * (layer.amp * 0.5);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

function drawTree(ctx, x, groundY, scale, sway, isUgly=false) {
  const trunkHeight = 40 * scale;
  const trunkWidth = 8 * scale;
  const trunkColor = isUgly ? '#5c2a9d' : '#5b3a29';
  const leafColor = isUgly ? '#ff4d57' : '#1f7a41';
  const leafColor2 = isUgly ? '#ff9f1a' : '#2e8b57';

  ctx.save();
  ctx.translate(x, groundY);
  ctx.rotate(sway * (isUgly ? 0.08 : 0.04));

  // Trunk
  ctx.fillStyle = trunkColor;
  ctx.beginPath();
  ctx.roundRect?.(-trunkWidth/2, -trunkHeight, trunkWidth, trunkHeight, 2 * scale);
  if (!ctx.roundRect) {
    ctx.rect(-trunkWidth/2, -trunkHeight, trunkWidth, trunkHeight);
  }
  ctx.fill();

  // Foliage - layered triangles/circles
  ctx.fillStyle = leafColor;
  const foliageLevels = isUgly ? 2 : 3;
  for (let i = 0; i < foliageLevels; i++) {
    const w = (40 - i * 10) * scale * (isUgly ? 1.2 : 1);
    const h = (28 - i * 6) * scale * (isUgly ? 0.9 : 1);
    const y = -trunkHeight - i * (10 * scale) + (isUgly ? (i % 2 === 0 ? 3 : -2) * scale : 0);
    ctx.beginPath();
    if (isUgly) {
      // wonky polygon
      ctx.moveTo(-w * 0.45, y);
      ctx.lineTo(w * 0.35, y - h * 0.3);
      ctx.lineTo(-w * 0.15, y - h * 0.8);
      ctx.lineTo(w * 0.5, y - h * 0.9);
      ctx.lineTo(0, y - h * 0.1);
      ctx.closePath();
    } else {
      // symmetric triangle-ish
      ctx.moveTo(0, y - h);
      ctx.lineTo(w/2, y);
      ctx.lineTo(-w/2, y);
      ctx.closePath();
    }
    ctx.fill();
  }

  // Accent blobs
  ctx.fillStyle = leafColor2;
  for (let i = 0; i < (isUgly ? 3 : 5); i++) {
    const r = (isUgly ? 3 : 2) * scale + Math.random() * (isUgly ? 4 : 2) * scale;
    const ox = (Math.random() * 16 - 8) * scale;
    const oy = -trunkHeight - (Math.random() * 30) * scale;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Some ugly trees get a face
  if (isUgly) {
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(-4 * scale, -trunkHeight - 10 * scale, 1.2 * scale, 0, Math.PI * 2);
    ctx.arc(4 * scale, -trunkHeight - 10 * scale, 1.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1 * scale;
    ctx.beginPath();
    ctx.arc(0, -trunkHeight - 6 * scale, 4 * scale, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }

  ctx.restore();
}

function drawForest(ctx, width, height, t, trees) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#78d0ff');
  sky.addColorStop(0.6, '#b6f0d8');
  sky.addColorStop(1, '#e8ffe8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Sun
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#ffe59e';
  const sunX = width * 0.15;
  const sunY = height * 0.2;
  const sunR = Math.min(width, height) * 0.08;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  drawHills(ctx, width, height);

  // Trees (back to front)
  const baseY = height * 0.7;
  for (let layer = 0; layer < 3; layer++) {
    const depth = layer / 3;
    trees.forEach((tree, idx) => {
      if (tree.layer !== layer) return;
      const sway = Math.sin(t * 0.001 + tree.offset) * (0.5 - depth) * 0.6;
      const y = baseY + tree.dy;
      drawTree(ctx, tree.x, y, tree.scale, sway, tree.isUgly);
    });
  }

  // Foreground grass
  const grass = ctx.createLinearGradient(0, height * 0.75, 0, height);
  grass.addColorStop(0, '#2fa15e');
  grass.addColorStop(1, '#1b7a46');
  ctx.fillStyle = grass;
  ctx.fillRect(0, height * 0.75, width, height * 0.25);
}

function useAnimation(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.floor(clientWidth * dpr);
      canvas.height = Math.floor(clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const trees = [];
    const seedTrees = () => {
      trees.length = 0;
      const width = canvas.clientWidth;
      const count = Math.max(30, Math.floor(width / 22));
      for (let i = 0; i < count; i++) {
        const layer = i % 3; // distribute into layers
        const x = (i / count) * width + (Math.random() * 40 - 20);
        const scale = 0.6 + layer * 0.25 + Math.random() * 0.2;
        const dy = (layer - 1) * 18 + Math.random() * 14;
        trees.push({
          x,
          dy,
          scale,
          layer,
          offset: Math.random() * 1000,
          isUgly: false
        });
      }
      // mark some ugly trees
      const uglyCount = Math.max(2, Math.floor(trees.length * 0.07));
      for (let i = 0; i < uglyCount; i++) {
        const idx = Math.floor(Math.random() * trees.length);
        trees[idx].isUgly = true;
      }
    };

    const onResize = () => {
      resize();
      seedTrees();
    };

    const observer = new ResizeObserver(onResize);
    observer.observe(canvas);
    onResize();

    let frame = 0;
    let raf = 0;
    const loop = (ts) => {
      frame = ts;
      drawForest(ctx, canvas.width, canvas.height, frame, trees);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [canvasRef]);
}

export default function Page() {
  const canvasRef = useRef(null);
  useAnimation(canvasRef);

  return (
    <main className="page">
      <section className="hero">
        <div className="content">
          <h1>Ugly Trees in a Beautiful Forest</h1>
          <p>
            A peaceful grove sways in the breeze. A few ugly trees stand out on purpose ?
            imperfect, quirky, and charming in their own way.
          </p>
        </div>
        <div className="scene" role="img" aria-label="Animated forest with some ugly trees">
          <canvas ref={canvasRef} className="canvas" />
        </div>
      </section>
      <footer className="footer">
        <span>Made with ?? and a dash of ugly</span>
      </footer>
    </main>
  );
}
