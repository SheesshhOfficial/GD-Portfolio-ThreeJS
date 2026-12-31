import { ExhibitData, ExhibitIndexItem } from '../types/portfolio';
import { ADDITIONAL_EXHIBITS } from './additionalExhibits';
import { UNDEAD_OVERTIME } from './undeadOvertime';
import { VISION_PLAY } from './visionPlay';
import { NIPUN_TARANG } from './nipunTarang';

/* =========================================================================
 * PILLAR 1: SHEESHH PROP HUNT GAMEPLAY SYSTEMS (VERIFIED IMPLEMENTATION)
 * ========================================================================= */

export const EXHIBIT_TRANSFORM: ExhibitData = {
  id: 'sheeshh-prop-hunt',
  shortId: 'EX-PH-TRANSFORM',
  title: 'Prop Hunt: Replicated Prop Disguise',
  shortTitle: 'Replicated Prop Disguise',
  subtitle: 'Two local player views verify one replicated disguise change.',
  category: 'Gameplay Mechanics & Replication',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Local two-player check',
  role: 'Gameplay programming · disguise RPC (résumé-reported)',
  engine: 'Unreal Engine 5',
  tools: ['Blueprints', 'Enhanced Input', 'Unreal RPCs'],
  summary:
    'Two local players saw the same cone-to-crate swap, and the disguise counter dropped from 10 to 9. The inspected Blueprint lets the server find and validate the target, then multicasts the approved mesh.',
  mediaPlaceholders: [
    {
      id: 'PH-OVERVIEW',
      label: 'Gameplay Overview Reel',
      duration: '45–60s edited reel',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Asymmetric round loop showing hide-and-seek mechanics, disguise, taunts, and elimination from hunter and prop perspectives.',
      whatCaptureProves: 'Validates complete match cycle, player role assignment, and live multiplayer synchronization.',
    },
    {
      id: 'PH-TRANSFORM',
      label: 'Multi-View Transformation Clip',
      duration: '20–30s split-screen video',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Future check: record the same disguise swap from both clients, then inspect placement for a mesh with an offset pivot.',
      whatCaptureProves: 'Separates evidence for mesh replication from evidence for ground alignment.',
    },
  ],
  steps: [
    {
      title: 'Step 1: Input calls the server',
      tag: 'Client initiated',
      desc: 'Enhanced Input triggers ChangePropOnServer on the owning player. The request has no mesh or target argument.',
      codeSnippet: 'IA_ChangeProp.Triggered -> ChangePropOnServer()',
    },
    {
      title: 'Step 2: The server finds and validates the target',
      tag: 'Server authority',
      desc: 'The server checks that the player has uses left before tracing for a target. The candidate must have an allow-listed mesh or the actor tag Prop. The graph also rejects reapplying the current mesh.',
      codeSnippet: 'PropChangesLeft > 0 -> SphereTraceSingle -> eligible mesh or Prop tag -> different mesh',
    },
    {
      title: 'Step 3: Multicast Replication & Mesh Swap',
      tag: 'Multicast Event',
      desc: 'After the inspected server-side checks pass, the server broadcasts UpdateMeshMulticast passing the new StaticMesh reference. The multicast applies the new StaticMesh on the server and relevant clients. After dispatch, the server decrements PropChangesLeft and restores the decoy allowance to its maximum.',
      codeSnippet: 'UpdateMeshMulticast(NetMulticast) -> PropMesh->SetStaticMesh(NewMesh)',
    },
    {
      title: 'Step 4: Pivot Offset Correction',
      tag: 'Ground Alignment',
      desc: 'Props with non-centered or non-ground pivot points are indexed in the MeshWithFAlsePivot array. When matched, hardcoded relative translation adjustments via K2_SetRelativeLocation are present in the inspected graph. Runtime placement is not established by those nodes.',
      codeSnippet: 'Array_Contains(MeshWithFAlsePivot) == True -> PropMesh->K2_SetRelativeLocation(Offset)',
    },
    {
      title: 'Step 5: Camera Decoupling & Free Look',
      tag: 'Pawn Control',
      desc: 'Separate from the disguise path, IA_RotationLock switches bUseControllerRotationYaw between true and false. The disguise test did not verify camera orbit behavior.',
      codeSnippet: 'IA_RotationLock -> bUseControllerRotationYaw true or false',
    },
  ],
  boundaryTitle: 'What the local check established',
  boundaryDescription:
    'The crate swap and remaining-use count matched in the local check. Mesh-specific offsets are present in the Blueprint; the tag fallback, repeated-mesh rejection, grounding, collision and separate-PC play were not tested.',
  provenanceNote:
    'The Blueprint uses existing environment, prop and audio assets. Credits for the environment, prop meshes and audio are not documented here.',
  authorshipStatus: 'Ashish lists the server RPC for disguise changes as his contribution. The claim refers to gameplay logic, not authorship of the displayed assets.',
};

