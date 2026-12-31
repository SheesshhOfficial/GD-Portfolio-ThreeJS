import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Vector3 } from 'three';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArcadeRoom, ARCADE_STATIONS } from './ArcadeRoom';
import { GameRoomFurniture } from './GameRoomFurniture';
import './StudioScene.css';

const smooth = (t: number) => t * t * (3 - 2 * t);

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
  const bridge = useRef({ index: -2, width: 0, height: 0, duration: 0, across: false });
  const from = useRef(new Vector3());
  const fromLook = useRef(new Vector3());
  const fromAisle = useRef(new Vector3());
  const toAisle = useRef(new Vector3());
  const oldWideAim = useRef(new Vector3());
  const newWideAim = useRef(new Vector3());
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);

  useEffect(() => {
    invalidate();
  }, [activeIndex, size.width, size.height, paused, state.isEntranceActive, invalidate]);
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  const inspectCabinet = (index: number) => {
    const station = ARCADE_STATIONS[index];
    if (!station) return;
    document.body.style.cursor = '';
    dispatch({ type: 'COMPLETE_ENTRANCE' });
    dispatch({ type: 'SET_TOUR_STEP', payload: index });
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
      const depth = Math.max(18, 13.2 / (.81 * aspect));
      target.current.set(.72, 7.8, depth);
      aim.current.set(.72, 3.12, -1.15);
    } else {
      const depth = Math.max(14.65, 21.4 / aspect);
      target.current.set(-1.35, 6.10, depth);
      aim.current.set(-1.35, 1.62, -1.22);
    }
    if (state.isEntranceActive && (paused || elapsed.current > .5)) dispatch({ type: 'COMPLETE_ENTRANCE' });
    if (paused || !initialized.current) {
      camera.position.copy(target.current);
      look.current.copy(aim.current);
      initialized.current = true;
      bridge.current = { index: activeIndex, width: size.width, height: size.height, duration: 0, across: false };
    } else {
      const last = bridge.current;
      if (last.index !== activeIndex || last.width !== size.width || last.height !== size.height) {
        from.current.copy(camera.position);
        fromLook.current.copy(look.current);
        travelled.current = 0;
        const across = last.index >= 0 && activeIndex >= 0 && last.index !== activeIndex;
        bridge.current = { index: activeIndex, width: size.width, height: size.height, across,
          duration: across ? 1.92 : activeIndex < 0 ? .96 : 1.12 };
        if (across) {
          // Leave the cabinet before turning across the room. Both wide waypoints
          // are beyond the furnished aisle, not between the individual props.
          const lane = mobile ? 9.6 : 7.9;
          fromAisle.current.set(Math.max(-2, Math.min(2, from.current.x * .58)), 3.8, lane);
          toAisle.current.set(Math.max(-2, Math.min(2, target.current.x * .58)), 3.95, lane - .25);
          oldWideAim.current.set(fromLook.current.x * .48, mobile ? 1.22 : 1.50, -.73);
          newWideAim.current.set(aim.current.x * .48, mobile ? 1.22 : 1.50, -.73);
        }
      }
      if (bridge.current.duration > 0) {
        travelled.current += Math.min(delta, .12);
        const t = Math.min(1, travelled.current / bridge.current.duration);
        if (!bridge.current.across) {
          camera.position.lerpVectors(from.current, target.current, smooth(t));
          look.current.lerpVectors(fromLook.current, aim.current, smooth(t));
        } else if (t < .31) {
          const e = smooth(t / .31);
          camera.position.lerpVectors(from.current, fromAisle.current, e);
          look.current.lerpVectors(fromLook.current, oldWideAim.current, e);
        } else if (t < .63) {
          const e = smooth((t - .31) / .32);
          camera.position.lerpVectors(fromAisle.current, toAisle.current, e);
          look.current.lerpVectors(oldWideAim.current, newWideAim.current, e);
        } else {
          const e = smooth((t - .63) / .37);
          camera.position.lerpVectors(toAisle.current, target.current, e);
          look.current.lerpVectors(newWideAim.current, aim.current, e);
        }
        if (t === 1) bridge.current.duration = 0;
      }
    }
    camera.lookAt(look.current);
    // Static furnishings need no redraw once the camera settles. A tour move
    // schedules its own next frame; React and resize invalidate on updates.
    if (!paused && (bridge.current.duration > 0 || (state.isEntranceActive && elapsed.current <= .5))) invalidate();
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
    <ArcadeRoom activeIndex={activeIndex} onSelect={index => { if (allowCabinets) inspectCabinet(index); }} />
    {!mobile && ready && allowCabinets && ARCADE_STATIONS.map((station, index) =>
      <Html key={station.id} position={[station.lookAt[0] + Math.sin(station.yaw)*.38, .48, station.lookAt[2] + Math.cos(station.yaw)*.38]} center zIndexRange={[5,0]}>
        <button className="arcade-hotspot" type="button" onClick={() => inspectCabinet(index)} aria-label={`Inspect ${station.name} cabinet`}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12 12 4M6 4h6v6"/></svg> Inspect {station.name}
        </button>
      </Html>)}
  </>;
}
