(() => {
  'use strict';
  const canvas = document.getElementById('silicon');
  if (!canvas) return;
  const scene = canvas.closest('.digit-scene');
  const buttons = [...scene.querySelectorAll('[data-sample]')];
  const caption = document.getElementById('sample-id');
  const question = document.getElementById('digit-scene-title');
  const explanation = document.getElementById('sample-explanation');
  const examples = buttons.map(button => JSON.parse(button.dataset.record));
  const copy = [
    ['Is this a <em>5</em> or a <em>9</em>?', 'It’s a 5. The classical model predicted 9. The trained CNN and CUDA implementation both predicted 5.'],
    ['Is this an <em>8</em> or a <em>1</em>?', 'It’s an 8. The classical model got it right. The CNN and CUDA implementation both predicted 1.']
  ];
  const context = typeof CanvasRenderingContext2D === 'undefined' ? null : canvas.getContext('2d');
  const bound = value => Math.max(0, Math.min(1, value));
  const reduce = () => document.documentElement.classList.contains('motion-paused');
  let selected = 0;
  let visible = false;
  let frame = 0;
  let angle = .25;
  let separation = .25;
  let pointer = 0;
  let selectedAt = 0;
  let colors;
  function readPalette() {
    const style = getComputedStyle(document.documentElement);
    const rgb = name => style.getPropertyValue(name).trim().split(/\s+/).map(Number);
    colors = {hue: rgb('--hue'), metal: rgb('--metal-rgb'), pixel: rgb('--chip-pixel')};
    requestDraw();
  }
  const rgba = (rgb, alpha = 1) => 'rgba(' + rgb.join(',') + ',' + alpha + ')';

  function requestDraw() {
    if (!context || !visible || frame || document.hidden) return;
    frame = requestAnimationFrame(render);
  }

  function showExample(index) {
    selected = index;
    selectedAt = performance.now();
    question.innerHTML = copy[index][0];
    explanation.textContent = copy[index][1];
    caption.textContent = 'Test sample #' + examples[index].id + ' / CNN prediction ' + examples[index].cnn;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    requestDraw();
  }

  function drawChip(width, height, phase) {
    const size = Math.min(width * .59, height * .62);
    const sine = Math.sin(angle);
    const cosine = Math.cos(angle);
    const rotation = .10 + separation * .25 + pointer * .15;
    function project(x, y, z) {
      const horizontal = x * Math.cos(rotation) - y * Math.sin(rotation);
      const depth = x * Math.sin(rotation) + y * Math.cos(rotation);
      const scale = (size * 3.6) / (3.6 - depth * sine - z * cosine);
      return [width * .51 + horizontal * scale, height * .47 + (depth * cosine - z * sine) * scale];
    }
    function polygon(points, fill, stroke) {
      context.beginPath();
      context.moveTo(...points[0]);
      for (const point of points.slice(1)) context.lineTo(...point);
      context.closePath();
      if (fill) {
        context.fillStyle = fill;
        context.fill();
      }
      if (stroke) {
        context.strokeStyle = stroke;
        context.stroke();
      }
    }
    function square(x, y, edge, z, fill, stroke) {
      const half = edge / 2;
      polygon([
        project(x - half, y - half, z), project(x + half, y - half, z),
        project(x + half, y + half, z), project(x - half, y + half, z)
      ], fill, stroke);
    }
    const metal = context.createLinearGradient(width * .12, height * .22, width * .8, height * .77);
    metal.addColorStop(0, rgba(colors.metal, .9));
    metal.addColorStop(.34, rgba(colors.hue, .43));
    metal.addColorStop(.56, rgba(colors.hue, .22));
    metal.addColorStop(1, rgba(colors.metal));
    const glass = context.createLinearGradient(width * .19, height * .28, width * .77, height * .69);
    glass.addColorStop(0, rgba(colors.hue, .2));
    glass.addColorStop(.53, '#131313');
    glass.addColorStop(1, rgba(colors.hue, .14));
    const edge = .52;
    const lowest = -.15 - separation * .22;
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;
    for (const side of [-1, 1]) {
      for (let pin = -10; pin <= 10; pin++) {
        const start = pin * .043;
        const spread = start * 1.61;
        for (const horizontal of [false, true]) {
          const point = (offset, reach) => horizontal ? project(reach, offset, lowest) : project(offset, reach, lowest);
          const end = point(spread, (.82 + .085 * Math.cos(pin * 2.4)) * side);
          context.beginPath();
          context.moveTo(...point(start, edge * side));
          context.lineTo(...point(start, .60 * side));
          context.lineTo(...point(spread, .71 * side));
          context.lineTo(...end);
          context.strokeStyle = rgba(colors.metal, .40);
          context.stroke();
          context.fillStyle = rgba(colors.metal, .61);
          context.fillRect(end[0] - .7, end[1] - .7, 1.4, 1.4);
        }
      }
    }
    for (let layer = -1; layer <= 1; layer++) {
      const layerZ = layer * (.075 + separation * .27);
      const sides = [[edge, -edge, edge, edge], [edge, edge, -edge, edge]];
      square(0, 0, edge * 2, layerZ - .058, '#141414', rgba(colors.metal, .48));
      for (const [x, y, endX, endY] of sides) {
        polygon([project(x, y, layerZ), project(endX, endY, layerZ),
          project(endX, endY, layerZ - .058), project(x, y, layerZ - .058)], metal, rgba(colors.metal, .72));
      }
      square(0, 0, edge * 2, layerZ, glass, rgba(colors.metal, .88));
      square(0, 0, .95, layerZ, null, rgba(colors.metal, .40));
      if (layer === 1) {
        examples[selected].pixels.forEach((luminance, cell) => {
          const value = luminance / 16 * phase;
          const color = rgba(colors.pixel.map(channel => Math.round(28 + value * (channel - 28))));
          context.shadowColor = rgba(colors.hue);
          context.shadowBlur = value > .4 ? value * 10 : 0;
          square((cell % 8 - 3.5) * .106, (Math.floor(cell / 8) - 3.5) * .106,
            .097, layerZ, color, rgba(colors.metal, value > .25 ? .85 : .21));
          context.shadowBlur = 0;
        });
      } else {
        for (let cell = 0; cell < 16; cell++) {
          square((cell % 4 - 1.5) * .22, (Math.floor(cell / 4) - 1.5) * .22,
            .195, layerZ, rgba(colors.hue, .15), rgba(colors.metal, .48));
        }
      }
    }
  }

  function render(now) {
    frame = 0;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(devicePixelRatio, 1.6);
    const width = Math.round(rect.width * ratio);
    const height = Math.round(rect.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const progress = bound((innerHeight * .86 - rect.top) / (innerHeight * .78));
    const targetAngle = reduce() ? .55 : .18 + .68 * progress;
    const targetSeparation = reduce() ? .62 : .17 + progress * .7;
    const phase = reduce() ? 1 : bound(.2 + (now - selectedAt) / 310);
    if (reduce()) {
      pointer = 0;
      angle = targetAngle;
      separation = targetSeparation;
    } else {
      angle += (targetAngle - angle) * .14;
      separation += (targetSeparation - separation) * .14;
    }
    drawChip(rect.width, rect.height, phase);
    if (phase < 1 || Math.abs(targetAngle - angle) + Math.abs(targetSeparation - separation) > .005) requestDraw();
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => showExample(i)));
  showExample(0);
  if (!context) return;
  readPalette();
  document.addEventListener('palettechange', readPalette);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      requestDraw();
    });
    observer.observe(canvas);
  } else {
    visible = true;
    requestDraw();
  }
  addEventListener('scroll', requestDraw, {passive: true});
  addEventListener('resize', requestDraw, {passive: true});
  document.addEventListener('visibilitychange', requestDraw);
  document.querySelector('.motion-toggle').addEventListener('click', requestDraw);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', requestDraw);
  scene.addEventListener('pointermove', event => {
    if (reduce() || event.pointerType !== 'mouse') return;
    const rect = scene.getBoundingClientRect();
    pointer = bound((event.clientX - rect.left) / rect.width) - .5;
    requestDraw();
  }, {passive: true});
  scene.addEventListener('pointerleave', () => { pointer = 0; requestDraw(); });
})();