export const EXHIBIT_DECOY: ExhibitData = {
  id: 'EX-PH-DECOY',
  shortId: 'EX-PH-DECOY',
  title: 'Prop Hunt: Decoy Placement and Limit',
  shortTitle: 'Decoy Placement',
  subtitle: 'The sixth placement attempt left both local worlds at five decoys.',
  category: 'Gameplay Mechanics & Replication',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Local two-player check',
  role: 'Gameplay programming study · individual scope not documented',
  engine: 'Unreal Engine 5',
  tools: ['Blueprints', 'Enhanced Input', 'Actor Spawning', 'Physics Simulation'],
  summary:
    'A player duplicates their current disguise to mislead the hunter. In a two-player test on one PC, both worlds still contained five decoys after the sixth placement attempt. A separate crate take shows physics settling.',
  mediaPlaceholders: [
    {
      id: 'PH-DECOY',
      label: 'Decoy Placement & Clutter Reel',
      duration: '15–20s gameplay clip',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Future check: show both peers before and after a hunter destroys one decoy.',
      whatCaptureProves: 'Establishes whether removal is reflected on both peers; the existing reel covers placement instead.',
    },
  ],
  steps: [
    {
      title: 'Step 1: Input Trigger & Server RPC',
      tag: 'Client Input',
      desc: 'Prop player presses IA_SpawnProp, invoking reliable Server RPC Spawnproponserver to initiate decoy placement.',
      codeSnippet: 'EnhancedInputAction IA_SpawnProp -> Spawnproponserver(Reliable Server RPC)',
    },
    {
      title: 'Step 2: Server-Side Resource Accounting',
      tag: 'Server Authority',
      desc: 'Server queries SpawnPropsLeft bounded by MaxSpawnProps = 5. If capacity exists, the server decrements the counter and queries the active disguise static mesh.',
      codeSnippet: 'Check(SpawnPropsLeft > 0) -> Decrement(SpawnPropsLeft) -> Query Current Disguise StaticMesh',
    },
    {
      title: 'Step 3: Duplicate Actor Spawning',
      tag: 'World Spawning',
      desc: 'Server invokes SpawnActor targeting BP_SPawnedProp at player transform with collision handling set to AlwaysSpawn.',
      codeSnippet: 'SpawnActor(Class = BP_SPawnedProp, Transform = PropLocation, SpawnCollision = AlwaysSpawn)',
    },
    {
      title: 'Step 4: Mesh Synchronization Multicast',
      tag: 'Net Multicast',
      desc: 'Server executes MulticastSetMesh on the newly spawned actor, ensuring all client proxies assign the matching StaticMesh reference.',
      codeSnippet: 'BP_SPawnedProp->MulticastSetMesh(CurrentStaticMeshReference)',
    },
    {
      title: 'Step 5: Physics Activation & Decoy Settling',
      tag: 'Physics Simulation',
      desc: 'Spawned prop enables physics simulation on its mesh component, allowing the duplicate decoy to drop naturally and settle onto surrounding environment collision geometry.',
      codeSnippet: 'SpawnedMeshComponent->SetSimulatePhysics(true) -> CollisionProfile = BlockAllDynamic',
    },
  ],
  boundaryTitle: 'Placement checked; destruction ownership unresolved',
  boundaryDescription:
    'Spawn and cap behavior were observed locally. The Blueprint event named Server_DestroyFakeProp is configured to execute on the owning client. Final destruction authority has not been verified on both peers.',
  provenanceNote:
    'Decoys reuse the active project disguise mesh; this study does not claim authorship of that mesh.',
  authorshipStatus: 'This is a Prop Hunt systems study. Ashish’s individual implementation scope for this feature is not documented here.',
};

