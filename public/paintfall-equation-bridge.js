export const WORKSHOP_ORIGIN='https://paintfall-equation-workshop.fonddrape3.chatgpt.site';
export const TESTER_ORIGIN='https://paintfall-testing.onrender.com';
export const BRIDGE_BUILD='equation-bridge-v1';
export const BASELINE_COMMIT='002d65786bc84d0d5c3a6ce746b5498d9e4d2bad';
export function validateCandidate(p){
  if(!p||p.schema!=='paintfall-local-visual-v1'||p.stage!=='arena'||!Array.isArray(p.coefficients)||p.coefficients.length!==6||p.coefficients.some(x=>typeof x!=='number'||!Number.isFinite(x)||Math.abs(x)>1000))throw new Error('Only a bounded six-coefficient arena visual candidate is supported.');
  for(const k of ['id','equationId','revision','description','criteria'])if(typeof p[k]!=='string'||p[k].length>(k==='description'||k==='criteria'?20000:200))throw new Error('Invalid candidate metadata.');
  return {schema:p.schema,stage:p.stage,coefficients:[...p.coefficients],id:p.id,equationId:p.equationId,revision:p.revision,description:p.description,criteria:p.criteria};
}
export function evaluateVisual(p,x,z){validateCandidate(p);if(!Number.isFinite(x)||!Number.isFinite(z)||x<0||x>1||z<0||z>1)throw new Error('Visual inputs must be between zero and one.');const f=[1,x,z,x*x,x*z,z*z];const raw=p.coefficients.reduce((s,c,i)=>s+c*f[i],0);return {raw,displayed:Math.max(0,Math.min(1,raw)),clamped:raw<0||raw>1};}
export function validEnvelope(e,origin,source,session){return e.origin===origin&&e.source===source&&e.data?.channel==='paintfall-equation-bridge-v1'&&e.data?.session===session;}
