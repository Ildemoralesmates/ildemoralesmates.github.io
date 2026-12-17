/* ===== Estructures de Lewis i TRPECV ===== */
const cv=$('#cv'),W=588,H=420,PI=Math.PI,EL=Q.EL,RAD=PI/180;
/* c: central · t: àtoms units · q: càrrega · o: ordres d'enllaç · E: parells solitaris del central · def: excepció per defecte
   res: formes ressonants · a: angle real (graus) · s: text de l'angle · arc: parelles d'àtoms amb l'angle a mostrar · mu: moment dipolar (D) */
const MOL={
h2o:{f:'H₂O',c:'O',t:['H','H'],o:[1,1],E:2,a:104.5,s:'104,5°',arc:[[0,1,'104,5°']],mu:1.85},
nh3:{f:'NH₃',c:'N',t:['H','H','H'],o:[1,1,1],E:1,a:107,s:'107°',arc:[[0,1,'107°']],mu:1.47},
ch4:{f:'CH₄',c:'C',t:['H','H','H','H'],o:[1,1,1,1],E:0,a:109.47,s:'109,5°',arc:[[0,1,'109,5°']]},
ch3cl:{f:'CH₃Cl',c:'C',t:['Cl','H','H','H'],o:[1,1,1,1],E:0,a:110.5,s:'H–C–H ≈ 110,5°',arc:[[1,2,'110,5°']],mu:1.89},
ccl4:{f:'CCl₄',c:'C',t:['Cl','Cl','Cl','Cl'],o:[1,1,1,1],E:0,a:109.47,s:'109,5°',arc:[[0,1,'109,5°']]},
pcl3:{f:'PCl₃',c:'P',t:['Cl','Cl','Cl'],o:[1,1,1],E:1,a:100.3,s:'100,3°',arc:[[0,1,'100,3°']]},
co2:{f:'CO₂',c:'C',t:['O','O'],o:[2,2],E:0,a:180,s:'180°',arc:[[0,1,'180°']]},
hcn:{f:'HCN',c:'C',t:['H','N'],o:[1,3],E:0,a:180,s:'180°',arc:[[0,1,'180°']],mu:2.98},
ch2o:{f:'CH₂O',c:'C',t:['O','H','H'],o:[2,1,1],E:0,a:116.5,s:'H–C–H ≈ 116,5°',arc:[[1,2,'116,5°']],mu:2.33},
so2:{f:'SO₂',c:'S',t:['O','O'],o:[2,1],E:1,a:119,s:'≈ 119°',arc:[[0,1,'119°']],res:2,mu:1.63},
nh4:{f:'NH₄⁺',c:'N',t:['H','H','H','H'],q:1,o:[1,1,1,1],E:0,a:109.47,s:'109,5°',arc:[[0,1,'109,5°']]},
co3:{f:'CO₃²⁻',c:'C',t:['O','O','O'],q:-2,o:[2,1,1],E:0,a:120,s:'120°',arc:[[0,1,'120°']],res:3},
no3:{f:'NO₃⁻',c:'N',t:['O','O','O'],q:-1,o:[2,1,1],E:0,a:120,s:'120°',arc:[[0,1,'120°']],res:3},
becl2:{f:'BeCl₂',c:'Be',t:['Cl','Cl'],o:[1,1],E:0,def:1,a:180,s:'180°',arc:[[0,1,'180°']]},
bf3:{f:'BF₃',c:'B',t:['F','F','F'],o:[1,1,1],E:0,def:1,a:120,s:'120°',arc:[[0,1,'120°']]},
pcl5:{f:'PCl₅',c:'P',t:['Cl','Cl','Cl','Cl','Cl'],o:[1,1,1,1,1],E:0,s:'90° / 120°',arc:[[0,2,'90°'],[2,3,'120°']]},
sf4:{f:'SF₄',c:'S',t:['F','F','F','F'],o:[1,1,1,1],E:1,s:'≈ 102° / 173°',arc:[[2,3,'102°']],mu:.63},
clf3:{f:'ClF₃',c:'Cl',t:['F','F','F'],o:[1,1,1],E:2,s:'≈ 87,5°',arc:[[0,2,'87,5°']],mu:.6},
xef2:{f:'XeF₂',c:'Xe',t:['F','F'],o:[1,1],E:3,s:'180°',arc:[[0,1,'180°']]},
sf6:{f:'SF₆',c:'S',t:['F','F','F','F','F','F'],o:[1,1,1,1,1,1],E:0,s:'90°',arc:[[0,2,'90°']]},
brf5:{f:'BrF₅',c:'Br',t:['F','F','F','F','F'],o:[1,1,1,1,1],E:1,s:'≈ 85°',arc:[[0,1,'85°']],mu:1.51},
xef4:{f:'XeF₄',c:'Xe',t:['F','F','F','F'],o:[1,1,1,1],E:2,s:'90°',arc:[[0,1,'90°']]}
};
const GROUPS=[['gr_oct',['h2o','nh3','ch4','ch3cl','ccl4','pcl3']],['gr_mul',['co2','hcn','ch2o','so2','nh4','co3','no3']],['gr_exc',['becl2','bf3','pcl5','sf4','clf3','xef2','sf6','brf5','xef4']]];
const GM={'2,0':'g_lin','3,0':'g_tri','2,1':'g_ang','4,0':'g_tet','3,1':'g_pir','2,2':'g_ang','5,0':'g_btr','4,1':'g_bal','3,2':'g_te','2,3':'g_lin','6,0':'g_oct','5,1':'g_pq','4,2':'g_qp'};
const GE={2:'g_lin',3:'g_tri',4:'g_tet',5:'g_btr',6:'g_oct'};
const lpT=(e,o)=>e==='H'?0:4-o;
Object.keys(MOL).forEach(k=>{const m=MOL[k];m.id=k;m.q=m.q||0;m.n=m.t.length;m.V=EL[m.c].v+m.t.reduce((s,e)=>s+EL[e].v,0)-m.q;m.d=m.n+m.E;});
const cfC=(m,o,E)=>EL[m.c].v-2*(E===undefined?m.E:E)-(o||m.o).reduce((a,b)=>a+b,0);
const cfT=(e,o)=>EL[e].v-2*lpT(e,o)-o;
const STEPDEF={
 lew:[{id:'l0',ask:{n:3,ok:0}},{id:'l1',think:true},{id:'l2'},{id:'l3',ask:{n:3,ok:0}},{id:'l4',think:true},{id:'l5',think:true}],
 v3:[{id:'v0',ask:{n:3,ok:0}},{id:'v1',ask:{n:3,ok:0}},{id:'v2',ask:{n:2,ok:0}},{id:'v3',think:true}]
};
const ST={tab:'lew',mol:'h2o',o:null,yaw:.6,pitch:.3,B:null,T:null};
let P=0,Pt=0,K=null,T=0,drag=null,COL={},HIT=[],PAIRS=null,okTry=false;
const M=()=>MOL[ST.mol];
const sign=x=>x===0?'0':(x>0?'+':'−')+Math.abs(x);
/* ---- disposició plana per al Lewis (graus en pantalla: 0 = dreta, 90 = avall) ---- */
function flat(n,E){
  const A={2:[180,0],3:E===0?[-90,30,150]:[180,0,90],4:E===1?[200,-20,125,55]:E===2?[205,-25,25,155]:[-90,0,90,180],5:E===1?[90,20,160,-28,208]:[-90,-18,54,126,198],6:[-90,-30,30,90,150,210]}[n];
  const L={'2,1':[-90],'2,2':[-90,90],'2,3':[-90,50,130],'3,1':[-90],'3,2':[-122,-58],'4,1':[-90],'4,2':[-90,90],'5,1':[-90]}[n+','+E]||[];
  return {A,L};
}
const CX=W/2,CY=H/2-26;
/* parells d'electrons amb una posició per a cada pas (1 esquelet, 2 octets de fora, 3 central, 4 múltiples) */
function buildPairs(){
  const m=M(),F=flat(m.n,m.E),o=ST.o||m.o,R=m.n>4?112:118,at=F.A.map(a=>[CX+R*Math.cos(a*RAD),CY+R*Math.sin(a*RAD)]),L=[];
  const bp=(i,k,od)=>{const a=F.A[i]*RAD,off=(k-(od-1)/2)*13,r=R*.5;return {x:CX+r*Math.cos(a)-off*Math.sin(a),y:CY+r*Math.sin(a)+off*Math.cos(a),a,b:1};};
  const lp=(i,k,od)=>{const a0=F.A[i],A=od===1?[0,-90,90]:od===2?[-52,52]:[0],a=(a0+A[k])*RAD,r=31;return {x:at[i][0]+r*Math.cos(a),y:at[i][1]+r*Math.sin(a),a:a+PI/2};};
  const bond=[],out=[],cen=[];
  for(let i=0;i<m.n;i++)bond.push({p1:bp(i,0,1),p4:bp(i,0,o[i]),i});
  for(let i=0;i<m.n;i++)if(m.t[i]!=='H'){const mv=o[i]-1;for(let k=0;k<3;k++){/* els mv últims parells passen a l'enllaç */const isMv=k>=3-mv;out.push({p1:null,p2:lp(i,k,1),p4:isMv?bp(i,k-(3-mv)+1,o[i]):lp(i,k,o[i]),i});}}
  for(let k=0;k<m.E;k++){const a=F.L[k]*RAD;cen.push({p1:null,p2:null,p3:{x:CX+33*Math.cos(a),y:CY+33*Math.sin(a),a:a+PI/2}});}
  const pool=out.concat(cen),np=pool.length,px=i=>({x:CX+(i-(np-1)/2)*Math.min(30,470/Math.max(np,1)),y:H-26,a:0});
  pool.forEach((p,i)=>{p.p1=px(i);if(!p.p2)p.p2=px(i);if(!p.p3)p.p3=p.p2;if(!p.p4)p.p4=p.p3;});
  bond.forEach(p=>{p.p2=p.p3=p.p1;});
  /* electrons de partida: al voltant de cada àtom separat */
  const R0=1.42,far=F.A.map(a=>{const r=Math.min(R*R0,Math.sin(a*RAD)<-.6?(CY-26)/-Math.sin(a*RAD):Math.sin(a*RAD)>.6?(H-54-CY)/Math.sin(a*RAD):999);return [CX+r*Math.cos(a*RAD),CY+14+r*Math.sin(a*RAD)];}),src=[];
  const ring=(x,y,v,w)=>{for(let j=0;j<v;j++){const s=v<=4?j*PI/2:Math.floor(j/2)*PI/2+(j%2?.24:-.24)+(Math.floor(j/2)*2+1===v?.24:0);src.push({x:x+29*Math.cos(s-PI/2),y:y+29*Math.sin(s-PI/2),w});}};
  ring(CX,CY+14,EL[m.c].v,'c');m.t.forEach((e,i)=>ring(far[i][0],far[i][1],EL[e].v,i));
  for(let j=0;j<-m.q;j++)src.push({x:54+j*20,y:40,w:'q'});
  /* repartiment: a cada enllaç, un electró de cada àtom; la resta, en ordre */
  const take=f=>{const i=src.findIndex(f);return i<0?null:src.splice(i,1)[0];},any=()=>src.shift();
  const gone=m.q>0?take(s=>s.w==='c'):null;
  const all=bond.concat(pool);
  bond.forEach(p=>{p.s=[take(s=>s.w===p.i)||null,null];});bond.forEach(p=>{p.s[1]=take(s=>s.w==='c')||null;});
  out.forEach(p=>{p.s=[take(s=>s.w===p.i),take(s=>s.w===p.i)];});cen.forEach(p=>{p.s=[take(s=>s.w==='c'),take(s=>s.w==='c')];});
  all.forEach(p=>{for(let k=0;k<2;k++)if(!p.s[k])p.s[k]=any();});
  PAIRS={bond,out,cen,all,at,far,o,gone,left:src.length};
}
const cEl=w=>w==='c'?COL.b:w==='q'?COL.q:COL.a;
function bracket(x0,y0,x1,y1,q,a){const c=K.ctx,col=C();c.save();c.globalAlpha*=a;c.strokeStyle=col.ink;c.lineWidth=2.4;[[x0,1],[x1,-1]].forEach(([x,s])=>{c.beginPath();c.moveTo(x+s*12,y0);c.lineTo(x,y0);c.lineTo(x,y1);c.lineTo(x+s*12,y1);c.stroke();});
  Q.txt((Math.abs(q)>1?Math.abs(q):'')+(q>0?'+':'−'),x1+8,y0+2,{al:'left',b:1,sz:19});c.restore();}
