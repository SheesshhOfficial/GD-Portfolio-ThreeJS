import { useEffect, useState } from 'react';
import { CanvasTexture, ExtrudeGeometry, Shape, SRGBColorSpace } from 'three';

type Vec3 = [number, number, number];

const screenOffset = .612;
function station(id: string, name: string, position: Vec3, yaw: number) {
  const lookAt: Vec3 = [position[0] + screenOffset * Math.sin(yaw), 1.52, position[2] + screenOffset * Math.cos(yaw)];
  return { id, name, position, lookAt, yaw };
}

export const ARCADE_STATIONS = [
  station('EX-PH-TRANSFORM', 'Prop Hunt', [-4.35, 0, -3.65], .62),
  station('EX-NT-LEARNING', 'NIPUN Tarang', [4.88, 0, 2.25], -1.02),
  station('EX-UO-DEPOT', 'Undead Overtime', [3.3, 0, -4.15], -.40),
];

const room = {
  cream: '#e8dfca', plasterEdge: '#d5c8ab', fabric: '#a4a988', olive: '#727d58',
  oliveLine: '#919976', oak: '#b3966b', walnut: '#816446', walnutShadow: '#61492f',
};

const designs = [
  { body: '#9b7349', nose: '#9a794f', paper: '#ead0a5', ink: '#251a14', bezel: '#36261c', label: 'PROP HUNT', category: 'REPLICATED DISGUISE', controls: ['#ab7450', '#caa05e', '#674133'] },
  { body: '#838e63', nose: '#9da987', paper: '#e7dec2', ink: '#222b28', bezel: '#26332f', label: 'NIPUN TARANG', category: 'MARATHI LEARNING GAMES', controls: ['#a5a477', '#bfaa76', '#775e58'] },
  { body: '#6b765d', nose: '#837960', paper: '#e1ccac', ink: '#2a1b1d', bezel: '#392528', label: 'UNDEAD OVERTIME', category: 'CO-OP SYSTEMS SCHEMATIC', controls: ['#a95c58', '#c18d71', '#775864'] },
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

  return <group position={ARCADE_STATIONS[index].position} rotation={[0, ARCADE_STATIONS[index].yaw, 0]} onClick={(event) => { event.stopPropagation(); onSelect(index); }}>
    <mesh geometry={sideShell} castShadow><meshStandardMaterial color={d.body} roughness={.76} /></mesh>
    <Block position={[0, .1, -.025]} size={[1.82, .14, 1.24]} color={room.walnutShadow} />
    <Block position={[0, .48, .558]} size={[1.52, .59, .061]} color={room.walnut} />
    <Block position={[0, .48, .594]} size={[1.36, .46, .024]} color={d.nose} />
    {/* A simple material inlay makes the visible cabinet sides identifiable as separate builds. */}
    {[-.887, .887].map(x => <group key={x}>
      {index === 0 ? <>
        <Block position={[x, .61, -.058]} size={[.01, .79, .67]} color="#ac8758" />
        {[-.23, .1].map(z => <Block key={z} position={[x * 1.01, .61, z]} size={[.012, .69, .026]} color="#b99767" />)}
      </> : index === 1 ? <Block position={[x, 1.25, .19]} size={[.012, 1.26, .07]} color="#b4bc92" />
      : [0,1,2].map(vent => <Block key={vent} position={[x, 1.43 + vent * .15, -.025]} size={[.014, .045, .55]} color="#4f5b45" />)}
    </group>)}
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
    <Block position={[0, 1.111, .603]} size={[1.71, .16, .40]} color={room.walnutShadow} />
    <Block position={[0, 1.194, .605]} size={[1.55, .028, .32]} color={d.nose} />
    <mesh position={[-.47, 1.24, .60]}><cylinderGeometry args={[.025, .025, .083, 10]} /><meshStandardMaterial color="#a59077" metalness={.6} roughness={.37} /></mesh>
    <mesh position={[-.47, 1.32, .60]}><sphereGeometry args={[.064, 12, 8]} /><meshStandardMaterial color={d.controls[0]} roughness={.35} /></mesh>
    {d.controls.map((color, i) => <mesh key={color} position={[.21 + i * .16, 1.217, i === 1 ? .56 : .64]}><cylinderGeometry args={[.045, .05, .035, 12]} /><meshStandardMaterial color={color} roughness={.48} /></mesh>)}
    <mesh position={[0, .207, .62]}><planeGeometry args={[1.3, .017]} /><meshBasicMaterial color={active ? d.paper : room.walnutShadow} toneMapped={false} /></mesh>
    {[-.755, .755].map(x => <Block key={x} position={[x, 1.535, .616]} size={[.016, .51, .015]} color={d.nose} />)}
  </group>;
}

