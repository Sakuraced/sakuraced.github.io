"use strict";

// Differentiable decision-making, rendered as a single perspective shot.
// All positions (including the camera and the light trails) depend on film time.
// Seeking, pausing and replaying do not advance a separate simulation.
(() => {
  const film = document.querySelector(".film");
  const canvas = film.querySelector("canvas");
  const ctx = canvas.getContext("2d", {alpha:false});
  const transport = film.querySelector(".transport");
  const expand = film.querySelector(".expand");
  const timeline = film.querySelector(".timeline");
  const caption = film.querySelector(".film-caption");
  const duration = Number(timeline.max);
  const {PI, sin, cos, hypot, sqrt, abs, min, max, exp} = Math;
  const tau = PI * 2;
  const mix = (a,b,t) => a + (b-a)*t;
  const clamp = t => min(1,max(0,t));
  const smooth = t => clamp(t)**2 * (3-2*clamp(t));
  const phase = (t,a,b) => smooth((t-a)/(b-a));
  const windowAt = (t,a,b,c,d) => phase(t,a,b) * (1-phase(t,c,d));
  const lerp = (a,b,t) => a.map((v,i) => mix(v,b[i],t));
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const unit = p => {const len=hypot(...p);return p.map(v=>v/len)};
  const range = (n,fn) => Array.from({length:n},(_,i)=>fn(i/(n-1),i));
  // Cubic Hermite with time-weighted tangents, shared on both sides of each key.
  function spline(keys, t) {
    let i=0;
    while(i<keys.length-2 && t>keys[i+1][0]) i++;
    const a=keys[max(0,i-1)], b=keys[i], c=keys[i+1], d=keys[min(keys.length-1,i+2)];
    const dt=c[0]-b[0], u=clamp((t-b[0])/dt), v=1-u;
    return b.slice(1).map((val,k)=>{
      const j=k+1;
      const start=(c[j]-a[j])*dt/(c[0]-a[0]), end=(d[j]-b[j])*dt/(d[0]-b[0]);
      return mix(val,c[j],smooth(u)) + u*v*(v*start-u*end);
    });
  }

  const {map,geometry,refine}=decisionGeometry;
  let state=geometry(0);
  const captions = [
    [0, "Learning shapes decisions."],
    [3.1, "The model turns observations into a vector."],
    [6.45, "That vector can move freely in ℝⁿ."],
    [8.95, "A smooth map turns it into a feasible choice."],
    [12.02, "Every point here respects the constraints."],
    [14.73, "An optimizer can refine the proposed decision."],
    [17.42, "It searches for a better choice within those limits."],
    [20.1, "The decision takes effect."],
    [21.81, "How good was the decision?"],
    [24.18, "A loss measures the quality of the outcome."],
    [26.87, "Its gradient flows back through the optimizer and the map."],
    [30.35, "That feedback changes the model."],
    [33.56, "Same observations. A different decision."],
    [36.68, "Decisions shape learning."]
  ];

  // Seconds, eye xyz, look-at xyz, bank (radians), focal multiplier.
  // Camera and tangent agree across the loop, including the extra mapping pass.
  const cameraPath = [
    [-1.3,-4.3,11.1,30.2,    -2,.32,0,       .003,1],
    [0,   -7.4,10.4,30.5,    -3.1,.36,0,     0,1],
    [1.35,-14,8,24,          -9.6,.42,0,    -.018,1.02],
    [3.1,-23.3,3.25,9.5,     -15.95,.1,0,   -.06,.98],
    [4.55,-20.5,1.05,2.55,   -12.4,.05,0,   -.09,.84],
    [5.9,-16.5,.35,.58,      -5.3,.36,-.35,  .018,.76],
    [7.4,-13.35,1.64,5.25,   -8.05,.2,-.15,  .048,.81],
    [9.4,-10.1,1.38,9.55,    -6.38,.28,0,    .015,.86],
    [11.35,-8.35,1.25,9.4,   -6.2,.32,0,    -.028,.88],
    [12.95,-6.62,1.55,8.4,   -4.95,.31,0,   -.021,.82],
    [14.35,-6.56,4.85,9.4,   -1.6,.42,.5,     .014,.79],
    [16.04,-2.15,8.95,9.5,    2.2,-.48,.95,    .02,.82],
    [17.9,4.7,9.3,9,          3,-.53,.91,      -.013,.84],
    [19.15,6.8,4.92,10.67,    6.46,-.59,.63,   -.034,.84],
    [20.6,8.92,2.85,11.8,     11.55,.02,0,    -.013,.84],
    [22.15,11.55,3.9,14.05,   14.5,.05,0,      .014,.92],
    [23.2,14.8,4.7,14.9,      14.35,-.15,.5,   0,.95],
    [24.74,14.9,6.4,13.4,     7.65,-1.65,.7,   .046,.84],
    [26.05,5.1,5.6,13.75,    1.8,-1.3,.74,     .027,.87],
    [27.8,-4.9,2.67,11.15,  -5.12,.54,.56,    .008,.82],
    [29.1,-9.8,2.65,12.5,    -8.9,.23,.28,    -.011,.84],
    [30.45,-14.8,4.27,15.46, -11.9,.16,.12,   -.023,.9],
    [32.2,-13.9,4.5,15,      -6.6,.31,.08,   -.032,.93],
    [33.95,-6.05,8.95,16.15, 1.7,.3,-.2,     -.014,.92],
    [36.1,4.3,8.2,18.5,       9.5,.16,.05,     .01,.99],
    [37.45,3.1,9.8,23,        5.4,.08,0,       .014,1],
    [38.7,-4.3,11.1,30.2,    -2,.32,0,         .003,1],
    [40,-7.4,10.4,30.5,      -3.1,.36,0,       0,1],
    [41.35,-14,8,24,         -9.6,.42,0,      -.018,1.02]
  ];

  let W,H,V,focal,eye,right,up,forward,density,midY;
  let exposure=1;
  let t=0, focusX=0, change=0;
  const cyan="#75e6df", ice="#96cfea", gold="#ffc27a", rose="#ff8b71", white="#fff8dc";
  const palette = {aqua:"66,213,207",blue:"63,142,231",amber:"255,153,60",red:"255,78,42",ice:"166,223,255"};
  function setCamera() {
    const key=spline(cameraPath,t);
    eye=key.slice(0,3);
    const target=key.slice(3,6), roll=key[6];
    forward=unit(sub(target,eye));
    const x=unit(cross(forward,[0,1,0])), y=cross(x,forward);
    right=x.map((v,i)=>v*cos(roll)+y[i]*sin(roll));
    up=cross(right,forward);
    const portrait=clamp((1.95-W/V)/.9);
    const tightening=windowAt(t,1.25,3.65,37,39.02);
    const upright=clamp((V/W-1.04)*1.5);
    focal=min(W*(.722+(.13*portrait+.30*upright)*tightening),V*1.92)*key[7];
    midY=V*.51+5;
  }
  function project([x,y,z]) {
    x-=eye[0];y-=eye[1];z-=eye[2];
    const depth=x*forward[0]+y*forward[1]+z*forward[2];
    if(depth<=.68) return null;
    const s=focal/depth;
    return [W/2+s*(x*right[0]+y*right[1]+z*right[2]),
      midY-s*(x*up[0]+y*up[1]+z*up[2]),s,depth];
  }
  const visible = (p,r=0)=>p && p[0]>-r && p[0]<W+r && p[1]>-r && p[1]<H+r;
  function stroke(pts,color,width=1,alpha=1) {
    if(alpha<.004||width<.01) return;
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=clamp(alpha*exposure);
    ctx.beginPath();
    let active=false;
    for(const p of pts) {
      if(!p){active=false;continue}
      if(active)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);
      active=true;
    }
    ctx.stroke();
  }
  const path = (points,...styles)=>stroke(points.map(project),...styles);
  function dot(p,r,color,alpha=1) {
    if(!visible(p,r)||alpha<.004)return;
    ctx.fillStyle=color;ctx.globalAlpha=clamp(alpha*exposure);
    ctx.beginPath();ctx.arc(p[0],p[1],r,0,tau);ctx.fill();
  }
  // Pre-baked radial falloff for the signal, node lights and soft atmospheric light.
  const sprites = {};
  for (const [key,rgb] of Object.entries(palette)) {
    const img=document.createElement("canvas");
    img.width=img.height=192;
    const c=img.getContext("2d"), g=c.createRadialGradient(96,96,0,96,96,96);
    for (const [stop,a] of [[0,1],[.08,.81],[.22,.49],[.46,.196],[.73,.049],[1,0]]) {
      g.addColorStop(stop,"rgba("+rgb+","+a+")");
    }
    c.fillStyle=g;c.fillRect(0,0,192,192);sprites[key]=img;
  }
  function halo(p,r,key,a=1,ry=r) {
    if(!visible(p,r)||r<.5||a<.004)return;
    ctx.globalAlpha=clamp(a*exposure);
    ctx.drawImage(sprites[key],p[0]-r,p[1]-ry,2*r,2*ry);
  }
  function star(p,r,pal="amber",a=1) {
    if(!p)return;
    halo(p,r*14,pal,.44*a);
    halo(p,r*4,pal,.93*a);
    dot(p,r,white,a);
  }
  let seed=75931;
  function random() {seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  const dust=Array.from({length:980},()=>[(random()-.5)*63,(random()-.48)*28,
    random()*35-24,random(),random()*tau]);
  const grid=range(28,(_,i)=>[
    [[i*2-27,-4.45,-18],[i*2-27,-4.45,14]],
    [[-27,-4.45,i*1.5-24],[27,-4.45,i*1.5-24]]
  ]);
  let sky;
  function backdrop() {
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation="lighter";
    for(const [x,y,z,gain,offset] of dust) {
      const p=project([x,y+.13*sin(t*tau/duration+offset),z]);
      if(!visible(p))continue;
      const a=gain*(.36+.19*sin(t*tau*3/duration+offset))*phase(p[3],2,8);
      dot(p,min(1.5,max(.42,p[2]*.023))*gain+.16,ice,a);
    }
    for(const [u,v] of grid){path(u,ice,.53,.065);path(v,ice,.53,.072)}
    for (const [x,kind] of [[-13.4,"blue"],[3,"aqua"],[15,"blue"]]) {
      const p=project([x,.2,-3]);
      if (p) halo(p,min(W,p[2]*12),kind,.145);
    }
  }

  // Left to right: feature traces meet the predictor, its outputs feed the feasibility map.
  const layers=[[-16.9,2.16,8],[-14.85,3.18,13],[-12.75,2.92,11],[-10.6,1.8,6]];
  const connections=layers.slice(0,-1).map((layer,i)=>{
    const n=layer[2],m=layers[i+1][2];
    const edges=[];
    for(let a=0;a<n;a++)for(let b=0;b<m;b++){
      if(random()<.42)edges.push([a,b,.12+.26*random()]);
    }
    return edges;
  });
  function input(u,j=0) {
    const r=j===0?0:(.65+1.65*u*u+.26*sin(10*u+j))*(1-.33*u);
    const angle=j*2.4+2.75*u+.29*sin(t*tau*5/duration);
    return [-25.2+8.3*u, r*cos(angle)+.48*sin(4.2*u)*(1-u),r*sin(angle)];
  }
  function model() {
    for(let j=1;j<=15;j++){
      const strand=range(38,u=>project(input(u,j)));
      stroke(strand,j%3?ice:cyan,.86,.18+.1*cos(j));
      for(let k=0;k<5;k++) {
        const u=(t*(7+j%5)/duration+j*.732+k*.2)%1;
        const p=project(input(u,j));
        if(p)star(p,clamp(p[2]/38)*.76+.34,j%3?"blue":"aqua",.64);
      }
    }
    const activity=x=>exp(-(((x-focusX)/2.2)**2));
    const pulses=layers.map(([x])=>activity(x));
    const rings=layers.map(([x,r,n],i)=>{
      const swirl=.35*sin(t*tau*2/duration+i*.9)+i*.58;
      const node=(u,radius=1)=>[x,r*radius*cos(tau*u+swirl),r*radius*sin(tau*u+swirl)];
      const center=project([x,0,0]);
      if(center){
        const bright=pulses[i];
        const fade=phase(center[3],.85,3.6);
        halo(center,min(center[2]*r*1.78,W*.9),"blue",.13*fade);
        for(const off of [1,1.08,.8]) {
          const radius=off+(off===1.08?bright*.055:0);
          path(range(81,u=>node(u,radius)),off===1?cyan:ice,off===1?1.04:.55,
            (off===1?.5:.21)*fade);
        }
        path(range(35,u=>node(.33*u+t/duration,1.08)),ice,1.75,.57*fade);
        for(let k=0;k<36;k++){
          const a=k/36;
          path([node(a,1.11),node(a,k%3?1.13:1.17)],ice,.72,.34*fade);
        }
      }
      return range(n,(_,j)=>project(node(j/n)));
    });
    connections.forEach((edges,i)=>{
      const power=(pulses[i]+pulses[i+1])*.5;
      const backward=windowAt(t,27,28.74,30.4,31.07);
      edges.forEach(([a,b,weight],j)=>{
        const p=rings[i][a],q=rings[i+1][b];
        if(!p||!q)return;
        const near=phase(min(p[3],q[3]),.8,2.8);
        const weightNow=weight*(1+change*.33*sin(9*j));
        stroke([p,q],backward>.4?rose:ice,.6+weightNow+.22*power,
          near*weightNow*(.64+power*.72));
        if(j%5===0||power>.4&&j%3===0){
          let f=(t*19/duration+.31*j+.18*i)%1;
          if(backward>.5)f=1-f;
          const point=lerp(p,q,f);
          star(point,.52+1.24*power,backward>.4?"red":"aqua",(.42+power*.6)*near);
        }
      });
    });
    rings.forEach((nodes,i)=>nodes.forEach((p,j)=>{
      if(!visible(p,30))return;
      const lum=.8+.19*cos(t*tau/5+j)+.75*pulses[i];
      const r=min(6,max(1.45,p[2]*.076))*(1+.21*pulses[i]);
      star(p,r,t>28.6&&t<31?"red":j%4?"aqua":"blue",lum*phase(p[3],.85,3));
    }));
  }

  // A local slice through the current model output. The moving sheet and its
  // highlighted central trajectory share exactly the same differentiable map.
  const lavender="#b0b6ff", mint="#6ff5c0";
  const scoreCenter=[-8.61,.16,0], feasibleCenter=[-4.43,.16,0];
  const scorePoint=(x,y)=>[scoreCenter[0]+1.23*x, .16+1.48*y,1.02*x];
  const ringProfile=range(97,u=>[cos(tau*u),sin(tau*u)]);
  function feasiblePoint([a,b]){
    const h=2.08*a+.21*sin(4*b), fold=.52*sin(3.1*b+1.6*a)+.32*(a*a-b*b);
    return [feasibleCenter[0]+.76*h-.65*fold, .16+1.84*b+.28*sin(3.6*a), .65*h+.76*fold];
  }
  const boundary=ringProfile.map(feasiblePoint);
  const lattice=range(15,x=>range(15,y=>{
    const h=x*2-1, v=y*2-1;
    return {source:scorePoint(h,v),offset:[3.9*h,3.9*v]};
  }));
  let mappedAt=-1;
  function updateLattice(){
    if(mappedAt===change)return;
    for(const row of lattice)for(const point of row){
      const u=state.output.map((val,i)=>val+point.offset[i]);
      point.destination=feasiblePoint(map(u));
    }
    mappedAt=change;
  }
  function enterMap(s){
    const p=lerp([-10.6,0,0],scoreCenter,s);
    p[2]+=.31*sin(PI*s);
    return p;
  }
  function transfer(s,from=scoreCenter,to=feasiblePoint(state.proposal)){
    const p=lerp(from,to,s);
    p[2]+=.63*sin(PI*s);
    return p;
  }
  function leaveMap(s) {
    const p=lerp(feasiblePoint(state.proposal),bowl(state.proposal),s);
    p[1]+=1.15*sin(PI*s);
    p[2]+=1.9*sin(PI*s);
    return p;
  }
  function drawMapping(){
    const focus=windowAt(t,6.2,7.7,13.67,15.2)+windowAt(t,26.32,27.75,28.93,29.85)
      +windowAt(t,31.12,32,32.6,33.5);
    const reverse=windowAt(t,25.6,27.5,29.55,30.45);
    const a=project(scoreCenter),b=project(feasibleCenter);
    if(!a&&!b)return;
    updateLattice();
    const stride=W>440?1:2;
    const point=feasiblePoint(state.proposal);
    const pal=reverse>.35?"red":"aqua";
    if(a)halo(a,min(W*.55,a[2]*4.5),"blue",.16+.15*focus);
    if(b)halo(b,min(W*.55,b[2]*4.7),pal,.115+.085*focus);
    const rim=boundary.map(project);
    if(rim.every(Boolean)){
      ctx.beginPath();
      for(const p of rim)ctx.lineTo(p[0],p[1]);
      ctx.closePath();ctx.fillStyle=mint;ctx.globalAlpha=.047*exposure;ctx.fill();
    }
    const chosen=project(point);
    const mesh=(source,color,alpha)=>{
      const field=lattice.map(row=>row.map(p=>project(source?p.source:p.destination)));
      for(let i=0;i<field.length;i+=stride){
        const strong=i===7;
        stroke(field[i],color,strong?1.16:.77,alpha*(strong?1.65:1));
        stroke(field.map(row=>row[i]),color,strong?1.16:.77,alpha*(strong?1.65:1));
      }
    };
    mesh(true,lavender,.26+.23*focus);
    mesh(false,mint,.19+.12*focus);
    // A single moving sheet of sample outputs lets the viewer follow the warp.
    const wave=t<23?phase(t,7.85,11.6):phase(t,31.54,32.95);
    const flow=windowAt(t,7.65,8.45,11.4,11.97)+windowAt(t,31.42,31.86,32.86,33.13);
    if(flow>.001){
      const cloud=lattice.map(row=>row.map(p=>project(transfer(wave,p.source,p.destination))));
      for(let i=0;i<15;i+=2) {
        stroke(cloud[i],cyan,.83,.4*flow);
        stroke(cloud.map(row=>row[i]),cyan,.83,.4*flow);
        for(let k=0;k<15;k+=2)dot(cloud[i][k],1.13,white,.9*flow);
      }
    }
    for(let j=1;j<15;j+=3)for(let k=1;k<15;k+=3){
      const sample=lattice[j][k];
      const tr=s=>transfer(s,sample.source,sample.destination);
      path(range(20,tr),ice,.61,.07+.05*focus);
      const u=(t*8/duration+(j+k*3)*.2618)%1;
      const sp=project(tr(mix(u,1-u,reverse)));
      star(sp,.75,pal,.44);
    }
    const layer=layers.length-1;
    const [x,r,n]=layers[layer];
    for(let i=0;i<n;i++){
      const angle=tau*i/n+.35*sin(t*tau*2/duration+layer*.9)+layer*.58;
      const from=[x,r*cos(angle),r*sin(angle)];
      path(range(22,u=>lerp(from,enterMap(u),u)),lavender,.94,.39);
    }
    stroke(rim,mint,4,.115);
    stroke(rim,mint,1.42,.93);
    // A tangent lattice lights up around the image of the selected output.
    // During the return trip, the light follows the same correspondences back.
    for(let k=0;k<3;k++){
      const u=t*9/duration+k/3;
      const arc=range(16,s=>feasiblePoint([cos(tau*(u-.09*s)),sin(tau*(u-.09*s))]));
      path(arc,mint,2.12,.66*focus);
      star(project(arc[0]),1.39,pal,focus);
    }
    const highlight=windowAt(t,10.38,11.8,13.41,14.61)+windowAt(t,26.35,27.4,28.21,28.93)
      +windowAt(t,32.54,32.92,33.32,34);
    if(highlight>.01){
      for(let i=0;i<3;i++){
        const row=lattice[6+i].slice(5,10);
        const col=lattice.slice(5,10).map(r=>r[6+i]);
        for(const strand of [row,col]){
          path(strand.map(p=>p.destination),reverse>.35?rose:mint,1.4,.68*highlight);
        }
      }
    }
    path(range(17,enterMap),lavender,1.05,.82);
    path(range(34,u=>transfer(u)),gold,1.14,.72);
    path(range(47,leaveMap),mint,1.38,.9);
    star(a,2.15,"blue",.93);
    star(chosen,2.76,"amber",1);
    if(chosen){
      for(let j=0;j<2;j++){
        const r=(t*19/duration+.5*j)%1;
        const size=4+r*12;
        const ripple=range(43,u=>[chosen[0]+size*cos(tau*u),chosen[1]+size*sin(tau*u)]);
        stroke(ripple,gold,1,(1-r)*.85);
      }
    }
  }

  // Lift the same chart into an objective landscape. Both views share the
  // very same proposal and decision, so the travelling light never jumps.
  function bowl([a,b]){
    const x=a-state.decision[0], y=b-state.decision[1];
    return [2.52+4.64*a, -1.33+2.31*(x*x+y*y), 3.95*b];
  }
  function optimizer(){
    const center=bowl(state.decision),low=project(center);
    if(!low||!visible(low,low[2]*9))return;
    const bright=windowAt(t,14.3,15.65,18.52,19.6)+windowAt(t,33.1,33.9,34.7,35.6);
    halo(low,min(W,low[2]*7),"aqua",.18+.1*bright);
    const ripple=(r,a)=>bowl([state.decision[0]+r*cos(a),state.decision[1]+r*sin(a)]);
    const edge=ringProfile.map(ab=>project(bowl(ab)));
    stroke(edge,mint,3.6,.13);stroke(edge,mint,1.28,.92);
    // Level curves terminate at the boundary. Radial lines sweep out
    // the surface from the selected decision towards that boundary.
    const step=W>460?1:2;
    for(let j=1;j<=24;j+=step) {
      const r=j*.05;
      const ring=ringProfile.map(([x,y])=>{
        const a=state.decision[0]+r*x, b=state.decision[1]+r*y;
        return a*a+b*b<=1?project(bowl([a,b])):null;
      });
      stroke(ring,cyan,.91,j%4===0?.53:j%2?.12+.24*bright:.34);
    }
    for(let i=0;i<ringProfile.length-1;i+=2*step){
      const end=ringProfile[i];
      path(range(18,u=>bowl(lerp(state.decision,end,u))),cyan,.72,.23);
      if(i%8===0)star(edge[i],.91,"aqua",.55);
    }
    const descent=range(49,s=>project(bowl(refine(state,s))));
    stroke(descent,gold,6,.16);stroke(descent,gold,1.85,.99);
    star(descent[0],1.9,"aqua");
    star(low,2.02+bright*.82,"amber");
    const base=[center[0],-4.37,center[2]];
    ctx.setLineDash([3,5]);path([center,base],ice,1,.42);ctx.setLineDash([]);
    for(let j=1;j<5;j++)path(ringProfile.map(([a,b])=>
      [base[0]+a*j*.78,-4.37,base[2]+b*j*.74]),ice,.67,.154);
    for(let j=0;j<2;j++) {
      const u=(t*17/duration+.5*j)%1;
      path(range(53,s=>ripple(.014+.102*u,tau*s)),gold,1,(1-u)*.79);
    }
  }

  const result=[14.96,.08,0];
  function action(){
    const [x,y]=state.decision;
    return [9.54,-3.8*x,2.86*y];
  }
  function exitSolver(s) {
    const p=lerp(bowl(state.decision),action(),s);
    p[1]+=.46*sin(PI*s);
    p[2]+=1.35*sin(PI*s);
    return p;
  }
  function outcomePath(s) {
    const p=lerp(action(),result,s);
    p[1]+=.54*sin(PI*s)*(1-2*change);
    p[2]+=1.12*sin(PI*s);
    return p;
  }
  function outcome(){
    const bridge=range(52,s=>project(exitSolver(s)));
    stroke(bridge,gold,5,.11);stroke(bridge,gold,1.38,.76);
    for(let k=0;k<9;k++)star(project(exitSolver((t*15/duration+k/9)%1)),.8,"amber",.8);
    const hit=windowAt(t,21.28,21.9,24.02,25.35)+windowAt(t,36.14,36.83,37.99,39.11);
    const response=windowAt(t,21.81,22.95,24.95,26.2);
    const node=project(action());
    star(node,2.86,"amber");
    const twist=tau*t*3/duration;
    for(let k=-3;k<=3;k++){
      const fromAction=s=>{
        const p=outcomePath(s), a=twist+tau*s+k*1.05;
        const spread=k===0?0:.48*sin(PI*s);
        p[1]+=spread*cos(a);p[2]+=spread*sin(a);
        return p;
      };
      path(range(40,fromAction),k?ice:gold,k?.76:1.41,k?.32:.8);
      const u=(t*17/duration+.62*(k+3))%1;
      star(project(fromAction(u)),1.03,k?"aqua":"amber",.8);
    }
    const c=project(result);
    if(!c||!visible(c,c[2]*5))return;
    // An action sends a wave through the outcome field. The response
    // takes on the colour of the gradient before the camera turns back.
    const received=t<31?21.64:36.6;
    const impulse=t-received;
    const base=1.77+.28*hit;
    const rotation=tau*t*4/duration+1.25*change;
    const blend=(a,b,u)=>a.map((v,i)=>Math.round(mix(v,b[i],u)));
    const cool=blend([150,207,234],[111,245,192],change);
    const tint="rgb("+blend(cool,[255,139,113],response).join(",")+")";
    halo(c,c[2]*5,"blue",(.17+.19*hit)*(1-response));
    halo(c,c[2]*5,"red",(.17+.19*hit)*response);
    // Closed strands wrap around the axis of sight, with true depth/parallax.
    function strand(a,v){
      const pulse=exp(-(((impulse-.22*(1+cos(v)))/.26)**2));
      const weave=3*a+rotation+v;
      const r=base+.62*cos(v)+.28*cos(weave)+pulse*.44;
      const z=.84*sin(v)+.57*sin(2*a+v+rotation);
      const x=r*cos(a),y=r*sin(a);
      return [result[0]+.91*x+.41*z,result[1]+.93*y+.16*z,.91*z-.41*x-.16*y];
    }
    const count=W<470?14:22;
    const detail=visible(c,c[2]*3)&&c[2]>23?89:51;
    for(let i=0;i<count;i++){
      const v=tau*i/count,light=(1+cos(v-.5*rotation))*.5;
      const sp=range(detail,s=>project(strand(tau*s,v)));
      stroke(sp,i%5===0?gold:tint,.62+.57*light,.16+.3*light+.07*hit);
      const particle=strand(tau*(t*6/duration+i*.618),v);
      star(project(particle),.66+.64*hit,response>.5?"red":"aqua",.86);
    }
    for(let i=0;i<3;i++){
      const u=(impulse-i*.19)/1.24;
      if(u<0||u>1)continue;
      const r=4.45*(1-(1-u)**2);
      path(ringProfile.map(([x,y])=>[result[0]+r*.94*x,.08+r*y,-.32*r*x]),i===0?gold:tint,1.44,1-u);
    }
    star(c,1.85+hit*2.24,"amber",.87*(1-response));
    star(c,1.85+hit*2.24,"red",.87*response);
    if(hit>.05)halo(c,5.2*c[2],"amber",hit*.55,3.5);
  }

  // Trace the pullback from the outcome to the action, through the
  // optimizer and the feasibility map, all the way to the model.
  function backward(s){
    if(s<.16){
      const u=s/.16,p=lerp(result,action(),u);
      p[1]-=1.77*sin(PI*u);
      p[2]+=.84*sin(PI*u);
      return p;
    }
    const minimum=bowl(state.decision);
    if(s<.365){
      const u=(s-.16)/.205,p=lerp(action(),minimum,u);
      p[1]-=1.67*sin(PI*u);
      p[2]+=2.28*sin(PI*u);
      return p;
    }
    if(s<.608){
      const u=(s-.365)/.243,p=lerp(minimum,feasiblePoint(state.proposal),u);
      p[1]-=1.47*sin(PI*u);
      p[2]+=2.96*sin(PI*u);
      return p;
    }
    if(s<.815)return transfer(1-(s-.608)/.207);
    if(s<.9)return enterMap(1-(s-.815)/.085);
    return lerp([-10.6,0,0],[-14.04,0,0],(s-.9)/.10);
  }
  function feedback() {
    const effect=windowAt(t,21.82,22.99,30.02,31.05);
    const rail=range(148,u=>project(backward(u)));
    ctx.setLineDash([3.2,5.5]);
    stroke(rail,rose,1,.22+.5*effect);
    ctx.setLineDash([]);
    if(effect<.01)return;
    stroke(rail,rose,3.1,.11*effect);
    for(let i=0;i<22;i++) {
      const s=(t*13/duration+i/22)%1;
      star(project(backward(s)),1.1,"red",effect*.78);
    }
  }
  const span=(s,a,b)=>clamp((s-a)/(b-a));
  function signal(s) {
    if(s<3.35)return input(span(s,0,3.35));
    if(s<6.34){
      const u=span(s,3.35,6.34);
      return [-16.9+u*6.3,.35*sin(u*tau),.46*sin(PI*u)];
    }
    if(s<7.85)return enterMap(phase(s,6.34,7.85));
    if(s<13.1)return transfer(phase(s,7.85,11.6));
    if(s<15.75)return leaveMap(phase(s,13.1,15.75));
    if(s<18.33)return bowl(refine(state,phase(s,15.75,18.33)));
    if(s<20.1)return exitSolver(phase(s,18.33,20.1));
    if(s<23)return outcomePath(phase(s,20.1,21.65));
    if(s<30.4)return backward(span(s,23,30.4));
    if(s<31.1)return [-14.04+3.44*span(s,30.4,31.1),0,0];
    if(s<31.54)return enterMap(phase(s,31.1,31.54));
    if(s<32.95)return transfer(phase(s,31.54,32.95));
    if(s<34.06)return leaveMap(phase(s,32.95,34.06));
    if(s<34.85)return bowl(refine(state,phase(s,34.06,34.85)));
    if(s<35.68)return exitSolver(phase(s,34.85,35.68));
    return outcomePath(phase(s,35.68,36.6));
  }
  function comet() {
    const warm=t>=23&&t<30.4;
    const col=warm?rose:gold, pal=warm?"red":"amber";
    const a=windowAt(t,0,.58,21.29,21.78)+windowAt(t,22.94,23.42,36.4,36.93);
    if(a<.01)return;
    const trail=range(46,u=>project(signal(t-(1-u)*(warm?.64:.76))));
    const p=trail.at(-1);
    const r=clamp((p?.[2]||0)/65)*2.25+2.48;
    for(let i=0;i<6;i++) {
      const tail=trail.slice(i*7);
      stroke(tail,col,r*(2.25-i*.35),.075*a);
      stroke(tail,col,.75+i*.24,.12*a);
    }
    if(!p)return;
    star(p,r,pal,a);
    halo(p,r*16,pal,a*.76,r*.77);
    for(let i=0;i<32;i++){
      const s=(t*.91+i*.618)%1;
      const q=signal(t-s*.46);
      q[1]+=.51*s*cos(2*i+5*t);
      q[2]+=.5*s*sin(3*i-2*t);
      dot(project(q),1-s*.6,col,(1-s)*a);
    }
  }

  function annotate(){
    // Direct labels are anchored to the same world coordinates as the drawing.
    // Suppress a label at the film gate rather than clipping or covering its neighbor.
    const small=W<570, occupied=[];
    const size=min(17,max(12,Math.round(W/64)));
    const out=1-windowAt(t,1.65,3.38,37.16,38.89);
    const wide=small?0:1;
    ctx.globalCompositeOperation="source-over";
    ctx.textAlign="center";ctx.textBaseline="middle";
    function tag(anchor,title,opacity,offset=-1,color="#e4f9fa"){
      const p=project(anchor);
      if (!p||opacity<.015) return;
      const y=p[1]+offset*max(18,size*1.65);
      ctx.font="500 "+size+"px 'Helvetica Neue', Arial, sans-serif";
      const w=ctx.measureText(title).width;
      const a=opacity*phase(p[0]-w/2,0,16)*phase(W-p[0]-w/2,0,16)
        *phase(y,5,23)*phase(V-y,0,19)*phase(p[3],1,4);
      if(a<.02)return;
      const L=p[0]-w/2-8, R=p[0]+w/2+8;
      if(occupied.some(([l,r,cy])=>L<r&&R>l&&abs(y-cy)<size*1.7))return;
      occupied.push([L,R,y]);
      stroke([p,[p[0],y-offset*(size*.75)]],color,.75,.66*a);
      dot(p,1.55,color,.86*a);
      ctx.globalAlpha=a;ctx.shadowColor="#00101c";ctx.shadowBlur=5;
      ctx.fillStyle=color;ctx.fillText(title,p[0],y);
      ctx.shadowBlur=0;
    }
    const modelA=windowAt(t,1.05,2.05,3.65,4.65)+windowAt(t,29,29.9,31.48,32.84);
    const optimizing=windowAt(t,14.3,15.4,18.4,19.5)+windowAt(t,33.12,33.9,34.84,35.6);
    const deciding=windowAt(t,19.85,20.95,23.4,24.9)+windowAt(t,35.5,36.12,37.54,38.4);
    const sending=windowAt(t,22.88,24.14,26.83,27.92);
    const mapping=windowAt(t,6.48,7.64,13.33,14.17)+windowAt(t,26.28,27.64,28.9,29.61)
      +windowAt(t,31.18,31.84,32.81,33.4);
    const onset=windowAt(t,.2,1.45,3.35,4.2);
    tag([-14.4,3.26,0],"ML model",max(wide*out,modelA));
    tag([-21.83,1.91,0],"Features  x",max(out*wide,onset));
    tag([-6.81,2.78,0],small?"Feasibility map":"Φₓ : ℝⁿ → C(x)",out,-1,"#9bfad6");
    tag(scorePoint(0,1.14),small?"u ∈ ℝⁿ":"Model output   u ∈ ℝⁿ",mapping,-1,"#d4daff");
    tag([-4.43,2.18,0],small?"q ∈ C(x)":"Feasible decisions   C(x)",mapping,-1,"#a2ffdc");
    tag([-6.52,-1.75,0],t>26&&t<30?"Gradient through Φₓ":small?"q = Φₓ(u)":"Smooth map   q = Φₓ(u)",mapping,1,"#ffe0a8");
    tag([2.55,2.34,-2.23],"Optimizer",max(wide*out,optimizing));
    tag(bowl(state.decision),"Decision  z",optimizing*windowAt(t,16.98,17.83,35,35.93),small?1.55:2.16,"#ffcf92");
    tag(action(),"Decision  z",max(out*wide,deciding),-1.52,"#ffd299");
    tag([result[0],2.7,0],"Outcome",max(out,deciding),-1,"#c4f6ff");
    tag(backward(.484),"Loss gradient",max(sending,out*wide*.93),1,"#ffb49a");
  }
  let lastCaption=-1, lastSecond=-1;
  function render(){
    const update=phase(t,30.39,32.85), rewind=phase(t,38.24,40);
    change=update*(1-rewind);
    state=geometry(change);
    focusX=signal(t)[0];
    setCamera();
    const closeUp=windowAt(t,2,4.35,6.05,8.3);
    const mapFocus=windowAt(t,6.35,7.82,13.48,15.7)+windowAt(t,26.87,27.82,28.8,29.92);
    const farBank=windowAt(t,1.5,3.75,14.6,19.32)+windowAt(t,24.85,27.21,33.1,34.92);
    const sizeGain=min(1,max(.69,W/660));
    exposure=1;
    backdrop();
    exposure=sizeGain*(1-.31*closeUp-.64*windowAt(t,7.75,8.96,27.71,29.66));
    model();
    exposure=sizeGain*(1-.94*closeUp)*(1-.9*mapFocus)*(1-.38*windowAt(t,20.24,21.6,23.18,24.86));
    optimizer();
    exposure=sizeGain*(1-.84*closeUp)*(1-.67*windowAt(t,14.84,16.14,25.75,27.15));
    drawMapping();
    exposure=sizeGain*(1-.94*farBank);
    outcome();
    exposure=1-.93*windowAt(t,2.15,4,14.44,20.2);
    feedback();
    exposure=1;
    comet();
    annotate();
    ctx.globalAlpha=1;
    let index=0;
    for(let i=1;i<captions.length;i++)if(t>=captions[i][0])index=i;
    if(index!==lastCaption){
      caption.textContent=captions[index][1];
      lastCaption=index;
    }
    const left=captions[index][0],rightTime=captions[index+1]?.[0]??duration;
    caption.style.opacity=String(reduced.matches?1:min(phase(t,left,left+.26),phase(rightTime-t,0,.23)));
    timeline.value=String(t);
    timeline.style.setProperty("--position", (t/duration*100)+"%");
    const second=Math.floor(t);
    if(second!==lastSecond){
      lastSecond=second;
      timeline.setAttribute("aria-valuetext",second+" seconds out of "+duration);
    }
  }

  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let playing=!reduced.matches, inView=false, seeking=false;
  let frame=0, previous=null, lastPaint=0;
  if(!playing)t=1;
  function resize() {
    W=canvas.clientWidth;H=canvas.clientHeight;
    if(!W||!H)return;
    V=H-(W<500?93:film.classList.contains("expanded")?max(H*.13,90):68);
    density=min(window.devicePixelRatio||1,2,sqrt(2600000/(W*H)));
    canvas.width=Math.round(W*density);canvas.height=Math.round(H*density);
    ctx.setTransform(density,0,0,density,0,0);
    ctx.lineCap="round";ctx.lineJoin="round";
    sky=ctx.createRadialGradient(W*.46,H*.45,0,W*.46,H*.45,max(W*.68,H*.85));
    sky.addColorStop(0,"#0c2331");sky.addColorStop(.65,"#061622");sky.addColorStop(1,"#030c15");
    render();
  }
  function animate(now){
    frame=requestAnimationFrame(animate);
    if(now-lastPaint<1000/48-1)return;
    if(previous!==null)t=(t+min((now-previous)/1000,.12))%duration;
    previous=lastPaint=now;
    render();
  }
  function sync() {
    const run=playing&&!document.hidden&&(inView||film.classList.contains("expanded"))&&!seeking;
    if(run&&!frame){previous=null;frame=requestAnimationFrame(animate)}
    if(!run&&frame){cancelAnimationFrame(frame);frame=0}
    transport.classList.toggle("paused",!playing);
    transport.setAttribute("aria-label",playing?"Pause animation":"Play animation");
  }
  function toggle(){playing=!playing;sync()}
  transport.addEventListener("click",toggle);
  timeline.addEventListener("pointerdown",()=>{seeking=true;sync()});
  for(const name of ["pointerup","pointercancel","blur"]) {
    window.addEventListener(name,()=>{if(seeking){seeking=false;sync()}});
  }
  timeline.addEventListener("input",()=>{t=Number(timeline.value);previous=null;render()});
  function toggleExpand() {
    const full=film.classList.toggle("expanded");
    expand.setAttribute("aria-label",full?"Exit expanded view":"Expand animation");
    // Keep keyboard focus on the player when it fills the viewport.
    for(const node of document.querySelectorAll("body > :is(header,footer,.bar,.skip), main > :not(#interests), #interests > :not(.journey), #journey-description")){
      node.inert=full;
    }
    resize();
    sync();
    if(!full)expand.focus({preventScroll:true});
  }
  expand.addEventListener("click",toggleExpand);
  film.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&film.classList.contains("expanded")){e.preventDefault();toggleExpand()}
    if(e.code==="Space"&&e.target===timeline){e.preventDefault();toggle()}
  });
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",()=>{playing=!reduced.matches;sync()});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting&&entry.intersectionRatio>=.12;
    sync();
  },{threshold:[0,.12]}).observe(film);
  resize();sync();
})();