export const EXHIBIT_COMBAT: ExhibitData = {
  id: 'EX-PH-COMBAT',
  shortId: 'EX-PH-COMBAT',
  title: 'Prop Hunt: Hunter Firing Effect',
  shortTitle: 'Hunter Firing Effect',
  subtitle: 'One local firing effect, with the damage and spectator paths explained separately.',
  category: 'Gameplay Mechanics & Replication',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Native effect capture',
  role: 'Gameplay programming study · individual scope not documented',
  engine: 'Unreal Engine 5',
  tools: ['Blueprints', 'Client RPCs', 'Line Traces', 'Damage Framework', 'Possession'],
  summary:
    'A native local recording shows the Hunter aiming and triggering one muzzle flash. The Blueprint walkthrough below covers the separate trace, damage and spectator paths in source.',
  mediaPlaceholders: [
    {
      id: 'PH-COMBAT',
      label: 'Hunter Combat & Elimination Split-Screen',
      duration: '20–25s split-screen video',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Future check: crosshair feedback, a health change and a spectator transition in one synchronized dual-view recording.',
      whatCaptureProves: 'Would confirm the observed hit and spectator transition, not performance or lag compensation.',
    },
  ],
  steps: [
    {
      title: 'Step 1: Networked Firing Loop Timer',
      tag: 'Server RPC',
      desc: 'Hunter input calls StartFireOnServer, starting a 0.1-second looping FireTimer handle triggering FireRifle. StopFireOnServer clears the timer handle.',
      codeSnippet: 'StartFireOnServer -> SetTimerByFunctionName(FireRifle, Rate = 0.1s, Looping = true)',
    },
    {
      title: 'Step 2: Client Viewpoint Request',
      tag: 'Client RPC',
      desc: 'Server triggers client RPC get clientCamera Action. Owning client responds with LineTraceOnserver(CameraLocation, CameraRotation).',
      codeSnippet: 'FireRifle -> ClientRPC("get clientCamera Action") -> ServerRPC(LineTraceOnserver(Loc, Rot))',
    },
    {
      title: 'Step 3: Server Line Trace Execution',
      tag: 'Trace Evaluation',
      desc: 'Server executes function F_RifleLinerace running Line Trace By Channel along the camera forward vector multiplied by bulletDistance.',
      codeSnippet: 'F_RifleLinerace -> LineTraceByChannel(Start = CamLoc, End = CamLoc + Forward * BulletDistance)',
    },
    {
      title: 'Step 4: Cosmetic Replication & Hit Feedback',
      tag: 'Net Multicast',
      desc: 'Server broadcasts MulticastFireEvnt (rifle recoil montage) and MulticasttHitEffict (muzzle flash and impact particles), sending PlayrossairHit to the attacking player controller.',
      codeSnippet: 'MulticastFireEvnt -> MulticasttHitEffict -> Controller->PlayrossairHit()',
    },
    {
      title: 'Step 5: Damage Application & Spectator Pawn Transition',
      tag: 'Player Elimination',
      desc: 'Hits on ActorHasTag("prop") apply engine damage. BP_propChar validates damage on server, decrements Health, disables collision, hides mesh, spawns BP_SpectatorPawn, and possesses spectator pawn.',
      codeSnippet: 'ApplyDamage -> Health <= 0 -> SetActorEnableCollision(false) -> SpawnActor(BP_SpectatorPawn) -> Possess()',
    },
  ],
  boundaryTitle: 'Firing effect verified; damage and spectating not shown',
  boundaryDescription:
    'The recording does not show a hit, health change, elimination or spectator possession. The inspected trace runs against current server state using client-supplied view data; historical rewind was not found.',
  provenanceNote:
    'Combat and spectator Blueprints were inspected in the Unreal project; the public source samples do not include those assets. The visual effects and meshes are not presented as original work.',
  authorshipStatus: 'This is a Prop Hunt systems study. Ashish’s individual implementation scope for this feature is not documented here.',
};

export const EXHIBIT_AUDIO: ExhibitData = {
  id: 'EX-PH-AUDIO',
  shortId: 'EX-PH-AUDIO',
  title: 'Prop Hunt: Spatial Taunt Audio',
  shortTitle: 'Spatial Taunt Audio',
  subtitle: 'An isolated Unreal stereo test of direction and distance.',
  category: 'Audio Architecture & Online Subsystems',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Isolated audio check',
  role: 'C++ integration study · voice-packet helper (résumé-reported)',
  engine: 'Unreal Engine 5',
  tools: ['Blueprints', 'Sound Attenuation', 'Stereo comparison', 'C++'],
  summary:
    'An isolated Unreal test places the same taunt to either side of the listener and then at two distances. The recording includes stereo audio and measured levels; headphones make the comparisons easier to hear.',
  evidenceIntro: 'Separately, the linked C++ voice-packet helper looks up the active world’s voice interface and clears queued packets when available. It is not part of the recorded attenuation test.',
  evidenceLinks: [
    { label: 'Read the C++ voice-packet helper', href: 'https://github.com/SheesshhOfficial/PropHuntUnrealEngine/blob/f2d58795ff410ba645dd278963e6565e236130e2/Source/SheeshhPropHuntYT/Private/VOIPLIB.cpp#L13-L43' },
  ],
  mediaPlaceholders: [
    {
      id: 'PH-AUDIO',
      label: 'In-match Taunt Check',
      duration: '20–30s gameplay clip with audio',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Future check: record which player hears the taunt and what happens when the taunt is requested twice during cooldown.',
      whatCaptureProves: 'Would establish observed cooldown and in-match playback, not live voice routing.',
    },
  ],
  steps: [
    {
      title: 'Step 1: Taunt Trigger & Cooldown Gate',
      tag: 'Client Input',
      desc: 'Disguised prop triggers IA_Taunt, which validates a 1.0-second cooldown gate before invoking TauntsOnServer.',
      codeSnippet: 'IA_Taunt -> CheckCooldown(1.0s) -> TauntsOnServer(Server RPC)',
    },
    {
      title: 'Step 2: Multicast Spatial Taunt Broadcast',
      tag: 'Net Multicast',
      desc: 'Server broadcasts TauntsMulticast, triggering Spawn Sound at Location picking randomized audio cues from TauntSoundz array.',
      codeSnippet: 'TauntsMulticast -> SpawnSoundAtLocation(TauntSoundz[RandomIndex], Location = PropLocation)',
    },
    {
      title: 'Step 3: Distance Attenuation Configuration',
      tag: 'Asset Setup',
      desc: 'The prop’s taunt uses the Taunt attenuation asset on its Spawn Sound at Location node. SA_VOIP is a separate voice-chat asset, not the taunt setting.',
      codeSnippet: 'BP_propChar → Spawn Sound at Location → /Game/Core/sound/Taunt.Taunt',
    },
    {
      title: 'Step 4: Hunter UVOIPTalker Component Registration',
      tag: 'Pawn Setup',
      desc: 'Hunter pawns register UVOIPTalker components, execute Multicast_InitVOIP, and synchronize replicated VoiceMode states.',
      codeSnippet: 'BP_ThirdPersonCharacter -> RegisterComponent(UVOIPTalker) -> Multicast_InitVOIP(VoiceMode)',
    },
    {
      title: 'Step 5: C++ OnlineSubsystem Packet Clearing',
      tag: 'C++ Source',
      desc: 'Custom static library UVOIPLIB::ClearVoicePackets queries IOnlineSubsystem voice interface and flushes voice packet buffers.',
      codeSnippet: 'UVOIPLIB::ClearVoicePackets() -> IOnlineVoicePtr->ClearVoicePackets()',
    },
  ],
  boundaryTitle: 'Test scope: an isolated taunt, not live voice chat',
  boundaryDescription:
    'The result covers the recorded taunt at the tested positions. It does not establish in-match cooldown, live voice chat, channel routing or occlusion.',
  provenanceNote:
    'The repository contains the packet helper. This study does not claim authorship of the project’s audio cues or voice clips.',
  authorshipStatus: 'Ashish lists the C++ voice-packet helper as his contribution. Its source is linked; live voice chat and audio-asset authorship are separate.',
};