function fcTag(x,y,v,a){if(!v)return;const c=K.ctx,col=C(),k=v>0?col.pb:col.pa;c.save();c.globalAlpha*=a;c.beginPath();c.arc(x,y,12,0,TAU);c.fillStyle=col.stage;c.fill();c.strokeStyle=k;c.lineWidth=2;c.stroke();Q.txt(sign(v),x,y+.5,{c:k,b:1,sz:13,fix:1,nohalo:1});c.restore();}
function drawLewis(){
  const c=K.ctx,col=C(),m=M(),G=PAIRS,k1=ease(P),F=flat(m.n,m.E);
  const apos=G.at.map((p,i)=>[lerp(G.far[i][0],p[0],k1),lerp(G.far[i][1],p[1],k1)]),cy=lerp(CY+14,CY,k1);
  /* enllaços */
  const l4=ease(P-3),l1=ease((P-.6)/.4);
  m.t.forEach((e,i)=>{const a=F.A[i]*RAD,L=Math.hypot(apos[i][0]-CX,apos[i][1]-cy),o=G.o[i],ln=(off,al)=>Q.line(CX+25*Math.cos(a)-off*Math.sin(a),cy+25*Math.sin(a)+off*Math.cos(a),CX+(L-23)*Math.cos(a)-off*Math.sin(a),cy+(L-23)*Math.sin(a)+off*Math.cos(a),col.ink,3,[],al);
    for(let k=0;k<o;k++){const off=(k-(o-1)/2)*13;ln(k===0?off*l4:off,k===0?l1:ease((P-3.6)/.4));}});
  Q.ball(CX,cy,22,Q.col(m.c),m.c,{sz:17});
  m.t.forEach((e,i)=>Q.ball(apos[i][0],apos[i][1],20,Q.col(e),e,{sz:16}));
  /* electrons */
  const seg=Math.min(Math.floor(P),3),u=ease(P-seg);
  G.all.forEach((p,j)=>{for(let k=0;k<2;k++){
    const at=s=>{if(s===0)return p.s[k];const q=p['p'+s],d=k?6.2:-6.2;return {x:q.x+d*Math.cos(q.a),y:q.y+d*Math.sin(q.a)};};
    const a=at(seg),b=at(seg+1),dl=clamp(u*1.5-.5*(j/G.all.length),0,1),e=P>=4?at(4):{x:lerp(a.x,b.x,dl),y:lerp(a.y,b.y,dl)};
    Q.el(e.x,e.y,cEl(p.s[k].w),5);}});
  if(G.gone&&P<1){const x=lerp(G.gone.x,64,ease(P*2)),y=lerp(G.gone.y,42,ease(P*2));Q.el(x,y,col.muted,5,1-ease(P*2-.6)*.9);Q.txt('−1 e⁻',92,42,{al:'left',sz:13,c:col.muted,a:1-ease(P*2-1)});}
  if(m.q<0&&P<1)Q.txt('+'+(-m.q)+' e⁻',54+(-m.q)*20,40,{al:'left',sz:14,b:1,c:COL.q,a:1-k1});
  if(P>.6){const left=P<1.5?G.out.length+G.cen.length:P<2.5?G.cen.length:0;Q.txt(t('w_pool')+' '+(left?2*left:t('w_none')),16,H-52,{al:'left',sz:13,c:col.muted,a:ease((P-.6)/.4)*(1-ease((P-3)/.5))});}
  if(P>4){const a=ease(P-4),v=cfC(m,G.o);fcTag(CX+(m.E||m.n>3?24:18),cy-28,v,a);m.t.forEach((e,i)=>{const an=F.A[i],od=G.o[i],w=(an+(od===1?45:od===2?0:90))*RAD;fcTag(apos[i][0]+37*Math.cos(w),apos[i][1]+37*Math.sin(w),cfT(e,od),a);});
    if(m.q)bracket(CX-178,28,CX+178,H-70,m.q,a);}
  Q.txt(m.f,W-18,H-22,{al:'right',sz:22,b:1,a:P>.5&&P<2.6&&G.all.length>9?.0:1});
}
/* ---- geometria 3D: direccions dels àtoms i dels parells solitaris ---- */
function dirs(m){
  const X=[],E=[],s=Math.sin,c=Math.cos,a=(m.a||0)*RAD,k=m.n+','+m.E,pol=(p,f)=>[s(p)*c(f),s(p)*s(f),c(p)];
  const down=ang=>PI-Math.asin(Math.sqrt((1-c(ang))/1.5));
  if(k==='2,0')X.push([-1,0,0],[1,0,0]);
  else if(k==='3,0'){if(m.id==='ch2o')X.push([0,0,1],[-s(a/2),0,-c(a/2)],[s(a/2),0,-c(a/2)]);else X.push([0,0,1],[-s(PI/3),0,-.5],[s(PI/3),0,-.5]);}
  else if(k==='2,1'){X.push([-s(a/2),0,-c(a/2)],[s(a/2),0,-c(a/2)]);E.push([0,0,1]);}
  else if(k==='4,0'){const p=down(a);X.push([0,0,1]);[0,1,2].forEach(i=>X.push(pol(p,i*TAU/3+.5)));}
  else if(k==='3,1'){const p=down(a);[0,1,2].forEach(i=>X.push(pol(p,i*TAU/3+.5)));E.push([0,0,1]);}
  else if(k==='2,2'){X.push([-s(a/2),0,-c(a/2)],[s(a/2),0,-c(a/2)]);E.push([0,s(57*RAD),c(57*RAD)],[0,-s(57*RAD),c(57*RAD)]);}
  else if(k==='5,0'){X.push([0,0,1],[0,0,-1]);[0,1,2].forEach(i=>X.push(pol(PI/2,i*TAU/3+.5)));}
  else if(k==='4,1'){X.push(pol(3.5*RAD,0),pol(176.5*RAD,0),pol(PI/2,PI-51*RAD),pol(PI/2,PI+51*RAD));E.push([1,0,0]);}
  else if(k==='3,2'){const q=87.5*RAD;X.push([-c(q),0,s(q)],[-c(q),0,-s(q)],[-1,0,0]);E.push([.5,s(PI/3),0],[.5,-s(PI/3),0]);}
  else if(k==='2,3'){X.push([0,0,1],[0,0,-1]);[0,1,2].forEach(i=>E.push(pol(PI/2,i*TAU/3+.5)));}
  else if(k==='6,0')X.push([0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]);
  else if(k==='5,1'){X.push([0,0,1]);[0,1,2,3].forEach(i=>X.push(pol(85*RAD,i*PI/2+.4)));E.push([0,0,-1]);}
  else if(k==='4,2'){[0,1,2,3].forEach(i=>X.push(pol(PI/2,i*PI/2+.4)));E.push([0,0,1],[0,0,-1]);}
  return {X,E};
}
const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
/* al principi els dominis estan apinyats al voltant d'un eix i la repulsió els obri */
const AX=(v=>{const n=len(v);return v.map(x=>x/n);})([.35,-.5,.8]);
function bunch(d,k){const co=clamp(dot(d,AX),-1,1),th=Math.acos(co);let e=add(d,AX,-co);const n=len(e);if(n<1e-6)return d;e=e.map(x=>x/n);const q=th*k;return add(AX.map(x=>x*Math.cos(q)),e,Math.sin(q));}
const spring=u=>u<=0?0:u>=1?1:1-Math.exp(-5*u)*Math.cos(9*u)*(1-u);
const polSum=m=>{const D=dirs(m);return m.t.reduce((s,e,i)=>add(s,D.X[i],EL[e].en-EL[m.c].en),[0,0,0]);};
const isPol=m=>len(polSum(m))>.05;
function lobe(L,pr,d,hex,a,r1,w){const A=pr([0,0,0]),B=pr(d.map(x=>x*r1));L.push({z:B[2],f:()=>{const c=K.ctx,R=w*B[3],dx=B[0]-A[0],dy=B[1]-A[1],D=Math.hypot(dx,dy),g=Math.atan2(dy,dx);c.save();c.globalAlpha*=a;
  c.beginPath();if(D>R*1.05){const t0=Math.acos(R/D);c.moveTo(A[0],A[1]);c.arc(B[0],B[1],R,g+PI+t0,g+PI-t0+TAU);c.closePath();}else c.arc(B[0],B[1],R,0,TAU);
  const G=c.createRadialGradient(B[0]-R*.3,B[1]-R*.35,R*.1,B[0],B[1],R*1.3),q=Q.rgb(hex).join(',');G.addColorStop(0,'rgba('+q+',.22)');G.addColorStop(1,'rgba('+q+',.62)');c.fillStyle=G;c.fill();c.strokeStyle='rgba('+q+',.9)';c.lineWidth=1.3;c.stroke();c.restore();}});}
