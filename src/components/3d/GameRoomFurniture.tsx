import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Box3, BoxGeometry, Color, CylinderGeometry, Euler, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial,
  Quaternion, SphereGeometry, TorusGeometry, Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type Vec = [number, number, number];
type Shape = 'block' | 'soft' | 'round' | 'ball' | 'headband';
type Finish = 'matte' | 'satin' | 'glass';
type AssetKey = 'crt' | 'speaker' | 'plant';
type Batch = { shape: Shape; finish: Finish; cast: boolean; fallback?: AssetKey; pieces: { matrix: Matrix4; tint: Color }[] };

const geometries = {
  block: new BoxGeometry(1, 1, 1),
  soft: new RoundedBoxGeometry(1, 1, 1, 1, .105),
  round: new CylinderGeometry(1, 1, 1, 14),
  ball: new SphereGeometry(1, 12, 8),
  headband: new TorusGeometry(1, .09, 7, 18, Math.PI),
};
const finishes = {
  matte: new MeshStandardMaterial({ roughness: .84 }),
  satin: new MeshStandardMaterial({ roughness: .58, metalness: .14 }),
  glass: new MeshStandardMaterial({ roughness: .38, metalness: .24, emissive: '#17221c', emissiveIntensity: .24 }),
};

const olive = '#626d50';
const moss = '#57624a';
const seam = '#75805f';
const walnut = '#664432';
const oak = '#b68455';
const oakEnd = '#9c6846';
const dark = '#282723';
const linen = '#e7d8b3';
const parchment = '#cbb58f';
const rust = '#9f6652';

const consolePosition: Vec = [-5.03, 0, 1.76];
const consoleRotation = 1.08;
const plantPosition: Vec = [-5.45, 0, -.46];

const batchMap = new Map<string, Batch>();
const furniture = (center: Vec, facing = 0, fallback?: AssetKey) => {
  const rotation = new Matrix4().makeRotationY(facing);
  rotation.setPosition(...center);
  return (shape: Shape, pos: Vec, size: Vec, tint: string, options?: { rotation?: Vec; cast?: boolean; finish?: Finish }) => {
    const q = new Quaternion().setFromEuler(new Euler(...(options?.rotation ?? [0, 0, 0])));
    const local = new Matrix4().compose(new Vector3(...pos), q, new Vector3(...size));
    const finish = options?.finish ?? 'matte';
    const cast = options?.cast ?? false;
    const key = `${shape}/${finish}/${cast}/${fallback ?? "native"}`;
    let batch = batchMap.get(key);
    if (!batch) {
      batch = { shape, finish, cast, fallback, pieces: [] };
      batchMap.set(key, batch);
    }
    batch.pieces.push({ matrix: new Matrix4().multiplyMatrices(rotation, local), tint: new Color(tint) });
  };
};