export const EXHIBIT_LIFECYCLE: ExhibitData = {
  id: 'EX-PH-LIFECYCLE',
  shortId: 'EX-PH-LIFECYCLE',
  title: 'Prop Hunt: Round Start and Timer Reset',
  shortTitle: 'Round Start & Reset',
  subtitle: 'Two local tests: role assignment at start, and timer reset after a map reload.',
  category: 'Gameplay Architecture & Session Flow',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Two local round checks',
  role: 'Gameplay programming · round rules and HUD (résumé-reported)',
  engine: 'Unreal Engine 5',
  tools: ['Blueprints', 'GameModeBase', 'UMG Widgets', 'PlayerState', 'Replicated Timers'],
  summary:
    'One local run verifies that a Hunter and a Prop were assigned at round start. A separate run verifies that both timers reached zero and reset after Map1 reloaded. The timers in the video are log-based overlays, not captured HUD.',
  evidenceIntro: 'The linked C++ developer helper exposes net mode, controller role, map and player count to Blueprint and disables collection in Shipping builds.',
  evidenceLinks: [
    { label: 'Inspect the Blueprint-facing C++ diagnostics', href: 'https://github.com/SheesshhOfficial/PropHuntUnrealEngine/blob/f2d58795ff410ba645dd278963e6565e236130e2/Source/SheeshhPropHuntYT/Private/DebugMenuLib.cpp#L11-L120' },
  ],
  mediaPlaceholders: [
    {
      id: 'PH-ROUNDFLOW',
      label: 'GameMode & UMG Lifecycle Video',
      duration: '30–40s HUD sync video',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Future check: one continuous round with visible roles, native HUD countdown, outcome and reset on both local peers.',
      whatCaptureProves: 'Would connect the separate round-start and reset checks in one observed match.',
    },
  ],
  steps: [
    {
      title: 'Step 1: Session Join & Team Partitioning',
      tag: 'GameMode Authority',
      desc: 'GM_ProphuntGameMode registers incoming player controllers, balances team counts between Props and Seekers, and increments SeekerCount.',
      codeSnippet: 'GM_ProphuntGameMode->PostLogin -> AssignTeam(Props vs Seekers) -> Increment(SeekerCount)',
    },
    {
      title: 'Step 2: Match Preparation Countdown',
      tag: 'Server then client',
      desc: 'The server starts match preparation. The inspected controller graph forwards the countdown to StartCountdownOnClient; the two-run recording checks timing, not every HUD update.',
      codeSnippet: 'Server starts preparation -> StartCountdownOnClient'
    },
    {
      title: 'Step 3: UMG Main HUD Synchronization',
      tag: 'Client UI',
      desc: 'The player controller holds a UW_MainHUD reference. Client notifications in the inspected graphs are distinct from widget bindings; the recording does not verify all live HUD values.',
      codeSnippet: 'BP_ThirdPersonPlayerController -> UW_MainHUD reference'
    },
    {
      title: 'Step 4: Kill Feed Notification Replication',
      tag: 'Client HUD notification',
      desc: 'The GameMode calls Client_ShowKillMessage on player controllers. The receiving controller forwards it to AddKillMessage. The clip does not show the kill feed.',
      codeSnippet: 'GameMode -> Client_ShowKillMessage -> AddKillMessage'
    },
    {
      title: 'Step 5: End-of-Round Victory Resolution',
      tag: 'Win Condition',
      desc: 'Server evaluates win conditions (all props eliminated vs hunt timer expiry), triggers victory/defeat widgets, and executes server travel.',
      codeSnippet: 'CheckWinCondition() -> BroadcastRoundOver(WinningTeam) -> ServerTravel(NextMap)',
    },
  ],
  boundaryTitle: 'Two local checks, not a complete match recording',
  boundaryDescription:
    'Role assignment and a timer reset were observed in separate two-peer runs. The recording does not verify a winner screen, kill feed, complete HUD flow or online matchmaking. The Blueprint inspection shows Client_ShowKillMessage calling AddKillMessage; that is source evidence only.',
  provenanceNote:
    'GameMode and UMG Blueprints are part of the project. HUD textures and icons are not presented as original work.',
  authorshipStatus: 'Ashish lists round outcome rules, role indicators and in-match HUD work as his contributions. The footage verifies the narrower checks described above.',
};

