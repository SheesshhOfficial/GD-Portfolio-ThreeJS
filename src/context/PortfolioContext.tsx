import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef, ReactNode } from 'react';
import { PortfolioState, PortfolioAction, CameraFocus, QualityMode } from '../types/portfolio';
import {browserStudyForUrl,cabinetSlug,cabinetStep,projectForPath,projectPath,projectForId} from '../data/projectRoutes';

function savedPreferences(): {quality: QualityMode; motionPaused: boolean} {
  try {
    const data=JSON.parse(window.localStorage.getItem('ashish-studio-preferences') || '{}');
    return {quality:['auto','high','low'].includes(data.quality) ? data.quality : 'auto',motionPaused:data.motionPaused===true};
  } catch { return {quality:'auto',motionPaused:false}; }
}
const preferences=savedPreferences();
let projectReturnFocus:HTMLElement|null=null;
export function projectTrigger(){return projectReturnFocus;}

export function projectHistoryDepth(): number {
  const depth = window.history.state?.portfolioProjectDepth;
  return Number.isSafeInteger(depth) && depth > 0 ? depth : 0;
}

function stationForTourStep(step: number | null): CameraFocus {
  return step===0?'transformation-bench':step===1?'systems-console':step===2?'technical-art':'center';
}

function checkInitialReducedMotion(): boolean {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

// Start with the portfolio evidence on every device. The immersive scene
// stays available when explicitly requested, and the app checks WebGL then.
function viewForUrl(url: URL): PortfolioState['viewMode'] {
  return url.searchParams.get('view') === 'studio' ? '3d' : '2d';
}

function historyGameStep(): number | null {
  if (window.location.pathname !== '/') return null;
  const saved = window.history.state?.portfolioGameReturn;
  if (saved === true) return 0; // Older Prop Hunt back entries.
  return Number.isInteger(saved) && saved >= 0 && saved <= 2 ? saved : null;
}
function urlGameStep(url: URL): number | null {
  return url.pathname === '/' ? cabinetStep(url.searchParams.get('cabinet')) : null;
}
const initialUrl = new URL(window.location.href);
const initialProject = projectForPath(initialUrl.pathname) ?? browserStudyForUrl(initialUrl);
const returnGameStep = initialProject ? null : historyGameStep() ?? urlGameStep(initialUrl);

const initialState: PortfolioState = {
  viewMode: viewForUrl(initialUrl),
  activeExhibitId: initialProject?.id || null,
  isDirectMenuOpen: false,
  isReducedMotion: checkInitialReducedMotion(),
  webglSupported: true,
  cameraFocus: returnGameStep !== null ? stationForTourStep(returnGameStep) : getStationForExhibit(initialProject?.id || null),
  isEntranceActive: returnGameStep === null && !checkInitialReducedMotion(),
  isBreakdownOpen: false,
  quality: preferences.quality,
  motionPaused: preferences.motionPaused,
  tourStep: returnGameStep,
  galleryFilter: 0,
};

export function getStationForExhibit(exhibitId: string | null): CameraFocus {
  if (!exhibitId) return 'center';
  if(exhibitId.startsWith('EX-UO-'))return 'technical-art';
  if(exhibitId.startsWith('EX-TA-')||exhibitId.startsWith('EX-3D-'))return 'center';
  if(exhibitId.startsWith('EX-NT-')||exhibitId.startsWith('EX-VP-')||exhibitId.startsWith('EX-PG-')||exhibitId.startsWith('EX-VR-')||exhibitId.startsWith('EX-ZT-')||exhibitId.startsWith('EX-CLASS-'))return 'systems-console';
  const systemsExhibits = new Set([
    'EX-PH-COMBAT',
    'EX-PH-AUDIO',
    'EX-PH-LIFECYCLE',
    'EX-PH-CUSTOMIZATION',
    'EX-PH-ROUND',
    'EX-PH-EMOTES',
  ]);
  if (systemsExhibits.has(exhibitId)) {
    return 'systems-console';
  }
  return 'transformation-bench';
}

function portfolioReducer(state: PortfolioState, action: PortfolioAction): PortfolioState {
  switch (action.type) {
    case 'SET_TOUR_STEP': {
      const step=action.payload===null?null:Math.max(0,Math.min(2,action.payload));
      return {...state,tourStep:step,activeExhibitId:null,isBreakdownOpen:false,isDirectMenuOpen:false,isEntranceActive:false,
        viewMode:step===null || (state.tourStep!==null && state.viewMode==='2d') ? state.viewMode : (state.webglSupported?'3d':'2d'),cameraFocus:stationForTourStep(step)};
    }
    case 'SET_GALLERY_FILTER': return {...state,galleryFilter:action.payload};
    case 'SYNC_ROUTE': {
      const {exhibitId,viewMode,resumeTourStep}=action.payload;
      return {...state,activeExhibitId:exhibitId,viewMode:state.webglSupported?viewMode:'2d',
        cameraFocus:resumeTourStep===null?getStationForExhibit(exhibitId):stationForTourStep(resumeTourStep),
        tourStep:resumeTourStep,isEntranceActive:resumeTourStep===null?state.isEntranceActive:false,
        isBreakdownOpen:false,isDirectMenuOpen:false};
    }
    case 'SET_QUALITY':
      return { ...state, quality: action.payload };
    case 'SET_MOTION_PAUSED':
      return { ...state, motionPaused: action.payload };
    case 'SET_VIEW_MODE':
      // If WebGL is not supported, do not permit switching to 3d mode
      if (!state.webglSupported && action.payload === '3d') {
        return state;
      }
      return {
        ...state,
        viewMode: action.payload,
        isDirectMenuOpen: false,
        tourStep:null,
        cameraFocus:state.activeExhibitId?state.cameraFocus:'center',
      };
    case 'SET_ACTIVE_EXHIBIT':
      return {
        ...state,
        activeExhibitId: action.payload,
        tourStep:null,
        cameraFocus: getStationForExhibit(action.payload),
        isDirectMenuOpen: false,
        isBreakdownOpen: action.payload === null ? false : state.isBreakdownOpen,
      };
    case 'TOGGLE_DIRECT_MENU':
      return {
        ...state,
        isDirectMenuOpen: !state.isDirectMenuOpen,
      };
    case 'SET_DIRECT_MENU':
      return {
        ...state,
        isDirectMenuOpen: action.payload,
      };
    case 'SET_REDUCED_MOTION':
      return {
        ...state,
        isReducedMotion: action.payload,
        isEntranceActive: action.payload ? false : state.isEntranceActive,
      };
    case 'RETRY_STUDIO':
      return state.webglSupported || state.tourStep === null
        ? state : {...state,webglSupported:true,viewMode:'3d',isEntranceActive:false};
    case 'SET_WEBGL_SUPPORTED': {
      const openTextTour = !action.payload && state.viewMode === '3d' && !state.activeExhibitId;
      const tourStep = openTextTour ? state.tourStep ?? 0 : state.tourStep;
      return {
        ...state,
        webglSupported: action.payload,
        viewMode: action.payload ? state.viewMode : '2d',
        tourStep,
        cameraFocus: openTextTour ? stationForTourStep(tourStep) : state.cameraFocus,
      };
    }
    case 'SET_CAMERA_FOCUS':
      return {
        ...state,
        cameraFocus: action.payload,
      };
    case 'COMPLETE_ENTRANCE':
      return {
        ...state,
        isEntranceActive: false,
      };
    case 'SET_BREAKDOWN_OPEN':
      return {
        ...state,
        isBreakdownOpen: action.payload,
      };
    default:
      return state;
  }
}

interface PortfolioContextValue {
  state: PortfolioState;
  dispatch: React.Dispatch<PortfolioAction>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, send] = useReducer(portfolioReducer, initialState);
  const pendingProjectFocus = useRef(false);
  const dispatch=useCallback((action:PortfolioAction)=>{
    if ((action.type === 'SET_TOUR_STEP' || action.type === 'SET_VIEW_MODE') && historyGameStep() !== null) {
      const {portfolioGameReturn: _, ...rest} = window.history.state;
      window.history.replaceState(rest, '');
    }
    if(action.type==='SET_ACTIVE_EXHIBIT'){
      const url=new URL(window.location.href);
      const depth=projectHistoryDepth();
      const currentProject=projectForPath(url.pathname) ?? browserStudyForUrl(url);
      // Set a fresh return target only on the first case, not as users browse
      // related studies. A drawer item disappears, so return to its trigger.
      if(action.payload&&!currentProject){
        // Save the tour position on its own history entry. Going back from a
        // case (even after following Related cases) can resume the cabinet.
        const origin=document.activeElement;
        window.history.replaceState({...window.history.state,portfolioTourReturn:state.tourStep},'',window.location.href);
        projectReturnFocus=action.returnFocus ?? (state.isDirectMenuOpen
          ? document.getElementById('direct-portfolio-btn')
          : origin instanceof HTMLElement&&origin!==document.body&&!origin.closest('[role="dialog"]') ? origin : null);
      }
      url.pathname=projectPath(action.payload);
      url.hash='';
      url.searchParams.delete('cabinet');
      url.searchParams.delete('study');
      url.searchParams.set('view',state.viewMode==='2d'?'gallery':'studio');
      if (!action.payload) {
        // Only go back when this tab opened a case from the actual portfolio.
        // Direct links close to the portfolio without leaving the site.
        if (currentProject && depth) {
          window.history.go(-depth);
          return;
        }
        window.history.replaceState(null,'',url);
      } else if (currentProject?.id !== projectForId(action.payload)?.id) {
        const portfolioProjectDepth=currentProject && !depth ? 0 : depth+1;
        window.history.pushState({portfolioProjectDepth},'',url);
      }
    }
    send(action);
  },[state.viewMode,state.isDirectMenuOpen,state.tourStep]);
  useEffect(()=>{
    try {window.localStorage.setItem('ashish-studio-preferences',JSON.stringify({quality:state.quality,motionPaused:state.motionPaused}));}catch { /* Preferences still work in memory. */ }
  },[state.quality,state.motionPaused]);
  useEffect(()=>{
    const url=new URL(window.location.href);
    url.searchParams.set('view',state.viewMode==='2d'?'gallery':'studio');
    const cabinet = url.pathname === '/' ? cabinetSlug(state.tourStep) : null;
    if (cabinet) url.searchParams.set('cabinet', cabinet);
    else url.searchParams.delete('cabinet');
    window.history.replaceState(window.history.state,'',url);
    const project=projectForId(state.activeExhibitId);
    document.title=project?`${project.title} — Ashish Ranjan`:'Ashish Ranjan — Gameplay Programmer | Unity & Unreal';
  },[state.viewMode,state.activeExhibitId,state.tourStep]);
  useEffect(()=>{
    const sync=()=>{
      const url=new URL(window.location.href),project=projectForPath(url.pathname) ?? browserStudyForUrl(url);
      const savedStep=window.history.state?.portfolioTourReturn;
      const savedTourStep = !project && state.activeExhibitId && Number.isInteger(savedStep) && savedStep>=0 && savedStep<=2
        ? savedStep as number : null;
      const resumeTourStep = project ? null : savedTourStep ?? historyGameStep() ?? urlGameStep(url);
      // Restore focus only when leaving a case, not for plain fragment links.
      // A resumed tour focuses its own close button on mount.
      pendingProjectFocus.current = !project && !!state.activeExhibitId && resumeTourStep===null;
      send({type:'SYNC_ROUTE',payload:{exhibitId:project?.id||null,viewMode:viewForUrl(url),resumeTourStep}});
    };
    window.addEventListener('popstate',sync);
    return()=>window.removeEventListener('popstate',sync);
  },[state.activeExhibitId]);

  useEffect(()=>{
    if (state.activeExhibitId || !pendingProjectFocus.current) return;
    // The opening card can still be inert when popstate fires. Wait until the
    // case has unmounted and the underlying Gallery can receive focus.
    const frame=requestAnimationFrame(()=>{
      if (!pendingProjectFocus.current) return;
      pendingProjectFocus.current=false;
      const target=projectReturnFocus;
      (target?.isConnected && !target.closest('[inert]') ? target : document.getElementById('direct-portfolio-btn'))?.focus();
    });
    return()=>cancelAnimationFrame(frame);
  },[state.activeExhibitId]);

  // Sync with OS reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => {
      dispatch({ type: 'SET_REDUCED_MOTION', payload: e.matches });
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <PortfolioContext.Provider value={{ state, dispatch }}>
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
