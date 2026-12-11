import * as THREE from 'three';
import { loadRobot } from './robot-model';

export async function mountRobot(canvas: HTMLCanvasElement, unavailable: () => void, signal: AbortSignal) {
  const robot = await loadRobot();
  if (signal.aborted) {
    robot.dispose();
    return;
  }
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (error) {
    robot.dispose();
    throw error;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 12);
  camera.position.z = 6;
  scene.add(robot.root, new THREE.HemisphereLight(0xf1fff9, 0x486056, 2));

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let lost = false;
  let frame = 0;
  let elapsed = 0;
  let previousTime = 0;
  let previousStep = 0;

  function draw() {
    if (!lost) renderer.render(scene, camera);
  }

  function size() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(1.55, 1.62 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  function animate(now: number) {
    frame = 0;
    if (!visible || document.hidden || lost || preference.matches) return;
    if (previousTime) elapsed += now - previousTime;
    previousTime = now;
    const step = Math.floor(elapsed / 100);
    if (step !== previousStep) {
      previousStep = step;
      robot.pose(step / 10);
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    if (preference.matches) {
      elapsed = 0;
      previousStep = 0;
      robot.pose(0);
      draw();
    } else if (visible && !document.hidden && !lost) {
      frame = requestAnimationFrame(animate);
    }
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  });
  const resize = new ResizeObserver(size);
  function handleContextLoss() {
    lost = true;
    syncPlayback();
    unavailable();
  }

  size();
  resize.observe(canvas);
  intersection.observe(canvas);
  preference.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  canvas.addEventListener('webglcontextlost', handleContextLoss);

  function dispose() {
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
    preference.removeEventListener('change', syncPlayback);
    document.removeEventListener('visibilitychange', syncPlayback);
    canvas.removeEventListener('webglcontextlost', handleContextLoss);
    robot.dispose();
    renderer.dispose();
  }

  return { dispose };
}