export const EXHIBIT_CUSTOMIZATION: ExhibitData = {
  id: 'EX-PH-CUSTOMIZATION',
  shortId: 'EX-PH-CUSTOMIZATION',
  title: 'Prop Hunt: Wardrobe Assembly',
  shortTitle: 'Modular Armor & Emotes',
  subtitle: 'Two assembled character looks · Blueprint structure inspected',
  category: 'Technical Art & Skeletal Meshes',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Wardrobe visuals',
  role: 'Visual study · asset credits not documented',
  engine: 'Unreal Engine 5.7.4',
  tools: ['Blueprints', 'Leader Pose Component', 'Animation Montages', 'Multicast RPCs'],
  summary:
    'A modular skeletal character pipeline leveraging Set Leader Pose Component in the character construction script to drive synchronized Body, Hands, and Helmet armor meshes from a master skeletal armature, with networked dance emote montages and costume swaps.',
  mediaPlaceholders: [
    {
      id: 'PH-CUSTOMIZATION',
      label: 'Networked Emote & Armor Swap Reel',
      duration: '15–20s dual-client video',
      requirement: 'RUNTIME_VERIFIED',
      description: 'Dual-client recording demonstrating synchronized dance emote playback, cosmetic armor mesh swapping, and leader pose deformation.',
      whatCaptureProves: 'Confirms cosmetic mesh replication, leader pose bone follow deformation, and montage synchronization across remote proxies.',
    },
  ],
  steps: [
    {
      title: 'Step 1: Networked Emote Trigger',
      tag: 'Server RPC',
      desc: 'Player input initiates Server_Emote, which verifies player mobility before dispatching Multicast_Emote across remote proxies.',
      codeSnippet: 'Input_Emote -> Server_Emote(Reliable) -> Multicast_Emote(MontageToPlay)',
    },
    {
      title: 'Step 2: Modular Mesh Component Hierarchy',
      tag: 'Component Setup',
      desc: 'Character construction script configures modular skeletal components for Body, Hands, and Helmet attached to the master skeletal armature.',
      codeSnippet: 'Master Character Mesh -> Attach Modular Components (Body, Hands, Helmet)',
    },
    {
      title: 'Step 3: Leader Pose Coupling',
      tag: 'Leader Pose Binding',
      desc: 'Modular components (Body, Hands, Helmet) execute Blueprint Set Leader Pose Component targeting the master character mesh to drive bone transforms.',
      codeSnippet: 'Body / Hands / Helmet -> Set Leader Pose Component (Target: Master Mesh)',
    },
    {
      title: 'Step 4: Runtime Cosmetic Swap Multicast',
      tag: 'Cosmetic Replication',
      desc: 'Lobby costume selection calls Server_costumeChange, which propagates Multicast_CostumeChange to update modular mesh assets while preserving leader pose binding.',
      codeSnippet: 'Server_costumeChange -> Multicast_CostumeChange -> Update Modular Mesh Assets',
    },
    {
      title: 'Step 5: Locomotion & Bone Follow Evaluation',
      tag: 'Deformation Sync',
      desc: 'During locomotion, jump, and emote states, attached modular components follow master skeleton bone motion.',
      codeSnippet: 'Master Skeleton Evaluation -> Modular Components Follow (Body, Hands, Helmet)',
    },
  ],
  boundaryTitle: 'Architectural Audit: Asset Provenance & Runtime Quality',
  boundaryDescription:
    'Inspection confirms Server_Emote, Multicast_Emote, Server_costumeChange, Multicast_CostumeChange, and the Blueprint Set Leader Pose Component structure for Body/Hands/Helmet. Character and animation sources are classified as PROVENANCE_PENDING without verified origin manifests. Authorship and runtime animation quality remain pending capture.',
  provenanceNote:
    'Replication and Leader Pose logic were inspected in the Unreal project; the public source samples do not include those Blueprint assets. Credits for the character meshes and animations have not yet been verified.',
  authorshipStatus: 'Credits for this study have not yet been verified.',
};

/* =========================================================================
 * PILLAR 2: TECHNICAL ART & RIGGING (ASSET PRESENCE VERIFIED)
 * ========================================================================= */

