// Photo check, runs only on the visitor's own device: finds faces (YuNet), tells people apart (SFace), sees how much of the body is in frame (MoveNet), and whether the face is calm or smiling (OpenCV Zoo MobileFaceNet, Apache-2.0).
const PhotoAI=(()=>{
let R;
const cv=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c},px=c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data;
async function ready(){return R??=(async()=>{const base=new URL("std/ai/",document.baseURI).href;
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={mjs:base+"ort-wasm-simd-threaded.mjs",wasm:base+"ort-wasm-simd-threaded.wasm"};ort.env.logLevel="error";
  const get=async n=>{const r=await fetch(base+n);if(!r.ok)throw Error(n);return ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()),{executionProviders:["wasm"],logSeverityLevel:4})};
  const f=await get("faces.onnx"),p=await get("person.onnx"),b=await get("pose.onnx"),e=await get("mood.onnx");return {f,p,b,e}})().catch(e=>{R=null;throw e})}
async function pass(M,src,deg){const N=640,z=N/Math.max(src.width,src.height),c=cv(N,N),g=c.getContext("2d"),w=src.width*z,h=src.height*z;g.fillRect(0,0,N,N);
  g.translate(w/2,h/2);g.rotate(deg*Math.PI/180);g.drawImage(src,-w/2,-h/2,w,h);
  const d=px(c),t=new Float32Array(3*N*N);for(let i=0,n=N*N;i<n;i++){t[i]=d[4*i+2];t[n+i]=d[4*i+1];t[2*n+i]=d[4*i]}
  const o=await M.f.run({input:new ort.Tensor("float32",t,[1,3,N,N])}),L=[];
  for(const s of[8,16,32]){const n=N/s,C=o["cls_"+s].data,O=o["obj_"+s].data,B=o["bbox_"+s].data,K=o["kps_"+s].data;
   for(let r=0;r<n;r++)for(let q=0;q<n;q++){const i=r*n+q,v=Math.sqrt(Math.max(0,Math.min(1,C[i]))*Math.max(0,Math.min(1,O[i])));if(v<.6)continue;
    const W=Math.exp(B[4*i+2])*s,H=Math.exp(B[4*i+3])*s;L.push({v,x:(q+B[4*i])*s,y:(r+B[4*i+1])*s,w:W,h:H,k:[0,1,2,3,4].map(j=>[(q+K[10*i+2*j])*s,(r+K[10*i+2*j+1])*s])})}}
  L.sort((a,b)=>b.v-a.v);const a=-deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a),back=(x,y)=>{x-=w/2;y-=h/2;return[(x*co-y*si+w/2)/z,(x*si+y*co+h/2)/z]};
  return L.map(f=>{const [x,y]=back(f.x,f.y);return{v:f.v,x,y,w:f.w/z,h:f.h/z,k:f.k.map(p=>back(...p)),deg}})}
