import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createPaleoCreature } from './creature';
import { loadPaleoAssetCreature, PALEO_ASSETS, type PaleoVisualCreature } from './assetCreature';
import type { PaleoSpeciesId } from './species';
import { isNativePaleoSpeciesId } from './fieldRecords';
import type { PaleoCameraFocus } from './anatomy';

export function PaleoCreatureViewport({ speciesId, walking, autoRotate, focus = 'whole' }: {
  speciesId: PaleoSpeciesId; walking: boolean; autoRotate: boolean; focus?: PaleoCameraFocus;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const flags = useRef({ walking, autoRotate, focus });
  flags.current = { walking, autoRotate, focus };
  const refit = useRef<(() => void) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assetStatus, setAssetStatus] = useState<'loading' | 'asset' | 'base' | 'fallback'>('base');
  const credit = PALEO_ASSETS[speciesId];
  const nativeCloseup = isNativePaleoSpeciesId(speciesId);
  useEffect(() => {
    const container = mount.current;
    if (!container) return;
    // A quiet specimen stage makes broad pigment, grazing-scale relief and
    // the different skin/keratin/eye responses readable. These are display
    // choices, not a reconstruction of Cretaceous illumination. Keep the
    // established presentation of the other eleven species unchanged.
    const stage = nativeCloseup ? {
      background: '#172322', floor: '#29342d', exposure: 1.0,
      environment: .38, sky: '#e1e7dd', ground: '#30382b', ambient: .35,
      key: '#fff0d8', keyIntensity: 3.35, keySide: .3, keyFront: 1.3,
      fill: '#b9d4e3', fillIntensity: .45,
      floorSpan: 8, fogNear: 1.8, fogFar: 5,
    } : {
      background: '#d9ded6', floor: '#a4ac9c', exposure: 1.05,
      environment: .32, sky: '#edf2e7', ground: '#5b6353', ambient: .85,
      key: '#fff0dc', keyIntensity: 2.7, keySide: -.55, keyFront: .65,
      fill: '#c8d4e2', fillIntensity: .8,
      floorSpan: 3, fogNear: 2.5, fogFar: 6,
    };
    setError(null);
    setAssetStatus(PALEO_ASSETS[speciesId] ? 'loading' : 'base');
    container.dataset.modelSource = 'procedural';
    container.dataset.modelQuality = nativeCloseup ? 'native-closeup' : 'base';
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setError('当前设备未能创建三维视口；物种资料仍可阅读。');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = stage.exposure;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.setAttribute('aria-label', '可拖动旋转、滚轮缩放的仿生恐龙模型');
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stage.background);
    const camera = new THREE.PerspectiveCamera(36, 1, .05, 300);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = .075;
    controls.autoRotateSpeed = .55;
    controls.maxPolarAngle = Math.PI * .48;
    let animal: PaleoVisualCreature = createPaleoCreature(speciesId, { detail: 'near' });
    scene.add(animal.root);
    animal.root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(animal.root);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    let span = Math.max(size.x, size.y, size.z, 1);
    let radius = Math.max(.5, size.length() * .5);
    controls.target.copy(center);
    controls.minDistance = radius * .35;
    controls.maxDistance = radius * 5.5;
    const viewDirection = new THREE.Vector3(1.8, .48, .85).normalize();
    const fitCamera = (preserveDirection = false) => {
      if (preserveDirection) viewDirection.copy(camera.position).sub(controls.target).normalize();
      const focusedBounds = bounds.clone();
      const requested = flags.current.focus;
      animal.root.updateMatrixWorld(true);
      if (isNativePaleoSpeciesId(speciesId) && requested !== 'whole') {
        if (requested === 'head') {
          const skull = animal.root.getObjectByName('skull');
          if (skull) focusedBounds.setFromObject(skull).expandByScalar(span * .012);
        } else if (requested === 'feet') {
          focusedBounds.makeEmpty();
          const supportingLimbs = speciesId === 'edmontosaurus' ? ['hind', 'fore'] : ['hind'];
          for (const limb of supportingLimbs) for (const side of [-1, 1]) {
            const foot = animal.root.getObjectByName(`${limb}-${side}`)?.getObjectByName('digits');
            if (foot) focusedBounds.expandByObject(foot);
          }
          if (focusedBounds.isEmpty()) focusedBounds.copy(bounds);
          else focusedBounds.expandByScalar(span * .045);
        } else if (requested === 'tail') {
          const tail = animal.root.getObjectByName('tail-middle');
          const middle = tail?.getWorldPosition(new THREE.Vector3());
          if (middle) focusedBounds.setFromCenterAndSize(middle, new THREE.Vector3(size.x * .8, size.y * .5, size.z * .4));
        } else {
          const torso = animal.root.getObjectByName('pelvis-and-thorax');
          const middle = torso?.getWorldPosition(new THREE.Vector3());
          if (middle) focusedBounds.setFromCenterAndSize(middle, new THREE.Vector3(size.x * 1.1, size.y * .9, size.z * .48));
        }
      }
      const focusSize = focusedBounds.getSize(new THREE.Vector3());
      const focusCenter = focusedBounds.getCenter(new THREE.Vector3());
      const focusRadius = Math.max(.1, focusSize.length() * .5);
      container.dataset.focus = requested;
      const verticalFov = THREE.MathUtils.degToRad(camera.fov);
      const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
      const right = new THREE.Vector3(viewDirection.z, 0, -viewDirection.x).normalize();
      const up = viewDirection.clone().cross(right).normalize();
      let distance = 0;
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        const corner = new THREE.Vector3(x * focusSize.x / 2, y * focusSize.y / 2, z * focusSize.z / 2);
        const depth = corner.dot(viewDirection);
        distance = Math.max(distance, depth + Math.abs(corner.dot(right)) / Math.tan(horizontalFov / 2), depth + Math.abs(corner.dot(up)) / Math.tan(verticalFov / 2));
      }
      distance *= 1.16;
      controls.target.copy(focusCenter);
      controls.minDistance = focusRadius * .25; controls.maxDistance = radius * 5.5;
      camera.position.copy(focusCenter).addScaledVector(viewDirection, distance);
      camera.near = Math.max(.01, radius / 200);
      camera.far = radius * 40;
      camera.updateProjectionMatrix(); controls.update();
    };
    refit.current = () => fitCamera(true);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, .06);
    scene.environment = environment.texture;
    scene.environmentIntensity = stage.environment;
    room.dispose(); pmrem.dispose();
    const hemisphere = new THREE.HemisphereLight(stage.sky, stage.ground, stage.ambient);
    scene.add(hemisphere);
    const key = new THREE.DirectionalLight(stage.key, stage.keyIntensity);
    key.position.set(span * stage.keySide, span * 1.2, span * stage.keyFront);
    key.target.position.copy(center);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -span;
    key.shadow.camera.right = key.shadow.camera.top = span;
    key.shadow.camera.near = .05; key.shadow.camera.far = span * 5;
    key.shadow.bias = -.00015; key.shadow.normalBias = .018;
    if (nativeCloseup) {
      key.shadow.radius = 3;
      key.shadow.normalBias = Math.max(.001, span * .00035);
    }
    scene.add(key, key.target);
    const fill = new THREE.DirectionalLight(stage.fill, stage.fillIntensity);
    fill.position.set(span * (nativeCloseup ? -1 : 1), span * .3, -span);
    scene.add(fill);
    if (nativeCloseup) {
      // A non-shadowed rim adds no render target or second shadow pass.
      const rim = new THREE.DirectionalLight('#d6e4e1', 2.0);
      rim.position.set(-span * .7, span * .8, -span * 1.2);
      rim.target.position.copy(center);
      scene.add(rim, rim.target);
    }
    const floorGeometry = new THREE.CircleGeometry(span * stage.floorSpan, 96);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: stage.floor, roughness: .98, metalness: 0 });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2; floor.position.y = Math.min(0, bounds.min.y) - .015;
    floor.receiveShadow = true;
    scene.add(floor);
    scene.fog = new THREE.Fog(stage.background, span * stage.fogNear, span * stage.fogFar);
    let initialized = false, lastAspect = 0;
    const resize = () => {
      const width = container.clientWidth, height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height; camera.updateProjectionMatrix();
      if (!initialized || Math.abs(camera.aspect - lastAspect) > .005) { fitCamera(initialized); initialized = true; lastAspect = camera.aspect; }
    };
    const observer = new ResizeObserver(resize); observer.observe(container); resize();
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, disposed = false, last = performance.now(), elapsed = 0;
    void loadPaleoAssetCreature(speciesId, renderer).then(upgraded => {
      if (!upgraded) return;
      if (disposed) { upgraded.dispose(); return; }
      scene.remove(animal.root); animal.dispose(); animal = upgraded; scene.add(animal.root);
      animal.root.updateMatrixWorld(true);
      bounds.setFromObject(animal.root); bounds.getSize(size); bounds.getCenter(center);
      span = Math.max(size.x, size.y, size.z, 1); radius = Math.max(.5, size.length() * .5);
      floor.position.y = Math.min(0, bounds.min.y) - .015;
      fitCamera();
      container.dataset.modelSource = 'asset'; setAssetStatus('asset');
    }).catch(() => {
      if (!disposed) { container.dataset.modelSource = 'fallback'; setAssetStatus('fallback'); }
    });
    const tick = (now: number) => {
      if (disposed || document.visibilityState === 'hidden') return;
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
      elapsed += dt;
      animal.update(elapsed, dt, { speed: flags.current.walking ? Math.min(2.2, span * .15) : 0, alertness: .12, jawOpen: 0 });
      controls.autoRotate = flags.current.autoRotate && !media.matches;
      controls.update(); renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState !== 'hidden') { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const onContextLost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(raf); setError('三维显存暂时不可用，请切换物种或重新打开此页。'); };
    document.addEventListener('visibilitychange', onVisibility);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    raf = requestAnimationFrame(tick);
    return () => {
      refit.current = null;
      disposed = true; cancelAnimationFrame(raf); observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose(); animal.dispose(); environment.dispose();
      floorGeometry.dispose(); floorMaterial.dispose(); key.shadow.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [speciesId]);
  useEffect(() => { refit.current?.(); }, [focus]);
  return <div ref={mount} className="paleo-canvas" data-testid="paleo-creature-viewport">
    <div className="paleo-model-credit">
      <span role="status">{assetStatus === 'loading' ? '正在载入精细复原…' : assetStatus === 'asset' ? '精细复原' : assetStatus === 'fallback' ? '精细模型暂未载入，当前显示基础复原' : nativeCloseup ? '近景复原 · 含研究推断' : '基础复原'}</span>
      {assetStatus === 'asset' && credit && <a href={credit.sourceUrl} target="_blank" rel="noreferrer">{credit.creator} · CC BY 4.0</a>}
    </div>
    {error && <p role="alert" className="paleo-render-error">{error}</p>}
  </div>;
}