/* dibuixa una molècula en 3D. o: {k obertura, bal opacitat dels globus d'enllaç, lp opacitat dels parells solitaris, at opacitat dels àtoms} */
function mol3(m,pr,sc,o){
  const D=dirs(m),L=[],col=C(),c=K.ctx,X=D.X.map(d=>bunch(d,o.k)),E=D.E.map(d=>bunch(d,o.k)),BL=1.42;
  const O=pr([0,0,0]);L.push({z:O[2],f:()=>Q.ball(O[0],O[1],.4*sc*O[3],Q.col(m.c),o.lab?m.c:null,{sz:.34*sc})});
  X.forEach((d,i)=>{const p=pr(d.map(x=>x*BL)),e=m.t[i],q=pr(d.map(x=>x*.36)),w=pr(d.map(x=>x*(BL-(e==='H'?.2:.27)))),R=(e==='H'?.27:.35)*sc*p[3],od=(ST.o&&m===M()?ST.o:m.o)[i];
    L.push({z:(p[2]*.52),f:()=>{const dx=p[0]-q[0],dy=p[1]-q[1],n=Math.hypot(dx,dy)||1;for(let k=0;k<od;k++){const of=(k-(od-1)/2)*sc*.13;c.save();Q.line(q[0]-dy/n*of,q[1]+dx/n*of,w[0]-dy/n*of,w[1]+dx/n*of,col.muted,Math.max(2,sc*(od>1?.06:.09)));c.restore();}}});
    L.push({z:p[2],f:()=>Q.ball(p[0],p[1],R,Q.col(e),o.lab?e:null,{sz:R*.85})});
    if(o.bal>0)lobe(L,pr,d,COL.a,o.bal,.86,.4*sc);});
  if(o.lp>0)E.forEach(d=>{lobe(L,pr,d,COL.b,o.lp,.82,.42*sc);const q=pr(d.map(x=>x*.9));L.push({z:q[2]-.01,f:()=>{[-1,1].forEach(s=>Q.el(q[0]+s*.1*sc,q[1],COL.b,Math.max(2,.065*sc),o.lp));}});});
  L.sort((a,b)=>b.z-a.z).forEach(x=>x.f());
  return {X,E,BL};
}
function drawV3(){
  const c=K.ctx,col=C(),m=M(),sc=m.d>4?92:100,k=.45+.55*spring(P),pr=Q.proj(ST.yaw,ST.pitch,W/2,H/2-2,sc);
  const bal=.95*(1-ease((P-1)/.7)),lp=P<2?1:1-.6*ease(P-2);
  const R=mol3(m,pr,sc,{k,bal,lp,lab:true});
  if(P>1.3){const a=ease((P-1.3)/.6)*(1-.75*ease(P-2));m.arc.forEach(([i,j,s])=>{const u=R.X[i],v=R.X[j],r=.78;let th=Math.acos(clamp(dot(u,v),-1,1)),w=add(v,u,-dot(u,v));let n=len(w);if(n<1e-3){w=[0,0,1];if(Math.abs(dot(w,u))>.9)w=[1,0,0];n=1;}w=w.map(x=>x/n);
      c.save();c.globalAlpha=a;c.beginPath();for(let q=0;q<=24;q++){const t0=th*q/24,p=pr(add(u.map(x=>x*Math.cos(t0)*r),w,Math.sin(t0)*r));c[q?'lineTo':'moveTo'](p[0],p[1]);}c.strokeStyle=col.ok;c.lineWidth=2.6;c.stroke();c.restore();
      const t1=th/2,p=pr(add(u.map(x=>x*Math.cos(t1)*(r+.3)),w,Math.sin(t1)*(r+.3)));Q.txt(s,p[0],p[1],{b:1,sz:15,c:col.ok,a});});}
  if(P>2.05){const a=ease((P-2.05)/.6);
    m.t.forEach((e,i)=>{const dE=EL[e].en-EL[m.c].en;if(Math.abs(dE)<.1)return;const d=R.X[i],p=pr(d.map(x=>x*.42)),q=pr(d.map(x=>x*1.12)),dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy);if(n<14)return;const ox=-dy/n*19,oy=dx/n*19,f=dE>0?[p,q]:[q,p];Q.arrow(f[0][0]+ox,f[0][1]+oy,f[1][0]+ox,f[1][1]+oy,col.pa,2+Math.min(2.4,Math.abs(dE)*1.6),a);});
    Q.arrow(W-34,24,W-12,24,col.pa,3,a);Q.txt(t('w_dip'),W-42,24,{sz:13,a,al:'right'});
    const S=polSum(m),n=len(S),b=ease((P-2.5)/.5);
    if(n>.05){const l=clamp(.9+n*.42,1,1.75),u=S.map(x=>x/n),p=pr(u.map(x=>-x*l*.5)),q=pr(u.map(x=>x*l*.62));Q.arrow(p[0],p[1],lerp(p[0],q[0],b),lerp(p[1],q[1],b),col.pb,7,b);Q.arrow(W-34,48,W-12,48,col.pb,5,b);Q.txt(t('w_res'),W-42,48,{b:1,sz:13.5,c:col.pb,a:b,al:'right'});}
    else Q.txt(t('w_zero'),W-12,48,{b:1,sz:13.5,c:col.ok,a:b,al:'right'});}
  /* llegenda */
  if(m.E){Q.el(22,24,COL.b,7);Q.txt(t('w_E'),36,24,{al:'left',sz:13});}
  if(bal>.2){Q.el(22,m.E?48:24,COL.a,7,bal);Q.txt(t('w_dom'),36,m.E?48:24,{al:'left',sz:13,a:bal});}
  Q.txt(t('w_hint3'),16,H-18,{al:'left',sz:12,c:col.muted});
  Q.txt(m.f,W-18,H-22,{al:'right',sz:22,b:1});
}
/* ---- fes-la tu ---- */
function tryReset(){const m=M();ST.B={o:m.t.map(()=>1),l:m.t.map(()=>0),E:0};okTry=false;tmsg(null);}
function tmsg(k,p,ok){ST.T=k?{k,p:p||[],ok}:null;paintMsg();}
function paintMsg(){const e=$('#tmsg');e.className='msg'+(ST.T?(ST.T.ok?' good':' bad'):'');e.innerHTML=ST.T?tt(ST.T.k,...ST.T.p):'';}
const usedE=()=>2*(ST.B.o.reduce((a,b)=>a+b,0)+ST.B.l.reduce((a,b)=>a+b,0)+ST.B.E);
const cenE=()=>2*(ST.B.o.reduce((a,b)=>a+b,0)+ST.B.E);
function judge(){
  const m=M(),B=ST.B,u=usedE(),sg=(t0,o,l)=>t0.map((e,i)=>e+o[i]+l[i]).sort().join();
  if(B.o.some((o,i)=>m.t[i]==='H'&&(o!==1||B.l[i]!==0)))return ['t_h',[]];
  if(u!==m.V)return [u<m.V?'t_less':'t_more',[u,m.V]];
  const bad=m.t.findIndex((e,i)=>e!=='H'&&2*B.o[i]+2*B.l[i]!==8);if(bad>=0)return ['t_oct',[m.t[bad]]];
  if(sg(m.t,B.o,B.l)===sg(m.t,m.o,m.t.map((e,i)=>lpT(e,m.o[i])))&&B.E===m.E)return ['t_ok',[m.f],true];
  if(m.id==='so2'&&B.E===1&&B.o.every(o=>o===2))return ['t_alt',[],true];
  if(cenE()<8&&!m.def)return ['t_cen',[m.c,cenE()]];
  return ['t_fc',[]];
}
function tstats(){if(!ST.B)return;const m=M(),u=usedE();$('#tstats').innerHTML=[['k_tuse',u+' / '+m.V],['k_tcen',m.c+': '+cenE()],['k_fc',[m.c+' '+sign(cfC(m,ST.B.o,ST.B.E))].concat(m.t.map((e,i)=>e+' '+sign(EL[e].v-2*ST.B.l[i]-ST.B.o[i]))).join(' · ')]].map(s=>'<div class="stat"><span class="k">'+t(s[0])+'</span><span class="v">'+s[1]+'</span></div>').join('');}
function drawTry(){
  const col=C(),m=M(),B=ST.B,E0=Math.max(m.E,m.n===2?2:1),F=flat(m.n,m.n===2?2:m.E),R=m.n>4?112:118,c=K.ctx;HIT=[];
  F.A.forEach((g,i)=>{const a=g*RAD,x=CX+R*Math.cos(a),y=CY+14+R*Math.sin(a);HIT.push({x:CX+R*.5*Math.cos(a),y:CY+14+R*.5*Math.sin(a),r:22,k:'b',i});
    for(let k=0;k<B.o[i];k++){const of=(k-(B.o[i]-1)/2)*12;Q.line(CX+25*Math.cos(a)-of*Math.sin(a),CY+14+25*Math.sin(a)+of*Math.cos(a),CX+(R-23)*Math.cos(a)-of*Math.sin(a),CY+14+(R-23)*Math.sin(a)+of*Math.cos(a),col.ink,3.4);}
    const A=[[],[0],[-52,52],[0,-90,90],[-35,35,-105,105]][B.l[i]];A.forEach(z=>{const w=a+z*RAD,px=x+32*Math.cos(w),py=y+32*Math.sin(w);[-1,1].forEach(s=>Q.el(px-s*6*Math.sin(w),py+s*6*Math.cos(w),COL.a,5));});
    Q.ball(x,y,21,Q.col(m.t[i]),m.t[i],{sz:16});HIT.push({x,y,r:30,k:'t',i});});
  /* parells del central: als buits més grans */
  const gaps=F.A.map(x=>((x%360)+360)%360).sort((a,b)=>a-b),G=[];gaps.forEach((g,i)=>{const n=i+1<gaps.length?gaps[i+1]:gaps[0]+360;G.push([n-g,g]);});G.sort((a,b)=>b[0]-a[0]);
  const ct=G.map(()=>0);for(let j=0;j<B.E;j++){let bi=0,bv=-1;G.forEach((g,i)=>{const v=g[0]/(ct[i]+1);if(v>bv+1e-6){bv=v;bi=i;}});ct[bi]++;}
  G.forEach((g,i)=>{for(let j=1;j<=ct[i];j++){const w=(g[1]+g[0]*j/(ct[i]+1))*RAD,px=CX+34*Math.cos(w),py=CY+14+34*Math.sin(w);[-1,1].forEach(s=>Q.el(px-s*6*Math.sin(w),py+s*6*Math.cos(w),COL.b,5));}});
  Q.ball(CX,CY+14,23,Q.col(m.c),m.c,{sz:17});HIT.push({x:CX,y:CY+14,r:30,k:'c'});
  if(m.q)bracket(CX-178,34,CX+178,H-42,m.q,1);
  Q.txt(t('w_hintt'),16,H-18,{al:'left',sz:12.5,c:col.muted});Q.txt(m.f,W-18,H-22,{al:'right',sz:22,b:1,c:okTry?col.ok:col.ink});
}
function tapTry(p){let b=null,bd=1e9;HIT.forEach(h=>{const d=Math.hypot(h.x-p.x,h.y-p.y);if(d<h.r&&d<bd){bd=d;b=h;}});if(!b)return;const B=ST.B;
  if(b.k==='b')B.o[b.i]=B.o[b.i]%3+1;else if(b.k==='t')B.l[b.i]=(B.l[b.i]+1)%4;else B.E=(B.E+1)%5;okTry=false;tmsg(null);tstats();}