export const EXHIBIT_IKRETARGET: ExhibitData = {
  id: 'EX-TA-IKRETARGET',
  shortId: 'EX-TA-IKRETARGET',
  title: 'IK Retargeting: Source and Target Jog',
  shortTitle: 'IK Rig & Retargeter',
  subtitle: 'Source jog and baked target · capture-copy comparison',
  category: 'Technical Art & Rigging',
  pillarId: 2,
  evidenceStatus: 'ASSET_PRESENCE_VERIFIED',
  badgeLabel: 'Motion comparison',
  role: 'Technical art study · setup authorship not documented',
  engine: 'Unreal Engine 5.7.4',
  tools: ['Unreal Engine 5', 'IK Rig', 'IK Retargeter', 'Skeletal Meshes', 'Animation Pipelines'],
  summary:
    'Evaluation of Unreal Engine 5 IK Rig and IK Retargeter assets present in the project (RTG_NewRetargeter.uasset, stormtrooperikrig.uasset, oldmilitiryrig.uasset). Editor inspection of internal chain mappings, base poses, and retargeted motion comparison remains pending capture.',
  mediaPlaceholders: [
    {
      id: 'TA-IKRETARGET',
      label: 'UE5 IK Retargeter Viewport Comparison',
      duration: '20–30s editor tool video',
      requirement: 'ASSET_INSPECTION_REQUIRED',
      description: 'Viewport capture of RTG_NewRetargeter comparing source animation to retargeted skeletal mesh with bone chain alignment inspected in editor.',
      whatCaptureProves: 'Confirms functional bone chain mapping, target pose alignment, and animation transfer between disparate armatures in the editor.',
    },
  ],
  steps: [
    {
      title: 'Inspection Step 1: Open Asset Files in Editor',
      tag: 'Inspection Checklist',
      desc: 'Open RTG_NewRetargeter.uasset, stormtrooperikrig.uasset, and oldmilitiryrig.uasset in Unreal Editor to inspect asset references and skeletal hierarchy associations.',
      codeSnippet: 'Editor Checklist: Inspect RTG_NewRetargeter.uasset, stormtrooperikrig.uasset, oldmilitiryrig.uasset',
    },
    {
      title: 'Inspection Step 2: Identify Source & Target Rigs',
      tag: 'Inspection Checklist',
      desc: 'Identify source and target IK Rig assignments within RTG_NewRetargeter to document intended skeletal hierarchy relationships.',
      codeSnippet: 'Editor Checklist: Identify Source IK Rig and Target IK Rig assignments in RTG_NewRetargeter',
    },
    {
      title: 'Inspection Step 3: Inspect Chain Mapping Table',
      tag: 'Inspection Checklist',
      desc: 'Inspect chain mapping table in editor to document solver chains, root bone definitions, and unmapped bone chains between source and target.',
      codeSnippet: 'Editor Checklist: Inspect Chain Mapping table and verify solver chain correspondence',
    },
    {
      title: 'Inspection Step 4: Compare Base Rest Poses',
      tag: 'Inspection Checklist',
      desc: 'Compare source and target rest poses in editor viewport to evaluate whether retarget pose adjustment or roll alignment offsets were applied.',
      codeSnippet: 'Editor Checklist: Compare source and target rest poses in editor viewport',
    },
    {
      title: 'Inspection Step 5: Viewport Motion Comparison Recording',
      tag: 'Inspection Checklist',
      desc: 'Record a side-by-side viewport comparison playback of locomotion/rifle animation sequences across source and target meshes to evaluate motion quality.',
      codeSnippet: 'Editor Checklist: Record side-by-side viewport animation comparison (Capture: TA-IKRETARGET pending)',
    },
  ],
  boundaryTitle: 'Architectural Audit: Asset Presence vs. Internal Setup & Motion Quality',
  boundaryDescription:
    'Verified project facts are limited to the presence of RTG_NewRetargeter.uasset, stormtrooperikrig.uasset, oldmilitiryrig.uasset, and associated animation folders. Asset presence proves file existence; it does not prove original rigging, authored bone chains, retarget solver configuration, or zero-distortion motion transfer. Base skeletal meshes and animations are PROVENANCE_PENDING (folders characters/1 and ANIMATION/OldChar); setup authorship is USER_CONFIRMED: pending. Qualitative claims of "zero joint distortion" are UNVERIFIED pending recorded visual comparison.',
  provenanceNote:
    'The named IK rig and retargeter files are present in the repository. The base character meshes and motion clips are not presented as original work.',
  authorshipStatus: 'Credits for this study have not yet been verified.',
};

