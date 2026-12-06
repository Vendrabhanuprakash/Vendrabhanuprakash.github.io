(() => {
  const THREE = window.THREE;
  if (!THREE) return;

  const signal = document.querySelector(".signal");
  const canvas = document.querySelector("#signal-canvas");
  const image = signal.querySelector("img");
  const instructions = document.querySelector("#scene-instructions");
  const toggle = signal.querySelector(".motion-toggle");
  const focusLabel = signal.querySelector("[data-focus-label]");
  const stage = canvas.parentElement;
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const fullTurn = 2 * Math.PI;
  const violet = 0xbba3ff;
  const lavender = 0xe2dbff;
  const mint = 0x9cf8dc;
  const colors = { python: violet, web: 0x8bdfff, ml: mint };
  const labels = { python: "Radio telescope", web: "Django server stack", ml: "Machine learning data clusters" };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  camera.position.set(4.1, 3.05, 8.3);
  camera.lookAt(0, 0.12, 0);
  scene.add(new THREE.AmbientLight(0xe5d7ff, 2.0));

  const key = new THREE.DirectionalLight(0xf0e5ff, 3);
  key.position.set(-3, 5, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x8869ff, 2.1);
  rim.position.set(4, 3, -4);
  scene.add(rim);

  const vector = (x, y, z) => new THREE.Vector3(x, y, z);

  function drawLine(group, points, color, opacity = 1, closed = false) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
    const line = closed ? new THREE.LineLoop(geometry, material) : new THREE.Line(geometry, material);
    group.add(line);
    return line;
  }

  function circle(group, radius, y, color, opacity) {
    const points = Array.from({ length: 80 }, (_, i) => {
      const angle = i * fullTurn / 80;
      return vector(radius * Math.cos(angle), y, radius * Math.sin(angle));
    });
    return drawLine(group, points, color, opacity, true);
  }

  function makeMesh(group, geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  function bar(group, a, b, radius, material) {
    const direction = b.clone().sub(a);
    const midpoint = a.clone().lerp(b, 0.5);
    const mesh = makeMesh(group, new THREE.CylinderGeometry(radius, radius, direction.length(), 8), material, ...midpoint);
    mesh.quaternion.setFromUnitVectors(vector(0, 1, 0), direction.normalize());
    return mesh;
  }

  function surface(group, rows, columns, pointAt, material) {
    const positions = [];
    const triangles = [];

    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        positions.push(...pointAt(row / rows, column / columns));
        if (row === rows || column === columns) continue;
        const start = row * (columns + 1) + column;
        const nextRow = start + columns + 1;
        triangles.push(start, nextRow, start + 1, nextRow, nextRow + 1, start + 1);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    return makeMesh(group, geometry, material, 0, 0, 0);
  }

  const base = new THREE.Group();
  scene.add(base);
  const grid = new THREE.GridHelper(28, 48, 0x8766e1, 0x6345ac);
  grid.position.y = -1.72;
  grid.material.transparent = true;
  grid.material.opacity = 0.31;
  scene.add(grid);
  const baseRing = circle(base, 2.45, -1.69, violet, 0.51);
  circle(base, 2.53, -1.69, violet, 0.23);
  circle(base, 1.98, -1.69, violet, 0.23);

  const ruler = [];
  for (let i = 0; i < 56; i++) {
    const angle = i * fullTurn / 56;
    const r = i % 7 === 0 ? 2.7 : 2.59;
    ruler.push(Math.cos(angle) * 2.55, -1.69, Math.sin(angle) * 2.55,
      Math.cos(angle) * r, -1.69, Math.sin(angle) * r);
  }
  const rulerGeometry = new THREE.BufferGeometry();
  rulerGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ruler), 3));
  base.add(new THREE.LineSegments(rulerGeometry, new THREE.LineBasicMaterial({ color: violet, transparent: true, opacity: 0.53 })));

  const starPositions = [];
  for (let i = 0; i < 155; i++) {
    starPositions.push(Math.sin(22.17 * i) * 12, Math.cos(8.11 * i) * 5 + 1, -4 - (i % 6));
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(starPositions), 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: lavender, size: 0.023, transparent: true, opacity: 0.54 })));

  function buildTelescope() {
    const model = new THREE.Group();
    const antenna = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0x8b75d0, metalness: 0.42, roughness: 0.42 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x362679, metalness: 0.48, roughness: 0.46 });
    const glint = new THREE.MeshBasicMaterial({ color: lavender });
    const aperture = new THREE.MeshStandardMaterial({
      color: 0x4126aa, metalness: 0.23, roughness: 0.5, transparent: true, opacity: 0.65, side: THREE.DoubleSide,
    });

    makeMesh(model, new THREE.CylinderGeometry(0.82, 0.94, 0.13, 36), darkSteel, 0, -1.63, 0);
    circle(model, 0.78, -1.55, lavender, 0.75);
    makeMesh(model, new THREE.CylinderGeometry(0.27, 0.39, 1.38, 14), darkSteel, 0, -0.87, 0);

    for (let i = 0; i < 4; i++) {
      const angle = i * fullTurn / 4 + 0.45;
      const x = Math.cos(angle);
      const z = Math.sin(angle);
      bar(model, vector(x * 0.71, -1.54, z * 0.71), vector(x * 0.24, -0.17, z * 0.24), 0.048, steel);
      bar(model, vector(x * 0.54, -1.04, z * 0.54), vector(0, -0.67, 0), 0.017, steel);
    }

    makeMesh(model, new THREE.SphereGeometry(0.36, 24, 12), steel, 0, -0.15, 0);
    antenna.position.y = -0.07;
    antenna.rotation.set(0.57, 0.06, -0.62);
    model.add(antenna);

    const dish = (radial, slice) => {
      const angle = slice * fullTurn;
      return vector(1.96 * radial * Math.cos(angle), 0.82 * radial ** 2, 1.96 * radial * Math.sin(angle));
    };
    surface(antenna, 16, 64, dish, aperture);

    for (let i = 1; i <= 14; i++) {
      const radial = i / 14;
      circle(antenna, radial * 1.96, 0.82 * radial ** 2 + 0.007, violet, 0.52);
    }

    for (let i = 0; i < 44; i++) {
      const points = Array.from({ length: 15 }, (_, j) => {
        const point = dish(j / 14, i / 44);
        point.y += 0.009;
        return point;
      });
      drawLine(antenna, points, lavender, i % 4 === 0 ? 0.83 : 0.39);
    }

    const ring = makeMesh(antenna, new THREE.TorusGeometry(1.96, 0.026, 8, 100), steel, 0, 0.82, 0);
    ring.rotation.x = Math.PI / 2;
    circle(antenna, 1.94, 0.845, lavender, 0.95);

    const feed = vector(0, 1.49, 0);
    for (let i = 0; i < 3; i++) {
      bar(antenna, dish(0.86, i / 3 + 0.09), feed, 0.024, steel);
    }
    bar(antenna, vector(0, 0.02, 0), feed, 0.043, steel);
    makeMesh(antenna, new THREE.SphereGeometry(0.082, 18, 12), glint, ...feed);

    const pulses = Array.from({ length: 3 }, () => circle(antenna, 1, 0, mint, 0.6));
    function update(time) {
      for (const [index, pulse] of pulses.entries()) {
        const phase = (time * 0.55 + index / pulses.length) % 1;
        pulse.scale.setScalar(0.22 + phase * 0.72);
        pulse.position.y = 1.45 + phase * 1.46;
        pulse.material.opacity = 0.82 * (1 - phase);
      }
    }

    return { model, update };
  }

  function buildServers() {
    const model = new THREE.Group();
    const dark = new THREE.MeshStandardMaterial({ color: 0x393187, metalness: 0.42, roughness: 0.4 });
    const recessed = new THREE.MeshStandardMaterial({ color: 0x1a1944, roughness: 0.74 });
    const cyan = new THREE.MeshBasicMaterial({ color: colors.web });
    const bright = new THREE.MeshBasicMaterial({ color: mint });
    const box = new THREE.BoxGeometry(2.9, 0.48, 1.64);
    const edges = new THREE.EdgesGeometry(box);
    const boxLine = new THREE.LineBasicMaterial({ color: 0xab9af8 });
    const layers = [];

    for (let i = 0; i < 3; i++) {
      const layer = new THREE.Group();
      model.add(layer);
      makeMesh(layer, box, dark, 0, 0, 0);
      layer.add(new THREE.LineSegments(edges, boxLine));
      makeMesh(layer, new THREE.BoxGeometry(2.73, 0.36, 0.067), recessed, 0, 0, 0.83);

      for (let j = 0; j < 7; j++) {
        makeMesh(layer, new THREE.BoxGeometry(0.25, 0.024, 0.027), cyan, -1.12 + (j % 4) * 0.3,
          j < 4 ? 0.06 : -0.03, 0.88);
      }

      for (let j = 0; j < 4; j++) {
        makeMesh(layer, new THREE.BoxGeometry(0.11, 0.1, 0.04), dark, 0.13 + j * 0.17, 0.03, 0.88);
      }

      const led = makeMesh(layer, new THREE.SphereGeometry(0.041, 12, 8), bright.clone(), 1.14, 0.05, 0.89);
      layers.push({ layer, led });
    }

    const lanes = [0.99, -0.99].map((z) => {
      const points = [vector(-2.17, -1.55, z), vector(-1.17, -1.55, z), vector(-0.65, -1.55, z * 0.5)];
      drawLine(model, points, colors.web, 0.7);
      const packet = makeMesh(model, new THREE.OctahedronGeometry(0.062), bright, 0, 0, 0);
      return { z, packet };
    });

    function update(time) {
      for (const [index, { layer, led }] of layers.entries()) {
        const lift = index * 0.78 + (index - 1) * 0.19 * Math.sin(time * 1.27);
        layer.position.y = -1.19 + lift;
        led.scale.setScalar(0.88 + 0.29 * (1 + Math.sin(time * 4.2 + index * 2.2)));
      }

      for (const [index, { packet, z }] of lanes.entries()) {
        const phase = (time * 0.6 + index * 0.45) % 1;
        packet.position.set(-2.12 + phase * 1.42, -1.52, z * (1 - 0.46 * phase ** 3));
      }
    }

    return { model, update };
  }

  function buildClusters() {
    const model = new THREE.Group();
    const domain = new THREE.Group();
    domain.position.y = 0.14;
    model.add(domain);
    const colors = [violet, mint];
    const points = [];
    const surfacePoint = (row, column) => {
      const y = 2.9 * (row - 0.5);
      const z = 2.65 * (column - 0.5);
      const x = 0.37 * Math.sin(y * 1.75) + 0.28 * z;
      return vector(x, y, z);
    };

    surface(domain, 14, 14, surfacePoint, new THREE.MeshBasicMaterial({
      color: 0xaba0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.14, depthWrite: false,
    }));

    for (let i = 0; i <= 11; i++) {
      drawLine(domain, Array.from({ length: 25 }, (_, j) => surfacePoint(i / 11, j / 24)), lavender, 0.36);
      drawLine(domain, Array.from({ length: 25 }, (_, j) => surfacePoint(j / 24, i / 11)), lavender, 0.36);
    }

    const dot = new THREE.SphereGeometry(0.06, 12, 8);
    const cube = new THREE.BoxGeometry(0.103, 0.103, 0.103);
    for (const [group, color] of colors.entries()) {
      const material = new THREE.MeshBasicMaterial({ color });
      const offset = group === 0 ? -1 : 1;
      for (let i = 0; i < 29; i++) {
        const x = offset * (1.14 + 0.52 * Math.sin(i * 2.39));
        const y = 0.24 * offset + 0.89 * Math.cos(i * 1.78);
        const z = 0.86 * Math.sin(i * 1.11);
        const sample = makeMesh(domain, group === 0 ? dot : cube, material, x, y, z);
        points.push(sample.position);
      }
    }

    const probe = makeMesh(domain, new THREE.OctahedronGeometry(0.15), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0);
    const links = Array.from({ length: 3 }, () => drawLine(domain, [vector(0, 0, 0), vector(0, 0, 0)], lavender, 0.77));
    for (const link of links) link.frustumCulled = false;

    function update(time) {
      probe.position.set(0.96 * Math.sin(time * 0.62), 0.36 + 0.68 * Math.cos(time * 0.62), 0.67);
      probe.rotation.y = time;
      const nearest = points
        .map((point) => ({ point, distance: probe.position.distanceToSquared(point) }))
        .sort((a, b) => a.distance - b.distance);

      for (const [index, link] of links.entries()) {
        const coordinates = link.geometry.attributes.position;
        coordinates.setXYZ(0, ...probe.position);
        coordinates.setXYZ(1, ...nearest[index].point);
        coordinates.needsUpdate = true;
      }
    }

    return { model, update };
  }

  const buildScene = { python: buildTelescope, web: buildServers, ml: buildClusters };
  const models = new Map();
  const rotation = { x: 0, y: 0 };
  let active;
  let paused = motionPreference.matches;
  let visible = true;
  let frame = 0;
  let lastTime;
  let time = 0;
  let sceneTime = 0;
  let contextLost = false;

  function requestDraw() {
    if (!frame && visible && !document.hidden && !contextLost) {
      frame = requestAnimationFrame(draw);
    }
  }

  function draw(now) {
    frame = 0;
    const delta = lastTime === undefined ? 0 : Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!paused) time += delta;

    const idle = 0.2 * Math.sin(time * 0.63);
    const entering = Math.min(1, (time - sceneTime) * 2.45);
    active.model.rotation.set(rotation.x, rotation.y + idle, 0);
    active.model.scale.setScalar(0.84 + 0.16 * (1 - (1 - entering) ** 3));
    active.update(time);
    renderer.render(scene, camera);

    if (!paused) requestDraw();
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height || contextLost) return;

    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(width, height, false);
    const halfHeight = 2.53;
    const halfWidth = halfHeight * width / height;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    requestDraw();
  }

  function showScene(kind) {
    const firstScene = !active;
    if (active) scene.remove(active.model);
    if (!models.has(kind)) models.set(kind, buildScene[kind]());
    active = models.get(kind);
    scene.add(active.model);
    baseRing.material.color.setHex(colors[kind]);
    canvas.setAttribute("aria-label", `${labels[kind]} in 3D`);
    rotation.x = 0;
    rotation.y = 0;
    sceneTime = (firstScene || paused) ? time - 1 : time;
    requestDraw();
  }

  function setPaused(next) {
    paused = next;
    const label = paused ? "Play 3D motion" : "Pause 3D motion";
    toggle.dataset.paused = String(paused);
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    lastTime = undefined;
    requestDraw();
  }

  function showCanvas(show) {
    canvas.hidden = !show;
    toggle.hidden = !show;
    instructions.hidden = !show;
    image.hidden = show;
    focusLabel.textContent = show ? "3D scenes" : "Focus area";
  }

  function rotate(deltaX, deltaY) {
    rotation.x = THREE.MathUtils.clamp(rotation.x + deltaY, -0.9, 0.9);
    rotation.y += deltaX;
    requestDraw();
  }

  signal.addEventListener("signalchange", (event) => showScene(event.detail));
  toggle.addEventListener("click", () => setPaused(!paused));
  motionPreference.addEventListener("change", (event) => setPaused(event.matches));

  let drag;
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.id) return;
    rotate((event.clientX - drag.x) * 0.011, (event.clientY - drag.y) * 0.011);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  canvas.addEventListener("lostpointercapture", () => { drag = undefined; });

  canvas.addEventListener("keydown", (event) => {
    const offsets = {
      ArrowLeft: [-0.19, 0], ArrowRight: [0.19, 0], ArrowUp: [0, -0.16], ArrowDown: [0, 0.16],
    };
    if (event.key === "Home") {
      event.preventDefault();
      rotation.x = 0;
      rotation.y = 0;
      requestDraw();
    } else if (offsets[event.key]) {
      event.preventDefault();
      rotate(...offsets[event.key]);
    }
  });

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    contextLost = true;
    showCanvas(false);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    showCanvas(true);
    resize();
  });

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastTime = undefined;
    requestDraw();
  }).observe(stage);

  document.addEventListener("visibilitychange", () => {
    lastTime = undefined;
    requestDraw();
  });

  showCanvas(true);
  showScene(signal.dataset.focus);
  setPaused(paused);
  resize();
})();