/* ---- taula de formes ---- */
const GAL=[['becl2','2,0',0,0],['bf3','3,0',1,0],['so2','2,1',1,1],['ch4','4,0',2,0],['nh3','3,1',2,1],['h2o','2,2',2,2],['pcl5','5,0',3,0],['sf4','4,1',3,1],['clf3','3,2',3,2],['xef2','2,3',3,3],['sf6','6,0',4,0],['brf5','5,1',4,1],['xef4','4,2',4,2]];
const sub=n=>n===1?'':'₀₁₂₃₄₅₆'[n];
function drawGal(){
  const col=C(),c=K.ctx,cw=W/5,ch=(H-22)/4;HIT=[];
  for(let i=0;i<5;i++){Q.txt((i+2)+' '+t('w_d'),cw*(i+.5),12,{sz:12.5,b:1,c:col.muted});if(i)Q.line(cw*i,4,cw*i,H-4,col.line,1);}
  GAL.forEach(([id,k,x,y])=>{const m=MOL[id],cx=cw*(x+.5),cy=22+ch*(y+.5),s=19.5;HIT.push({x:cx,y:cy,r:48,id});
    mol3(m,Q.proj(ST.yaw+x,.35,cx,cy-11,s,.05),s,{k:1,bal:0,lp:.9,lab:false});
    Q.txt('AX'+sub(m.n)+(m.E?'E'+sub(m.E):'')+' · '+m.f,cx,cy+31,{sz:11.5,b:1});Q.txt(t(GM[k]),cx,cy+44,{sz:10.5,c:col.muted,a:Q.fz>1.25?0:1});});
}
/* ---- textos que depenen de la molècula ---- */
function sh(L,seed){const a=L.slice();let s=seed;for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function dynTexts(){
  const m=M(),seed=Object.keys(MOL).indexOf(m.id)*37+11,set=(k,v)=>{I18N.ca[k]=I18N.es[k]=v;};
  /* l0 */
  const V=m.V,op=(m.q?[V,V+m.q,V+2*m.q]:[V,V-2,V+2]).sort((a,b)=>a-b);op.forEach((v,i)=>set('l0.o'+i,String(v)));
  dyn('l0.q','l0.Q',{f:m.f});
  const cnt={};m.t.forEach(e=>cnt[e]=(cnt[e]||0)+1);
  const sm=EL[m.c].v+' ('+m.c+')'+Object.keys(cnt).map(e=>' + '+(cnt[e]>1?cnt[e]+' · ':'')+EL[e].v+' ('+e+')').join('')+(m.q?(m.q<0?' + ':' − ')+Math.abs(m.q):'');
  dyn('l0.why','l0.W',{s:sm,v:V,p:V/2});
  /* l3 */
  const n3=2*m.n+2*m.E,k3=n3>=8?0:m.def?2:1;dyn('l3.q','l3.Q',{e:m.c,n:n3});dyn('l3.why','l3.W'+k3,{e:m.c,m:8-n3});
  /* v0 */
  const tot=m.o.reduce((a,b)=>a+b,0)+m.E,cand=[tot,m.n,m.d+1,m.d-1].filter((x,i,a)=>x!==m.d&&x>0&&a.indexOf(x)===i).slice(0,2),o0=[m.d].concat(cand).sort((a,b)=>a-b);
  o0.forEach((v,i)=>set('v0.o'+i,String(v)));dyn('v0.q','v0.Q',{f:m.f});dyn('v0.why','v0.W',l=>({n:m.n,a:I18N[l].v_at,m:m.E,l:I18N[l][m.E===1?'w_E':'w_lp'],d:m.d}));
  /* v1 */
  const g=GM[m.n+','+m.E],pool=[GE[m.d]].concat({2:['g_ang','g_lin'],3:['g_tri','g_pir','g_te'],4:['g_tet','g_qp','g_bal'],5:['g_btr','g_pq'],6:['g_oct','g_btr']}[m.n],['g_tet','g_ang']).filter((x,i,a)=>x!==g&&a.indexOf(x)===i).slice(0,2),o1=sh([g].concat(pool),seed);
  o1.forEach((k,i)=>['ca','es'].forEach(l=>I18N[l]['v1.o'+i]=I18N[l][k][0].toUpperCase()+I18N[l][k].slice(1)));dyn('v1.q','v1.Q',{f:m.f});dyn('v1.why',m.E?'v1.W1':'v1.W0',{});
  /* v2 */
  const pl=isPol(m);dyn('v2.q','v2.Q',{f:m.f});dyn('v2.why',pl?'v2.W1':'v2.W0',{});
  const ok={l0:op.indexOf(V),l3:k3,v0:o0.indexOf(m.d),v1:o1.indexOf(g),v2:pl?1:0};
  (SE.steps||[]).forEach(s=>{if(s.ask&&ok[s.id]!==undefined)s.ask.ok=ok[s.id];});
  return ok;
}
function statsFor(i){
  const m=M(),o=ST.o||m.o,nb=m.n,outP=m.t.filter(e=>e!=='H').length*3,el=x=>x+' '+t('v_el');
  if(ST.tab==='lew'){
    if(i===0){const cnt={};m.t.forEach(e=>cnt[e]=(cnt[e]||0)+1);return [['k_val',m.c+': '+EL[m.c].v+Object.keys(cnt).map(e=>' · '+e+': '+(cnt[e]>1?cnt[e]+' × ':'')+EL[e].v).join('')]].concat(m.q?[['k_ch',(Math.abs(m.q)>1?Math.abs(m.q):'')+(m.q>0?'+':'−')]]:[]).concat([['k_tot',SE.ans.l0===undefined?'?':el(m.V)+' = '+m.V/2+' '+t('v_pairs')]]);}
    if(i===1)return [['k_used',nb+' × 2 = '+2*nb],['k_left',m.V+' − '+2*nb+' = '+(m.V-2*nb)]];
    if(i===2)return [['k_put',el(2*outP)],['k_left',(m.V-2*nb)+' − '+2*outP+' = '+(2*m.E)]];
    if(i===3)return [['k_cen',m.c+': '+2*nb+' + '+2*m.E+' = '+(2*nb+2*m.E)]];
    if(i===4){const n3=2*nb+2*m.E,k=(8-n3)/2,n4=2*o.reduce((a,b)=>a+b,0)+2*m.E;
      const nt=n3===8?t('nt_ok'):n3>8?t('nt_exp',{n:n3,e:m.c}):m.def?t('nt_def',{n:n3,e:m.c}):t(k>1?'nt_muls':'nt_mul',{k,p:LANG==='ca'?(k>1?'parells':'parell'):(k>1?'pares':'par')});return [['k_note',nt],['k_cen',m.c+': '+n4]];}
    const L=[m.c+' '+sign(cfC(m,o))].concat(m.t.map((e,j)=>e+' '+sign(cfT(e,o[j])))),z=cfC(m,o)===0&&m.t.every((e,j)=>cfT(e,o[j])===0);
    return [['k_fc',z?t('v_zero'):L.join(' · ')]].concat(m.res?[['k_res',m.res]]:[]);
  }
  const ax='AX<sub>'+m.n+'</sub>'+(m.E?'E'+(m.E>1?'<sub>'+m.E+'</sub>':''):'');
  if(i===0)return SE.ans.v0===undefined?[]:[['k_dom',m.n+' '+t('v_at')+' + '+m.E+' '+t(m.E===1?'v_lone1':'v_lone')+' = '+m.d],['k_axe',ax]];
  if(i===1)return [['k_axe',ax],['k_ge',t(GE[m.d])]];
  if(i===2)return [['k_axe',ax],['k_gm',t(GM[m.n+','+m.E])],['k_ang',m.s]];
  return [['k_gm',t(GM[m.n+','+m.E])],['k_pol',m.q&&!isPol(m)?t('pol_i'):t(isPol(m)?'pol_y':'pol_n')]].concat(m.mu?[['k_mu','≈ '+nf(m.mu,2)+' D']]:!m.q&&!isPol(m)?[['k_mu','0 D']]:[]);
}
let busy=false;
function stats(){if(busy||!SE.steps.length)return;busy=true;SE.steps.forEach((s,i)=>{s.stats=statsFor(i).map(p=>[p[0],String(p[1])]);});stepRender();busy=false;
  /* el total i els dominis es descobrixen en respondre */
  $$('#sask .opt').forEach(b=>b.addEventListener('click',()=>setTimeout(stats,0)));}
function paintCtl(){
  const tb=ST.tab,m=M();cv.classList.toggle('grab',tb==='v3');cv.classList.toggle('click',tb==='try'||tb==='gal');
  $('#stepbox').hidden=tb!=='lew'&&tb!=='v3';$('#trybox').hidden=tb!=='try';$('#galbox').hidden=tb!=='gal';
  $('#resb').hidden=!(tb==='lew'&&m.res&&SE.i>=4);$('#to3').hidden=!(tb==='lew'&&SE.i===5);$('#tol').hidden=tb!=='v3';$('#auto').closest('label').hidden=tb!=='v3'&&tb!=='gal';
  $('#ctrl').hidden=$$('#ctrl>*').every(e=>e.hidden);$('#mol').closest('label').hidden=tb==='gal';$('#mol').closest('label').style.display=tb==='gal'?'none':'';
  $('#fact').innerHTML=t('f_'+ST.mol);$('#fact').hidden=!((tb==='lew'&&SE.i===5)||(tb==='v3'&&SE.i===3));$('#mol').value=ST.mol;
}
function fillSel(){$('#mol').innerHTML=GROUPS.map(g=>'<optgroup label="'+t(g[0])+'">'+g[1].map(k=>'<option value="'+k+'">'+MOL[k].f+'</option>').join('')+'</optgroup>').join('');$('#mol').value=ST.mol;}
function onStep(i){Pt=i;paintCtl();stats();}
function rebuild(){const sp=$('#stepper');sp.innerHTML='';SE.steps.forEach((s,k)=>{const b=document.createElement('button');b.type='button';b.textContent=k+1;b.onclick=()=>stepGo(k);sp.appendChild(b);});}
function load(tab,mol,step){
  ST.tab=tab;if(mol)ST.mol=mol;ST.o=null;buildPairs();
  $$('#tabsw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  if(STEPDEF[tab]){SE.steps=STEPDEF[tab].map(x=>Object.assign({},x,x.ask?{ask:Object.assign({},x.ask)}:{}));SE.ans={};SE.hint={};SE.i=0;rebuild();dynTexts();P=step||0;stepGo(step||0);P=Pt;}
  if(tab==='try'){tryReset();tstats();}
  paintCtl();
}
$$('#tabsw button').forEach(b=>b.onclick=()=>{if(b.dataset.tab!==ST.tab)load(b.dataset.tab);});
$('#mol').onchange=e=>load(ST.tab,e.target.value);
$('#resb').onclick=()=>{const o=(ST.o||M().o).slice();o.unshift(o.pop());ST.o=o;buildPairs();stats();};
$('#to3').onclick=()=>load('v3');$('#tol').onclick=()=>load('lew',null,5);
$('#tchk').onclick=()=>{const r=judge();okTry=!!r[2];tmsg(r[0],r[1],r[2]);};
$('#tclr').onclick=()=>{tryReset();tstats();};
$('#trnd').onclick=()=>{const k=Object.keys(MOL).filter(x=>x!==ST.mol);load('try',k[Math.floor(Math.random()*k.length)]);};
$('#tsol').onclick=()=>load('lew',null,0);
cv.addEventListener('pointerdown',e=>{const p=K.pt(e);if(ST.tab==='try'){tapTry(p);return;}
  if(ST.tab==='gal'){let b=null,bd=1e9;HIT.forEach(h=>{const d=Math.hypot(h.x-p.x,h.y-p.y);if(d<h.r&&d<bd){bd=d;b=h;}});if(b)load('v3',b.id,2);return;}
  if(ST.tab==='v3'){drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);}});
cv.addEventListener('pointermove',e=>{if(!drag)return;ST.yaw+=(e.clientX-drag[0])*.012;ST.pitch=clamp(ST.pitch+(e.clientY-drag[1])*.01,-1.3,1.3);drag=[e.clientX,e.clientY];});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{drag=null;}));
/* ---- bucle ---- */
function draw(){if(!K)return;Q.c=K.ctx;const w=cv.getBoundingClientRect().width;Q.fz=w?clamp(W/w*.78,1,1.4):1;COL={a:hexOf(css('--pa')),b:hexOf(css('--pb')),q:hexOf(css('--ok'))};K.ctx.clearRect(0,0,W,H);
  if(ST.tab==='lew')drawLewis();else if(ST.tab==='v3')drawV3();else if(ST.tab==='try')drawTry();else drawGal();}