export const EXHIBIT_RAGDOLL: ExhibitData = {
  id: 'EX-TA-RAGDOLL',
  shortId: 'EX-TA-RAGDOLL',
  title: 'Ragdoll: Drop and Settle',
  shortTitle: 'PhAT Physics & Ragdoll',
  subtitle: 'Isolated native drop test using an existing physics asset',
  category: 'Technical Art & Rigging',
  pillarId: 2,
  evidenceStatus: 'ASSET_PRESENCE_VERIFIED',
  badgeLabel: 'Isolated physics test',
  role: 'Physics study · setup authorship not documented',
  engine: 'Unreal Engine 5.7.4',
  tools: ['Unreal Engine 5', 'PhAT', 'Rigid Bodies', 'Angular Constraints', 'Collision Profiles'],
  summary:
    'Evaluation of character physics asset file present in the project (StormTrooper_PhysicsAsset.uasset). Inspection of internal collision bodies, joint limit constraints, collision channels, and live physics simulation in PhAT remains pending capture.',
  mediaPlaceholders: [
    {
      id: 'TA-RAGDOLL',
      label: 'PhAT Joint Physics & Simulation Video',
      duration: '15–25s PhAT simulation video',
      requirement: 'ASSET_INSPECTION_REQUIRED',
      description: 'Editor PhAT tool inspection video showing constraint angular limits and live physics simulation response under gravity and impulse.',
      whatCaptureProves: 'Validates joint hierarchy constraint limits, physics body collision setup, and simulated ragdoll response in editor.',
    },
  ],
  steps: [
    {
      title: 'Inspection Step 1: Open Physics Asset in PhAT',
      tag: 'Inspection Checklist',
      desc: 'Open StormTrooper_PhysicsAsset.uasset in Unreal Engine Physics Asset Tool (PhAT) to inspect associated skeletal mesh and skeleton bindings.',
      codeSnippet: 'PhAT Checklist: Open StormTrooper_PhysicsAsset.uasset in PhAT editor',
    },
    {
      title: 'Inspection Step 2: Inventory Body Primitives',
      tag: 'Inspection Checklist',
      desc: 'Inventory all configured rigid bodies (capsules, spheres, boxes) across the skeletal bone hierarchy in the PhAT tree hierarchy.',
      codeSnippet: 'PhAT Checklist: Inventory rigid bodies and documented bone associations in PhAT hierarchy',
    },
    {
      title: 'Inspection Step 3: Inspect Joint Constraints',
      tag: 'Inspection Checklist',
      desc: 'Inspect angular constraint limits (swing and twist limits) across joint hierarchy to verify range of motion settings.',
      codeSnippet: 'PhAT Checklist: Inspect angular constraint limits and joint mobility settings in editor',
    },
    {
      title: 'Inspection Step 4: Review Collision Responses',
      tag: 'Inspection Checklist',
      desc: 'Review collision response presets and channel settings across physics bodies for interaction with world geometry.',
      codeSnippet: 'PhAT Checklist: Review collision presets and interaction channel settings on physics bodies',
    },
    {
      title: 'Inspection Step 5: Record Live Editor Simulation',
      tag: 'Inspection Checklist',
      desc: 'Record interactive simulation test in PhAT viewport under gravity and impulse to evaluate constraint stability and ragdoll settling.',
      codeSnippet: 'PhAT Checklist: Record live PhAT simulation under gravity and impulse (Capture: TA-RAGDOLL pending)',
    },
  ],
  boundaryTitle: 'Architectural Audit: Asset File Existence vs. PhAT Tuning & Runtime Blending',
  boundaryDescription:
    'StormTrooper_PhysicsAsset.uasset proves only that a PhysicsAsset file exists in the project. It does not prove custom body creation, joint constraint limit calibration, physically stable behavior under impulse, or animation-to-ragdoll blending. Animation-to-ragdoll blending was not verified in the inspected scope. Setup authorship is USER_CONFIRMED: pending; base mesh is PROVENANCE_PENDING (folder Content/Core/characters/1).',
  provenanceNote:
    'The physics asset is present in the repository. Credits for the base character mesh have not yet been verified.',
  authorshipStatus: 'Credits for this study have not yet been verified.',
};

/* =========================================================================
 * PILLAR 3: 3D ASSET PRODUCTION & PIPELINES (EVIDENCE REQUIRED)
 * ========================================================================= */

export const EXHIBIT_HARD_SURFACE: ExhibitData = {
  id: 'EX-3D-ASSET-01',
  shortId: 'EX-3D-ASSET-01',
  title: 'Telephone Booth: Hard-Surface Modeling',
  shortTitle: 'Telephone Booth',
  subtitle: 'Original Blender model · shaded and wireframe',
  category: '3D Asset Pipelines',
  pillarId: 3,
  evidenceStatus: 'USER_CONFIRMED',
  badgeLabel: 'Original model shown',
  role: 'Hard-surface modeling',
  engine: 'Blender 4.x',
  tools: ['Blender', 'Hard-surface modeling', 'Wireframe'],
  summary: 'I modeled a 2.50 m telephone booth in Blender. The turntable pairs the same four-material asset with its export wireframe.',
  mediaPlaceholders: [{ id: '3D-TURNTABLE-01', label: 'Shaded model and export wireframe', duration: 'Short demo', requirement: 'RUNTIME_VERIFIED', description: 'The export mesh has 444 vertices, 744 edges and 366 faces, including 360 quads.', whatCaptureProves: 'The export mesh has 444 vertices, 744 edges and 366 faces, including 360 quads.' }],
  steps: [{ title: 'Shaded model and export wireframe', tag: 'Visual evidence', desc: 'The export mesh has 444 vertices, 744 edges and 366 faces, including 360 quads.', codeSnippet: '' }],
  boundaryTitle: 'What the clip shows',
  boundaryDescription: 'Source materials, scale and export topology are visible. Modifier history, LODs and in-engine performance are outside this study.',
  provenanceNote: 'The source model and materials shown come from the original TelephoneBooth.blend.',
  authorshipStatus: 'Modeled in Blender by Ashish Ranjan.',
};

