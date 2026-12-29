import { useEffect, useState } from 'react';
import { CanvasTexture, ExtrudeGeometry, Shape, SRGBColorSpace } from 'three';

type Vec3 = [number, number, number];

export const ARCADE_STATIONS = [
  { id: 'EX-PH-TRANSFORM', name: 'Prop Hunt', position: [-3.15, 0, -.8], lookAt: [-3.15, 1.52, -.188] },
  { id: 'EX-NT-LEARNING', name: 'NIPUN Tarang', position: [0, 0, -.8], lookAt: [0, 1.52, -.188] },
  { id: 'EX-UO-DEPOT', name: 'Undead Overtime', position: [3.15, 0, -.8], lookAt: [3.15, 1.52, -.188] },
] satisfies { id: string; name: string; position: Vec3; lookAt: Vec3 }[];

const designs = [
  { body: '#493424', nose: '#67482e', paper: '#e5bb7d', ink: '#251a14', bezel: '#36261c', label: 'PROP HUNT', category: 'REPLICATED DISGUISE', controls: ['#ab7450', '#caa05e', '#674133'] },
  { body: '#364442', nose: '#4c5e54', paper: '#cfbea0', ink: '#222b28', bezel: '#26332f', label: 'NIPUN TARANG', category: 'MARATHI LEARNING GAMES', controls: ['#a5a477', '#bfaa76', '#775e58'] },
  { body: '#493133', nose: '#643b40', paper: '#dbad9b', ink: '#2a1b1d', bezel: '#392528', label: 'UNDEAD OVERTIME', category: 'CO-OP SYSTEMS SCHEMATIC', controls: ['#a95c58', '#c18d71', '#775864'] },
];

const outline = new Shape();
outline.moveTo(-.64, .085);
outline.lineTo(.54, .085);
outline.lineTo(.54, .78);
outline.lineTo(.75, 1.045);
outline.lineTo(.74, 1.135);
outline.lineTo(.57, 1.21);
outline.lineTo(.57, 1.91);
outline.lineTo(.68, 2.075);
outline.lineTo(.62, 2.24);
outline.lineTo(-.43, 2.24);
outline.lineTo(-.64, 1.95);
outline.closePath();
const sideShell = new ExtrudeGeometry(outline, { depth: 1.72, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: .025, bevelThickness: .025 });
sideShell.rotateY(-Math.PI / 2);
sideShell.translate(.86, 0, 0);

function Block({ position, size, color, metalness = 0 }: { position: Vec3; size: Vec3; color: string; metalness?: number }) {
  return <mesh position={position}><boxGeometry args={size} /><meshStandardMaterial color={color} metalness={metalness} roughness={.71} /></mesh>;
}