function buildFurniture() {
  const rug = furniture([-3.89, .002, 2.15]);
  rug('soft', [0, .012, 0], [3.69, .028, 2.73], '#8a735b');
  rug('block', [0, .028, 0], [3.52, .005, 2.55], '#b5a17d');
  rug('block', [0, .032, 0], [3.38, .004, 2.40], '#90875f');
  for (const z of [-1.10, 1.10]) {
    rug('block', [0, .037, z], [3.26, .004, .014], '#cab899');
    rug('block', [0, .037, z * .93], [3.26, .004, .012], '#756846');
  }
  for (const x of [-1.52, 1.52]) {
    rug('block', [x, .037, 0], [.012, .004, 2.22], '#cab899');
    rug('block', [x * .95, .037, 0], [.012, .004, 2.22], '#756846');
  }
  for (const z of [-1.35, 1.35]) {
    for (let i = 0; i < 17; i++) rug('block', [-1.52 + .19 * i, .013, z], [.055, .012, .12], '#a59476');
  }

  const sofa = furniture([-2.94, 0, 2.23], -1.30);
  for (const x of [-.91, .91]) for (const z of [-.31, .31]) {
    sofa('block', [x, .079, z], [.13, .16, .13], walnut, { cast: true });
  }
  sofa('soft', [0, .276, 0], [2.24, .35, .96], moss, { cast: true });
  sofa('soft', [0, .625, -.38], [2.19, .59, .23], moss, { cast: true, rotation: [.11, 0, 0] });
  for (const x of [-1.02, 1.02]) {
    sofa('soft', [x, .483, .04], [.235, .34, .86], olive, { cast: true });
    sofa('soft', [x, .654, .055], [.232, .089, .78], seam);
  }
  for (const x of [-.45, .45]) {
    sofa('soft', [x, .467, .083], [.891, .171, .72], olive, { cast: true });
    sofa('soft', [x, .723, -.245], [.865, .47, .17], olive, { cast: true, rotation: [.13, 0, 0] });
    sofa('block', [x, .498, .447], [.68, .013, .010], seam);
  }
  sofa('soft', [-.71, .685, -.13], [.325, .318, .12], linen, { rotation: [-.22, -.21, -.13], cast: true });
  sofa('soft', [.75, .675, -.12], [.32, .30, .13], rust, { rotation: [-.24, .17, .18], cast: true });
  sofa('soft', [.87, .523, .268], [.18, .044, .55], '#ad967c', { rotation: [0, .04, 0] });
  sofa('block', [.881, .494, .545], [.175, .11, .025], '#9d8469');

  const table = furniture([-4.025, 0, 2.28], .26);
  for (const x of [-.43, .43]) for (const z of [-.24, .24]) {
    table('round', [x, .175, z], [.034, .35, .034], walnut, { cast: true });
  }
  table('soft', [0, .39, 0], [1.16, .09, .68], oak, { cast: true });
  table('soft', [0, .37, 0], [1.12, .025, .65], oakEnd);
  table('soft', [-.24, .456, -.18], [.31, .035, .22], '#ab664a', { rotation: [0, -.22, 0] });
  table('block', [-.232, .482, -.174], [.192, .013, .135], '#d4ad8a', { rotation: [0, -.22, 0] });
  table('round', [.35, .456, -.205], [.087, .029, .087], walnut);

  const pad = (center: Vec, heading: number, accent: string) => {
    const piece = furniture(center, heading);
    piece('soft', [0, .012, 0], [.215, .048, .112], dark, { cast: true });
    for (const x of [-.068, .068]) piece('soft', [x, .011, .035], [.068, .047, .1], dark, { rotation: [0, .28 * Math.sign(x), 0] });
    piece('block', [-.065, .039, -.006], [.041, .011, .015], parchment);
    piece('block', [-.065, .0395, -.006], [.014, .012, .039], parchment);
    for (const [x,z] of [[.049,-.025], [.071,-.004], [.079,-.031], [.055,.015]]) {
      piece('round', [x, .04, z], [.009, .012, .009], accent);
    }
  };
  pad([-4.01, .453, 2.48], -.20, '#a4765b');
  pad([-4.26, .454, 2.35], .35, '#bda57a');

  const console = furniture(consolePosition, consoleRotation);
  for (const x of [-.91, .91]) for (const z of [-.22, .22]) {
    console('block', [x, .08, z], [.11, .16, .115], walnut, { cast: true });
  }
  console('soft', [0, .31, 0], [2.15, .39, .61], oakEnd, { cast: true });
  console('soft', [0, .52, 0], [2.22, .079, .68], oak, { cast: true });
  for (const x of [-.715, .715]) {
    console('block', [x, .31, .31], [.674, .301, .018], '#825637');
    console('block', [x, .308, .325], [.16, .021, .015], parchment, { finish: 'satin' });
  }
  console('block', [0, .31, .31], [.686, .279, .03], '#3c312a');
  console('block', [0, .311, .333], [.654, .021, .024], oak);
  for (let i = 0; i < 6; i++) {
    const colors = ['#5e645d', '#b08c51', '#6b4a40', '#9e8f73', '#647075', '#a87b58'];
    console('block', [-.252 + i * .074, .229, .31], [.052, .114, .09], colors[i]);
  }
  console('soft', [.28, .615, .075], [.345, .111, .24], dark, { cast: true });
  console('block', [.277, .622, .199], [.12, .013, .014], '#736e5e');
  console('round', [.399, .616, .201], [.01, .01, .01], '#c28c57', { rotation: [Math.PI / 2, 0, 0] });
  const crtFallback = furniture(consolePosition, consoleRotation, 'crt');
  crtFallback('soft', [-.34, .975, -.039], [1.01, .78, .58], '#4d4940', { cast: true });
  crtFallback('soft', [-.339, .959, .248], [.96, .722, .079], '#afa28d');
  crtFallback('soft', [-.365, .973, .293], [.802, .567, .06], '#222524');
  crtFallback('soft', [-.365, .971, .326], [.746, .501, .033], '#344340', { finish: 'glass' });
  for (let i = 0; i < 4; i++) {
    crtFallback('block', [-.29, .89 + i * .049, .348], [.41 - i * .065, .016, .005], i === 1 ? '#857c60' : '#566559');
  }
  crtFallback('round', [.088, .697, .299], [.025, .021, .025], '#745f4b', { rotation: [Math.PI / 2, 0, 0] });
  crtFallback('block', [-.38, .659, .325], [.238, .028, .004], '#776e5b');

  const lamp = furniture([-5.27, 0, 3.05]);
  lamp('round', [0, .048, 0], [.213, .07, .213], '#706352', { cast: true, finish: 'satin' });
  lamp('round', [0, .76, 0], [.019, 1.37, .019], '#82715c', { cast: true, finish: 'satin' });
  lamp('round', [0, 1.54, 0], [.241, .32, .241], '#d5b58d', { cast: true });
  lamp('round', [0, 1.72, 0], [.169, .038, .169], linen);
  lamp('round', [0, 1.385, 0], [.228, .022, .228], '#e8bc82', { finish: 'glass' });
  lamp('round', [.078, 1.28, .095], [.009, .23, .009], '#91806a');

  const desk = furniture([5.08, 0, -.38], -Math.PI / 2);
  desk('soft', [0, .735, 0], [2.13, .095, .79], oak, { cast: true });
  desk('block', [0, .67, -.14], [1.97, .13, .41], oakEnd);
  for (const x of [-.91, .91]) for (const z of [-.28, .28]) {
    desk('block', [x, .341, z], [.087, .68, .085], walnut, { cast: true });
  }
  desk('block', [-.89, .18, 0], [.06, .06, .62], olive);
  desk('block', [.89, .18, 0], [.06, .06, .62], olive);
  desk('soft', [.59, .805, -.15], [.39, .033, .29], dark);
  desk('soft', [.68, 1.018, -.254], [.364, .44, .36], '#3b4039', { cast: true });
  desk('block', [.68, 1.017, -.068], [.28, .36, .013], '#4a4c40');
  for (let i = 0; i < 5; i++) desk('block', [.68, .883 + i * .033, -.057], [.194, .009, .014], '#252b27');
  desk('round', [.69, 1.135, -.057], [.022, .014, .022], '#bd935d', { rotation: [Math.PI / 2, 0, 0] });
  desk('round', [-.20, .824, -.10], [.16, .042, .125], dark);
  desk('block', [-.20, .923, -.10], [.074, .174, .052], dark);
  desk('soft', [-.20, 1.192, -.129], [.95, .55, .08], '#31342e', { cast: true });
  desk('block', [-.20, 1.20, -.083], [.836, .445, .015], '#283d3d', { finish: 'glass' });
  desk('block', [-.462, 1.203, -.073], [.256, .389, .003], '#394c45');
  for (let i = 0; i < 6; i++) desk('block', [-.115 + (i % 3) * .039, 1.352 - i * .05, -.072], [.21 - (i % 2) * .07, .012, .005], i % 2 ? '#8b936e' : '#667e71');
  desk('round', [-.176, .938, -.076], [.009, .013, .009], '#977646', { rotation: [Math.PI / 2, 0, 0] });
  desk('soft', [-.178, .8, .191], [.585, .036, .17], '#bbae91');
  for (let y = 0; y < 3; y++) for (let x = 0; x < 12; x++) desk('block', [-.429 + x * .045, .827, .146 + y * .047], [.032, .025, .031], x === 0 ? '#af957a' : '#d3c4a5');
  desk('soft', [.337, .786, .222], [.235, .018, .226], '#6c5a4f');
  desk('soft', [.331, .816, .222], [.091, .052, .148], dark, { rotation: [0, .17, 0] });
  desk('block', [.33, .841, .18], [.008, .006, .045], oakEnd);
  desk('round', [-.81, .795, -.169], [.097, .026, .097], walnut);
  desk('round', [-.81, .936, -.169], [.017, .277, .017], walnut);
  desk('headband', [-.81, .994, -.156], [.121, .128, .121], dark, { finish: 'satin' });
  for (const x of [-.932, -.688]) desk('soft', [x, .978, -.152], [.056, .121, .099], '#433d35');

  const chair = furniture([4.10, 0, -.20], 1.38);
  for (const x of [-.229, .229]) for (const z of [-.222, .215]) chair('block', [x, .238, z], [.054, .47, .051], walnut, { cast: true });
  chair('soft', [0, .472, 0], [.59, .114, .55], '#73564b', { cast: true });
  chair('soft', [0, .52, .004], [.549, .068, .502], '#9b715d');
  for (const x of [-.226, .226]) chair('block', [x, .693, -.198], [.047, .45, .051], walnut, { cast: true, rotation: [.07, 0, 0] });
  chair('soft', [0, .826, -.209], [.527, .23, .085], oakEnd, { cast: true, rotation: [.08, 0, 0] });

  const shelf = furniture([5.31, 0, -2.88], -Math.PI / 2);
  shelf('block', [0, .88, -.175], [1.76, 1.66, .062], '#73563f', { cast: true });
  for (const x of [-.895, .895]) shelf('block', [x, .89, -.003], [.09, 1.77, .43], oakEnd, { cast: true });
  for (const y of [.14, .56, .98, 1.38, 1.77]) shelf('block', [0, y, 0], [1.88, .081, .437], oak, { cast: true });
  const cases = ['#ba9067', '#6e7668', '#88807d', '#b8ad81', '#845948', '#a17966', '#636e79'];
  for (const [row, count, start] of [[0, 11, -.82], [1, 7, -.78], [2, 8, -.04]] as const) {
    for (let i = 0; i < count; i++) {
      const x = start + i * .086;
      const h = .22 + i % 3 * .012;
      const y = [.603, 1.023, 1.423][row];
      shelf('block', [x, y + h * .5, .014], [.064, h, .275], cases[(i * 3 + row) % cases.length]);
      shelf('block', [x, y + .06, .157], [.027, .012, .012], parchment);
    }
  }
  for (let i = 0; i < 3; i++) {
    shelf('soft', [.54, .624 + i * .044, .019], [.365, .039, .268], cases[i + 3], { rotation: [0, .03 * i - .08, 0] });
    shelf('block', [.547, .628 + i * .044, .157], [.155, .01, .005], parchment);
  }
  shelf('soft', [.596, 1.119, .014], [.327, .174, .272], '#5a544a');
  shelf('block', [.596, 1.103, .151], [.149, .02, .013], '#978f71');
  for (const x of [-.49, -.21, .065]) {
    shelf('block', [x, .316, .02], [.265, .25, .275], '#a07852');
    shelf('block', [x, .321, .161], [.071, .023, .009], dark);
  }
  // A muted blue stereo and two small speaker grilles. No audio is played.
  shelf('soft', [-.51, 1.88, .02], [.57, .157, .268], '#514d43', { cast: true });
  shelf('block', [-.50, 1.887, .159], [.238, .046, .009], '#6c8680');
  for (const x of [-.73, -.30]) shelf('round', [x, 1.889, .163], [.036, .025, .036], '#978a75', { rotation: [Math.PI / 2, 0, 0] });

  const plant = furniture(plantPosition, .4, 'plant');
  plant('round', [0, .165, 0], [.212, .29, .212], '#a06b54', { cast: true });
  plant('round', [0, .303, 0], [.226, .075, .226], '#b2775b');
  plant('round', [0, .348, 0], [.189, .02, .189], '#4b3c2c');
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, sy = .35 + .105 * (i % 4);
    const x = Math.cos(a), z = Math.sin(a);
    plant('round', [x * .063, .335 + sy * .5, z * .061], [.013, sy, .013], moss, { rotation: [z * .15, 0, -x * .15] });
    plant('ball', [x * .22, .38 + sy, z * .20], [.166, .041, .096], i % 2 ? '#677c52' : '#81905e', { rotation: [.26, -a, -.46] });
  }
}
buildFurniture();
const batches = [...batchMap.values()];