export const EXHIBIT_TEXTURING: ExhibitData = {
  id: 'EX-3D-TEXTURING',
  shortId: 'EX-3D-TEXTURING',
  title: 'UV Unwrap & Base Color',
  shortTitle: 'Folded Fan',
  subtitle: 'Original Blender prop · UVs and packed base color',
  category: '3D Asset Pipelines',
  pillarId: 3,
  evidenceStatus: 'USER_CONFIRMED',
  badgeLabel: 'Original UVs shown',
  role: 'Prop modeling and UV layout',
  engine: 'Blender',
  tools: ['Blender', 'UV unwrapping', 'Base color'],
  summary: 'I made the Folded Fan prop in Blender. Its preview pairs the shaded prop with the actual 0–1 UV layout and a matching 1536 × 1024 base-color image.',
  mediaPlaceholders: [{ id: '3D-UV-BREAKDOWN', label: 'UV layout and base color', duration: 'Short demo', requirement: 'RUNTIME_VERIFIED', description: 'The preview uses the original 316 mesh-loop UV coordinates. Roughness 0.50 and metallic 0.00 are material values, not separate maps.', whatCaptureProves: 'The preview uses the original 316 mesh-loop UV coordinates. Roughness 0.50 and metallic 0.00 are material values, not separate maps.' }],
  steps: [{ title: 'UV layout and base color', tag: 'Visual evidence', desc: 'The preview uses the original 316 mesh-loop UV coordinates. Roughness 0.50 and metallic 0.00 are material values, not separate maps.', codeSnippet: '' }],
  boundaryTitle: 'What the clip shows',
  boundaryDescription: 'This demonstrates an unwrap and base-color texture, not a full PBR workflow. Density, padding, separate PBR maps and engine import were not verified.',
  provenanceNote: 'The UVs and packed image shown come from the original Folded Fan Blender file.',
  authorshipStatus: 'Original Folded Fan prop by Ashish Ranjan.',
};

// Aliases for backward compatibility
export const EXHIBIT_ROUND = EXHIBIT_LIFECYCLE;
export const EXHIBIT_EMOTES = EXHIBIT_CUSTOMIZATION;

export const ALL_EXHIBITS: ExhibitData[] = [
  UNDEAD_OVERTIME,
  NIPUN_TARANG,
  ...ADDITIONAL_EXHIBITS,
  EXHIBIT_TRANSFORM,
  EXHIBIT_DECOY,
  EXHIBIT_COMBAT,
  EXHIBIT_AUDIO,
  EXHIBIT_LIFECYCLE,
  EXHIBIT_CUSTOMIZATION,
  VISION_PLAY,
  EXHIBIT_IKRETARGET,
  EXHIBIT_RAGDOLL,
  EXHIBIT_HARD_SURFACE,
  EXHIBIT_TEXTURING,
];

export const EXHIBITS_MAP: Record<string, ExhibitData> = {
  [UNDEAD_OVERTIME.id]: UNDEAD_OVERTIME,
  [NIPUN_TARANG.id]: NIPUN_TARANG,
  [VISION_PLAY.id]: VISION_PLAY,
  ...Object.fromEntries(ADDITIONAL_EXHIBITS.map(exhibit=>[exhibit.id,exhibit])),
  'sheeshh-prop-hunt': EXHIBIT_TRANSFORM,
  'EX-PH-TRANSFORM': EXHIBIT_TRANSFORM,
  'EX-PH-DECOY': EXHIBIT_DECOY,
  'EX-PH-COMBAT': EXHIBIT_COMBAT,
  'EX-PH-AUDIO': EXHIBIT_AUDIO,
  'EX-PH-LIFECYCLE': EXHIBIT_LIFECYCLE,
  'EX-PH-CUSTOMIZATION': EXHIBIT_CUSTOMIZATION,
  'EX-TA-IKRETARGET': EXHIBIT_IKRETARGET,
  'EX-TA-RAGDOLL': EXHIBIT_RAGDOLL,
  'EX-3D-ASSET-01': EXHIBIT_HARD_SURFACE,
  'EX-3D-TEXTURING': EXHIBIT_TEXTURING,
  // Aliases retained for backward compatibility
  'EX-PH-ROUND': EXHIBIT_LIFECYCLE,
  'EX-PH-EMOTES': EXHIBIT_CUSTOMIZATION,
};

export const EXHIBIT_INDEX: ExhibitIndexItem[] = ALL_EXHIBITS.map((e) => ({
  id: e.id,
  shortId: e.shortId,
  title: e.title,
  shortTitle: e.shortTitle,
  subtitle: e.subtitle,
  summary: e.summary,
  engine: e.engine,
  pillarId: e.pillarId,
  evidenceStatus: e.evidenceStatus,
  badgeLabel: e.badgeLabel,
}));

// Backwards compatibility export
export const FEATURED_PROP_HUNT = EXHIBIT_TRANSFORM;