function decal(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d');
  if (!c) return null;
  draw(c);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function path(c: CanvasRenderingContext2D, coords: [number, number][], close = false) {
  c.beginPath();
  coords.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  if (close) c.closePath();
}

function marquee(index: number) {
  const d = designs[index];
  return decal(768, 144, c => {
    c.fillStyle = d.paper; c.fillRect(0, 0, 768, 144);
    c.strokeStyle = d.ink; c.lineWidth = 3; c.strokeRect(9, 9, 750, 126);
    c.fillStyle = d.ink; c.fillRect(27, 26, 103, 92);
    c.fillStyle = d.paper; c.font = 'bold 52px monospace'; c.textAlign = 'center'; c.fillText(`0${index + 1}`, 79, 90);
    c.fillStyle = d.ink; c.font = 'bold 50px Georgia, serif'; c.textAlign = 'left'; c.fillText(d.label, 153, 77, 579);
    c.font = 'bold 21px monospace'; c.fillText(d.category, 155, 111, 572);
  });
}

function monitor(index: number) {
  const d = designs[index];
  return decal(640, 300, c => {
    const wash = c.createLinearGradient(0, 0, 640, 300);
    wash.addColorStop(0, d.bezel); wash.addColorStop(1, d.ink);
    c.fillStyle = wash; c.fillRect(0, 0, 640, 300);
    c.strokeStyle = d.paper; c.lineWidth = 1; c.globalAlpha = .14;
    for (let x = 16; x < 640; x += 16) { path(c, [[x, 0], [x, 300]]); c.stroke(); }
    for (let y = 16; y < 300; y += 16) { path(c, [[0, y], [640, y]]); c.stroke(); }
    c.globalAlpha = 1;
    c.fillStyle = d.paper; c.font = 'bold 18px monospace'; c.fillText(['01 / LOCAL MULTIPLAYER', '02 / UNITY GAMEPLAY', '03 / CO-OP PROTOTYPE'][index], 29, 32);
    c.strokeStyle = d.paper; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
    if (index === 0) {
      // A cabinet icon, not captured gameplay.
      path(c, [[219, 108], [319, 64], [419, 108], [419, 193], [319, 235], [219, 193], [219, 108], [319, 150], [419, 108]]); c.stroke();
      path(c, [[319, 150], [319, 235]]); c.stroke();
      c.globalAlpha = .6;
      path(c, [[238, 132], [300, 159], [300, 211], [238, 184], [238, 132], [300, 211]]); c.stroke();
      path(c, [[339, 159], [400, 132], [400, 184], [339, 211], [339, 159], [400, 184]]); c.stroke();
      path(c, [[250, 105], [319, 77], [387, 107], [319, 136], [250, 105], [387, 107]]); c.stroke();
    } else if (index === 1) {
      // Original learning-symbol art; no confidential game imagery.
      c.strokeRect(172, 86, 133, 128); c.strokeRect(333, 86, 133, 128);
      c.font = 'bold 59px Georgia, serif'; c.textAlign = 'center'; c.fillText('१ + २', 239, 170, 115); c.fillText('अ', 399, 171, 103);
      c.textAlign = 'left';
      path(c, [[214, 235], [426, 235]]); c.stroke();
      for (const x of [239, 319, 399]) { c.beginPath(); c.arc(x, 235, 5, 0, Math.PI * 2); c.fill(); }
    } else {
      // Abstract power → waves → extract path instead of solo screenshots.
      c.setLineDash([4, 8]);
      path(c, [[161, 148], [479, 148]]); c.stroke();
      c.setLineDash([]);
      for (const x of [163, 319, 475]) {
        c.fillStyle = d.ink; c.fillRect(x - 36, 112, 72, 72);
        c.strokeRect(x - 36, 112, 72, 72);
      }
      path(c, [[167, 125], [151, 151], [164, 151], [157, 171], [177, 144], [163, 144], [167, 125]]); c.stroke();
      path(c, [[295, 151], [308, 151], [313, 133], [326, 165], [332, 151], [343, 151]]); c.stroke();
      path(c, [[451, 148], [489, 148], [477, 136]]); c.stroke();
      path(c, [[489, 148], [477, 160]]); c.stroke();
    }
    c.globalAlpha = .84;
    c.fillStyle = d.paper; c.font = 'bold 17px monospace'; c.textAlign = 'center';
    c.fillText(['PROP SWAP / SYSTEM', 'NUMBERS / WORDS', 'POWER / WAVES / EXTRACT'][index], 320, 276);
  });
}

function Cabinet({ index, active, onSelect }: { index: number; active: boolean; onSelect: (index: number) => void }) {
  const d = designs[index];
  const [maps, setMaps] = useState<[CanvasTexture | null, CanvasTexture | null] | null>(null);
  useEffect(() => {
    const textures: [CanvasTexture | null, CanvasTexture | null] = [marquee(index), monitor(index)];
    setMaps(textures);
    return () => { textures.forEach(t => t?.dispose()); };
  }, [index]);

  return <group position={ARCADE_STATIONS[index].position} onClick={(event) => { event.stopPropagation(); onSelect(index); }}>
    <mesh geometry={sideShell} castShadow><meshStandardMaterial color={d.body} roughness={.76} /></mesh>
    <Block position={[0, .1, -.025]} size={[1.82, .14, 1.24]} color="#211d1b" />
    <Block position={[0, .48, .558]} size={[1.52, .59, .061]} color="#302724" />
    <Block position={[0, .48, .594]} size={[1.36, .46, .024]} color={d.nose} />
    <Block position={[0, .51, .614]} size={[.35, .20, .027]} color="#241f1d" metalness={.35} />
    <Block position={[-.066, .55, .633]} size={[.017, .064, .01]} color="#a38970" metalness={.45} />
    <Block position={[.07, .55, .633]} size={[.017, .064, .01]} color="#a38970" metalness={.45} />
    <Block position={[0, 1.52, .57]} size={[1.61, .68, .078]} color="#181615" />
    <mesh position={[0, 1.52, .612]}>
      <planeGeometry args={[1.42, .54]} />
      <meshBasicMaterial map={maps?.[1] ?? null} color={maps?.[1] ? '#ffffff' : d.ink} toneMapped={false} />
    </mesh>
    <Block position={[0, 2.057, .704]} size={[1.68, .297, .075]} color="#211c19" />
    <mesh position={[0, 2.057, .744]}>
      <planeGeometry args={[1.56, .248]} />
      <meshBasicMaterial map={maps?.[0] ?? null} color={maps?.[0] ? '#ffffff' : d.paper} toneMapped={false} />
    </mesh>
    <Block position={[0, 1.111, .603]} size={[1.71, .16, .40]} color="#251e1d" />
    <Block position={[0, 1.194, .605]} size={[1.55, .028, .32]} color={d.nose} />
    <mesh position={[-.47, 1.24, .60]}><cylinderGeometry args={[.025, .025, .083, 10]} /><meshStandardMaterial color="#a59077" metalness={.6} roughness={.37} /></mesh>
    <mesh position={[-.47, 1.32, .60]}><sphereGeometry args={[.064, 12, 8]} /><meshStandardMaterial color={d.controls[0]} roughness={.35} /></mesh>
    {d.controls.map((color, i) => <mesh key={color} position={[.21 + i * .16, 1.217, i === 1 ? .56 : .64]}><cylinderGeometry args={[.045, .05, .035, 12]} /><meshStandardMaterial color={color} roughness={.48} /></mesh>)}
    <mesh position={[0, .207, .62]}><planeGeometry args={[1.3, .017]} /><meshBasicMaterial color={active ? d.paper : '#625345'} toneMapped={false} /></mesh>
    {[-.755, .755].map(x => <Block key={x} position={[x, 1.535, .616]} size={[.016, .51, .015]} color={d.nose} />)}
  </group>;
}

export function ArcadeRoom({ activeIndex, onSelect }: { activeIndex: number; onSelect: (index: number) => void }) {
  const [wallGlow, setWallGlow] = useState<CanvasTexture | null>(null);
  useEffect(() => {
    const texture = decal(128, 128, c => {
      const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      glow.addColorStop(0, 'rgba(249,179,108,.24)');
      glow.addColorStop(.38, 'rgba(224,145,95,.12)');
      glow.addColorStop(1, 'rgba(202,128,85,0)');
      c.fillStyle = glow; c.fillRect(0, 0, 128, 128);
    });
    setWallGlow(texture);
    return () => texture?.dispose();
  }, []);

  return <>
    <Block position={[0, -.1, 7]} size={[36, .2, 28]} color="#393130" />
    <Block position={[0, 3.5, -3.5]} size={[36, 7, .23]} color="#342b2d" />
    <Block position={[0, .23, -3.34]} size={[36, .27, .14]} color="#443733" />
    <Block position={[0, 2.52, -3.36]} size={[36, .08, .09]} color="#554043" />
    <Block position={[0, 3.94, -3.36]} size={[36, .08, .09]} color="#4e3d40" />
    <Block position={[0, 4.3, -2.1]} size={[24, .1, .22]} color="#40383a" />
    {Array.from({ length: 26 }, (_, i) => <Block key={i} position={[-17.5 + i * 1.4, 3.26, -3.37]} size={[.023, 1.35, .045]} color="#49383b" />)}
    <mesh position={[0, .008, .1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[9.4, 3.02]} /><meshStandardMaterial color="#4d3436" roughness={1} />
    </mesh>
    {[-1.34, 1.55].map(z => <mesh key={z} position={[0, .012, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[9.25, .034]} /><meshBasicMaterial color="#755550" />
    </mesh>)}
    {ARCADE_STATIONS.map((station, index) => <group key={station.id}>
      {wallGlow && <mesh position={[station.position[0], 3.02, -3.296]}>
        <planeGeometry args={[4, 2.9]} />
        <meshBasicMaterial map={wallGlow} transparent depthWrite={false} toneMapped={false} />
      </mesh>}
      <Block position={[station.position[0], .027, -.77]} size={[2.19, .051, 1.65]} color="#292325" />
      <Block position={[station.position[0], 4.13, -2.04]} size={[.6, .26, .32]} color="#252123" />
      <mesh position={[station.position[0], 4.077, -1.876]}>
        <planeGeometry args={[.46, .052]} /><meshBasicMaterial color={designs[index].paper} toneMapped={false} />
      </mesh>
      <Cabinet index={index} active={index === activeIndex} onSelect={onSelect} />
    </group>)}
  </>;
}
