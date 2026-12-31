export const propHuntGamePath = '/games/prop-hunt/';
export const undeadOvertimeGamePath = '/games/undead-overtime/';
export const nipunTarangGamePath = '/games/nipun-tarang/';
export const gameShowcaseRoutes = [
  { id: 'EX-PH-TRANSFORM', path: propHuntGamePath },
  { id: 'EX-NT-LEARNING', path: nipunTarangGamePath },
  { id: 'EX-UO-DEPOT', path: undeadOvertimeGamePath },
] as const;
export function gameShowcasePath(id: string) {
  return gameShowcaseRoutes.find(game => game.id === id)?.path;
}
export function cabinetSlug(step: number | null): string | null {
  return step === null ? null : gameShowcaseRoutes[step]?.path.split('/')[2] ?? null;
}
export function cabinetStep(slug: string | null): number | null {
  if (!slug) return null;
  const step = gameShowcaseRoutes.findIndex(game => game.path === `/games/${slug}/`);
  return step < 0 ? null : step;
}

// Small shared catalog: routing and build metadata without loading the evidence ledger.
export const projectRoutes = [
  {id:'EX-UO-DEPOT',slug:'undead-overtime',title:'Undead Overtime: Co-op Depot Prototype'},
  {id:'EX-NT-LEARNING',slug:'nipun-tarang',title:'NIPUN Tarang: Marathi Learning Games'},
  {id:'EX-PG-DUNGEON',slug:'procedural-dungeons',title:'Procedural Dungeon Generation'},
  {id:'EX-PG-SESSIONS',slug:'multiplayer-lobbies',title:'Local Multiplayer & Direct-IP Rejoin'},
  {id:'EX-VR-PROJECT',slug:'vr-workspace',title:'Desktop XR Scene Preview'},
  {id:'EX-ZT-PROJECT',slug:'zombie-tomb',title:'Zombie Tomb: Locomotion Blockout'},
  {id:'EX-CLASS-PROJECT',slug:'level-experiments',title:'Level Study: Coin Interaction'},
  {id:'EX-PH-TRANSFORM',slug:'prop-disguise',title:'Prop Hunt: Replicated Prop Disguise'},
  {id:'EX-PH-DECOY',slug:'decoy-placement',title:'Prop Hunt: Decoy Placement and Limit'},
  {id:'EX-PH-COMBAT',slug:'hunter-combat',title:'Prop Hunt: Hunter Firing Effect'},
  {id:'EX-PH-AUDIO',slug:'spatial-audio',title:'Prop Hunt: Spatial Taunt Audio'},
  {id:'EX-PH-LIFECYCLE',slug:'round-lifecycle',title:'Prop Hunt: Round Start and Timer Reset'},
  {id:'EX-PH-CUSTOMIZATION',slug:'modular-characters',title:'Prop Hunt: Wardrobe Assembly'},
  {id:'EX-VP-GESTURE',slug:'visionplay',title:'VisionPlay: Webcam-Controlled Rock–Paper–Scissors'},
  {id:'EX-TA-IKRETARGET',slug:'ik-retargeting',title:'IK Retargeting: Source and Target Jog'},
  {id:'EX-TA-RAGDOLL',slug:'physics-ragdoll',title:'Ragdoll: Drop and Settle'},
  {id:'EX-3D-ASSET-01',slug:'hard-surface-modeling',title:'Telephone Booth: Hard-Surface Modeling'},
  {id:'EX-3D-TEXTURING',slug:'uv-pbr-texturing',title:'UV Unwrap & Base Color'},
] as const;
export function projectForId(id:string|null){
  if(id==='sheeshh-prop-hunt')id='EX-PH-TRANSFORM';
  if(id==='EX-PH-ROUND')id='EX-PH-LIFECYCLE';
  if(id==='EX-PH-EMOTES')id='EX-PH-CUSTOMIZATION';
  return projectRoutes.find(project=>project.id===id);
}
export function projectForPath(path:string){return projectRoutes.find(project=>path===`/projects/${project.slug}`||path===`/projects/${project.slug}/`);}
export function projectPath(id:string|null){const project=projectForId(id);return project?`/projects/${project.slug}/`:'/';}


export function browserStudyKind(id: string | null): 'transform' | 'combat' | null {
  const project = projectForId(id);
  return project?.id === 'EX-PH-TRANSFORM' ? 'transform' : project?.id === 'EX-PH-COMBAT' ? 'combat' : null;
}
export function browserStudyPath(id: string | null) {
  const project = projectForId(id);
  return project && browserStudyKind(project.id) ? `/?view=gallery&study=${project.slug}` : null;
}
export function browserStudyForUrl(url: URL) {
  const slug = url.pathname === '/' ? url.searchParams.get('study') : null;
  const project = slug ? projectForPath(`/projects/${slug}/`) : undefined;
  return project && browserStudyKind(project.id) ? project : undefined;
}

export function relatedPropHuntProjects(id: string | null) {
  const current = projectForId(id);
  return current?.id.startsWith('EX-PH-')
    ? projectRoutes.filter(project => project.id.startsWith('EX-PH-') && project.id !== current.id)
    : [];
}
