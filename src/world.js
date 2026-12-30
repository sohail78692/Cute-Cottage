// ============================================================================
// World builder: procedural cottage + garden, lighting, sky and presets
// ============================================================================
function buildWorld(renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 240);

  // ---------- procedural textures -> materials ----------
  const cv = {
    plaster: texPlaster(), roof: texRoof(), brick: texBrick(),
    wood: texWood('#8a5a34', 401), woodDark: texWood('#57381f', 402),
    fence: texWood('#c4c1b4', 404),
    grass: texGrass(), soil: texSoil(), stone: texStone(), rock: texRock(), bark: texBark(),
    shutter: texShutter('#4f7f8c', '#2e5560', '#86b5c0'),
  };
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });

  const M = {};
  M.plaster = std({ map: canvasTex(cv.plaster.color, { repeat: [2.2, 1.5] }), bumpMap: canvasTex(cv.plaster.bump, { srgb: false, repeat: [2.2, 1.5] }), bumpScale: 0.6, roughness: 0.95 });
  M.plasterGable = std({ map: canvasTex(cv.plaster.color, { repeat: [0.5, 0.5] }), bumpMap: canvasTex(cv.plaster.bump, { srgb: false, repeat: [0.5, 0.5] }), bumpScale: 0.6, roughness: 0.95 });
  M.wallWeather = new THREE.MeshStandardMaterial({ map: canvasTex(texWallWeather(), { wrap: false }), transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 });
  M.roof = std({ map: canvasTex(cv.roof.color, { repeat: [2.3, 2.4] }), bumpMap: canvasTex(cv.roof.bump, { srgb: false, repeat: [2.3, 2.4] }), roughnessMap: canvasTex(cv.roof.bump, { srgb: false, repeat: [2.3, 2.4] }), bumpScale: 0.42, roughness: 0.9 });
  M.roofTile = std({ color: '#ad6047', roughness: 0.86, metalness: 0 });
  M.roofPorch = std({ map: canvasTex(cv.roof.color, { repeat: [1.3, 1.0] }), bumpMap: canvasTex(cv.roof.bump, { srgb: false, repeat: [1.3, 1.0] }), bumpScale: 0.9, roughness: 0.9 });
  M.ridge = std({ color: '#9e4f3b', roughness: 0.9 });
  M.trim = std({ color: '#ded8c9', roughness: 0.84 });
  M.wood = std({ map: canvasTex(cv.wood.color, { repeat: [1.5, 1.8] }), bumpMap: canvasTex(cv.wood.color, { srgb: false, repeat: [1.5, 1.8] }), bumpScale: 0.045, roughness: 0.88 });
  M.woodDark = std({ map: canvasTex(cv.woodDark.color, { repeat: [1.6, 2.0] }), bumpMap: canvasTex(cv.woodDark.color, { srgb: false, repeat: [1.6, 2.0] }), bumpScale: 0.04, roughness: 0.9 });
  M.fence = std({ map: canvasTex(cv.fence.color, { repeat: [1.2, 1.6] }), bumpMap: canvasTex(cv.fence.color, { srgb: false, repeat: [1.2, 1.6] }), bumpScale: 0.025, roughness: 0.95 });
  M.door = std({ map: canvasTex(cv.wood.color, { repeat: [1, 1.4] }), bumpMap: canvasTex(cv.wood.color, { srgb: false, repeat: [1, 1.4] }), bumpScale: 0.045, roughness: 0.86 });
  M.doorDark = std({ map: canvasTex(cv.woodDark.color, { repeat: [1, 1] }), bumpMap: canvasTex(cv.woodDark.color, { srgb: false, repeat: [1, 1] }), bumpScale: 0.035, color: '#c9b39a', roughness: 0.9 });
  M.brick = std({ map: canvasTex(cv.brick.color, { repeat: [0.7, 2.3] }), bumpMap: canvasTex(cv.brick.bump, { srgb: false, repeat: [0.7, 2.3] }), roughnessMap: canvasTex(cv.brick.bump, { srgb: false, repeat: [0.7, 2.3] }), bumpScale: 0.55, roughness: 0.94 });
  M.foundation = std({ map: canvasTex(cv.stone.color, { repeat: [2.4, 0.45] }), roughness: 0.95 });
  M.flag = std({ map: canvasTex(cv.stone.color, { repeat: [0.55, 0.55] }), color: '#e2dcd0', roughness: 0.95 });
  M.grass = std({
    map: canvasTex(cv.grass.color, { repeat: [24, 24] }),
    bumpMap: canvasTex(cv.grass.bump, { srgb: false, repeat: [24, 24] }),
    bumpScale: 0.045, roughness: 1, vertexColors: true,
  });
  M.grassBlade = std({ color: '#66744d', roughness: 1, side: THREE.DoubleSide });
  const earthMap = canvasTex(cv.soil.color, { repeat: [2.4, 1.15] });
  const earthBump = canvasTex(cv.soil.bump, { srgb: false, repeat: [2.4, 1.15] });
  M.dirt = std({ map: earthMap, bumpMap: earthBump, bumpScale: 0.22, color: '#f0e5d2', roughness: 1 });
  M.bedrock = std({ map: earthMap, bumpMap: earthBump, bumpScale: 0.16, color: '#e6e3db', roughness: 1 });
  M.shutter = std({ map: canvasTex(cv.shutter.color, { repeat: [1, 1] }), roughness: 0.8 });
  M.bark = std({ map: canvasTex(cv.bark.color, { repeat: [1.4, 1.6] }), bumpMap: canvasTex(cv.bark.color, { srgb: false, repeat: [1.4, 1.6] }), bumpScale: 0.09, roughness: 0.98 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: '#50656c', roughness: 0.12, metalness: 0.04, envMapIntensity: 1.15, clearcoat: 0.85, clearcoatRoughness: 0.08, emissive: '#ffb347', emissiveIntensity: 0 });
  M.brass = std({ color: '#d8a542', metalness: 0.85, roughness: 0.28, envMapIntensity: 1.3 });
  M.metalDark = std({ color: '#22242a', roughness: 0.5, metalness: 0.6 });
  M.lamp = new THREE.MeshStandardMaterial({ color: '#fff3cf', emissive: '#ffb347', emissiveIntensity: 0, roughness: 0.35 });
  M.terracotta = std({ color: '#b9694b', roughness: 0.9 });
  M.soil = std({ map: canvasTex(cv.soil.color, { repeat: [1.1, 1.1] }), bumpMap: canvasTex(cv.soil.bump, { srgb: false, repeat: [1.1, 1.1] }), bumpScale: 0.12, color: '#b7a58a', roughness: 1 });
  M.rock = std({ map: canvasTex(cv.rock.color), bumpMap: canvasTex(cv.rock.bump, { srgb: false }), bumpScale: 0.11, color: '#c2bdae', roughness: 1 });
  // foliage: a mottled leaf texture multiplies the per-tone greens for a less "plastic" canopy
  const foliageTex = canvasTex(texFoliage(), { repeat: [2, 2] });
  M.leaf = ['#426d3b', '#507943', '#60834b', '#718d56'].map(c => std({ color: c, map: foliageTex, roughness: 0.96 }));
  M.flower = {};
  for (const [k, c] of Object.entries({ pink: '#c77c83', red: '#ad483c', yellow: '#d0ae5b', white: '#e7e0ce', purple: '#756b87', orange: '#bd784b', blue: '#627c91' })) M.flower[k] = std({ color: c, roughness: 0.92 });
  M.mailbox = std({ color: '#2f5d7c', roughness: 0.55, metalness: 0.25 });
  M.red = std({ color: '#a54035', roughness: 0.72 });
  M.zinc = std({ color: '#59636c', roughness: 0.42, metalness: 0.7, envMapIntensity: 0.9 });
  M.curtain = std({ color: '#f8f1e2', roughness: 0.96, envMapIntensity: 0.4 });
  M.deck = std({ map: canvasTex(cv.wood.color, { repeat: [6, 1.2] }), bumpMap: canvasTex(cv.wood.color, { srgb: false, repeat: [6, 1.2] }), bumpScale: 0.035, color: '#dcc4a2', roughness: 0.92, envMapIntensity: 0.4 });
  // keep image-based lighting subtle on matte materials (richer colour, stronger contrast)
  for (const k of ['plaster', 'plasterGable', 'roof', 'roofTile', 'roofPorch', 'ridge', 'trim', 'fence', 'wood', 'woodDark', 'door', 'doorDark', 'brick', 'foundation', 'flag', 'grass', 'grassBlade', 'dirt', 'bedrock', 'shutter', 'bark', 'terracotta', 'soil', 'rock', 'mailbox', 'red']) M[k].envMapIntensity = 0.32;
  M.leaf.forEach(m => { m.envMapIntensity = 0.3; });
  Object.values(M.flower).forEach(m => { m.envMapIntensity = 0.3; });

  // Outdoor equirectangular fill gives glass and glazed tile a sky/ground reflection
  // instead of the bright rectangular reflection from an indoor studio room.
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 1024; envCanvas.height = 512;
  const envCtx = envCanvas.getContext('2d');
  const envGrad = envCtx.createLinearGradient(0, 0, 0, envCanvas.height);
  envGrad.addColorStop(0, '#527a99');
  envGrad.addColorStop(0.28, '#95b2c0');
  envGrad.addColorStop(0.49, '#d6d5c5');
  envGrad.addColorStop(0.505, '#8d9a77');
  envGrad.addColorStop(0.72, '#59684a');
  envGrad.addColorStop(1, '#29362a');
  envCtx.fillStyle = envGrad; envCtx.fillRect(0, 0, envCanvas.width, envCanvas.height);
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  envTex.wrapS = THREE.RepeatWrapping; envTex.wrapT = THREE.ClampToEdgeWrapping;
  envTex.needsUpdate = true;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  // ---------- helpers ----------
  const add = (mesh, parent = scene, cast = true, recv = true) => {
    mesh.castShadow = cast; mesh.receiveShadow = recv; parent.add(mesh); return mesh;
  };
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const softBox = (w, h, d, mat, radius = 0.025) => new THREE.Mesh(
    new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w * 0.18, h * 0.18, d * 0.18)), mat,
  );
  const place = (mesh, x, y, z, parent = scene) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const blobGeoCache = new Map();
  function blobGeometry(radius, seed = 1, seg = 20, rings = 14) {
    const key = `${radius}_${seed}_${seg}`;
    if (blobGeoCache.has(key)) return blobGeoCache.get(key);
    const g = new THREE.SphereGeometry(radius, seg, rings);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const d = Math.sqrt(x * x + y * y + z * z) || 1;
      const nx = x / d, ny = y / d, nz = z / d;
      const n = 1 + 0.085 * Math.sin(nx * 3.4 + seed * 1.7) * Math.sin(ny * 2.9 + seed)
        + 0.06 * Math.sin(nz * 4.2 + seed * 2.3) + 0.035 * Math.sin((nx + ny + nz) * 6.1 + seed * 0.7);
      pos.setXYZ(i, x * n, y * n, z * n);
    }
    g.computeVertexNormals();
    blobGeoCache.set(key, g);
    return g;
  }

  // ---------- sky dome ----------
  const skyU = {
    topColor: { value: new THREE.Color('#5fa8e8') },
    horizonColor: { value: new THREE.Color('#cfe9ff') },
    bottomColor: { value: new THREE.Color('#9ac7e6') },
    sunDir: { value: new THREE.Vector3(9, 13, 8).normalize() },
    sunColor: { value: new THREE.Color('#fff3d9') },
    sunGlow: { value: 0.55 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 bottomColor;
      uniform vec3 sunDir; uniform vec3 sunColor; uniform float sunGlow;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y + 0.3;
        vec3 col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.5));
        col = mix(col, bottomColor, smoothstep(0.0, 0.5, -h));
        float sd = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * (pow(sd, 900.0) * 4.0 + pow(sd, 14.0) * 0.4 * sunGlow);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);

  // stars (night)
  const starRnd = mulberry32(9001);
  const starPos = [];
  for (let i = 0; i < 680; i++) {
    const az = starRnd() * Math.PI * 2;
    const el = Math.asin(0.04 + starRnd() * 0.96);
    const rad = 92;
    starPos.push(Math.cos(el) * Math.cos(az) * rad, Math.sin(el) * rad, Math.cos(el) * Math.sin(az) * rad);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.85, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false; stars.renderOrder = -9;
  scene.add(stars);

  // moon disc (night only) — placed inside the default home framing, upper-left of the sky
  const moonMat = new THREE.MeshBasicMaterial({ map: canvasTex(texMoon(), { srgb: true, wrap: false }), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40), moonMat);
  moon.position.set(-59, -2.7, -36.6); moon.lookAt(10.8, 5.8, 14.8); moon.renderOrder = -8; moon.visible = false;
  scene.add(moon);

  // ---------- lights ----------
  scene.fog = new THREE.Fog('#cfe6f7', 32, 112);
  const hemi = new THREE.HemisphereLight('#bfe0ff', '#8aa87a', 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6);
  sun.position.set(9, 13, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 45;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#bcd8ff', 0.35);
  rim.position.set(-7, 6, -9);
  scene.add(rim);
  // porch lamp (night)
  const lampLight = new THREE.PointLight('#ffb35c', 0, 10, 2);
  lampLight.position.set(0.72, 1.95, 3.2);
  scene.add(lampLight);
  const LAMP_BASE = 5; // night light intensity at full lamp value

  // ---------- outdoor terrain ----------
  // The cottage sits on continuous ground with a level yard around the buildings
  // and broad low rolls farther out, so there is no visible circular diorama edge.
  function terrainNoise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + 198491317;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
    const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
    const low = a + (b - a) * sx, high = c + (d - c) * sx;
    return low + (high - low) * sz;
  }
  const terrainSmooth = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
  function terrainHeight(x, z) {
    const distance = Math.hypot(x, z);
    const rollIn = terrainSmooth((distance - 8.5) / 12);
    const broad = (terrainNoise(x * 0.045, z * 0.045) - 0.5) * 2.8;
    const small = (terrainNoise(x * 0.13 + 19, z * 0.13 - 7) - 0.5) * 0.55;
    const distantRise = terrainSmooth((distance - 23) / 40) * (terrainNoise(x * 0.025 - 9, z * 0.025 + 5) - 0.5) * 2.1;
    return rollIn * (broad + small) + distantRise;
  }
  const terrainGeo = new THREE.PlaneGeometry(220, 220, 176, 176);
  terrainGeo.rotateX(-Math.PI / 2);
  const terrainPos = terrainGeo.attributes.position;
  const terrainColors = new Float32Array(terrainPos.count * 3);
  const terrainColor = new THREE.Color();
  for (let i = 0; i < terrainPos.count; i++) {
    const x = terrainPos.getX(i), z = terrainPos.getZ(i);
    terrainPos.setY(i, terrainHeight(x, z));
    const patch = terrainNoise(x * 0.09 + 37, z * 0.09 - 21);
    const moisture = terrainNoise(x * 0.035 - 14, z * 0.035 + 42);
    const value = 0.94 + patch * 0.035 + moisture * 0.025;
    terrainColor.setRGB(value * 0.94, value * 0.98, value * 0.88);
    terrainColors[i * 3] = terrainColor.r;
    terrainColors[i * 3 + 1] = terrainColor.g;
    terrainColors[i * 3 + 2] = terrainColor.b;
  }
  terrainPos.needsUpdate = true;
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(terrainColors, 3));
  terrainGeo.computeVertexNormals();
  const terrain = add(new THREE.Mesh(terrainGeo, M.grass), scene, false, true);
  terrain.receiveShadow = true;

  // A loose tree line breaks up the empty horizon and gives the property a real
  // landscape context. Instancing keeps the distant woodland inexpensive.
  {
    const treeRnd = mulberry32(7812);
    const treeCount = 176;
    const trunkGeo = new THREE.CylinderGeometry(0.075, 0.17, 1, 7, 1);
    const crownGeo = new THREE.ConeGeometry(1, 2, 32, 3);
    const trunkMat = std({ color: '#51473a', roughness: 1 });
    const crownMats = ['#263c2b', '#304631', '#3c5037'].map(color => std({ color, roughness: 1 }));
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const crowns = crownMats.map(mat => new THREE.InstancedMesh(crownGeo, mat, treeCount * 3));
    const dummyTree = new THREE.Object3D();
    const shade = new THREE.Color();
    for (let i = 0; i < treeCount; i++) {
      const a = treeRnd() * Math.PI * 2;
      const radius = 45 + Math.sqrt(treeRnd()) * 48;
      const x = Math.cos(a) * radius + (treeRnd() - 0.5) * 9;
      const z = Math.sin(a) * radius + (treeRnd() - 0.5) * 9;
      const groundY = terrainHeight(x, z);
      const height = 2.8 + treeRnd() * 1.8;
      dummyTree.position.set(x, groundY + height * 0.42, z);
      dummyTree.scale.set(0.62 + treeRnd() * 0.24, height * 0.84, 0.62 + treeRnd() * 0.24);
      dummyTree.rotation.set(0, treeRnd() * Math.PI, (treeRnd() - 0.5) * 0.06);
      dummyTree.updateMatrix(); trunks.setMatrixAt(i, dummyTree.matrix);
      for (let l = 0; l < 3; l++) {
        const crown = crowns[l];
        const crownScale = height * (l === 0 ? 0.26 : l === 1 ? 0.22 : 0.18) * (0.9 + treeRnd() * 0.2);
        dummyTree.position.set(
          x + (treeRnd() - 0.5) * height * 0.28,
          groundY + height * (0.54 + l * 0.15),
          z + (treeRnd() - 0.5) * height * 0.28,
        );
        dummyTree.scale.set(crownScale * (1.06 + treeRnd() * 0.22), crownScale, crownScale * (0.9 + treeRnd() * 0.22));
        dummyTree.rotation.set(treeRnd() * 0.35, treeRnd() * Math.PI, treeRnd() * 0.35);
        dummyTree.updateMatrix(); crown.setMatrixAt(i * 3 + l, dummyTree.matrix);
        shade.setScalar(0.88 + treeRnd() * 0.22);
        crown.setColorAt(i * 3 + l, shade);
      }
    }
    trunks.instanceMatrix.needsUpdate = true;
    crowns.forEach(crown => { crown.instanceMatrix.needsUpdate = true; if (crown.instanceColor) crown.instanceColor.needsUpdate = true; });
    trunks.castShadow = true; trunks.receiveShadow = true;
    crowns.forEach(crown => { crown.castShadow = true; crown.receiveShadow = true; });
    scene.add(trunks, ...crowns);
  }

  // ---------- house constants ----------
  const W = 4.2, D = 3.4, WALL_H = 2.7, BASE_H = 0.36;
  const WALL_CY = BASE_H + WALL_H / 2;
  const WALL_TOP = BASE_H + WALL_H;
  const RISE = 1.9;
  const RIDGE_Y = WALL_TOP + RISE;
  const ROOF_ANG = Math.atan2(RISE, W / 2);
  const COS_A = Math.cos(ROOF_ANG), SIN_A = Math.sin(ROOF_ANG);
  const ROOF_Z = D + 0.9;

  const house = new THREE.Group();
  scene.add(house);

  // foundation
  add(place(softBox(W + 0.38, 0.42, D + 0.38, M.foundation, 0.04), 0, 0.18, 0, house), house);
  // low foundation air vents under each front window
  for (const vx of [-1.32, 1.32]) {
    const vent = box(0.26, 0.12, 0.03, M.metalDark); vent.position.set(vx, 0.19, D / 2 + 0.2); house.add(vent);
    for (const vy of [-0.03, 0, 0.03]) {
      const bar = box(0.22, 0.012, 0.02, M.zinc); bar.position.set(vx, 0.19 + vy, D / 2 + 0.218); house.add(bar);
    }
  }
  // walls
  add(place(softBox(W, WALL_H, D, M.plaster, 0.035), 0, WALL_CY, 0, house), house);
  // Thin rain and soil staining gathers along the foot of the render, strongest
  // near the ground and almost invisible before it reaches window height.
  const weatherFront = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, 0.64), M.wallWeather);
  weatherFront.position.set(0, BASE_H + 0.32, D / 2 + 0.012); house.add(weatherFront);
  const weatherBack = weatherFront.clone();
  weatherBack.position.z = -(D / 2 + 0.012); weatherBack.rotation.y = Math.PI; house.add(weatherBack);
  for (const side of [-1, 1]) {
    const weatherSide = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.08, 0.64), M.wallWeather);
    weatherSide.position.set(side * (W / 2 + 0.012), BASE_H + 0.32, 0);
    weatherSide.rotation.y = side * Math.PI / 2; house.add(weatherSide);
  }
  // timber corner posts + top plates
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(place(box(0.16, WALL_H + 0.04, 0.16, M.woodDark), sx * (W / 2 - 0.02), WALL_CY, sz * (D / 2 - 0.02), house), house);
  }
  for (const sz of [-1, 1]) add(place(box(W + 0.2, 0.16, 0.1, M.woodDark), 0, WALL_TOP - 0.08, sz * (D / 2 + 0.04), house), house);
  for (const sx of [-1, 1]) add(place(box(0.1, 0.16, D + 0.2, M.woodDark), sx * (W / 2 + 0.04), WALL_TOP - 0.08, 0, house), house);

  // gable triangle walls (front & back)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0); gableShape.lineTo(W / 2, 0); gableShape.lineTo(0, RISE); gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.16, bevelEnabled: false });
  gableGeo.translate(0, 0, -0.08);
  for (const sz of [-1, 1]) {
    add(place(new THREE.Mesh(gableGeo, M.plasterGable), 0, WALL_TOP, sz * (D / 2 + 0.02), house), house);
  }
  // king post on back gable only (front has round window)
  add(place(box(0.1, RISE - 0.12, 0.06, M.woodDark), 0, WALL_TOP + RISE / 2 - 0.06, -(D / 2 + 0.125), house), house);
  // short king post above the round window on the front gable
  add(place(box(0.09, 0.34, 0.06, M.woodDark), 0, WALL_TOP + 1.66, D / 2 + 0.125, house), house);
  // decorative half-timbering on both gables (studs, collar beam, angled braces), kept clear of the round window
  for (const sz of [-1, 1]) {
    const gz = sz * (D / 2 + 0.125);
    add(place(box(2.9, 0.11, 0.06, M.woodDark), 0, WALL_TOP + 0.2, gz, house), house);
    for (const sx of [-1, 1]) {
      const x = sx * 1.12;
      const topY = WALL_TOP + RISE * (1 - Math.abs(x) / (W / 2)) - 0.03;
      const botY = WALL_TOP + 0.24;
      add(place(box(0.09, topY - botY, 0.06, M.woodDark), x, (topY + botY) / 2, gz, house), house);
      const brace = box(0.07, 0.56, 0.055, M.woodDark);
      brace.position.set(sx * 1.56, WALL_TOP + 0.5, gz); brace.rotation.z = sx * 0.82;
      add(brace, house);
    }
  }

  // ---------- roof ----------
  // The slope length is measured ridge -> eave; adding 0.3 gives the eave overhang,
  // and the panels are nudged 0.15 down-slope so their tops meet cleanly at the ridge.
  const slopeLen = Math.hypot(W / 2, RISE);
  const roofL = slopeLen + 0.3;
  const roofThick = 0.14;
  const midX = W / 4, midY = WALL_TOP + RISE / 2;
  const nx = SIN_A, ny = COS_A; // outward normal for the right slope
  const dsX = COS_A * 0.15, dsY = SIN_A * 0.15; // down-slope shift
  const tileRows = 8, tileCols = 15, tileAcross = ROOF_Z / tileCols, tileStep = slopeLen / tileRows;
  const tileLength = tileStep * 1.32, tileThickness = 0.045;
  const tileGeo = new THREE.BoxGeometry(tileLength, tileThickness, tileAcross * 1.08, 1, 1, 4);
  const tilePos = tileGeo.attributes.position;
  for (let i = 0; i < tilePos.count; i++) {
    if (tilePos.getY(i) > 0) {
      const across = tilePos.getZ(i) / (tileAcross * 1.08 * 0.5);
      tilePos.setY(i, tilePos.getY(i) + 0.018 * Math.max(0, 1 - across * across));
    }
  }
  tilePos.needsUpdate = true; tileGeo.computeVertexNormals();
  const roofTilePalette = ['#874638', '#98503d', '#a35b43', '#8e4937', '#a86146', '#824638'];
  for (const side of [1, -1]) {
    const panel = box(roofL, roofThick, ROOF_Z, M.roof);
    panel.position.set(side * (midX + dsX + nx * roofThick / 2), midY - dsY + ny * roofThick / 2, 0);
    panel.rotation.z = -side * ROOF_ANG;
    add(panel, house);
    // Individual shallow barrel tiles overlap down the slope and catch real light
    // along their edges; the underlay only shows in the narrow joints.
    const tiles = new THREE.InstancedMesh(tileGeo, M.roofTile, tileRows * tileCols);
    tiles.position.set(side * (midX + dsX + nx * (roofThick + tileThickness * 0.5 + 0.012)), midY - dsY + ny * (roofThick + tileThickness * 0.5 + 0.012), 0);
    tiles.rotation.z = -side * ROOF_ANG;
    tiles.castShadow = true; tiles.receiveShadow = true;
    const tileRnd = mulberry32(2200 + side * 3), tileMatrix = new THREE.Object3D(), tileColor = new THREE.Color();
    let tileIndex = 0;
    for (let row = 0; row < tileRows; row++) for (let col = 0; col < tileCols; col++) {
      const along = 0.12 + row * tileStep;
      const q = side * (along - slopeLen / 2 - 0.15);
      const stagger = row % 2 ? 0.5 : 0;
      const z = -ROOF_Z / 2 + (col + 0.5 + stagger) * tileAcross;
      tileMatrix.position.set(q, 0, z);
      tileMatrix.rotation.set(0, (tileRnd() - 0.5) * 0.025, 0);
      tileMatrix.scale.set(0.94 + tileRnd() * 0.10, 0.9 + tileRnd() * 0.18, 0.96 + tileRnd() * 0.08);
      tileMatrix.updateMatrix(); tiles.setMatrixAt(tileIndex, tileMatrix.matrix);
      tileColor.set(roofTilePalette[(tileRnd() * roofTilePalette.length) | 0]);
      tileColor.multiplyScalar(0.92 + tileRnd() * 0.15);
      tiles.setColorAt(tileIndex++, tileColor);
    }
    tiles.instanceMatrix.needsUpdate = true;
    if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
    house.add(tiles);
    // barge boards (front + back)
    for (const ez of [-1, 1]) {
      const bb = box(roofL, 0.19, 0.07, M.trim);
      bb.position.set(side * (midX + dsX - nx * 0.09), midY - dsY - ny * 0.09, ez * (ROOF_Z / 2 - 0.02));
      bb.rotation.z = -side * ROOF_ANG;
      add(bb, house);
    }
    // eave fascia
    const fx = side * (W / 2 + COS_A * 0.28);
    const fy = RIDGE_Y - (RISE / (W / 2)) * Math.abs(fx);
    add(place(box(0.07, 0.2, ROOF_Z, M.trim), fx, fy - 0.08, 0, house), house);
    // rain gutter along the eave + downspout at the back corner with a kicked shoe
    const gx = side * (Math.abs(fx) + 0.075), gy = fy - 0.2;
    const gutter = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, ROOF_Z + 0.06, 12), M.zinc);
    gutter.rotation.x = Math.PI / 2; gutter.position.set(gx, gy, 0); add(gutter, house);
    for (const gz of [-1.5, 0, 1.5]) {
      const strap = box(0.03, 0.03, 0.16, M.zinc);
      strap.position.set(gx, gy + 0.05, gz); strap.rotation.z = side * 0.6; house.add(strap);
    }
    const spX = side * (Math.abs(fx) + 0.02), spZ = -(ROOF_Z / 2 - 0.14);
    const down = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, gy - 0.24, 10), M.zinc);
    down.position.set(spX + side * 0.03, (gy + 0.24) / 2, spZ); add(down, house);
    const shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.34, 10), M.zinc);
    shoe.position.set(spX + side * 0.045, 0.2, spZ + 0.1); shoe.rotation.x = 0.95; add(shoe, house);
  }
  // segmented ridge cap tiles
  const nRidge = 12;
  for (let i = 0; i < nRidge; i++) {
    const z = -ROOF_Z / 2 + (i + 0.5) * (ROOF_Z / nRidge);
    const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, ROOF_Z / nRidge + 0.05, 14), M.ridge);
    tile.rotation.x = Math.PI / 2;
    tile.position.set(0, RIDGE_Y + 0.11, z);
    add(tile, house);
  }

  // ---------- chimney ----------
  const chX = 1.12, chZ = 0.38;
  add(place(box(0.62, 1.95, 0.62, M.brick), chX, 4.48, chZ, house), house);
  add(place(box(0.8, 0.1, 0.8, M.foundation), chX, 5.5, chZ, house), house);
  // lead flashing apron where the stack meets the roof slope
  const flashing = box(0.88, 0.05, 0.88, M.zinc);
  flashing.position.set(chX, 4.17, chZ); flashing.rotation.z = -ROOF_ANG; add(flashing, house);
  // decorative brick course just under the cap
  add(place(box(0.68, 0.07, 0.68, M.foundation), chX, 5.38, chZ, house), house);
  for (const dz of [-0.15, 0.15]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.145, 0.36, 16), M.terracotta);
    pot.position.set(chX, 5.73, chZ + dz);
    add(pot, house);
    const flue = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: '#1a1410' }));
    flue.rotation.x = -Math.PI / 2; flue.position.set(chX, 5.915, chZ + dz);
    house.add(flue);
  }

  // ---------- windows ----------
  function makeWindow(w, h, { shutters = true, flowerBox = false, shutterW = 0.25 } = {}) {
    const g = new THREE.Group();
    // glass
    const glass = box(w, h, 0.04, M.glass); glass.position.z = 0.01; g.add(glass);
    // gathered cream curtains peeking out behind the mullions at both edges
    for (const s of [-1, 1]) {
      const cur = box(w * 0.2, h * 0.97, 0.012, M.curtain);
      cur.position.set(s * (w / 2 - w * 0.1), 0, 0.038); g.add(cur);
      const tie = box(w * 0.2 + 0.014, 0.03, 0.02, M.brass);
      tie.position.set(s * (w / 2 - w * 0.1), -h * 0.12, 0.046); g.add(tie);
    }
    // frame
    const fT = 0.1, fD = 0.13, fZ = 0.05;
    const parts = [
      [w + fT * 2, fT, fD, 0, h / 2 + fT / 2, fZ],
      [w + fT * 2, fT, fD, 0, -(h / 2 + fT / 2), fZ],
      [fT, h, fD, -(w / 2 + fT / 2), 0, fZ],
      [fT, h, fD, w / 2 + fT / 2, 0, fZ],
    ];
    for (const [pw, ph, pd, px, py, pz] of parts) {
      const m = box(pw, ph, pd, M.trim); m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; g.add(m);
    }
    // sill
    const sill = box(w + 0.34, 0.08, 0.24, M.trim); sill.position.set(0, -(h / 2 + fT + 0.04), 0.1); sill.castShadow = true; g.add(sill);
    // mullions (2x2)
    for (const [mw, mh, mx, my] of [[0.045, h, 0, 0], [w, 0.045, 0, 0]]) {
      const m = box(mw, mh, 0.055, M.trim); m.position.set(mx, my, 0.055); g.add(m);
    }
    // shutters
    if (shutters) {
      for (const s of [-1, 1]) {
        const sh = box(shutterW, h + 0.08, 0.045, M.shutter);
        sh.position.set(s * (w / 2 + fT + shutterW / 2 + 0.025), 0, 0.035);
        sh.castShadow = true; g.add(sh);
        // tiny hinges
        for (const hy of [-h * 0.3, h * 0.3]) {
          const hg = box(shutterW * 0.14, 0.07, 0.02, M.metalDark);
          hg.position.set(s * (w / 2 + fT + 0.035), hy, 0.065); g.add(hg);
        }
      }
    }
    // window flower box
    if (flowerBox) {
      const fb = box(w + 0.1, 0.2, 0.24, M.wood); fb.position.set(0, -(h / 2 + fT + 0.2), 0.17); fb.castShadow = true; g.add(fb);
      const soilTop = box(w, 0.03, 0.18, M.soil); soilTop.position.set(0, -(h / 2 + fT + 0.1), 0.17); g.add(soilTop);
      const cols = ['pink', 'red', 'yellow', 'white', 'pink', 'purple'];
      // brackets holding the box under the sill
      for (const s of [-1, 1]) {
        const br = box(0.055, 0.15, 0.17, M.woodDark);
        br.position.set(s * (w / 2 - 0.07), -(h / 2 + fT + 0.37), 0.1); g.add(br);
      }
      const r = mulberry32(31 + Math.round(w * 100));
      for (let i = 0; i < 7; i++) {
        const px = -w / 2 + 0.08 + (i / 6) * (w - 0.16);
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), M.leaf[i % M.leaf.length]);
        bush.position.set(px, -(h / 2 + fT + 0.045), 0.17 + (r() - 0.5) * 0.06); g.add(bush);
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), M.flower[cols[i % cols.length]]);
        bloom.position.set(px + (r() - 0.5) * 0.07, -(h / 2 + fT - 0.01), 0.19 + (r() - 0.5) * 0.05); g.add(bloom);
      }
    }
    return g;
  }
  // front windows sit clear of the corner posts (outer shutter edge 1.995 < post at 2.0)
  const fwL = makeWindow(0.7, 0.96, { flowerBox: true, shutterW: 0.2 }); fwL.position.set(-1.32, 1.98, D / 2 + 0.01); house.add(fwL);
  const fwR = makeWindow(0.7, 0.96, { flowerBox: true, shutterW: 0.2 }); fwR.position.set(1.32, 1.98, D / 2 + 0.01); house.add(fwR);
  const swR = makeWindow(0.8, 1.0, {}); swR.rotation.y = Math.PI / 2; swR.position.set(W / 2 + 0.01, 2.04, 0.1); house.add(swR);
  const swL = makeWindow(0.8, 1.0, {}); swL.rotation.y = -Math.PI / 2; swL.position.set(-(W / 2 + 0.01), 2.04, 0.1); house.add(swL);

  // round attic window on front gable
  const atticZ = D / 2 + 0.02 + 0.085;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.075, 16, 48), M.trim);
  ring.position.set(0, WALL_TOP + 0.98, atticZ + 0.02); ring.castShadow = true; house.add(ring);
  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 12, 48), M.trim);
  ringOuter.position.set(0, WALL_TOP + 0.98, atticZ); house.add(ringOuter);
  const atticGlass = new THREE.Mesh(new THREE.CircleGeometry(0.33, 48), M.glass);
  atticGlass.position.set(0, WALL_TOP + 0.98, atticZ + 0.005); house.add(atticGlass);
  const atticV = box(0.05, 0.62, 0.05, M.trim); atticV.position.set(0, WALL_TOP + 0.98, atticZ + 0.05); house.add(atticV);
  const atticH = box(0.62, 0.05, 0.05, M.trim); atticH.position.set(0, WALL_TOP + 0.98, atticZ + 0.05); house.add(atticH);

  // ---------- front door + porch ----------
  const doorG = new THREE.Group();
  doorG.position.set(0, BASE_H, D / 2);
  house.add(doorG);
  // frame
  for (const s of [-1, 1]) {
    const j = box(0.12, 1.9, 0.15, M.trim); j.position.set(s * 0.56, 0.95, 0.03); j.castShadow = true; doorG.add(j);
  }
  const header = box(1.36, 0.14, 0.16, M.trim); header.position.set(0, 1.95, 0.035); header.castShadow = true; doorG.add(header);
  // slab
  const slab = softBox(1.0, 1.82, 0.09, M.door, 0.018); slab.position.set(0, 0.91, 0.045); slab.castShadow = true; doorG.add(slab);
  // recessed panels
  for (const [pw, ph, py] of [[0.6, 0.62, 1.32], [0.6, 0.56, 0.5]]) {
    const inner = box(pw, ph, 0.02, M.doorDark); inner.position.set(0, py, 0.095); doorG.add(inner);
    const t = 0.045;
    for (const [sw, sh, sx, sy] of [[pw + t * 2, t, 0, ph / 2 + t / 2], [pw + t * 2, t, 0, -(ph / 2 + t / 2)], [t, ph, pw / 2 + t / 2, 0], [t, ph, -(pw / 2 + t / 2), 0]]) {
      const strip = box(sw, sh, 0.035, M.door); strip.position.set(sx, py + sy, 0.105); doorG.add(strip);
    }
  }
  // brass knob + backplate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.016, 20), M.brass);
  plate.rotation.x = Math.PI / 2; plate.position.set(0.36, 0.95, 0.095); doorG.add(plate);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.058, 20, 16), M.brass);
  knob.position.set(0.36, 0.95, 0.15); knob.castShadow = true; doorG.add(knob);
  // wrought-iron hinge straps with round finials
  for (const hy of [0.16, 1.66]) {
    const strap = box(0.3, 0.055, 0.02, M.metalDark); strap.position.set(-0.33, hy, 0.098); doorG.add(strap);
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.024, 12), M.metalDark);
    fin.rotation.x = Math.PI / 2; fin.position.set(-0.175, hy, 0.1); doorG.add(fin);
  }
  // brass kick plate, letter slot and floor threshold
  const kick = box(0.86, 0.1, 0.016, M.brass); kick.position.set(0, 0.06, 0.098); doorG.add(kick);
  const slotPlate = box(0.28, 0.08, 0.02, M.brass); slotPlate.position.set(0, 0.93, 0.102); doorG.add(slotPlate);
  const slot = box(0.2, 0.024, 0.012, M.metalDark); slot.position.set(0, 0.93, 0.112); doorG.add(slot);
  // seasonal wreath on the upper panel: leafy ring, red berries, bow
  const wreath = new THREE.Group(); wreath.position.set(0, 1.32, 0.14); doorG.add(wreath);
  const ringW = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.052, 10, 26), M.leaf[1]); ringW.castShadow = true; wreath.add(ringW);
  const wr = mulberry32(88);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + wr() * 0.3;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), M.leaf[i % 4]);
    leaf.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.03 * (wr() - 0.5)); leaf.scale.set(1, 0.55, 0.35); leaf.rotation.z = a + Math.PI / 2; wreath.add(leaf);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), M.red);
    berry.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.055); wreath.add(berry);
  }
  for (const s of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), M.red);
    bow.position.set(s * 0.06, -0.17, 0.03); bow.rotation.z = s * 1.9; bow.scale.z = 0.5; wreath.add(bow);
  }
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M.red); bowKnot.position.set(0, -0.17, 0.04); wreath.add(bowKnot);

  // timber porch deck + stone steps leading down to the path
  add(place(box(1.72, 0.08, 0.74, M.deck), 0, 0.37, 2.06), scene);          // top at 0.41
  add(place(box(1.72, 0.15, 0.05, M.woodDark), 0, 0.335, 2.43), scene);      // rim joist linking deck to top step
  add(place(box(1.2, 0.27, 0.4, M.foundation), 0, 0.135, 2.62), scene);      // top at 0.27
  add(place(box(1.5, 0.14, 0.38, M.foundation), 0, 0.07, 3.01), scene);      // top at 0.14

  // porch posts + beam + shed roof (kept inside the window frames so nothing collides)
  for (const s of [-1, 1]) {
    const post = box(0.1, 2.45, 0.1, M.woodDark); post.position.set(s * 0.72, 1.225, 2.72); post.castShadow = true; house.add(post);
    const base = box(0.17, 0.14, 0.17, M.foundation); base.position.set(s * 0.72, 0.07, 2.72); house.add(base);
  }
  const pBeam = box(1.64, 0.1, 0.11, M.woodDark); pBeam.position.set(0, 2.47, 2.72); pBeam.castShadow = true; house.add(pBeam);
  const porchSlope = 0.3;
  const porchRoof = box(1.72, 0.085, 1.34, M.roofPorch);
  porchRoof.position.set(0, 2.68, 2.3); porchRoof.rotation.x = porchSlope; porchRoof.castShadow = true; house.add(porchRoof);
  const porchFascia = box(1.74, 0.12, 0.05, M.trim);
  porchFascia.position.set(0, 2.68 - Math.sin(porchSlope) * 0.67 - 0.05, 2.3 + Math.cos(porchSlope) * 0.67); porchFascia.rotation.x = porchSlope; house.add(porchFascia);

  // wall lantern, mounted on the right porch post (clear of both windows)
  const lantern = new THREE.Group();
  lantern.position.set(0.72, 2.02, 2.78);
  house.add(lantern);
  const lPlate = box(0.1, 0.2, 0.03, M.metalDark); lPlate.position.set(0, 0, 0.01); lantern.add(lPlate);
  const lArm = box(0.035, 0.035, 0.18, M.metalDark); lArm.position.set(0, 0.1, 0.09); lantern.add(lArm);
  const lGlass = box(0.12, 0.17, 0.12, M.lamp); lGlass.position.set(0, 0.0, 0.19); lantern.add(lGlass);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 4), M.metalDark); lCap.rotation.y = Math.PI / 4; lCap.position.set(0, 0.14, 0.19); lantern.add(lCap);
  const lBase = box(0.14, 0.03, 0.14, M.metalDark); lBase.position.set(0, -0.1, 0.19); lantern.add(lBase);

  // hanging flower basket suspended from the porch beam
  {
    const hb = new THREE.Group(); hb.position.set(-0.36, 0, 2.8); house.add(hb);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), M.metalDark); chain.position.y = 2.29; hb.add(chain);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.woodDark);
    bowl.position.y = 2.17; bowl.castShadow = true; hb.add(bowl);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M.leaf[i % 4]);
      lf.position.set(Math.cos(a) * 0.1, 2.2 + (i % 2) * 0.04, Math.sin(a) * 0.1); lf.scale.set(1, 0.8, 1); lf.castShadow = true; hb.add(lf);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), M.flower[i % 2 ? 'pink' : 'white']);
      bl.position.set(Math.cos(a + 0.4) * 0.14, 2.24, Math.sin(a + 0.4) * 0.14); hb.add(bl);
      if (i % 2 === 0) {
        const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.28, 6), M.leaf[0]);
        vine.position.set(Math.cos(a) * 0.16, 2.03, Math.sin(a) * 0.16);
        vine.rotation.z = Math.cos(a) * 0.22; vine.rotation.x = -Math.sin(a) * 0.22; hb.add(vine);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), M.leaf[(i + 1) % 4]);
        tip.position.set(Math.cos(a) * 0.19, 1.88, Math.sin(a) * 0.19); tip.scale.set(1, 0.75, 1); hb.add(tip);
        const tipFlower = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M.flower[i % 4 === 0 ? 'pink' : 'white']);
        tipFlower.position.set(Math.cos(a) * 0.205, 1.925, Math.sin(a) * 0.185 + 0.04); hb.add(tipFlower);
      }
    }
  }

  // terracotta potted plants flanking the steps
  function makePot(x, z, s = 1, bloomKey = 'pink') {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.1 * s, 0.22 * s, 14), M.terracotta); pot.position.y = 0.11 * s; pot.castShadow = true; g.add(pot);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.16 * s, 0.05 * s, 14), M.terracotta); rim.position.y = 0.22 * s; rim.castShadow = true; g.add(rim);
    const soilTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.13 * s, 0.02, 12), M.soil); soilTop.position.y = 0.245 * s; g.add(soilTop);
    const r = mulberry32(Math.round(Math.abs(x) * 100) + Math.round(z * 100) + 7);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + r();
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 10, 8), M.leaf[i % 4]);
      leaf.position.set(Math.cos(a) * 0.07 * s, (0.3 + r() * 0.07) * s, Math.sin(a) * 0.07 * s);
      leaf.scale.set(1, 0.75, 1); leaf.castShadow = true; g.add(leaf);
    }
    for (let i = 0; i < 4; i++) {
      const a = r() * Math.PI * 2;
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 8, 6), M.flower[bloomKey]);
      bloom.position.set(Math.cos(a) * 0.1 * s, (0.4 + r() * 0.05) * s, Math.sin(a) * 0.1 * s); g.add(bloom);
    }
    g.position.set(x, 0, z); scene.add(g);
    return g;
  }
  makePot(-0.98, 3.32, 1.15, 'red');
  makePot(0.98, 3.32, 1.15, 'yellow');

  // ---------- path ----------
  function flagstone(radius, seed) {
    const r = mulberry32(seed);
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rad = radius * (0.78 + r() * 0.36);
      pts.push(new THREE.Vector2(Math.cos(a) * rad, Math.sin(a) * rad));
    }
    const shape = new THREE.Shape();
    shape.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= n; i++) {
      const p = pts[i % n];
      shape.lineTo(p.x, p.y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }
  const pathSpots = [[0.06, 3.44, 0.4, 1], [-0.24, 4.06, 0.36, 2], [0.22, 4.68, 0.42, 3], [0.0, 5.32, 0.35, 4], [-0.28, 5.95, 0.39, 5], [0.06, 6.5, 0.29, 6]];
  for (const [x, z, rad, seed] of pathSpots) {
    const st = add(new THREE.Mesh(flagstone(rad, 50 + seed), M.flag), scene, false, true);
    st.position.set(x, 0.02, z); st.rotation.y = seed * 0.9;
  }

  // ---------- picket fence ----------
  const picketShape = new THREE.Shape();
  picketShape.moveTo(-0.045, 0); picketShape.lineTo(0.045, 0); picketShape.lineTo(0.045, 0.68);
  picketShape.lineTo(0, 0.79); picketShape.lineTo(-0.045, 0.68); picketShape.closePath();
  const picketGeo = new THREE.ExtrudeGeometry(picketShape, { depth: 0.03, bevelEnabled: false });
  picketGeo.translate(0, 0, -0.015);
  const fenceZ = 4.78;
  for (const side of [-1, 1]) {
    const x0 = side * 1.15, x1 = side * 4.65;
    const n = 17;
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * ((i + 0.5) / n);
      const pk = new THREE.Mesh(picketGeo, M.fence);
      pk.position.set(x, 0.02, fenceZ);
      pk.scale.y = 0.94 + 0.08 * Math.sin(i * 3.7 + side);
      add(pk, scene, true, true);
    }
    for (const ry of [0.26, 0.56]) {
      const rail = box(Math.abs(x1 - x0) + 0.1, 0.055, 0.035, M.fence);
      rail.position.set((x0 + x1) / 2, ry, fenceZ - 0.04); rail.castShadow = true; scene.add(rail);
    }
    for (const px of [x0, (x0 + x1) / 2, x1]) {
      const post = box(0.11, 0.92, 0.11, M.fence); post.position.set(px, 0.46, fenceZ); post.castShadow = true; scene.add(post);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.12, 4), M.fence);
      cap.rotation.y = Math.PI / 4; cap.position.set(px, 0.98, fenceZ); cap.castShadow = true; scene.add(cap);
    }
  }

  // ---------- mailbox ----------
  const mb = new THREE.Group(); mb.position.set(-1.5, 0, 5.2); scene.add(mb);
  const mbPost = box(0.1, 1.05, 0.1, M.wood); mbPost.position.set(0, 0.525, 0); mbPost.castShadow = true; mb.add(mbPost);
  const mbBox = box(0.38, 0.24, 0.22, M.mailbox); mbBox.position.set(0, 1.17, 0); mbBox.castShadow = true; mb.add(mbBox);
  const mbRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.22, 18, 1, false, 0, Math.PI), M.mailbox);
  mbRoof.rotation.z = Math.PI / 2; mbRoof.rotation.y = Math.PI / 2; mbRoof.position.set(0, 1.29, 0); mbRoof.scale.set(1, 1, 0.55); mb.add(mbRoof);
  const mbFlagPole = box(0.03, 0.16, 0.03, M.red); mbFlagPole.position.set(0.2, 1.28, 0.02); mb.add(mbFlagPole);
  const mbFlag = box(0.1, 0.07, 0.03, M.red); mbFlag.position.set(0.25, 1.36, 0.02); mb.add(mbFlag);

  // ---------- birdhouse on a post ----------
  {
    const bh = new THREE.Group(); bh.position.set(4.3, 0, 0.2); bh.rotation.y = -0.55; scene.add(bh);
    const post = box(0.085, 1.5, 0.085, M.wood); post.position.y = 0.75; post.castShadow = true; bh.add(post);
    const base = box(0.42, 0.035, 0.38, M.woodDark); base.position.y = 1.51; base.castShadow = true; bh.add(base);
    const body = box(0.34, 0.36, 0.3, M.wood); body.position.y = 1.71; body.castShadow = true; bh.add(body);
    for (const s of [-1, 1]) {
      const rp = box(0.3, 0.035, 0.42, M.ridge); rp.position.set(s * 0.105, 1.955, 0); rp.rotation.z = -s * 0.62; rp.castShadow = true; bh.add(rp);
    }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), new THREE.MeshBasicMaterial({ color: '#20160f' }));
    hole.position.set(0, 1.75, 0.152); bh.add(hole);
    const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), M.woodDark);
    perch.rotation.x = Math.PI / 2; perch.position.set(0, 1.655, 0.2); bh.add(perch);
    const capTop = box(0.05, 0.05, 0.44, M.ridge); capTop.position.y = 2.045; bh.add(capTop);
  }

  // ---------- scattered fieldstones around the lawn ----------
  {
    const pr = mulberry32(777);
    const spots = [[2.85, 2.95], [-2.7, 3.45], [1.22, 5.15], [-1.75, 4.25], [3.4, -2.2], [-3.1, -2.35], [4.7, 1.95], [-5.0, 0.15], [2.4, 3.65], [-0.95, 6.35], [1.55, 6.0], [-2.2, 5.35], [5.2, -1.0], [-5.35, -1.35], [1.25, 2.98], [3.0, -3.3]];
    for (const [x, z] of spots) {
      const s = 0.07 + pr() * 0.07;
      const peb = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M.rock);
      peb.position.set(x, s * 0.45, z); peb.rotation.set(pr() * 3, pr() * 3, 0); peb.scale.set(1, 0.62, 0.85); peb.receiveShadow = true; scene.add(peb);
    }
  }

  // ---------- tree ----------
  const tree = new THREE.Group(); tree.position.set(-4.35, 0, 0.75); scene.add(tree);
  function limbBetween(a, b, baseRadius, tipRadius, radialSegments = 10) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start).normalize();
    // Extend the ends a little so the tapered segments meet without dark cap seams.
    start.addScaledVector(direction, -0.035); end.addScaledVector(direction, 0.035);
    const axis = end.clone().sub(start);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tipRadius, baseRadius, axis.length(), radialSegments), M.bark);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    return add(mesh, tree);
  }
  // A gently leaning, tapered trunk built from connected growth sections.
  const trunkPath = [
    [[0, 0.0, 0], [0.025, 0.62, 0.01], 0.29, 0.25],
    [[0.025, 0.62, 0.01], [0.045, 1.25, 0.025], 0.25, 0.205],
    [[0.045, 1.25, 0.025], [0.075, 1.88, 0.04], 0.205, 0.16],
    [[0.075, 1.88, 0.04], [0.05, 2.48, 0.055], 0.16, 0.11],
    [[0.05, 2.48, 0.055], [0.12, 3.18, 0.08], 0.11, 0.055],
    [[0.12, 3.18, 0.08], [0.15, 3.48, 0.1], 0.055, 0.03],
  ];
  for (const [a, b, r0, r1] of trunkPath) limbBetween(a, b, r0, r1, 12);
  // Flared roots merge into the trunk and taper naturally back into the soil.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.18;
    const reach = 0.42 + 0.12 * Math.sin(i * 2.4);
    limbBetween([0.01, 0.22, 0.01], [Math.cos(a) * reach, 0.015, Math.sin(a) * reach], 0.13, 0.018, 8);
  }
  // Primary boughs grow from staggered points on the trunk, then split into
  // finer limbs under the leaf mass instead of floating as separate cylinders.
  const mainBoughs = [
    [[0.04, 1.18, 0.02], [-0.92, 2.02, 0.28], 0.135, 0.055],
    [[0.05, 1.36, 0.02], [0.95, 2.14, 0.25], 0.13, 0.052],
    [[0.06, 1.58, 0.035], [-0.86, 2.72, -0.36], 0.12, 0.045],
    [[0.07, 1.72, 0.04], [0.82, 2.75, -0.38], 0.115, 0.043],
    [[0.07, 1.95, 0.05], [-0.48, 3.16, 0.58], 0.095, 0.036],
    [[0.08, 2.08, 0.06], [0.5, 3.24, 0.54], 0.09, 0.034],
    [[0.07, 2.28, 0.06], [-0.12, 3.62, -0.34], 0.075, 0.028],
    [[0.08, 2.38, 0.07], [0.2, 3.7, 0.28], 0.07, 0.026],
  ];
  for (const [a, b, r0, r1] of mainBoughs) limbBetween(a, b, r0, r1, 9);
  const branchForks = [
    [[-0.76, 1.88, 0.22], [-1.28, 2.42, 0.48], 0.06, 0.025],
    [[-0.72, 1.82, 0.2], [-1.34, 1.94, 0.5], 0.055, 0.021],
    [[0.72, 1.98, 0.2], [1.28, 2.56, 0.43], 0.058, 0.023],
    [[0.7, 2.0, 0.18], [1.3, 1.94, 0.45], 0.052, 0.02],
    [[-0.45, 2.75, -0.28], [-0.92, 3.17, -0.5], 0.045, 0.018],
    [[0.42, 2.82, -0.28], [0.93, 3.18, -0.5], 0.043, 0.017],
    [[-0.38, 3.05, 0.46], [-0.76, 3.48, 0.63], 0.035, 0.014],
    [[0.38, 3.08, 0.44], [0.75, 3.5, 0.64], 0.034, 0.014],
  ];
  for (const [a, b, r0, r1] of branchForks) limbBetween(a, b, r0, r1, 8);
  const canopy = new THREE.Group(); canopy.position.set(0.05, 2.95, 0); tree.add(canopy);
  const canopyParts = [
    [0, 0.25, 0, 1.0, 0], [0.95, 0.0, 0.3, 0.78, 1], [-0.9, 0.1, 0.15, 0.78, 2],
    [0.3, 0.85, -0.35, 0.72, 3], [-0.3, 0.7, 0.55, 0.66, 1], [0.15, -0.15, -0.8, 0.7, 2],
    [-0.65, -0.1, -0.55, 0.62, 0], [0.7, 0.5, 0.6, 0.55, 3],
    [-0.35, -0.35, 0.35, 0.62, 2], [0.5, 0.15, -0.55, 0.66, 1], [0.0, 1.0, 0.2, 0.58, 3], [0.95, 0.45, -0.15, 0.6, 0],
  ];
  for (const [bx, by, bz, rad, mi] of canopyParts) {
    const blob = new THREE.Mesh(blobGeometry(rad, 3 + mi + Math.abs(bx * 7), 22, 16), M.leaf[mi % M.leaf.length]);
    blob.position.set(bx, by, bz); blob.scale.y = 0.86; add(blob, canopy);
  }
  // Small overlapping leaves soften the seams between the crown's branch clusters.
  const foliageLeafGeo = new THREE.SphereGeometry(0.075, 7, 5);
  const treeLeafRnd = mulberry32(1198);
  const treeLeaves = new THREE.InstancedMesh(foliageLeafGeo, M.leaf[2], 980);
  const leafDummy = new THREE.Object3D(), leafTint = new THREE.Color();
  for (let i = 0; i < 980; i++) {
    const phi = Math.acos(2 * treeLeafRnd() - 1), theta = treeLeafRnd() * Math.PI * 2;
    const shell = Math.sin(phi);
    leafDummy.position.set(1.52 * shell * Math.cos(theta), 1.16 * Math.cos(phi), 1.42 * shell * Math.sin(theta));
    leafDummy.rotation.set(treeLeafRnd() * Math.PI, treeLeafRnd() * Math.PI, treeLeafRnd() * Math.PI);
    leafDummy.scale.set(0.72 + treeLeafRnd() * 0.7, 0.18 + treeLeafRnd() * 0.16, 0.38 + treeLeafRnd() * 0.45);
    leafDummy.updateMatrix(); treeLeaves.setMatrixAt(i, leafDummy.matrix);
    leafTint.setScalar(0.78 + treeLeafRnd() * 0.36);
    treeLeaves.setColorAt(i, leafTint);
  }
  treeLeaves.instanceMatrix.needsUpdate = true;
  if (treeLeaves.instanceColor) treeLeaves.instanceColor.needsUpdate = true;
  treeLeaves.castShadow = true; treeLeaves.receiveShadow = true; canopy.add(treeLeaves);
  // A few small apples, each with a short stem and a less uniform size.
  for (const [ax, ay, az] of [[1.38, 0.2, 0.85], [-1.26, 0.3, 0.81], [-0.24, 0.93, 1.17], [0.97, 0.61, 1.06], [0.43, -0.29, -1.42]]) {
    const fruit = new THREE.Group(); fruit.position.set(ax, ay, az);
    const ap = new THREE.Mesh(new THREE.SphereGeometry(0.065 + treeLeafRnd() * 0.018, 12, 10), M.red);
    ap.scale.set(0.94, 1.04, 0.94); ap.castShadow = true; fruit.add(ap);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.045, 5), M.bark);
    stem.position.y = 0.07; fruit.add(stem); canopy.add(fruit);
  }

  // ---------- bushes ----------
  const bushSpots = [
    [-2.15, 1.42, 0.48, 11], [-2.55, 1.0, 0.34, 12], [-1.72, 1.72, 0.3, 13],
    [2.2, 1.42, 0.45, 14], [2.62, 0.95, 0.34, 15], [1.75, 1.75, 0.28, 16],
    [2.55, -0.7, 0.42, 17], [-2.5, -0.75, 0.4, 18], [-2.3, -1.8, 0.46, 19], [2.1, -1.85, 0.42, 20],
  ];
  const bloomingBush = new Set([0, 3, 6, 9]);
  bushSpots.forEach(([x, z, rad, seed], idx) => {
    const b = new THREE.Mesh(blobGeometry(rad, seed, 18, 12), M.leaf[idx % M.leaf.length]);
    b.position.set(x, rad * 0.62, z); b.scale.y = 0.78;
    add(b, scene);
    const bushLeaves = new THREE.InstancedMesh(foliageLeafGeo, M.leaf[(idx + 1) % M.leaf.length], 56);
    const bushRnd = mulberry32(seed * 29), bushLeafDummy = new THREE.Object3D(), bushTint = new THREE.Color();
    for (let i = 0; i < 56; i++) {
      const phi = Math.acos(2 * bushRnd() - 1), theta = bushRnd() * Math.PI * 2, shell = Math.sin(phi);
      bushLeafDummy.position.set(rad * shell * Math.cos(theta), rad * 0.78 * Math.cos(phi), rad * shell * Math.sin(theta));
      bushLeafDummy.rotation.set(bushRnd() * Math.PI, bushRnd() * Math.PI, bushRnd() * Math.PI);
      bushLeafDummy.scale.set(0.58 + bushRnd() * 0.55, 0.16 + bushRnd() * 0.12, 0.34 + bushRnd() * 0.35);
      bushLeafDummy.updateMatrix(); bushLeaves.setMatrixAt(i, bushLeafDummy.matrix);
      bushTint.setScalar(0.82 + bushRnd() * 0.3); bushLeaves.setColorAt(i, bushTint);
    }
    bushLeaves.instanceMatrix.needsUpdate = true;
    if (bushLeaves.instanceColor) bushLeaves.instanceColor.needsUpdate = true;
    bushLeaves.castShadow = true; bushLeaves.receiveShadow = true; b.add(bushLeaves);
    if (bloomingBush.has(idx)) {
      const r = mulberry32(seed * 3);
      for (let k = 0; k < 5; k++) {
        const a = r() * Math.PI * 2, e = r() * 1.1;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), M.flower[k % 2 ? 'pink' : 'white']);
        dot.position.set(x + Math.cos(a) * Math.cos(e) * rad * 0.92, rad * 0.62 + Math.sin(e) * rad * 0.7, z + Math.sin(a) * Math.cos(e) * rad * 0.92);
        scene.add(dot);
      }
    }
  });

  // ---------- flowers ----------
  function makeFlower(x, z, colorKey, scale = 1, rnd = Math.random) {
    const g = new THREE.Group();
    const h = (0.28 + rnd() * 0.16) * scale;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * scale, 0.022 * scale, h, 6), M.leaf[0]);
    stem.position.y = h / 2; stem.rotation.z = (rnd() - 0.5) * 0.25; stem.rotation.x = (rnd() - 0.5) * 0.25;
    g.add(stem);
    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 6), M.leaf[1]);
      leaf.scale.set(1, 0.22, 0.5);
      leaf.position.set(s * 0.07 * scale, h * 0.35, 0.02);
      leaf.rotation.z = s * 0.5;
      g.add(leaf);
    }
    const head = new THREE.Group();
    head.position.y = h + 0.02;
    head.rotation.z = (rnd() - 0.5) * 0.25;
    const mat = M.flower[colorKey];
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.05 * scale, 9, 6), mat);
      petal.scale.set(0.58, 0.22, 1.02);
      petal.position.set(Math.cos(a) * 0.062 * scale, 0, Math.sin(a) * 0.062 * scale);
      petal.rotation.y = Math.PI / 2 - a;
      head.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.027 * scale, 8, 6), M.flower.yellow);
    center.position.y = 0.015 * scale;
    head.add(center);
    g.add(head);
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }
  const flowerRnd = mulberry32(1234);
  const flowerBeds = [
    [-3.3, 1.9, 1.2, ['pink', 'white', 'purple', 'yellow'], 8],
    [3.4, 1.6, 1.1, ['red', 'yellow', 'pink', 'white'], 8],
    [3.1, -1.1, 0.9, ['purple', 'pink', 'blue', 'white'], 6],
    [-3.1, -1.3, 0.85, ['yellow', 'orange', 'red', 'pink'], 6],
    [0.6, 4.15, 0.6, ['pink', 'yellow', 'white'], 4],
    [-0.95, 4.25, 0.55, ['purple', 'pink', 'white'], 4],
  ];
  for (const [bedIndex, [cx, cz, spread, cols, count]] of flowerBeds.entries()) {
    const edgeRnd = mulberry32(619 + bedIndex * 91);
    const bedShape = new THREE.Shape();
    const outline = [];
    const edgeCount = 13;
    for (let e = 0; e < edgeCount; e++) {
      const a = (e / edgeCount) * Math.PI * 2;
      const rad = spread * (0.82 + edgeRnd() * 0.22);
      outline.push(new THREE.Vector2(Math.cos(a) * rad, Math.sin(a) * rad * 0.68));
    }
    bedShape.moveTo(outline[0].x, outline[0].y);
    for (let e = 1; e < outline.length; e++) bedShape.lineTo(outline[e].x, outline[e].y);
    bedShape.closePath();
    const bedGeo = new THREE.ShapeGeometry(bedShape, 2); bedGeo.rotateX(-Math.PI / 2);
    const bed = new THREE.Mesh(bedGeo, M.soil);
    bed.position.set(cx, 0.018, cz); bed.receiveShadow = true; scene.add(bed);
    // Small individual fieldstones follow the uneven bed edge.
    for (let e = 0; e < edgeCount; e++) {
      const p = outline[e], stoneSize = 0.065 + edgeRnd() * 0.04;
      const edge = new THREE.Mesh(new THREE.DodecahedronGeometry(stoneSize, 0), M.rock);
      edge.position.set(cx + p.x, 0.045 + stoneSize * 0.25, cz - p.y);
      edge.rotation.set(edgeRnd() * 0.3, edgeRnd() * Math.PI, edgeRnd() * 0.3);
      edge.scale.set(1.25, 0.68, 0.86);
      edge.castShadow = true; edge.receiveShadow = true; scene.add(edge);
    }
    for (let i = 0; i < count; i++) {
      const a = flowerRnd() * Math.PI * 2, rr = Math.sqrt(flowerRnd()) * spread * 0.72;
      makeFlower(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr * 0.68, cols[i % cols.length], 0.85 + flowerRnd() * 0.45, flowerRnd);
    }
  }

  // watering can left by the front beds
  {
    const wc = new THREE.Group(); wc.position.set(1.42, 0, 3.62); wc.rotation.y = -0.9; scene.add(wc);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.22, 18), M.zinc); body.position.y = 0.11; body.castShadow = true; wc.add(body);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.103, 0.014, 8, 22), M.zinc); lip.rotation.x = Math.PI / 2; lip.position.y = 0.22; wc.add(lip);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.36, 10), M.zinc); spout.position.set(0.2, 0.2, 0); spout.rotation.z = -0.95; spout.castShadow = true; wc.add(spout);
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.03, 0.05, 12), M.zinc); rose.position.set(0.35, 0.3, 0); rose.rotation.z = -0.95; wc.add(rose);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 20, Math.PI), M.zinc); handle.position.set(-0.09, 0.13, 0); handle.rotation.z = 0.35; wc.add(handle);
  }

  // ---------- grass tufts (instanced) ----------
  const tuftPositions = [];
  for (let blade = 0; blade < 3; blade++) {
    const a = blade * Math.PI * 2 / 3;
    const dirX = Math.cos(a), dirZ = Math.sin(a), sideX = -dirZ * 0.014, sideZ = dirX * 0.014;
    const lean = 0.035 + blade * 0.008, height = 0.12 + blade * 0.018;
    tuftPositions.push(
      -sideX, 0, -sideZ, sideX, 0, sideZ, dirX * lean, height, dirZ * lean,
    );
  }
  const tuftGeo = new THREE.BufferGeometry();
  tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(tuftPositions, 3));
  tuftGeo.computeVertexNormals();
  const N_TUFTS = 600;
  const tufts = new THREE.InstancedMesh(tuftGeo, M.grassBlade, N_TUFTS);
  const tuftRnd = mulberry32(4321);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let placed = 0, guard = 0;
  while (placed < N_TUFTS && guard++ < 30000) {
    const a = tuftRnd() * Math.PI * 2, rr = Math.sqrt(tuftRnd()) * 6.8;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (Math.abs(x) < 2.5 && Math.abs(z) < 2.2) continue; // house + foundation
    if (Math.abs(x) < 1.05 && z > 2.3 && z < 3.3) continue; // deck steps + pots
    if (Math.hypot(Math.abs(x) - 0.98, z - 3.32) < 0.28) continue; // potted plants
    if (Math.hypot(x - 1.42, z - 3.62) < 0.26) continue; // watering can
    if (Math.abs(x) < 0.62 && z > 3.0 && z < 6.9) continue; // path corridor
    if (z > 4.58 && z < 4.98 && Math.abs(x) > 1.0 && Math.abs(x) < 4.8) continue; // fence
    if (Math.hypot(x + 4.35, z - 0.75) < 0.42) continue; // tree trunk
    if (Math.hypot(x - 4.3, z - 0.2) < 0.24) continue; // birdhouse post
    if (Math.hypot(x + 1.5, z - 5.2) < 0.3) continue; // mailbox
    let inBed = false;
    for (const [cx, cz, spread] of flowerBeds) {
      const dx = (x - cx) / (spread * 1.02), dz = (z - cz) / (spread * 0.76);
      if (dx * dx + dz * dz < 1) { inBed = true; break; }
    }
    if (inBed) continue;
    dummy.position.set(x, 0, z);
    dummy.rotation.set((tuftRnd() - 0.5) * 0.3, tuftRnd() * Math.PI, (tuftRnd() - 0.5) * 0.3);
    const s = 0.55 + tuftRnd() * 0.7;
    dummy.scale.set(s * 1.1, s * (0.55 + tuftRnd() * 0.72), s * 1.1);
    dummy.updateMatrix();
    tufts.setMatrixAt(placed, dummy.matrix);
    color.setHSL(0.24 + tuftRnd() * 0.055, 0.2 + tuftRnd() * 0.18, 0.7 + tuftRnd() * 0.2);
    tufts.setColorAt(placed, color);
    placed++;
  }
  tufts.count = placed;
  tufts.instanceMatrix.needsUpdate = true;
  if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
  tufts.castShadow = false; tufts.receiveShadow = true;
  scene.add(tufts);

  // ---------- rocks ----------
  for (const [x, z, s, ry] of [[0.95, 3.0, 0.24, 0.4], [-0.95, 3.55, 0.2, 1.3], [0.75, 5.7, 0.28, 2.1], [-0.85, 6.1, 0.22, 0.8], [3.9, -2.6, 0.3, 1.7], [-4.6, -2.3, 0.33, 0.2]]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M.rock);
    rock.position.set(x, s * 0.5, z); rock.rotation.set(0.3, ry, 0.15); rock.scale.set(1, 0.68, 0.85);
    add(rock, scene);
  }

  // ---------- butterflies ----------
  function makeButterfly(colorHex) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.6, side: THREE.DoubleSide, emissive: colorHex, emissiveIntensity: 0.15 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.1, 4, 6), M.metalDark);
    body.rotation.x = Math.PI / 2; g.add(body);
    const wL = new THREE.Group(), wR = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.bezierCurveTo(0.02, 0.12, 0.17, 0.15, 0.16, 0.04); shape.bezierCurveTo(0.15, -0.03, 0.06, -0.04, 0, 0);
    const wingGeo = new THREE.ShapeGeometry(shape);
    wingGeo.rotateX(-Math.PI / 2);
    const wing = new THREE.Mesh(wingGeo, mat); wL.add(wing);
    const wing2 = new THREE.Mesh(wingGeo, mat); wing2.scale.x = -1; wR.add(wing2);
    g.add(wL, wR);
    g.userData = { wL, wR };
    g.traverse(o => { o.castShadow = false; });
    scene.add(g);
    return g;
  }
  const butterflies = [
    { g: makeButterfly('#f59e42'), ph: 0.0, cx: 2.9, cz: 2.9, rx: 1.1, rz: 0.8, h: 0.75 },
    { g: makeButterfly('#7fb4ff'), ph: 2.4, cx: -2.8, cz: 2.4, rx: 1.0, rz: 0.7, h: 0.85 },
    { g: makeButterfly('#ffe066'), ph: 4.1, cx: 2.2, cz: -1.4, rx: 0.8, rz: 1.1, h: 0.7 },
  ];

  // ---------- clouds ----------
  // Overlapping lit volumes give the clouds depth and changing silhouettes as
  // the camera orbits; no billboard can turn edge-on or look like a decal.
  const cloudGeo = new THREE.SphereGeometry(1, 24, 16);
  const cloudPos = cloudGeo.attributes.position;
  for (let i = 0; i < cloudPos.count; i++) {
    const x = cloudPos.getX(i), y = cloudPos.getY(i), z = cloudPos.getZ(i);
    const ripple = 1 + 0.055 * Math.sin(x * 7.1 + z * 3.7) * Math.cos(y * 6.4 - z * 4.2)
      + 0.028 * Math.sin((x + y - z) * 13.0);
    cloudPos.setXYZ(i, x * ripple, y * ripple, z * ripple);
  }
  cloudGeo.computeVertexNormals();
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, depthWrite: true });
  const cloudMats = [{ material: cloudMat, opacity: 1 }];
  const clouds = [];
  // layers: [variation seed, dx, dy, dz, world width, opacity]
  function makeCloud(x, y, z, speed, phase, layers) {
    const def = { x, y, z, speed, phase, group: new THREE.Group() };
    const group = def.group;
    const puffRnd = mulberry32(Math.round((x + 100) * 31 + (z + 100) * 97));
    for (const [, dx, dy, dz, w, opacity] of layers) {
      const puffs = Math.max(5, Math.round(w * 0.48));
      for (let i = 0; i < puffs; i++) {
        const t = puffs === 1 ? 0.5 : i / (puffs - 1);
        const puff = new THREE.Mesh(cloudGeo, cloudMat);
        const breadth = w * (0.15 + puffRnd() * 0.075);
        puff.position.set(
          dx + (t - 0.5) * w * 0.68 + (puffRnd() - 0.5) * w * 0.1,
          dy + (puffRnd() - 0.5) * w * 0.16 + (i % 3 === 1 ? w * 0.075 : 0),
          dz + (puffRnd() - 0.5) * w * 0.3,
        );
        puff.scale.set(breadth, breadth * (0.5 + puffRnd() * 0.28), breadth * (0.75 + puffRnd() * 0.42));
        puff.rotation.set(puffRnd() * 0.3, puffRnd() * Math.PI, puffRnd() * 0.3);
        puff.material = cloudMat;
        puff.userData.layerOpacity = opacity;
        puff.castShadow = false; puff.receiveShadow = false;
        group.add(puff);
      }
    }
    group.position.set(x, y, z);
    group.scale.set(0.62, 0.52, 0.62);
    group.traverse(mesh => { if (mesh.isMesh) mesh.frustumCulled = false; });
    scene.add(group);
    clouds.push(def);
  }
  // Home-view composition (world positions chosen for the starting camera):
  // a hero cumulus high centre, a tower on the right, a low bank on the left,
  // a tiny far cloudlet, and a soft distant streak behind the roof line.
  makeCloud(-19.65, 4.35, -24.2, 0.16, 0.0, [
    [0, 0, 0, 0, 10.6, 1.0],
    [2, -4.3, -0.35, 0.8, 5.8, 0.95],   // smaller puff tucked onto the left shoulder
  ]);
  makeCloud(-11.61, 0.79, -35.76, 0.22, 1.7, [
    [3, 0, 0, 0, 9.6, 0.97],
    [1, 3.4, -0.3, 0.6, 6.6, 0.9],      // trailing flank
  ]);
  makeCloud(-40.5, -1.64, -17.42, 0.12, 3.4, [
    [1, 0, 0, 0, 11.2, 0.95],
  ]);
  makeCloud(-38.98, 3.97, -33.57, 0.26, 5.1, [
    [2, 0, 0, 0, 4.8, 0.9],
  ]);
  makeCloud(-21.85, -4.85, -43.06, 0.10, 2.3, [
    [4, 0, 0, 0, 12.0, 0.62],
  ]);
  // A loose ring of further clouds so every orbit direction has sky interest.
  makeCloud(19.2, -2.5, -52.6, 0.18, 0.6, [[1, 0, 0, 0, 12.0, 0.93]]);
  makeCloud(54.7, 1.5, -29.1, 0.14, 1.9, [[3, 0, 0, 0, 12.5, 0.94], [2, 4.6, -0.7, 0.5, 7.0, 0.85]]);
  makeCloud(50.0, -3.0, 14.3, 0.20, 4.2, [[0, 0, 0, 0, 10.5, 0.95]]);
  makeCloud(30.7, 0.5, 49.2, 0.17, 2.8, [[1, 0, 0, 0, 11.5, 0.93]]);
  makeCloud(-16.7, -3.5, 51.4, 0.24, 5.6, [[2, 0, 0, 0, 8.5, 0.9]]);
  makeCloud(-52.0, 1.0, 30.0, 0.13, 3.1, [[3, 0, 0, 0, 11.5, 0.93]]);
  makeCloud(-50.0, -4.5, 0.0, 0.21, 0.9, [[0, 0, 0, 0, 9.5, 0.9]]);

  // ---------- smoke sprites ----------
  const smokeTex = canvasTex(texSmoke(), { srgb: true, wrap: false });
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const mat = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 });
    const sp = new THREE.Sprite(mat);
    sp.userData.phase = i / 7;
    scene.add(sp); puffs.push(sp);
  }

  // ---------- fireflies ----------
  const fireflies = [];
  const ffRnd = mulberry32(2468);
  for (let i = 0; i < 16; i++) {
    const a = ffRnd() * Math.PI * 2, rr = 2.8 + ffRnd() * 3.4;
    const mat = new THREE.MeshBasicMaterial({ color: '#f6ffae', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat);
    m.position.set(Math.cos(a) * rr, 0.5 + ffRnd() * 1.4, Math.sin(a) * rr);
    m.userData = { bx: m.position.x, by: m.position.y, bz: m.position.z, ph: ffRnd() * 6.28, sp: 0.6 + ffRnd() * 0.8 };
    scene.add(m); fireflies.push(m);
  }

  // ---------- count stats ----------
  let meshCount = 0, triCount = 0;
  scene.traverse(o => {
    if (o.isMesh || o.isPoints) {
      meshCount++;
      const g = o.geometry;
      if (o.isMesh && g) {
        const n = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
        triCount += n * (o.isInstancedMesh ? o.count : 1);
      }
    }
  });

  // ---------- time-of-day presets ----------
  const PRESETS = {
    day: {
      top: '#2e82e0', horizon: '#bfe4ff', bottom: '#79b1e4',
      sunColor: '#fff0cf', glow: 0.75, sunPos: [9, 13, 8], sunIntensity: 2.7,
      hemiSky: '#bcdcff', hemiGround: '#7d9a70', hemiIntensity: 0.72,
      rim: 0.3, rimColor: '#bcd8ff',
      fog: '#a9d8fb', exposure: 1.0, windowEmissive: 0.0, lamp: 0, stars: 0, fireflies: 0, moon: 0,
      cloud: { light: '#ffffff', mid: '#e6f0fd', shade: '#a6bfe3', glow: '#ffffff', glowAmt: 0.0, opacity: 1.0 },
      env: true,
    },
    golden: {
      top: '#3b4c98', horizon: '#ffa05f', bottom: '#b26a7e',
      sunColor: '#ffb066', glow: 1.4, sunPos: [-10, 4.4, 6], sunIntensity: 3.1,
      hemiSky: '#ffd2a6', hemiGround: '#6b5a44', hemiIntensity: 0.5,
      rim: 0.3, rimColor: '#ffc48a',
      fog: '#f0b082', exposure: 1.05, windowEmissive: 0.55, lamp: 0.55, stars: 0.05, fireflies: 0.45, moon: 0,
      cloud: { light: '#ffe8c6', mid: '#ffbe93', shade: '#a5729d', glow: '#ffd48a', glowAmt: 0.55, opacity: 0.97 },
      env: true,
    },
    night: {
      top: '#040917', horizon: '#1d3058', bottom: '#0a1224',
      sunColor: '#a9c0ff', glow: 0.16, sunPos: [-7, 12, -5], sunIntensity: 0.62,
      hemiSky: '#3d5590', hemiGround: '#101724', hemiIntensity: 0.62,
      rim: 0.42, rimColor: '#7d9cff',
      fog: '#14203a', exposure: 1.1, windowEmissive: 1.15, lamp: 1, stars: 1, fireflies: 1, moon: 1,
      cloud: { light: '#93a7d9', mid: '#4d6297', shade: '#26345b', glow: '#b7c5e9', glowAmt: 0.32, opacity: 0.88 },
      env: false,
    },
  };

  let currentPreset = 'day';

  function applyPreset(name) {
    const p = PRESETS[name] || PRESETS.day;
    currentPreset = name;
    skyU.topColor.value.set(p.top);
    skyU.horizonColor.value.set(p.horizon);
    skyU.bottomColor.value.set(p.bottom);
    skyU.sunColor.value.set(p.sunColor);
    skyU.sunGlow.value = p.glow;
    skyU.sunDir.value.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]).normalize();

    sun.position.set(...p.sunPos);
    sun.color.set(p.sunColor);
    sun.intensity = p.sunIntensity;
    hemi.color.set(p.hemiSky);
    hemi.groundColor.set(p.hemiGround);
    hemi.intensity = p.hemiIntensity;
    rim.color.set(p.rimColor);
    rim.intensity = p.rim;

    scene.fog.color.set(p.fog);
    scene.background = new THREE.Color(p.fog);
    renderer.toneMappingExposure = p.exposure;

    M.glass.emissiveIntensity = p.windowEmissive;
    M.lamp.emissiveIntensity = p.lamp * 3.5;
    lampLight.intensity = p.lamp * LAMP_BASE;
    // sunlight / shadow casters change with the preset, so refresh the (otherwise static) shadow map
    renderer.shadowMap.needsUpdate = true;
    starMat.opacity = p.stars;
    stars.visible = p.stars > 0.01;
    moonMat.opacity = p.moon;
    moon.visible = p.moon > 0.01;
    for (const cm of cloudMats) {
      cm.material.color.set(p.cloud.light);
      cm.material.opacity = cm.opacity * p.cloud.opacity;
    }
    scene.environment = p.env ? envTex : null;
    state.fireflies = p.fireflies;
    state.lamp = p.lamp;
  }

  const state = { fireflies: 0, lamp: 0 };

  // ---------- animation ----------
  function update(dt, t) {
    // smoke
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const k = ((t * 0.13 + p.userData.phase) % 1 + 1) % 1;
      p.position.set(
        chX + Math.sin(k * 5.0 + i * 1.7) * 0.16 + k * 0.55,
        5.95 + k * 2.5,
        chZ + 0.15 + Math.cos(k * 4.0 + i) * 0.12 - k * 0.15
      );
      const sc = 0.35 + k * 1.55;
      p.scale.set(sc, sc, 1);
      p.material.opacity = 0.55 * (1 - k) * Math.min(1, k * 9) * (currentPreset === 'night' ? 0.3 : 0.9);
    }
    // clouds drift slowly across the sky with a little vertical movement
    for (const c of clouds) {
      c.x += dt * c.speed;
      if (c.x > 96) c.x = -96;
      const bob = Math.sin(t * 0.06 + c.phase) * 0.3;
      c.group.position.set(c.x, c.y + bob, c.z);
    }
    // canopy sway
    canopy.rotation.z = Math.sin(t * 0.65) * 0.015;
    canopy.rotation.x = Math.sin(t * 0.5 + 1.2) * 0.011;
    // butterflies
    for (const b of butterflies) {
      const a = t * 0.55 + b.ph;
      b.g.position.set(b.cx + Math.cos(a) * b.rx + Math.sin(a * 2.1) * 0.3, b.h + Math.sin(t * 1.7 + b.ph) * 0.22, b.cz + Math.sin(a * 1.3) * b.rz);
      b.g.rotation.y = -a + Math.PI / 2;
      const flap = 0.25 + Math.sin(t * 16 + b.ph * 2) * 0.75;
      b.g.userData.wL.rotation.z = flap;
      b.g.userData.wR.rotation.z = -flap;
    }
    // fireflies
    const ff = state.fireflies;
    for (const f of fireflies) {
      const u = f.userData;
      f.position.set(
        u.bx + Math.sin(t * 0.5 * u.sp + u.ph) * 0.55,
        u.by + Math.sin(t * 0.8 * u.sp + u.ph * 1.7) * 0.28,
        u.bz + Math.cos(t * 0.42 * u.sp + u.ph * 0.6) * 0.55
      );
      const blink = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.3 * u.sp + u.ph), 2);
      f.material.opacity = ff * blink;
      f.visible = ff > 0.01;
    }
    // lantern subtle flicker at night
    if (state.lamp > 0.02) {
      lampLight.intensity = state.lamp * LAMP_BASE * (0.92 + 0.08 * Math.sin(t * 9.0) * Math.sin(t * 3.7));
    }
  }

  return {
    scene, camera, applyPreset, update,
    meshCount, triangleCount: Math.round(triCount),
    get preset() { return currentPreset; },
  };
}