function timberFloor() {
  return decal(1024, 896, c => {
    const row = 31;
    const colors = ['#bea379', '#c1a980', '#b59870', '#c6ac82', '#b99d77', '#c4aa83'];
    c.fillStyle = '#9b805e'; c.fillRect(0, 0, 1024, 896);
    for (let j = 0; j < 30; j++) {
      for (let i = -1; i < 6; i++) {
        const start = i * 227 + (j * 73 % 227);
        c.fillStyle = colors[((i + 1) * 11 + j * 13 + i * j) % colors.length];
        c.fillRect(start + 1, j * row + 1, 226, row - 1);
        c.strokeStyle = 'rgba(115,83,47,.12)'; c.lineWidth = 1;
        for (let slot = 0; slot < 4; slot++) {
          const y = j * row + 6 + slot * 6;
          path(c, [[start + 9, y], [start + 64, y + (j % 3 - 1) * 2], [start + 167, y - 1], [start + 218, y]]); c.stroke();
        }
      }
    }
  });
}

function leftWindow() {
  return decal(512, 320, c => {
    const sky = c.createLinearGradient(0, 0, 0, 320);
    sky.addColorStop(0, '#d7e2d1'); sky.addColorStop(.65, '#eeebd2'); sky.addColorStop(1, '#d0d1ab');
    c.fillStyle = sky; c.fillRect(0, 0, 512, 320);
    const hills: {color:string; points:[number,number][]}[] = [
      {color:'#c6d1af', points:[[0,213],[71,170],[139,189],[205,175],[269,197],[331,156],[406,171],[512,152],[512,320],[0,320]]},
      {color:'#a7ba94', points:[[0,218],[101,221],[173,242],[272,214],[345,216],[424,186],[512,194],[512,320],[0,320]]},
      {color:'#8ca57b', points:[[0,284],[71,267],[136,276],[222,250],[319,266],[405,240],[512,224],[512,320],[0,320]]},
    ];
    hills.forEach(({color,points}) => { c.fillStyle = color; path(c, points, true); c.fill(); });
  });
}