let last=0;
function tick(dt){if(!REDUCE)T+=dt;if(P!==Pt){if(REDUCE)P=Pt;else{const v=dt/(ST.tab==='lew'?1.5:1.9)*Math.max(1,Math.abs(Pt-P));P=P<Pt?Math.min(Pt,P+v):Math.max(Pt,P-2*v);}}
  if((ST.tab==='v3'||ST.tab==='gal')&&$('#auto').checked&&!drag&&!REDUCE)ST.yaw+=dt*.5;}
function frame(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;tick(dt);draw();requestAnimationFrame(frame);}
function ld(tab,mol,step){load(tab,mol,step);RZ.show(cv);}
App.hooks.push(()=>{fillSel();if(!SE.steps.length)return;dynTexts();paintCtl();if(ST.tab==='try'){tstats();paintMsg();}stats();});
/* ===== Raona-ho ===== */
const isN=x=>Number.isInteger(x)&&x>=0,near=(a,b,e)=>Math.abs(a-b)<=e,APO=['2,0','3,0','4,0','5,0','6,0','2,3','4,2'];
const byAXE=(n,E)=>({'2,0':'co2','3,0':'bf3','4,0':'ccl4','5,0':'pcl5','6,0':'sf6','2,1':'so2','3,1':'nh3','2,2':'h2o','4,1':'sf4','3,2':'clf3','2,3':'xef2','5,1':'brf5','4,2':'xef4'})[n+','+E];
const D1=['co2','h2o','ccl4'],D3=['h2o','ccl4','nh3'];
RZ.init({
 sim:()=>{},
 M:[
  {id:'m1',f:[{l:'m1.l0'}],sim:()=>ld('lew','co3',0),ok:()=>({k:'m1_ok'}),chk:([v])=>v===24?null:v===22?{k:'m1_n'}:v===20?{k:'m1_s'}:{k:'m1_f',p:[nf(v)]}},
  {id:'m2',f:[{l:'m2.l0'},{l:'m2.l1'}],sim:()=>ld('gal'),ok:()=>({k:'m2_ok'}),chk:([n,e])=>(!isN(n)||!isN(e))?{k:'rng'}:n+e!==5?{k:'m2_d',p:[n,e]}:n!==2?{k:'m2_f',p:[n,e]}:null},
  {id:'m3',f:[{l:'m3.l0'},{l:'m3.l1'}],sim:()=>ld('lew','so2',4),ok:()=>({k:'m3_ok'}),chk:([s,o])=>s!==1?{k:'m3_s',p:[nf(s)]}:o!==-1?{k:'m3_o',p:[nf(o)]}:null},
  {id:'m4',f:[{l:'m4.l0',u:'°'}],sim:()=>ld('gal'),ok:()=>({k:'m4_ok'}),chk:([a])=>near(a,104.5,.5)||near(a,100.3,.5)?null:{k:'m4_f',p:[nf(a)]}}
 ],
 S:[
  {id:'s1',ans:'D',f:[{l:'s1.l0'},{l:'s1.l1'}],sim:()=>ld('v3','co2',3),cxsim:([n,e])=>ld('v3',byAXE(n,e),3),cxok:([n,e])=>({k:'s1_cx',p:[n,e]}),
   cx:([n,e])=>(!isN(n)||!isN(e))?{k:'rng'}:!GM[n+','+e]?{k:'s1_n',p:[n,e]}:APO.includes(n+','+e)?null:{k:'s1_f',p:[n,e]}},
  {id:'s2',ans:'D',f:[{l:'s2.l0'},{l:'s2.l1'}],sim:()=>ld('v3','nh3',3),cxsim:([n,e])=>ld('v3',byAXE(n,e),3),cxok:([n,e])=>({k:'s1_cx',p:[n,e]}),
   cx:([n,e])=>(!isN(n)||!isN(e))?{k:'rng'}:!GM[n+','+e]?{k:'s1_n',p:[n,e]}:e===0?{k:'s2_z',p:[n]}:APO.includes(n+','+e)?null:{k:'s1_f',p:[n,e]}},
  {id:'s3',ans:'M',sim:()=>ld('v3','co2',1)},
  {id:'s4',ans:'S',sim:()=>ld('lew','ch4',2)},
  {id:'s5',ans:'S',sim:()=>ld('v3','bf3',2)}
 ],
 E:[
  {id:'e1',who:1,sim:()=>ld('v3','h2o',2)},
  {id:'e2',who:1,sim:()=>ld('lew','nh4',0)},
  {id:'e3',who:1,sim:()=>ld('v3','ccl4',3)}
 ],
 D:[
  {id:'d1',chips:{vals:[0,1,2],fmt:x=>MOL[D1[x]].f},f:[{l:'d1.l0'}],sim:([p])=>ld('v3',D1[p===undefined||p===null?1:p],3),ok:()=>({k:'d1_ok'}),chk:([p,n])=>p!==1?{k:'d1_p',p:[MOL[D1[p]].f]}:n!==2?{k:'d1_n'}:null},
  {id:'d2',f:[{l:'d2.l0'},{l:'d2.l1',u:'°'}],sim:()=>ld('v3','nh4',2),ok:()=>({k:'d2_ok'}),chk:([n,a])=>n!==0?{k:'d2_e'}:!near(a,109.5,.51)?{k:'d2_a'}:null},
  {id:'d3',chips:{vals:[0,1,2],fmt:x=>MOL[D3[x]].f},f:[{l:'d3.l0'}],sim:([p])=>ld('v3',D3[p===undefined||p===null?1:p],3),ok:()=>({k:'d3_ok'}),chk:([p,n])=>p!==1?{k:'d3_p',p:[MOL[D3[p]].f]}:n!==4?{k:'d3_n'}:null}
 ]
});
const QDATA=[{id:'r1',lvl:'all',type:'num',num:8,tol:0,u:1},{id:'r2',lvl:'all',type:'mc',n:3,ans:1},{id:'r3',lvl:'all',type:'mc',n:3,ans:0},{id:'r4',lvl:'all',type:'mc',n:3,ans:1},{id:'r5',lvl:'all',type:'mc',n:3,ans:2},{id:'r6',lvl:'all',type:'mc',n:3,ans:0}];
initQuiz(QDATA);
SE.steps=STEPDEF.lew;dynTexts();
initLang();applyLang();
K=makeCanvas(cv,W,H);
SE.steps=[];stepsInit(STEPDEF.lew.map(x=>Object.assign({},x)),onStep);
load('lew','h2o');
requestAnimationFrame(frame);
