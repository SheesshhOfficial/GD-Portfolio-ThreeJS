import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Vector3 } from 'three';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArcadeRoom, ARCADE_STATIONS } from './ArcadeRoom';
import './StudioScene.css';

export function StudioScene({ economy = false }: { economy?: boolean }) {
  const { state, dispatch } = usePortfolio();
  const { camera, size, pointer, invalidate } = useThree();
  const paused = state.isReducedMotion || state.motionPaused;
  const mobile = size.width <= 760;
  // Keep the existing route state stable; each camera station now points to one cabinet.
  const activeIndex = state.cameraFocus === 'center' ? -1 :
    state.cameraFocus === 'transformation-bench' ? 0 :
    state.cameraFocus === 'systems-console' ? 1 : 2;
  const aim = useRef(new Vector3());
  const target = useRef(new Vector3());
  const look = useRef(new Vector3());
  const elapsed = useRef(0);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);

  useEffect(() => {
    invalidate();
  }, [activeIndex, size.width, size.height, paused, state.isEntranceActive, invalidate]);
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  const open = (index: number) => {
    const station = ARCADE_STATIONS[index];
    if (!station) return;
    document.body.style.cursor = '';
    dispatch({ type: 'COMPLETE_ENTRANCE' });
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: station.id });
  };

  useFrame((_, delta) => {
    elapsed.current += delta;
    const station = ARCADE_STATIONS[activeIndex];
    if (station) {
      const [x, y, z] = station.lookAt;
      const offset = mobile ? 0 : 1.25;
      target.current.set(x + offset, 2.25, z + (mobile ? 7.8 : 6.8));
      aim.current.set(x + offset * .75, mobile ? y - .52 : y, z);
    } else if (mobile) {
      const depth = Math.max(13, 8 / Math.max(.38, size.width / size.height) / .71);
      target.current.set(0, 2.35, depth);
      aim.current.set(0, 2.55, -.8);
    } else {
      const depth = Math.max(10.8, 16 / Math.max(1.15, size.width / size.height));
      const halfWidth = (depth + .65) * (size.width / size.height) * .384;
      const offset = Math.max(0, Math.min(3.35, halfWidth - 4.95));
      target.current.set(-offset, 2.55, depth);
      aim.current.set(-offset, 1.65, -.8);
      if (!paused && !economy) {
        target.current.x += pointer.x * .14;
        target.current.y += pointer.y * .07;
      }
    }
    if (state.isEntranceActive && (paused || elapsed.current > 1.05)) dispatch({ type: 'COMPLETE_ENTRANCE' });
    const speed = paused ? 1 : 1 - Math.exp(-Math.min(delta, .08) * 4);
    camera.position.lerp(target.current, speed);
    look.current.lerp(aim.current, speed);
    camera.lookAt(look.current);
    const nextReady = camera.position.distanceTo(target.current) < .28 &&
      look.current.distanceTo(aim.current) < .18 && !state.isEntranceActive;
    if (nextReady !== readyRef.current) {
      readyRef.current = nextReady;
      setReady(nextReady);
    }
  });

  const allowCabinets = !state.activeExhibitId && !state.isDirectMenuOpen && state.tourStep === null;
  return <>
    <color attach="background" args={['#171311']} />
    <fog attach="fog" args={['#171311', 24, 55]} />
    <hemisphereLight args={['#ffe9d1', '#54413c', 1.18]} />
    <directionalLight position={[-4, 6, 6]} intensity={1.8} color="#ffdec0"
      castShadow={!economy} shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7}
      shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={.5} shadow-camera-far={22}
      shadow-normalBias={.02} />
    <directionalLight position={[7, 3, 4]} intensity={.65} color="#bed0e2" />
    <ArcadeRoom activeIndex={activeIndex} onSelect={index => { if (allowCabinets) open(index); }} />
    {!mobile && ready && allowCabinets && ARCADE_STATIONS.map((station, index) =>
      <Html key={station.id} position={[station.lookAt[0], .41, station.lookAt[2] + .45]} center zIndexRange={[5,0]}>
        <button className="arcade-hotspot" type="button" onClick={() => open(index)} aria-label={`Open ${station.name} cabinet`}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12 12 4M6 4h6v6"/></svg> Open case
        </button>
      </Html>)}
  </>;
}
