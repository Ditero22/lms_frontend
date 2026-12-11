import { useEffect, useRef, useState } from 'react';
import type { mountRobot } from './robot-scene';

export function DiscoverRobot() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Awaited<ReturnType<typeof mountRobot>>>();
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let controller: AbortController;
    function updateScene() {
      controller?.abort();
      sceneRef.current?.dispose();
      sceneRef.current = undefined;
      setRendered(false);
      if (motion.matches) return;
      controller = new AbortController();
      const signal = controller.signal;

      void import('./robot-scene').then(async ({ mountRobot }) => {
        if (signal.aborted) return;
        const scene = await mountRobot(canvas!, () => setRendered(false), signal);
        if (signal.aborted) {
          scene?.dispose();
          return;
        }
        sceneRef.current = scene;
        setRendered(Boolean(scene));
      }).catch(() => {
        if (!signal.aborted) setRendered(false);
      });

    }
    updateScene();
    motion.addEventListener('change', updateScene);
    return () => {
      motion.removeEventListener('change', updateScene);
      controller?.abort();
      sceneRef.current?.dispose();
      sceneRef.current = undefined;
    };
  }, []);

  return <div className="pointer-events-none absolute right-1 top-1/2 size-26 -translate-y-1/2 sm:right-5 sm:size-34">
    <div aria-hidden="true" className="absolute inset-3 rounded-full bg-emerald-400/20 blur-2xl md:inset-10 md:blur-3xl" />
    {!rendered && <img src="/discover-robot.webp" alt="" width={640} height={611} className="absolute inset-0 size-full object-contain" />}
    <canvas aria-hidden="true" ref={canvasRef} className={`pointer-events-none absolute inset-0 block size-full ${rendered ? '' : 'opacity-0'}`} />
  </div>;
}
