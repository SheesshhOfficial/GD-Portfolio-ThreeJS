import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Vector3 } from 'three';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArcadeRoom, ARCADE_STATIONS } from './ArcadeRoom';
import { GameRoomFurniture } from './GameRoomFurniture';
import './StudioScene.css';

export function StudioScene({ economy = false }: { economy?: boolean }) {
  const { state, dispatch } = usePortfolio();
  const { camera, size, invalidate } = useThree();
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
  const initialized = useRef(false);
  const travelled = useRef(0);
  const bridge = useRef({ index: -2, width: 0, height: 0, duration: 0 });
  const from = useRef(new Vector3());
  const fromLook = useRef(new Vector3());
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
    const aspect = Math.max(.38, size.width / size.height);
    if (station) {
      const [x, y, z] = station.lookAt;
      const distance = mobile ? Math.max(4.3, 2.45 / (.76 * aspect)) : 4.3;
      target.current.set(x + Math.sin(station.yaw) * distance, 2.14, z + Math.cos(station.yaw) * distance);
      // The tour panel docks at right on desktop, bottom on phones.
      aim.current.set(x + (mobile ? 0 : .70), y + (mobile ? -.60 : -.14), z);
    } else if (mobile) {
      const depth = Math.max(18, 11.65 / (.81 * aspect));
      target.current.set(0, 7.8, depth);
      aim.current.set(0, 3.12, -1.15);
    } else {
      const depth = Math.max(13.85, 20.35 / aspect);
      target.current.set(-1.80, 5.5, depth);
      aim.current.set(-1.80, 1.55, -1.22);
    }
    if (state.isEntranceActive && (paused || elapsed.current > .5)) dispatch({ type: 'COMPLETE_ENTRANCE' });
    if (paused || !initialized.current) {
      camera.position.copy(target.current);
      look.current.copy(aim.current);
      initialized.current = true;
      bridge.current = { index: activeIndex, width: size.width, height: size.height, duration: 0 };
    } else {
      const last = bridge.current;
      if (last.index !== activeIndex || last.width !== size.width || last.height !== size.height) {
        from.current.copy(camera.position);
        fromLook.current.copy(look.current);
        travelled.current = 0;
        bridge.current = { index: activeIndex, width: size.width, height: size.height,
          duration: activeIndex < 0 ? .95 : 1.18 };
      }
      if (bridge.current.duration > 0) {
        travelled.current += Math.min(delta, .12);
        const t = Math.min(1, travelled.current / bridge.current.duration);
        const eased = t * t * (3 - 2 * t);
        camera.position.lerpVectors(from.current, target.current, eased);
        look.current.lerpVectors(fromLook.current, aim.current, eased);
        // Pull briefly into the open aisle on cross-room moves, then push into the cabinet.
        const isCrossRoom = activeIndex >= 0 && Math.abs(from.current.x - target.current.x) > 1.3;
        if (isCrossRoom) {
          const arc = Math.sin(Math.PI * eased);
          camera.position.z += arc * 1.65;
          camera.position.y += arc * .34;
        }
        if (t === 1) bridge.current.duration = 0;
      }
    }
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
    <color attach="background" args={['#f1f1e8']} />
    <fog attach="fog" args={['#f1f1e8', 34, 66]} />
    <hemisphereLight args={['#fff9ea', '#a2ae85', 1.10]} />
    <directionalLight position={[-4, 6, 6]} intensity={1.65} color="#fff2d3"
      castShadow={!economy} shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7}
      shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={.5} shadow-camera-far={22}
      shadow-normalBias={.02} />
    <directionalLight position={[7, 3, 4]} intensity={.52} color="#dee8d9" />
    <GameRoomFurniture />
    <ArcadeRoom activeIndex={activeIndex} onSelect={index => { if (allowCabinets) open(index); }} />
    {!mobile && ready && allowCabinets && ARCADE_STATIONS.map((station, index) =>
      <Html key={station.id} position={[station.lookAt[0] + Math.sin(station.yaw)*.38, .48, station.lookAt[2] + Math.cos(station.yaw)*.38]} center zIndexRange={[5,0]}>
        <button className="arcade-hotspot" type="button" onClick={() => open(index)} aria-label={`Open ${station.name} cabinet`}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12 12 4M6 4h6v6"/></svg> Open case
        </button>
      </Html>)}
  </>;
}