function ZoneMat({ at, yaw, size, tone, trim }: { at: Vec3; yaw: number; size: [number, number]; tone: string; trim: string }) {
  const [w, d] = size;
  return <group position={at} rotation={[0, yaw, 0]}>
    <mesh position={[0, .005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={size} /><meshStandardMaterial color={tone} roughness={1} />
    </mesh>
    {[-1,1].map(side => <mesh key={side} position={[0, .007, side * (d * .5 - .083)]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w - .10, .038]} /><meshStandardMaterial color={trim} roughness={1} />
    </mesh>)}
  </group>;
}

function Architecture() {
  const [textures, setTextures] = useState<[CanvasTexture | null, CanvasTexture | null]>([null, null]);
  useEffect(() => {
    const maps: [CanvasTexture | null, CanvasTexture | null] = [timberFloor(), leftWindow()];
    setTextures(maps);
    return () => maps.forEach(t => t?.dispose());
  }, []);
  const [floor, window] = textures;
  return <>
    {/* Open-front room shell. Low platform edge stays visible to give the room real thickness. */}
    <Block position={[0, -.19, -.25]} size={[12.72, .34, 11.6]} color={room.walnut} />
    <mesh position={[0, -.017, -.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[12.69, 11.56]} />
      <meshStandardMaterial map={floor} color={floor ? '#ffffff' : room.oak} roughness={.92} />
    </mesh>
    <Block position={[0, 2.13, -5.46]} size={[12.48, 4.25, .28]} color={room.cream} />
    <Block position={[0, 4.235, -5.28]} size={[12.58, .14, .37]} color={room.plasterEdge} />
    <Block position={[0, .55, -5.28]} size={[12.35, 1.10, .13]} color={room.fabric} />
    <Block position={[0, 1.125, -5.17]} size={[12.31, .085, .16]} color={room.olive} />
    <Block position={[0, .10, -5.15]} size={[12.32, .19, .15]} color={room.walnut} />
    {[-5.6,-4.45,-3.3,-2.15,-1,.15,1.3,2.45,3.6,4.75,5.9].map(x => (
      <Block key={x} position={[x, .64, -5.196]} size={[.035, .82, .055]} color={room.oliveLine}/>
    ))}

    {/* Sidewalls delineate room zones. Window bay replaces a solid middle segment on left. */}
    <Block position={[-6.15, 2.08, -3.35]} size={[.22, 4.15, 4.14]} color={room.cream} />
    <Block position={[-6.15, 2.08, 2.78]} size={[.22, 4.15, 1.62]} color={room.cream} />
    <Block position={[-6.15, .72, .325]} size={[.22, 1.43, 3.29]} color={room.cream} />
    <Block position={[-6.15, 3.80, .325]} size={[.22, .71, 3.29]} color={room.cream} />
    <Block position={[-6.005, .55, -.9]} size={[.105, 1.1, 8.96]} color={room.fabric}/>
    <Block position={[-5.965, 1.125, -.9]} size={[.145, .085, 8.96]} color={room.olive} />
    <Block position={[-5.97, .106, -.9]} size={[.135, .19, 8.96]} color={room.walnut} />
    <Block position={[-6.15, 4.235, -.9]} size={[.32, .13, 9]} color={room.plasterEdge}/>
    <Block position={[6.15, 2.08, -.9]} size={[.22, 4.15, 9.0]} color={room.cream} />
    <Block position={[6.005, .55, -.9]} size={[.105, 1.1, 8.96]} color={room.fabric}/>
    <Block position={[5.965, 1.125, -.9]} size={[.145, .085, 8.96]} color={room.olive} />
    <Block position={[5.97, .106, -.9]} size={[.135, .19, 8.96]} color={room.walnut} />
    <Block position={[6.15, 4.235, -.9]} size={[.32, .13, 9]} color={room.plasterEdge}/>
    <mesh position={[-6.196, 2.45, .325]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[3.29, 2.04]} />
      <meshBasicMaterial map={window} color={window ? '#ffffff' : '#dce1c5'} toneMapped={false} />
    </mesh>
    {[1.43, 2.46, 3.47].map(y => (
      <Block key={y} position={[-6.08, y, .325]} size={[.28, y === 1.43 ? .12 : .088, 3.44]} color={room.oak} />
    ))}
    {[-1.32, -.23, .87, 1.97].map(z => (
      <Block key={z} position={[-6.08, 2.45, z]} size={[.26, 2.10, .083]} color={room.oak} />
    ))}
    <Block position={[-5.96, 1.42, .325]} size={[.48, .08, 3.57]} color={room.walnut} />

    {/* Prop Hunt: oak battens and a small crate-toned corner mat. */}
    <Block position={[-4.3, 2.25, -5.12]} size={[2.42, 2.1, .075]} color="#d9c4a0" />
    {[-5.33,-5.04,-4.75,-4.46,-4.17,-3.88,-3.59,-3.3].map((x, i) => (
      <Block key={x} position={[x, 2.25, -5.06]} size={[.085, 1.93, .065]} color={i % 2 ? '#c19f73' : '#a9895c'} />
    ))}
    <Block position={[-4.31, 3.29, -5.011]} size={[2.55, .104, .19]} color={room.oak} />

    {/* Undead Overtime: workshop-green rear alcove with a warm practical light. */}
    <Block position={[3.25, 2.56, -5.19]} size={[3.0, 2.57, .12]} color="#c1c7a8" />
    <Block position={[3.25, 3.83, -5.093]} size={[3.24, .11, .19]} color={room.oak} />
    {[1.68, 4.82].map(x => <Block key={x} position={[x, 2.5, -5.08]} size={[.105, 2.65, .2]} color={room.oak} />)}
    <Block position={[3.25, 3.42, -5.013]} size={[1.43, .16, .25]} color={room.walnut} />
    <mesh position={[3.25, 3.419, -4.884]}><planeGeometry args={[1.29,.047]} /><meshBasicMaterial color="#f9edc8" toneMapped={false} /></mesh>

    {/* NIPUN Tarang: lighter pinboard fabric and timber picture rail above the near-right cabinet. */}
    <Block position={[5.985, 2.77, 2.15]} size={[.072, 1.68, 2.36]} color="#d8dab8" />
    {[.98, 3.32].map(z => <Block key={z} position={[5.923, 2.77, z]} size={[.11, 1.77, .075]} color={room.oak} />)}
    {[1.9, 3.64].map(y => <Block key={y} position={[5.923, y, 2.15]} size={[.11, .075, 2.36]} color={room.oak} />)}
    {Array.from({length:5},(_,i) => <Block key={i} position={[5.942, 3.16, 1.47 + i * .29]} size={[.028, .29, .19]} color={i%2 ? '#bac399' : '#e6dbb0'} />)}

    <ZoneMat at={[-4.17, 0, -3.42]} yaw={.30} size={[2.52, 2.24]} tone="#a2835b" trim="#c09f76" />
    <ZoneMat at={[3.20, 0, -3.78]} yaw={-.08} size={[2.71, 2.4]} tone="#828c6b" trim="#a1a788" />
    <ZoneMat at={[4.55, 0, 2.47]} yaw={-.47} size={[2.22, 2.24]} tone="#b0ad7a" trim="#d0c493" />
  </>;
}

export function ArcadeRoom({ activeIndex, onSelect }: { activeIndex: number; onSelect: (index: number) => void }) {
  return <>
    <Architecture />
    {ARCADE_STATIONS.map((item, i) => <Cabinet key={item.id} index={i} active={i === activeIndex} onSelect={onSelect} />)}
  </>;
}
