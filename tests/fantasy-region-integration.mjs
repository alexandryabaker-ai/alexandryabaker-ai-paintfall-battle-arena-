import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../public/vendor/three.module.js';
import {buildArenaRegion,disposeRegion} from '../public/paintfall-arena-region.js';
const destinations=JSON.parse(fs.readFileSync('public/paintfall-arena-destinations.json'));
globalThis.window={};globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)})})};
for(const id of ['state:Wisconsin','country:Vietnam','country:Laos','state:Nevada']){
 const scene=new T.Scene(),region=buildArenaRegion(T,scene,destinations.find(d=>d.id===id));
 const creatures=region.wildlife.animals.filter(a=>/^(Ryujin family dragon|Wild unicorn)$/.test(a.kind));
 assert.ok(creatures.length>=1);
 for(let i=0;i<500;i++)region.update(.05,new T.Vector3(0,0,0));
 assert.ok(creatures.every(a=>Number.isFinite(a.root.position.length())));
 // Includes translated native animals and unshifted fantasy creatures.
 scene.updateMatrixWorld(true);
 for(const a of region.wildlife.animals)assert.ok(Number.isFinite(a.root.getWorldPosition(new T.Vector3()).length()));
 disposeRegion(region);assert.equal(scene.children.length,0);
}
console.log('PASS: native and fantasy creatures animate together in four regions, retain finite world positions, and dispose cleanly.');