function FurnitureBatch({ batch }: { batch: Batch }) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const instance = mesh.current;
    if (!instance) return;
    batch.pieces.forEach(({ matrix, tint }, index) => {
      instance.setMatrixAt(index, matrix);
      instance.setColorAt(index, tint);
    });
    instance.instanceMatrix.needsUpdate = true;
    if (instance.instanceColor) instance.instanceColor.needsUpdate = true;
    instance.computeBoundingSphere();
  }, [batch]);
  return <instancedMesh
    ref={mesh}
    args={[geometries[batch.shape], finishes[batch.finish], batch.pieces.length]}
    castShadow={batch.cast}
    receiveShadow
  />;
}

const assetPaths: Record<AssetKey, string> = {
  crt: '/arcade-props/televisionVintage.glb',
  speaker: '/arcade-props/speakerSmall.glb',
  plant: '/arcade-props/pottedPlant.glb',
};
const assetTints: Record<AssetKey, Record<string, string>> = {
  crt: { wood: '#8b634c', metalMedium: '#b8a58a', metalDark: '#49463d', metal: '#55645f' },
  speaker: { wood: '#946e50', metalMedium: '#4b4b40' },
  plant: { wood: '#9b644e', woodDark: '#463c2d', plant: '#71835b' },
};

function releaseProp(scene: Group) {
  const geometries = new Set<Mesh['geometry']>();
  const materials = new Set<MeshStandardMaterial>();
  scene.traverse(object => {
    if (!(object instanceof Mesh)) return;
    geometries.add(object.geometry);
    (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

function useDownloadedProps() {
  const [models, setModels] = useState<Partial<Record<AssetKey, Group>>>({});
  useEffect(() => {
    const loader = new GLTFLoader();
    const owned: Group[] = [];
    let active = true;
    (Object.keys(assetPaths) as AssetKey[]).forEach(key => {
      void loader.loadAsync(assetPaths[key]).then(({ scene }) => {
        if (!active) {
          releaseProp(scene);
          return;
        }
        scene.traverse(object => {
          if (!(object instanceof Mesh)) return;
          object.castShadow = true;
          object.receiveShadow = true;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            const tint = assetTints[key][material.name];
            if (tint && material instanceof MeshStandardMaterial) material.color.set(tint);
          });
        });
        owned.push(scene);
        setModels(old => ({ ...old, [key]: scene }));
      }).catch(() => {
        // Furniture has native substitutes; a missing prop never removes the room.
      });
    });
    return () => {
      active = false;
      owned.forEach(releaseProp);
    };
  }, []);
  return models;
}

function ImportedProp({ source, position, extent, floorBound = false }: {
  source: Group;
  position: Vec;
  extent: number;
  floorBound?: boolean;
}) {
  const centered = useMemo(() => {
    const original = source.clone(true);
    const bounds = new Box3().setFromObject(original);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const holder = new Group();
    const placement = new Group();
    placement.position.set(-center.x, -bounds.min.y, floorBound ? -center.z : -bounds.max.z);
    placement.add(original);
    const measure = floorBound ? size.y : size.x;
    holder.scale.setScalar(extent / Math.max(measure, .001));
    holder.add(placement);
    return holder;
  }, [source, extent, floorBound]);
  return <primitive object={centered} position={position} dispose={null} />;
}

/** Static furnishings and three small, same-origin CC0 props, only loaded in the Studio view. */
export function GameRoomFurniture() {
  const models = useDownloadedProps();
  return <group name="Game room furniture">
    {batches.filter(batch => !batch.fallback || !models[batch.fallback]).map(batch =>
      <FurnitureBatch key={`${batch.shape}/${batch.finish}/${batch.cast}/${batch.fallback ?? "native"}`} batch={batch} />)}
    <group position={consolePosition} rotation={[0, consoleRotation, 0]}>
      {models.crt && <ImportedProp source={models.crt} position={[-.33, .562, .321]} extent={1.02} />}
      {models.speaker && <>
        <ImportedProp source={models.speaker} position={[-.971, .562, .270]} extent={.193} />
        <ImportedProp source={models.speaker} position={[.781, .562, .283]} extent={.211} />
      </>}
    </group>
    {models.plant && <ImportedProp source={models.plant} position={plantPosition} extent={.78} floorBound />}
  </group>;
}
