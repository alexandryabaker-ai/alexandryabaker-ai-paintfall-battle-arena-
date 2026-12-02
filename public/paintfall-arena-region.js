import {buildRegionalAssets} from './paintfall-arena-region-assets.js';
import {buildWinterMountains} from './paintfall-winter-mountains.js';
import {buildFantasyCreatures} from './paintfall-fantasy-creatures.js';
import {applyArenaComfort} from './paintfall-arena-comfort.js';
import {buildArenaGarden} from './paintfall-arena-gardens.js';
import {createArenaSurfaceMaterial} from './paintfall-arena-surface.js';
import {buildNevadaArenaParks} from './paintfall-arena-nevada-parks.js';
import {buildRegionalRideParks} from './paintfall-regional-ride-parks.js';
import {PARK_LAYOUT,PARK_BOUND,NEIGHBORHOOD_OFFSET,buildParkReservations} from './paintfall-park-layout.js';

export function disposeRegion(region){
 if(!region)return;
 region.group.removeFromParent();
 const geometries=new Set(),materials=new Set(),textures=new Set();
 region.group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(m);});
 for(const m of materials)for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
 textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}

// Arena adaptation of each existing construction foundation. Match terrain is
// level for shared movement; regional models retain their original proportions.
export function buildArenaRegion(T,scene,destination){
 const group=new T.Group();group.name=destination.name+' arena';
 const explorer={position:new T.Vector3()},ground=(x,z)=>Math.abs(x)<=80&&Math.abs(z)<=80?new T.Vector3(x,.012,z):null;
 try{
  const neighborhood=new T.Group();neighborhood.name='Preserved regional neighborhood';
  neighborhood.position.set(NEIGHBORHOOD_OFFSET.x,0,NEIGHBORHOOD_OFFSET.z);group.add(neighborhood);
  const localExplorer={position:new T.Vector3()};
  const assets=buildRegionalAssets(T,{land:neighborhood,...destination,ground,explorer:localExplorer});
  const fantasy=buildFantasyCreatures(T,{land:group,style:assets.style,explorer,destination});
  // Publish a combined encounter list without feeding fantasy creatures into
  // the native species animators, which require their own head/leg structures.
  assets.wildlife={...assets.wildlife,animals:[...(assets.wildlife?.animals||[]),...fantasy.animals]};
  // Keep wildlife's local collision coordinates intact; publish translated world collisions.
  const obstacles=assets.obstacles.map(o=>({...o,x:o.x+NEIGHBORHOOD_OFFSET.x,z:o.z+NEIGHBORHOOD_OFFSET.z}));
  const garden=buildArenaGarden(T,{group,destination,obstacles,style:assets.style});
  if(garden)obstacles.push(...garden.obstacles);
  const parks=buildNevadaArenaParks(T,{group,destination})??buildRegionalRideParks(T,{group,destination});
  if(parks)obstacles.push(...parks.obstacles);
  buildParkReservations(T,group,{parks,garden});
  const bound=PARK_BOUND;
  const season=globalThis.window?.PAINTFALL_SEASON||new URLSearchParams(globalThis.location?.search||'').get('season');
  const climate=buildWinterMountains(T,{land:group,destination,style:assets.style,season,month:new Date().getUTCMonth(),bound});
  const palette={forest:0x82916a,desert:0xc6ac81,coast:0xc5c09b,ice:0xc9dde0,mountain:0x9ca18a,volcano:0x8c8a85,lake:0xa3af88,wetland:0x94a281,prairie:0xb9b982,river:0xa2af88,cave:0xaaa28b};
  const surfaceKind=climate.winter?'snow':['desert','coast'].includes(assets.style)?'sand':['ice','volcano','cave'].includes(assets.style)?'stone':'grass';
  const surface=new T.Mesh(new T.PlaneGeometry((bound+10)*2,(bound+10)*2,32,32),createArenaSurfaceMaterial(T,climate.winter?0xdcecf0:palette[assets.style]||palette.forest,surfaceKind));
  surface.rotation.x=-Math.PI/2;surface.position.y=.012;surface.receiveShadow=true;surface.name='Level regional arena terrain';group.add(surface);
  const points=[[-bound,-bound],[bound,-bound],[bound,bound],[-bound,bound],[-bound,-bound]].map(([x,z])=>new T.Vector3(x,.04,z));
  const boundary=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x265f67}));boundary.name='Arena movement boundary';group.add(boundary);
  scene.add(group);
  const result={...assets,obstacles,garden,parks,bound,climate,group,explorer,destination,parkLayout:PARK_LAYOUT,get interactionTime(){return assets.interactionTime;},update(dt,p,parksUpdated=false){if(p)explorer.position.copy(p);localExplorer.position.copy(explorer.position).sub(neighborhood.position);assets.update(dt);fantasy.update(dt);garden?.update(dt);if(!parksUpdated)parks?.update(dt);applyArenaComfort(T,result,globalThis.window?.PAINTFALL_COMFORT_CHOICES||[]);}};
  return result;
 }catch(error){disposeRegion({group});throw error;}
}