async function faces(src){const M=await ready(),out=[];for(const d of[0,-25,25])for(const f of await pass(M,src,d))if(!out.some(o=>Math.hypot(o.x-f.x,o.y-f.y)<.7*Math.max(o.h,f.h)))out.push(f);return out.sort((a,b)=>b.h-a.h)}
// same 112px alignment SFace was trained on
const T=[[38.2946,51.6963],[73.5318,51.5014],[56.0252,71.7366],[41.5493,92.3655],[70.7299,92.2041]];
async function embed(src,f){const M=await ready(),n=5,m=a=>a.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]),p=m(f.k),q=m(T);let a=0,b=0,v=0;
  for(let i=0;i<n;i++){const x=f.k[i][0]-p[0],y=f.k[i][1]-p[1],X=T[i][0]-q[0],Y=T[i][1]-q[1];a+=x*X+y*Y;b+=x*Y-y*X;v+=x*x+y*y}a/=v;b/=v;
  const c=cv(112,112),g=c.getContext("2d");g.imageSmoothingQuality="high";g.setTransform(a,b,-b,a,q[0]-a*p[0]+b*p[1],q[1]-b*p[0]-a*p[1]);g.drawImage(src,0,0);
  const d=px(c),N=112*112,t=new Float32Array(3*N);let sharp=[],lum=new Float32Array(N);for(let i=0;i<N;i++){t[i]=d[4*i];t[N+i]=d[4*i+1];t[2*N+i]=d[4*i+2];lum[i]=.3*d[4*i]+.59*d[4*i+1]+.11*d[4*i+2]}
  for(let y=1;y<111;y++)for(let x=1;x<111;x++){const i=y*112+x;sharp.push(4*lum[i]-lum[i-1]-lum[i+1]-lum[i-112]-lum[i+112])}
  const mu=sharp.reduce((s,x)=>s+x,0)/sharp.length;f.sharp=sharp.reduce((s,x)=>s+(x-mu)**2,0)/sharp.length;f.light=lum.reduce((s,x)=>s+x,0)/N;
  // strong side light: a window looks the same, so it only counts together with a squint
  let l0=0,l1=0,q0=0,cnt=0;for(let y=30;y<105;y++)for(let x=22;x<90;x++){const L=lum[y*112+x];if(x<56)l0+=L;else l1+=L;q0+=L*L;cnt++}
  const half=cnt/2,av=(l0+l1)/cnt;f.sun=Math.abs(l0-l1)/half>45&&Math.sqrt(q0/cnt-av*av)>43;
  const mg=.03*f.w;f.cut=f.x-f.w/2<mg||f.y-f.h/2<mg||f.x+f.w/2>src.width-mg||f.y+f.h/2>src.height-mg; // x,y are the centre
  const z=(await M.e.run({data:new ort.Tensor("float32",t.map(v=>v/127.5-1),[1,3,112,112])})).label.data,zm=Math.max(...z),ex=Array.from(z,v=>Math.exp(v-zm)),zs=ex.reduce((a,b)=>a+b);f.smile=ex[3]/zs;f.calm=(ex[3]+ex[4])/zs;
  const e=(await M.p.run({data:new ort.Tensor("float32",t,[1,3,112,112])})).fc1.data,l=Math.hypot(...e);f.e=Array.from(e,x=>x/l);
  const eye=Math.hypot(f.k[0][0]-f.k[1][0],f.k[0][1]-f.k[1][1]),ux=(f.k[1][0]-f.k[0][0])/eye,uy=(f.k[1][1]-f.k[0][1])/eye,mx=(f.k[0][0]+f.k[1][0])/2,my=(f.k[0][1]+f.k[1][1])/2;
  f.turn=Math.abs(((f.k[2][0]-mx)*ux+(f.k[2][1]-my)*uy)/eye);return f}
// how far down the body is visible for the person who owns this face: 0 head, 1 hips, 2 knees, 3 feet
async function body(src,f){const M=await ready(),x0=f.x+f.w/2-2.6*f.h,x1=f.x+f.w/2+2.6*f.h,y0=Math.max(0,f.y-f.h),y1=Math.min(src.height,f.y+10*f.h),W=x1-x0,H=y1-y0,S=Math.max(W,H),c=cv(192,192),z=192/S;
  c.getContext("2d").drawImage(src,Math.max(0,x0),y0,Math.min(src.width,x1)-Math.max(0,x0),H,(S-W)/2*z+(Math.max(0,x0)-x0)*z,(S-H)/2*z,(Math.min(src.width,x1)-Math.max(0,x0))*z,H*z);
  const d=px(c),t=new Int32Array(3*192*192);for(let i=0;i<192*192;i++){t[3*i]=d[4*i];t[3*i+1]=d[4*i+1];t[3*i+2]=d[4*i+2]}
  const o=(await M.b.run({input:new ort.Tensor("int32",t,[1,192,192,3])})).output_0.data,s=i=>Math.max(o[3*i+2],o[3*i+5]);
  f.pose={hips:s(11),knees:s(13),feet:s(15)};return f.pose}
return{ready,faces,embed,body,like:(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)}})();
