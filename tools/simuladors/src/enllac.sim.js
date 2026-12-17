/* ===== Enllaç químic: covalent, iònic i metàl·lic ===== */
const cv=$('#cv'),W=588,H=420,PI=Math.PI;
const EL=Q.EL;
const SUP={1:'⁺',2:'²⁺',3:'³⁺','-1':'⁻','-2':'²⁻'};
const ion=(e,q)=>e+SUP[q];
/* molècules del mode «Compartir»: atoms [símbol, x, y] en unitats de distància d'enllaç; bonds [a, b, ordre, pm, kJ/mol] */
const MOL={
 cl2:{f:'Cl₂',at:[['Cl',-.5,0],['Cl',.5,0]],bo:[[0,1,1,199,243]]},
 o2:{f:'O₂',at:[['O',-.5,0],['O',.5,0]],bo:[[0,1,2,121,498]]},
 n2:{f:'N₂',at:[['N',-.5,0],['N',.5,0]],bo:[[0,1,3,110,945]]},
 hcl:{f:'HCl',at:[['H',-.5,0],['Cl',.5,0]],bo:[[0,1,1,127,432]]},
 h2o:{f:'H₂O',at:[['O',0,-.28],['H',-.79,.33],['H',.79,.33]],bo:[[0,1,1,96,463],[0,2,1,96,463]]},
 co2:{f:'CO₂',at:[['C',0,0],['O',-1,0],['O',1,0]],bo:[[0,1,2,116,799],[0,2,2,116,799]]},
 ch4:{f:'CH₄',at:[['C',0,0],['H',0,-1],['H',1,0],['H',0,1],['H',-1,0]],bo:[[0,1,1,109,413],[0,2,1,109,413],[0,3,1,109,413],[0,4,1,109,413]]}
};
/* compostos iònics: radis en pm [àtom, ió]; tipus de xarxa i coordinació */
const ION={
 nacl:{f:'NaCl',m:'Na',x:'Cl',qm:1,qx:-1,row:['m','x'],r:{m:[186,102],x:[99,181]},net:'rs',co:[6,6],mp:801},
 mgo:{f:'MgO',m:'Mg',x:'O',qm:2,qx:-2,row:['m','x'],r:{m:[160,72],x:[66,140]},net:'rs',co:[6,6],mp:2852},
 caf2:{f:'CaF₂',m:'Ca',x:'F',qm:2,qx:-1,row:['x','m','x'],r:{m:[197,100],x:[64,133]},net:'fl',co:[8,4],mp:1418},
 na2o:{f:'Na₂O',m:'Na',x:'O',qm:1,qx:-2,row:['m','x','m'],r:{m:[186,102],x:[66,140]},net:'af',co:[4,8],mp:1132}
};
const MET={na:{e:'Na',v:1,mp:98,s:21},mg:{e:'Mg',v:2,mp:650,s:22.6},al:{e:'Al',v:3,mp:660,s:37.7},cu:{e:'Cu',v:1,mp:1085,s:59.6}};
const PAIRS=[['H','H'],['C','H'],['H','Cl'],['O','H'],['H','F'],['Si','O'],['Al','Cl'],['Na','Cl'],['Cs','F'],['Cu','Zn'],['Na','Na']];
const PTS=[['Cs','Cs','Cs'],['Na','Na','Na'],['Cu','Zn','Cu–Zn'],['Si','Si','Si'],['C','C','C'],['Cl','Cl','Cl₂'],['F','F','F₂'],['H','Cl','HCl'],['H','O','H₂O'],['H','F','HF'],['Si','O','SiO₂'],['Al','Cl','AlCl₃'],['Mg','O','MgO'],['Na','Cl','NaCl'],['Cs','F','CsF']];
const STEPDEF={
 h2:[{id:'h0',ask:{n:3,ok:1}},{id:'h1',think:true},{id:'h2',ask:{n:3,ok:1}},{id:'h3',think:true}],
 sh:[{id:'g0',ask:{n:3,ok:0}},{id:'g1'},{id:'g2',think:true},{id:'g3',think:true}],
 net:[{id:'x0',ask:{n:3,ok:1}},{id:'x1',ask:{n:3,ok:1}},{id:'x2',think:true},{id:'x3',think:true}],
 ion:[{id:'i0',ask:{n:3,ok:0}},{id:'i1',think:true},{id:'i2',ask:{n:3,ok:1}},{id:'i3',ask:{n:3,ok:1}},{id:'i4',think:true}],
 met:[{id:'k0',ask:{n:3,ok:1}},{id:'k1',ask:{n:3,ok:0}},{id:'k2',ask:{n:3,ok:1},think:true},{id:'k3',think:true}],
 tri:[{id:'z0',think:true},{id:'z1',ask:{n:3,ok:1}}]
};
const ST={tab:'cov',cov:'h2',mol:'o2',ion:'nacl',met:'na',A:'H',B:'Cl',phase:'sol',d:350,yaw:.5};
let P=0,Pt=0,K=null,T=0,dTarget=null;
const fT=x=>LANG==='ca'&&x>999?Math.floor(x/1000)+' '+String(x%1000).padStart(3,'0'):String(x);
const key=()=>ST.tab==='cov'?ST.cov:ST.tab;
const D0=[350,150,74,45];
/* potencial de Morse ajustat a l'H₂: 436 kJ/mol i 74 pm */
const Em=d=>{const u=1-Math.exp(-.0194*(d-74));return 436*(u*u-1);};
/* ---- controls ---- */
const ctrl=$('#ctrl'),exr=$('#exrow');
const sD=slider(ctrl,{id:'sd',key:'l_d',min:36,max:400,step:1,val:350,fmtv:v=>v+' pm',on:v=>{ST.d=v;dTarget=null;stats();}});
const phb=document.createElement('div');phb.className='seg';
phb.innerHTML=['sol','liq','aq'].map(k=>'<button type="button" data-ph="'+k+'" data-i18n="b_'+k+'"></button>').join('');ctrl.appendChild(phb);
$$('button',phb).forEach(b=>b.onclick=()=>{ST.phase=b.dataset.ph;paintCtl();stats();});
const pk=document.createElement('div');pk.className='exrow';
pk.innerHTML=['A','B'].map(k=>'<label class="pick"><span data-i18n="l_'+k+'"></span><select id="se'+k+'">'+Object.keys(EL).filter(e=>e!=='Xe').sort((a,b)=>EL[a].en-EL[b].en).map(e=>'<option value="'+e+'">'+e+' ('+EL[e].en.toFixed(2).replace('.',',')+')</option>').join('')+'</select></label>').join('');
ctrl.appendChild(pk);
['A','B'].forEach(k=>{$('#se'+k).onchange=e=>{ST[k]=e.target.value;paintEx();stats();};});
function paintCtl(){
  const k=key();sD.el.hidden=k!=='h2';phb.hidden=!(k==='ion'&&SE.i===4);pk.hidden=k!=='tri';
  ctrl.hidden=sD.el.hidden&&phb.hidden&&pk.hidden;ctrl.style.display=ctrl.hidden?'none':'';
  phb.style.display=phb.hidden?'none':'';pk.style.display=pk.hidden?'none':'';
  $$('button',phb).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ph===ST.phase)));
  $('#seA').value=ST.A;$('#seB').value=ST.B;
  cv.classList.toggle('grab',(k==='net'&&SE.i>1)||(k==='ion'&&SE.i===2));
}
function paintEx(){
  const k=key();let L=[];
  if(k==='sh')L=Object.keys(MOL).map(m=>[MOL[m].f,ST.mol===m,()=>{ST.mol=m;restart();}]);
  if(k==='ion')L=Object.keys(ION).map(m=>[ION[m].f,ST.ion===m,()=>{ST.ion=m;restart();}]);
  if(k==='met')L=Object.keys(MET).map(m=>[MET[m].e,ST.met===m,()=>{ST.met=m;mkSea();restart();}]);
  if(k==='tri')L=PAIRS.map(p=>[p.join('–'),(p[0]===ST.A&&p[1]===ST.B)||(p[0]===ST.B&&p[1]===ST.A),()=>{ST.A=p[0];ST.B=p[1];paintEx();paintCtl();stats();}]);
  exr.innerHTML='';exr.style.display=L.length?'':'none';if(!L.length)return;
  const s=document.createElement('span');s.className='lbl';s.textContent=t('ex');exr.appendChild(s);
  L.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=x[0];b.setAttribute('aria-pressed',String(x[1]));b.onclick=x[2];exr.appendChild(b);});
}
/* ---- textos que depenen del cas ---- */
function dynTexts(){
  const m=MOL[ST.mol],b=m.bo[0],a=m.at[b[0]][0],c=m.at[b[1]][0];
  dyn('g0.q','g0.Q',{a,b:c,f:m.f});
  const ref=EL[a].v<8&&a!=='H'?a:c;
  dyn('g0.why','g0.W',l=>({a:ref,b:ref===a?c:a,f:m.f,va:EL[ref].v,o:b[2],par:l==='ca'?(b[2]>1?'parells':'parell'):(b[2]>1?'pares':'par')}));
  const i=ION[ST.ion];dyn('i0.q','i0.Q',{m:i.m});
  dyn('i0.why','i0.W',l=>({m:i.m,v:i.qm,el:l==='ca'?(i.qm>1?'electrons':'electró'):(i.qm>1?'electrones':'electrón')}));
  SE.steps.forEach(s=>{if(s.id==='g0')s.ask.ok=b[2]-1;if(s.id==='i0')s.ask.ok=i.qm-1;});
}
const icP=d=>1-Math.exp(-d*d/4);
function bondType(A,B){const d=Math.abs(EL[A].en-EL[B].en),mA=EL[A].m,mB=EL[B].m;
  if(mA&&mB)return 'ty_met';if((mA||mB)&&d>=1.7)return 'ty_ion';if(mA||mB)return 'ty_mid';return d<.4?'ty_apo':'ty_pol';}
const ORD=['','v_simple','v_double','v_triple'];
function statsFor(i){
  const k=key();
  if(k==='h2')return [['k_d',Math.round(ST.d)+' pm'],['k_E',nf(Em(ST.d),0).replace('-','−')+' kJ/mol · '+t(Math.abs(ST.d-74)<3?'w_eq':ST.d>74?'w_att':'w_rep')]];
  if(k==='sh'){const m=MOL[ST.mol],b=m.bo[0],un=[...new Set(m.at.map(a=>a[0]))],full=e=>e==='H'?2:8;
    if(i===0)return [['k_val',un.map(e=>e+': '+EL[e].v).join(' · ')],['k_need',un.map(e=>e+': '+(full(e)-EL[e].v)).join(' · ')]];
    if(i===1)return [['k_pairs',m.bo.map(q=>m.at[q[0]][0]+'–'+m.at[q[1]][0]+': '+q[2]).slice(0,m.bo.length>2?1:2).join(' · ')+(m.bo.length>2?' (×'+m.bo.length+')':'')]];
    if(i===2)return [['k_oct',un.map(e=>{const ai=m.at.findIndex(a=>a[0]===e),s=m.bo.filter(q=>q[0]===ai||q[1]===ai).reduce((x,q)=>x+q[2],0);return e+': '+(EL[e].v-s)+' + '+2*s+' = '+(EL[e].v+s);}).join(' · ')]];
    return [['k_type',m.at[b[0]][0]+'–'+m.at[b[1]][0]+': '+t(ORD[b[2]])],['k_len','≈ '+b[3]+' pm'],['k_En','≈ '+b[4]+' kJ/mol']];}
  if(k==='net'){
    if(i===0)return [['k_in',t('v_ohcov')],['k_net',t('v_water')]];
    if(i===1)return [['k_mp','0 °C (H₂O)'],['k_in',t('v_ohcov')]];
    if(i===2)return [['k_str',t('v_dia')],['k_net',t('v_none')],['k_mp',t('v_sub')],['k_cond',t('v_no')]];
    return [['k_str',t('v_gra')],['k_lay',t('v_weak')],['k_cond',t('v_gcond')]];}
  if(k==='ion'){const o=ION[ST.ion];
    if(i===0)return [['k_val',o.m+': '+EL[o.m].v+' · '+o.x+': '+EL[o.x].v],['k_den',nf(EL[o.x].en-EL[o.m].en,2)]];
    if(i===1)return [['k_conf',o.m+' → '+ion(o.m,o.qm)+' + '+(o.qm>1?o.qm:'')+' e⁻<br>'+o.x+' + '+(o.qx<-1?-o.qx:'')+' e⁻ → '+ion(o.x,o.qx)],['k_rad',o.m+' '+o.r.m[0]+' → '+ion(o.m,o.qm)+' '+o.r.m[1]+'<br>'+o.x+' '+o.r.x[0]+' → '+ion(o.x,o.qx)+' '+o.r.x[1]]];
    if(i===2)return [['k_form',o.f],['k_coord',ion(o.m,o.qm)+': '+o.co[0]+' · '+ion(o.x,o.qx)+': '+o.co[1]],['k_mp',fT(o.mp)+' °C']];
    if(i===3)return [];
    return [['k_cond',t(ST.phase==='sol'?'v_nosol':'v_yesaq')],['k_mp',o.f+': '+fT(o.mp)+' °C']];}
  if(k==='met'){const m=MET[ST.met];
    if(i===0)return [['k_val',m.e+': '+m.v]];
    if(i===1)return [['k_conf',m.e+' → '+ion(m.e,m.v)+' + '+(m.v>1?m.v:'')+' e⁻'],['k_mp',fT(m.mp)+' °C']];
    if(i===2)return [['k_sig',nf(m.s,1)+' MS/m'],['k_cond',t('v_yes')]];
    return [['k_mp',fT(m.mp)+' °C']];}
  const a=EL[ST.A].en,b=EL[ST.B].en,d=Math.abs(a-b);
  return [['k_en',ST.A+' '+a.toFixed(2).replace('.',',')+' · '+ST.B+' '+b.toFixed(2).replace('.',',')],['k_den',d.toFixed(2).replace('.',',')],[ 'k_ic',EL[ST.A].m&&EL[ST.B].m?'—':'1 − e<sup>−ΔEN²/4</sup> ≈ '+nf(100*icP(d),0)+' %'],['k_type',t(bondType(ST.A,ST.B))]].concat(i===1?[['k_mean',nf((a+b)/2,2)]]:[]);
}
function stats(){if(!SE.steps.length)return;SE.steps.forEach((s,i)=>{s.stats=statsFor(i).map(p=>[p[0],String(p[1])]);});stepRender();}
/* ---- dibuix ---- */
const eP=(a,b)=>ease((P-a)/(b-a));
const pa=()=>hexOf(css('--pa')),pb=()=>hexOf(css('--pb'));
let COL={};
/* 1. corba d'energia de l'H₂ */
function drawH2(){
  const c=K.ctx,col=C(),d=ST.d,s=1,y=94,xa=W/2-d*s/2,xb=W/2+d*s/2,a0=52.9*s,R=d/52.9,S=Math.exp(-R)*(1+R+R*R/3);
  Q.cloud(0,0,W,188,4,[xa,y],[xb,y],1,1,a0,S,COL.a,2.1);
  [xa,xb].forEach(x=>{Q.ball(x,y,10,'#d8453f','+',{sz:15});});
  const f=d>77?1:d<71?-1:0;
  if(f&&d<330){const L=f>0?clamp(46*Math.exp(-(d-110)*(d-110)/9000)+12,12,50):clamp((74-d)*1.5+14,14,60);
    [[xa,1],[xb,-1]].forEach(q=>Q.arrow(q[0]-(f>0?0:0),y+30,q[0]+q[1]*f*L,y+30,f>0?col.ok:col.pb,3.5));}
  Q.txt(d>330?t('w_far'):t(f>0?'w_att':f<0?'w_rep':'w_eq'),W/2,y+56,{c:f>0?col.ok:f<0?col.pb:col.ink,sz:14,b:1});
  Q.line(xa,y-56,xb,y-56,col.muted,1.2,[4,4]);Q.txt(Math.round(d)+' pm',W/2,y-66,{sz:13});
  /* gràfica */
  const x0=70,x1=W-24,yt=204,yb=H-30,X=v=>x0+(x1-x0)*v/400,Y=e=>yt+(yb-yt)*(260-e)/(260+480);
  c.save();c.beginPath();c.rect(0,196,W,H-196);c.fillStyle=col.panel;c.fill();c.restore();
  Q.line(x0,yt,x0,yb,col.muted,1.2);Q.line(x0,Y(0),x1,Y(0),col.muted,1.2,[5,4]);
  Q.txt('0',x0-8,Y(0),{al:'right',sz:12,c:col.muted});Q.txt('−436',x0-8,Y(-436),{al:'right',sz:12,c:col.muted});Q.line(x0-4,Y(-436),X(74),Y(-436),col.muted,1,[3,4]);
  [100,200,300,400].forEach(v=>{Q.line(X(v),yb,X(v),yb+4,col.muted,1.2);Q.txt(String(v),X(v),yb+13,{sz:11.5,c:col.muted});});
  Q.line(x0,yb,x1,yb,col.muted,1.2);
  Q.txt(t('w_E'),x0+46,yt+6,{al:'left',sz:12,c:col.muted});Q.txt(t('w_d'),x1,yb-10,{al:'right',sz:12,c:col.muted});
  c.save();c.beginPath();c.rect(x0,yt,x1-x0,yb-yt);c.clip();c.beginPath();for(let v=28;v<=400;v+=2)c[v===28?'moveTo':'lineTo'](X(v),Y(Em(v)));c.strokeStyle=col.pa;c.lineWidth=2.6;c.stroke();c.restore();
  if(P>1.6||Math.abs(d-74)<4){Q.line(X(74),Y(-436),X(74),yb,col.ok,1.5,[4,4]);Q.txt('74 pm',X(74)+14,yb-10,{al:'left',c:col.ok,b:1,sz:12.5});}
  const py=Math.max(yt+4,Y(Em(d)));c.beginPath();c.arc(X(d),py,7,0,TAU);c.fillStyle=col.pb;c.fill();c.strokeStyle=col.panel;c.lineWidth=2;c.stroke();
}
/* 2. compartir electrons */
function mkShare(m){
  const A=m.at.map(a=>({e:a[0],x:a[1],y:a[2],R:a[0]==='H'?36:58,b:[]}));
  m.bo.forEach((b,i)=>{A[b[0]].b.push({to:b[1],o:b[2],i,s:0});A[b[1]].b.push({to:b[0],o:b[2],i,s:1});});
  const E=[];
  A.forEach((a,ai)=>{
    const used=a.b.reduce((s,b)=>s+b.o,0),lp=(EL[a.e].v-used)/2,dir=a.b.map(b=>Math.atan2(A[b.to].y-a.y,A[b.to].x-a.x));
    let g=[];
    if(a.b.length===1){const o=dir[0]+PI;g=lp===3?[o,o-PI/2,o+PI/2]:lp===2?[o-PI/3.2,o+PI/3.2]:lp===1?[o]:[];}
    else if(lp===2)g=[-PI/2-.72,-PI/2+.72];
    g.forEach(an=>[-1,1].forEach(s=>E.push({a:ai,lp:an,s})));
    a.b.forEach((b,bi)=>{for(let k=0;k<b.o;k++)E.push({a:ai,an:dir[bi],to:b.to,k,o:b.o});});
  });
  return {A,E};
}
function drawShare(){
  const c=K.ctx,col=C(),m=MOL[ST.mol],M=mkShare(m),ap=eP(0,1),ln=eP(2.1,3),n=m.at.length;
  const hs=m.at.some(a=>a[0]==='H'),dF=ST.mol==='hcl'||hs?68:84,dI=ST.mol==='ch4'?118:(n===2?190:150),D=lerp(dI,dF,ap)*(n===2?1.05:1);
  const Z=ST.mol==='co2'?1.22:ST.mol==='ch4'?1.12:ST.mol==='h2o'?1.35:1.5;c.save();c.translate(W/2,H/2);c.scale(Z*(1+.4*ln),Z*(1+.4*ln));c.translate(-W/2,-H/2);
  const pos=M.A.map(a=>[W/2+a.x*D,H/2-4+a.y*D]);
  /* capes */
  M.A.forEach((a,i)=>{const p=pos[i],hl=P>1.1&&P<2.9?eP(1.1,1.8)*(1-ln):0;
    c.beginPath();c.arc(p[0],p[1],a.R,0,TAU);c.save();c.globalAlpha=.1*(1-ln)+.06*hl;c.fillStyle=Q.col(a.e);c.fill();c.globalAlpha=1-ln;c.strokeStyle=hl>.3?col.ok:col.muted;c.lineWidth=1.3+1.6*hl;c.stroke();c.restore();});
  m.bo.forEach(b=>{if(ln<=0)return;const p=pos[b[0]],q=pos[b[1]],L=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uy=(q[1]-p[1])/L;
    for(let k=0;k<b[2];k++){const o=(k-(b[2]-1)/2)*9;Q.line(p[0]+ux*21-uy*o,p[1]+uy*21+ux*o,q[0]-ux*21-uy*o,q[1]-uy*21+ux*o,col.ink,3,[],ln);}});
  M.A.forEach((a,i)=>Q.ball(pos[i][0],pos[i][1],17,Q.col(a.e),a.e,{sz:15}));
  M.E.forEach(e=>{
    const a=M.A[e.a],p=pos[e.a];let x,y,al=1;
    if(e.lp!==undefined){const r=lerp(a.R,27,ln),w=lerp(.13,.24,ln);x=p[0]+r*Math.cos(e.lp+e.s*w);y=p[1]+r*Math.sin(e.lp+e.s*w);}
    else{const sp=(e.k-(e.o-1)/2),an=e.an+sp*(a.R<40?.5:.42)*(e.a<e.to?1:-1),x0=p[0]+a.R*Math.cos(an),y0=p[1]+a.R*Math.sin(an);
      const q=pos[e.to],b=M.A[e.to],L=Math.hypot(q[0]-p[0],q[1]-p[1]),f=(a.R+L-b.R)/2/L,ux=(q[0]-p[0])/L,uy=(q[1]-p[1])/L,sg=e.a<e.to?1:-1,off=sp*16*sg;
      const x1=p[0]+(q[0]-p[0])*f-ux*5.5-uy*off,y1=p[1]+(q[1]-p[1])*f-uy*5.5+ux*off,k=ease((P-.35)/.65);x=lerp(x0,x1,k);y=lerp(y0,y1,k);al=1-ln;}
    if(al>0)Q.el(x,y,e.a===0?COL.b:COL.a,5,al);
  });
  if(P>1.2&&ln<1)M.A.forEach((a,i)=>{const s=a.b.reduce((x,b)=>x+b.o,0),nE=EL[a.e].v+s,al=eP(1.2+.5*i/n,1.6+.5*i/n)*(1-ln);
    const cx0=W/2,cy0=H/2,dx=pos[i][0]-cx0,dy=pos[i][1]-cy0;let tx=pos[i][0],ty=pos[i][1]-a.R-14;
    if(ST.mol==='ch4'&&i>0){tx=pos[i][0]+(dx?Math.sign(dx)*(a.R+16):0);ty=pos[i][1]+(dy?Math.sign(dy)*(a.R+12):0);if(Math.abs(dx)<1)tx=pos[i][0];}
    else if(ST.mol==='ch4'){tx=pos[0][0]+74;ty=pos[0][1]-66;}
    else if(ST.mol==='h2o'&&i>0)ty=pos[i][1]+a.R+14;
    Q.txt(nE+' ✓',tx,ty,{c:col.ok,b:1,sz:12,a:al});});
  c.restore();
  Q.txt(m.f,W-18,H-22,{al:'right',sz:22,b:1});
}
/* 3. molècula o xarxa */
const WAT=[];
(function(){for(let r=0;r<4;r++)for(let k=0;k<8;k++)WAT.push({hx:60+k*66+(r%2)*30,hy:H-52-r*56,x:0,y:0,vx:(Math.random()-.5)*150,vy:-60-Math.random()*110,an:Math.random()*TAU,w:(Math.random()-.5)*3,f:Math.random()*TAU});WAT.forEach(m=>{m.x=m.hx;m.y=m.hy;});})();
function stepWater(dt){
  const g=P>.15;
  WAT.forEach((m,i)=>{m.an+=m.w*dt*(g?1:.12);
    if(!g){m.vx+=((m.hx-m.x)*9-m.vx*1.6+(Math.random()-.5)*900)*dt;m.vy+=((m.hy-m.y)*9-m.vy*1.6+(Math.random()-.5)*900)*dt;}
    else{const v=Math.hypot(m.vx,m.vy)||1,v0=120+30*Math.sin(m.f),k=1+clamp((v0-v)/v,-1,4)*dt*2;m.vx=m.vx*k+(Math.random()-.5)*12*dt;m.vy*=k;if(v<8){m.vx=100*Math.cos(m.f);m.vy=-100*Math.abs(Math.sin(m.f));}}
    m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.x<20){m.x=20;m.vx=Math.abs(m.vx);}if(m.x>W-20){m.x=W-20;m.vx=-Math.abs(m.vx);}if(m.y<44){m.y=44;m.vy=Math.abs(m.vy);}if(m.y>H-24){m.y=H-24;m.vy=-Math.abs(m.vy);}});
}
function drawWater(a){
  const c=K.ctx,col=C(),g=ease(P/.4);c.save();c.globalAlpha=a;
  if(g<1)for(let i=0;i<WAT.length;i++)for(let j=i+1;j<WAT.length;j++){const m=WAT[i],n=WAT[j],d=Math.hypot(m.x-n.x,m.y-n.y);if(d<84)Q.line(m.x,m.y,n.x,n.y,col.muted,1.6,[2,5],(1-g)*.8);}
  WAT.forEach(m=>{const p=[-.91,.91].map(s=>[m.x+17*Math.cos(m.an+s),m.y+17*Math.sin(m.an+s)]);
    p.forEach(q=>{Q.line(m.x,m.y,q[0],q[1],col.ink,3.5);});p.forEach(q=>Q.ball(q[0],q[1],7,Q.col('H')));Q.ball(m.x,m.y,11,Q.col('O'));});
  Q.txt(t(g<.5?'w_water':'w_vap'),16,22,{al:'left',b:1,sz:15});
  if(g<.5){Q.line(W-196,22,W-166,22,col.muted,1.8,[2,5]);Q.txt(t('w_hb'),W-158,22,{al:'left',sz:12.5,c:col.muted});}
  c.restore();
}
const DIA=(()=>{const B=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]],at=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)B.forEach(b=>[0,.25].forEach(s=>{const p=[i+b[0]+s-.25,j+b[1]+s-.25,k+b[2]+s-.25];if(Math.hypot(...p)<.93)at.push(p);}));
  const bo=[];at.forEach((p,i)=>at.forEach((q,j)=>{if(j>i&&Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])-.433)<.01)bo.push([i,j]);}));
  const deg=at.map((_,i)=>bo.filter(b=>b[0]===i||b[1]===i).length);const keep=at.map((_,i)=>deg[i]>0);return {at,bo,keep,c:at.findIndex(p=>Math.hypot(...p)<.01)};})();
const GRA=(()=>{const at=[],bo=[],s3=Math.sqrt(3);[-1,0,1].forEach(l=>{const sh=l===0?1/s3:0,base=at.length;
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)[0,1].forEach(s=>{const x=i+j*.5+(s?0:0),y=j*s3/2+(s?1/s3:0)-1/s3/2+sh*.5;if(Math.abs(x)<1.75&&Math.abs(y)<1.35)at.push([x,y,l*1.36,l]);});
    for(let a=base;a<at.length;a++)for(let b=a+1;b<at.length;b++)if(Math.abs(Math.hypot(at[a][0]-at[b][0],at[a][1]-at[b][1])-1/s3)<.02)bo.push([a,b]);});
  return {at,bo};})();
function draw3(at,bo,pr,R,colr,extra,a){
  const c=K.ctx,col=C(),p=at.map(pr),L=[];
  bo.forEach(b=>{const u=p[b[0]],v=p[b[1]];L.push({z:(u[2]+v[2])/2+.01,f:()=>Q.line(u[0],u[1],v[0],v[1],b[2]||col.muted,b[3]||3.4)});});
  p.forEach((q,i)=>L.push({z:q[2],f:()=>{const o=colr(i);Q.ball(q[0],q[1],(o.r||R)*q[3],o.c,o.l,{sz:o.sz});}}));
  if(extra)extra(L,pr,p);
  c.save();c.globalAlpha*=a;L.sort((x,y)=>y.z-x.z).forEach(x=>x.f());c.restore();
}
function drawNet(){
  const col=C(),a0=1-eP(1.2,1.6),a1=eP(1.4,1.9)*(1-eP(2.1,2.5)),a2=eP(2.4,2.9);
  if(a0>0)drawWater(a0);
  if(a1>0){const ci=DIA.c,nb=DIA.bo.filter(b=>b[0]===ci||b[1]===ci).map(b=>b[0]===ci?b[1]:b[0]);
    draw3(DIA.at,DIA.bo.map(b=>(b[0]===ci||b[1]===ci)?[b[0],b[1],COL.b,6]:b),Q.proj(ST.yaw,.3,W/2,H/2+6,205),11,i=>i===ci?{c:COL.b,r:15}:nb.includes(i)?{c:COL.a,r:13}:{c:Q.col('C')},null,a1);
    Q.txt(t('w_dia'),16,22,{al:'left',b:1,sz:15,a:a1});}
  if(a2>0){const pr=Q.proj(ST.yaw,.2,W/2,H/2+4,100,.05);
    draw3(GRA.at,GRA.bo,pr,8,()=>({c:Q.col('C')}),(L)=>{
      for(let n=0;n<18;n++){const l=n%3-1,s=((T*.45+n*.37)%1)*3.4-1.7,y=((n*.618)%1)*2.4-1.2,q=pr([n%2?s:-s,y+.1*Math.sin(T*3+n),l*1.36+.13]);L.push({z:q[2]-.02,f:()=>Q.el(q[0],q[1],COL.a,4)});}
      [[-1.2,0],[1.2,0],[0,1],[0,-1]].forEach(u=>[-1,0].forEach(l=>{const q=pr([u[0],u[1],l*1.36]),r=pr([u[0],u[1],(l+1)*1.36]);L.push({z:(q[2]+r[2])/2,f:()=>Q.line(q[0],q[1],r[0],r[1],col.pb,1.8,[2,6])});}));
    },a2);
    Q.txt(t('w_gra'),16,22,{al:'left',b:1,sz:15,a:a2});Q.line(16,H-18,44,H-18,col.pb,2,[2,6],a2);Q.txt(t('w_layer'),52,H-18,{al:'left',sz:12.5,a:a2});}
}
/* 4. iònic */
function drawTransfer(a){
  const c=K.ctx,col=C(),o=ION[ST.ion],tr=ease(P),n=o.row.length,k=n===2?.52:.42;c.save();c.globalAlpha=a;
  const gap=n===2?270:200,xs=o.row.map((_,i)=>W/2+(i-(n-1)/2)*gap),y=H/2-8;
  const rad=s=>lerp(o.r[s][0],o.r[s][1],ease((P-.35)/.6))*k+9;
  o.row.forEach((s,i)=>{const r=rad(s),e=o[s],q=s==='m'?o.qm:o.qx;
    c.beginPath();c.arc(xs[i],y,r,0,TAU);c.save();c.globalAlpha*=.16;c.fillStyle=Q.col(e);c.fill();c.restore();c.strokeStyle=Q.col(e);c.lineWidth=2;c.stroke();
    Q.ball(xs[i],y,19,Q.col(e),P>.75?ion(e,q):e,{sz:P>.75?13:15});
    if(P>.75){const g=ease((P-.75)/.25);Q.txt(q>0?(q>1?q:'')+'+':(q<-1?-q:'')+'−',xs[i]+r*.75+8,y-r*.75-8,{c:q>0?col.pb:col.pa,b:1,sz:21,a:g});}});
  /* electrons propis de l'anió */
  const X=o.row.map((s,i)=>[s,i]).filter(q=>q[0]==='x'),M=o.row.map((s,i)=>[s,i]).filter(q=>q[0]==='m'),v=EL[o.x].v,miss=8-v;
  const slot=(i,j)=>{const an=-PI/2+Math.floor(j/2)*PI/2+(j%2?.2:-.2);return [xs[i]+rad('x')*Math.cos(an),y+rad('x')*Math.sin(an)];};
  /* els buits queden al costat dels cations */
  const holes={};X.forEach(([,i])=>{const side=n===2?[4]:(i===1?[4,1]:(i===0?[1]:[4]));const L=[];
    if(miss===1)L.push(n===2?6:(i===0?2:6));else L.push(...(n===2?[6,7]:[2,6]));holes[i]=L;});
  X.forEach(([,i])=>{for(let j=0;j<8;j++)if(!holes[i].includes(j)){const p=slot(i,j);Q.el(p[0],p[1],COL.a,5);}});
  const H2=[];X.forEach(([,i])=>holes[i].forEach(j=>H2.push([i,j])));
  const D=[];M.forEach(([,i])=>{for(let q=0;q<o.qm;q++)D.push([i,q]);});
  /* cada electró va al forat més pròxim pel seu costat */
  D.forEach(([i,q],di)=>{let h=H2[di];if(n===3&&o.row[1]==='m')h=H2.find(z=>z[0]===(q===0?0:2));if(n===3&&o.row[1]==='x')h=i===0?H2.find(z=>z[1]===6):H2.find(z=>z[1]===2);
    const tx=xs[h[0]],dirA=tx>xs[i]?0:PI,an=dirA+(o.qm>1&&n===2?(q-.5)*.6:0),r=o.r.m[0]*k+9,x0=xs[i]+r*Math.cos(an),y0=y+r*Math.sin(an),p=slot(h[0],h[1]),u=ease((P-.08)/.6),lift=-70*Math.sin(PI*u)*(1+.25*q);
    Q.el(lerp(x0,p[0],u),lerp(y0,p[1],u)+lift,COL.b,6);});
  Q.txt(o.f,W-18,H-22,{al:'right',sz:22,b:1});c.restore();
}
const LAT={};
function lattice(net){if(LAT[net])return LAT[net];const at=[],bo=[];
  if(net==='rs'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)at.push([(i-1.5)*.5,(j-1.5)*.5,(k-1.5)*.5,(i+j+k)%2?'x':'m']);
    at.forEach((p,i)=>at.forEach((q,j)=>{if(j>i&&Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])-.5)<.01)bo.push([i,j]);}));}
  else{const F=net==='fl'?'m':'x',G=F==='m'?'x':'m';for(let i=0;i<=2;i++)for(let j=0;j<=2;j++)for(let k=0;k<=2;k++)if((i+j+k)%2===0)at.push([i/2-.5,j/2-.5,k/2-.5,F]);
    [.25,.75].forEach(i=>[.25,.75].forEach(j=>[.25,.75].forEach(k=>at.push([i-.5,j-.5,k-.5,G]))));
    at.forEach(p=>{p[0]*=1.5;p[1]*=1.5;p[2]*=1.5;});
    at.forEach((p,i)=>at.forEach((q,j)=>{if(j>i&&p[3]!==q[3]&&Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])-.433*1.5)<.01)bo.push([i,j]);}));}
  return LAT[net]={at,bo};}
function drawLattice(a){
  const o=ION[ST.ion],N=lattice(o.net),u=o.net==='rs'?.5:.6495,sc=o.net==='rs'?152:150,k=u*sc*.62/(o.r.m[1]+o.r.x[1]);
  draw3(N.at,N.bo,Q.proj(ST.yaw,.36,W/2,H/2+4,sc),12,i=>{const s=N.at[i][3];return {c:Q.col(o[s]),r:Math.max(9,o.r[s][1]*k),l:ion(o[s],s==='m'?o.qm:o.qx),sz:clamp(o.r[s][1]*k*.62,9,15)};},null,a);
  [['m',o.qm],['x',o.qx]].forEach(([s,q],i)=>{Q.ball(22,24+i*28,10,Q.col(o[s]),null,{a});Q.txt(ion(o[s],q),40,24+i*28,{al:'left',b:1,sz:15,a});});
}
function hammer(x,y,a,rot){if(a<=0)return;const c=K.ctx;c.save();c.globalAlpha*=a;c.translate(x-14,y+110);c.rotate(-rot);c.translate(14,-110);
  c.fillStyle='#9a6a3a';c.fillRect(-20,10,12,104);c.fillStyle='#78829a';c.fillRect(-40,-17,64,34);c.fillStyle='#5b6475';c.fillRect(15,-17,9,34);c.restore();}
function slide(P0){/* colp i desplaçament: 0→1 */return {hit:clamp(P0/.3,0,1),sh:ease((P0-.3)/.35),br:ease((P0-.68)/.32)};}
function drawCrack(a,p){
  const c=K.ctx,col=C(),q=slide(p),g=52,nx=7,x0=W/2-3*g-20,y0=116;c.save();c.globalAlpha=a;
  for(let r=0;r<5;r++)for(let i=0;i<nx;i++){const up=r<2,pos=(r+i)%2===0,dx=up?q.sh*g:0,dy=up?-q.br*46:0,ro=up?q.br*.05:0,x=x0+i*g+dx,y=y0+r*g+dy+(x-W/2)*ro;
    Q.ball(x,y,pos?18:24,pos?'#a678d6':'#3fae4f',pos?'+':'−',{sz:20});}
  const al=q.sh>.9?1-ease((q.br-.75)/.25)*.2:0;
  if(al>0)for(let i=0;i<nx-1;i++){const x=x0+(i+1)*g;const L=8+8*Math.sin(T*9);Q.arrow(x-25,y0+1.5*g-4,x-25,y0+1.5*g-14-L,col.pb,2.4,al*.9);Q.arrow(x-25,y0+1.5*g+4,x-25,y0+1.5*g+14+L,col.pb,2.4,al*.9);}
  hammer(x0-50+q.sh*g*.9,y0+g*.5,1-q.br,(1-q.hit)*.7);
  Q.txt(t('w_model'),16,H-18,{al:'left',sz:12.5,c:col.muted});
  if(q.sh>.9)Q.txt(t(q.br>.6?'w_split':'w_same'),W-16,24,{al:'right',b:1,sz:15,c:col.pb});
  c.restore();
}
const IO=[];
(function(){for(let r=0;r<5;r++)for(let i=0;i<8;i++){const x=130+i*46,y=120+r*46;IO.push({hx:x,hy:y,x,y,vx:0,vy:0,q:(r+i)%2?-1:1,f:Math.random()*TAU});}})();
const HOH=[];for(let i=0;i<46;i++)HOH.push({x:100+Math.random()*388,y:92+Math.random()*240,an:Math.random()*TAU,w:(Math.random()-.5)*2});
let lamp=0;
function stepIons(dt){
  const s=ST.phase;lamp+=((s==='sol'?0:1)-lamp)*Math.min(1,dt*2.5);
  HOH.forEach(m=>{m.an+=m.w*dt;m.x+=Math.cos(m.an*2)*12*dt;m.y+=Math.sin(m.an*2)*12*dt;});
  IO.forEach((p,i)=>{
    if(s==='sol'){p.x+=(p.hx+1.8*Math.sin(T*17+p.f)-p.x)*Math.min(1,dt*8);p.y+=(p.hy+1.8*Math.cos(T*19+p.f*2)-p.y)*Math.min(1,dt*8);p.vx=p.vy=0;return;}
    p.vx+=(-p.q*95+(Math.random()-.5)*1500-p.vx*3)*dt;p.vy+=((Math.random()-.5)*1500-p.vy*3)*dt;
    IO.forEach((o,j)=>{if(j===i)return;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy)||1;if(d<30){p.vx+=dx/d*(30-d)*60*dt;p.vy+=dy/d*(30-d)*60*dt;}});
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.x<96){p.x=p.q>0?470+Math.random()*20:97;p.vx=0;}if(p.x>492){p.x=p.q<0?98+Math.random()*20:491;p.vx=0;}
    if(p.y<98){p.y=98;p.vy=Math.abs(p.vy);}if(p.y>326){p.y=326;p.vy=-Math.abs(p.vy);}
  });
}
function bulb(x,y,l){const c=K.ctx,col=C();c.save();if(l>.02){const g=c.createRadialGradient(x,y,4,x,y,44);g.addColorStop(0,'rgba(255,205,60,'+.85*l+')');g.addColorStop(1,'rgba(255,205,60,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,44,0,TAU);c.fill();}
  c.beginPath();c.arc(x,y,15,0,TAU);c.fillStyle=l>.3?'#ffd84d':col.stage;c.fill();c.strokeStyle=col.ink;c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(x-10.5,y-10.5);c.lineTo(x+10.5,y+10.5);c.moveTo(x+10.5,y-10.5);c.lineTo(x-10.5,y+10.5);c.strokeStyle=l>.3?'#7a5a00':col.ink;c.lineWidth=1.6;c.stroke();c.restore();}
function drawConduct(a){
  const c=K.ctx,col=C(),o=ION[ST.ion],s=ST.phase;c.save();c.globalAlpha=a;
  if(s!=='sol'){c.save();c.globalAlpha*=.16;c.fillStyle=s==='aq'?'#3d8ee6':'#f0862e';rrect(c,70,84,W-140,262,10);c.fill();c.restore();}
  c.strokeStyle=col.muted;c.lineWidth=2;rrect(c,70,84,W-140,262,10);c.stroke();
  Q.line(78,120,78,34,col.ink,2.5);Q.line(78,34,W/2-16,34,col.ink,2.5);Q.line(W/2+16,34,W-78,34,col.ink,2.5);Q.line(W-78,34,W-78,120,col.ink,2.5);bulb(W/2,34,lamp);
  c.fillStyle='#5b6475';c.fillRect(73,100,11,230);c.fillRect(W-84,100,11,230);
  Q.txt('−',42,210,{sz:34,b:1,c:col.pa});Q.txt('+',W-42,210,{sz:34,b:1,c:col.pb});
  if(s==='aq')HOH.forEach(m=>{c.save();c.globalAlpha*=.45;[-.9,.9].forEach(u=>{c.beginPath();c.arc(m.x+8*Math.cos(m.an+u),m.y+8*Math.sin(m.an+u),3.5,0,TAU);c.fillStyle='#9fb0c8';c.fill();});c.beginPath();c.arc(m.x,m.y,6,0,TAU);c.fillStyle='#dd4b45';c.fill();c.restore();});
  IO.forEach(p=>Q.ball(p.x,p.y,p.q>0?13:18,p.q>0?'#a678d6':'#3fae4f',p.q>0?'+':'−',{sz:17}));
  Q.txt(t('w_model'),16,H-20,{al:'left',sz:12.5,c:col.muted});Q.txt(t('b_'+s),W-16,H-20,{al:'right',sz:15,b:1});c.restore();
}
function drawIon(){
  const a0=1-eP(1.15,1.5),a1=eP(1.4,1.9)*(1-eP(2.05,2.3)),a2=eP(2.1,2.35)*(1-eP(3.1,3.5)),a3=eP(3.4,3.9);
  if(a0>0)drawTransfer(a0);if(a1>0)drawLattice(a1);if(a2>0)drawCrack(a2,clamp((P-2.35)/.65,0,1));if(a3>0)drawConduct(a3);
}
/* 5. metàl·lic */
const NX=8,NY=4,GX=56,GY=74,MX=W/2-(NX-1)*GX/2,MY=96;let SEA=[];
function mkSea(){SEA=[];const v=MET[ST.met].v;for(let r=0;r<NY;r++)for(let i=0;i<NX;i++)for(let q=0;q<v;q++){const an=q*TAU/v+(r*1.7+i*2.3),h=mAt(r,i);SEA.push({r,i,an,x:h[0]+24*Math.cos(an),y:h[1]+24*Math.sin(an),vx:0,vy:0,free:false});}}
const mShift=()=>P>2?ease((P-2.35)/.5):0;
const mAt=(r,i)=>[MX+i*GX+(r<2?mShift()*GX:0)-mShift()*GX*.5,MY+r*GY];
mkSea();
function stepSea(dt){
  const fr=P>.12,E=P>1.05&&P<2.2?1:0,x0=MX-40,x1=MX+(NX-1)*GX+40;
  SEA.forEach(e=>{const h=mAt(e.r,e.i);
    if(!fr){e.free=false;e.an+=dt*1.6;e.x=h[0]+26*Math.cos(e.an);e.y=h[1]+26*Math.sin(e.an);return;}
    if(!e.free){e.free=true;const a=Math.random()*TAU;e.vx=150*Math.cos(a);e.vy=150*Math.sin(a);}
    if(Math.random()<dt*2.2){const a=Math.random()*TAU;e.vx=150*Math.cos(a);e.vy=150*Math.sin(a);}
    e.vx+=E*260*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;
    const up=e.y<MY+1.5*GY,sf=mShift()*GX*(up?.5:-.5),a=x0+sf,b=x1+sf;
    if(E){if(e.x>b)e.x=a+1;if(e.x<a)e.x=b-1;}else{if(e.x<a){e.x=a;e.vx=Math.abs(e.vx);}if(e.x>b){e.x=b;e.vx=-Math.abs(e.vx);}}
    if(e.y<MY-38){e.y=MY-38;e.vy=Math.abs(e.vy);}if(e.y>MY+(NY-1)*GY+38){e.y=MY+(NY-1)*GY+38;e.vy=-Math.abs(e.vy);}});
}
function drawMet(){
  const c=K.ctx,col=C(),m=MET[ST.met],fr=ease(P/.6),s=mShift(),E=eP(1,1.4)*(1-eP(2.05,2.3)),x0=MX-40,w=(NX-1)*GX+80;
  [[0,.5],[2,-.5]].forEach(([r,k])=>{c.save();c.globalAlpha=.16*fr;c.fillStyle=COL.a;c.fillRect(x0+k*s*GX,r?MY+1.5*GY:MY-40,w,1.5*GY+40);c.restore();});
  for(let r=0;r<NY;r++)for(let i=0;i<NX;i++){const h=mAt(r,i);if(fr<1){c.save();c.globalAlpha=.5*(1-fr);c.beginPath();c.arc(h[0],h[1],26,0,TAU);c.strokeStyle=col.muted;c.lineWidth=1.2;c.stroke();c.restore();}
    Q.ball(h[0]+1.2*Math.sin(T*15+r*3+i),h[1]+1.2*Math.cos(T*14+i*5+r),lerp(17,19,fr),Q.col(m.e),fr>.5?ion(m.e,m.v):m.e,{sz:fr>.5?12.5:14});}
  SEA.forEach(e=>Q.el(e.x,e.y,COL.a,4.2));
  if(E>0){c.save();c.globalAlpha=E;c.fillStyle='#5b6475';c.fillRect(x0-16,MY-40,10,NY*GY+6);c.fillRect(x0+w+6,MY-40,10,NY*GY+6);
    Q.line(x0-11,MY-40,x0-11,22,col.ink,2.5);Q.line(x0-11,22,W/2-16,22,col.ink,2.5);Q.line(W/2+16,22,x0+w+11,22,col.ink,2.5);Q.line(x0+w+11,22,x0+w+11,MY-40,col.ink,2.5);bulb(W/2,22,E);
    Q.txt('−',x0-4,H-18,{sz:28,b:1,c:col.pa});Q.txt('+',x0+w+4,H-18,{sz:28,b:1,c:col.pb});Q.txt('e⁻',W/2-64,H-20,{b:1,sz:15,c:col.pa});Q.arrow(W/2-46,H-20,W/2+64,H-20,col.pa,3.5);c.restore();}
  if(P>2.05){const q=ease((P-2.05)/.3);hammer(x0-26+s*GX*.5,MY+GY*.4,ease((P-2.05)/.2)*(1-.75*s),(1-q)*.7);if(s>.9)Q.txt(t('w_lay'),W-16,H-20,{al:'right',b:1,sz:15,c:col.ok});}
  if(P>.5&&P<1.6){const a=eP(.5,.9)*(1-eP(1.2,1.5));Q.txt(t('w_sea'),W-16,22,{al:'right',b:1,sz:15,c:col.pa,a});}
}
/* 6. electronegativitat i triangle de van Arkel–Ketelaar */
const E0=.79,E1=3.98;
function pairCloud(x,y,w,h,sep,big){
  const c=K.ctx,col=C(),A=ST.A,B=ST.B,a=EL[A].en,b=EL[B].en,d=Math.abs(a-b),met=EL[A].m&&EL[B].m,f=icP(d),sg=b>=a?1:-1;
  const xa=x-sep/2,xb=x+sep/2;
  if(met){c.save();c.globalAlpha=.16;c.fillStyle=COL.a;rrect(c,x-w/2,y-h/2,w,h,16);c.fill();c.restore();
    for(let n=0;n<14;n++){const u=n*2.399+T*(.7+.3*(n%3)),r=.2+.75*((n*.618)%1);Q.el(x+Math.cos(u)*w*.46*r,y+Math.sin(u*1.3)*h*.42*r,COL.a,4.5);}}
  else{const a0=sep*.42,R=sep/a0,S=Math.exp(-R)*(1+R+R*R/3);Q.cloud(Math.round(x-w/2),Math.round(y-h/2),w,h,4,[xa,y],[xb,y],Math.sqrt((1-sg*f)/2)*1.414,Math.sqrt((1+sg*f)/2)*1.414,a0,S,COL.a,1.7);
    const px=x+sg*f*(sep/2-(big?30:20));[-6,6].forEach(q=>Q.el(px,y+q+1.5*Math.sin(T*5+q),COL.b,big?6:5));}
  const R=big?22:15;Q.ball(xa,y,R,Q.col(A),A);Q.ball(xb,y,R,Q.col(B),B);
  const yl=y-(big?58:36),ty=bondType(A,B);
  if(!met&&d>=.2){const p=sg>0,ionic=ty==='ty_ion'&&d>=1.7;Q.txt(ionic?'+':'δ+',p?xa:xb,yl,{b:1,sz:big?22:15,c:col.pb});Q.txt(ionic?'−':'δ−',p?xb:xa,yl,{b:1,sz:big?22:15,c:col.pa});}
}
let HIT=[];
function drawTri(){
  const c=K.ctx,col=C(),k=eP(0,1),A=ST.A,B=ST.B,a=EL[A].en,b=EL[B].en,d=Math.abs(a-b);HIT=[];
  if(k<1){c.save();c.globalAlpha=1-k;pairCloud(W/2,150,480,296,170,true);
    const x0=60,w=W-120,y=340,g=c.createLinearGradient(x0,0,x0+w,0);g.addColorStop(0,Q.col('N'));g.addColorStop(1,'#d6701f');c.fillStyle=g;rrect(c,x0,y-6,w,12,6);c.fill();
    [0,.4,1.7,3.2].forEach(v=>{const x=x0+w*v/3.2;Q.line(x,y-10,x,y+10,col.ink,1.4);Q.txt(nf(v,1),x,y+22,{sz:12,c:col.muted});});
    const x=x0+w*Math.min(d,3.2)/3.2;c.beginPath();c.moveTo(x,y-9);c.lineTo(x-8,y-24);c.lineTo(x+8,y-24);c.closePath();c.fillStyle=col.ink;c.fill();
    Q.txt('ΔEN = '+d.toFixed(2).replace('.',','),clamp(x,x0+30,x0+w-30),y-34,{b:1,sz:14});Q.txt(t(bondType(A,B)),W/2,y+50,{b:1,sz:16,c:col.pa});c.restore();}
  if(k>0){c.save();c.globalAlpha=k;
    const x0=58,w=420,yb=H-46,h=318,X=m=>x0+w*(m-E0)/(E1-E0),Y=v=>yb-h*v/(E1-E0);
    const V=[[X(E0),Y(0)],[X(E1),Y(0)],[X((E0+E1)/2),Y(E1-E0)]];
    c.beginPath();V.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath();
    c.save();c.clip();[[V[0],[138,59,180]],[V[1],[35,80,200]],[V[2],[214,112,31]]].forEach(([p,q])=>{const g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],270);g.addColorStop(0,'rgba('+q+',.5)');g.addColorStop(1,'rgba('+q+',0)');c.fillStyle=g;c.fillRect(0,0,W,H);});c.restore();
    c.strokeStyle=col.ink;c.lineWidth=1.8;c.stroke();
    Q.line(X((E0+E1)/2)-w*(1-1.7/(E1-E0))/2,Y(1.7),X((E0+E1)/2)+w*(1-1.7/(E1-E0))/2,Y(1.7),col.muted,1.4,[5,5]);Q.txt('1,7',x0+w*1.7/(E1-E0)/2-8,Y(1.7),{al:'right',sz:12,c:col.muted});
    Q.txt(t('w_met'),X(E0)-34,yb+18,{al:'left',b:1,sz:14,c:'#a05fcc'});Q.txt(t('w_co'),X(E1)+34,yb+18,{al:'right',b:1,sz:14,c:col.pa});Q.txt(t('w_ion'),V[2][0],V[2][1]-18,{b:1,sz:14,c:col.pb});
    Q.txt(t('w_mean')+' →',(V[0][0]+V[1][0])/2,yb+18,{sz:12,c:col.muted});Q.txt('ΔEN ↑',20,Y(E1-E0)-18,{al:'left',sz:12,c:col.muted});
    PTS.forEach(p=>{const ea=EL[p[0]].en,eb=EL[p[1]].en,x=X((ea+eb)/2),y=Y(Math.abs(ea-eb)),on=(p[0]===A&&p[1]===B)||(p[0]===B&&p[1]===A);HIT.push([x,y,p]);
      c.beginPath();c.arc(x,y,on?0:5,0,TAU);c.fillStyle=col.ink;c.fill();const bot=Math.abs(ea-eb)<.05,lf=p[2]==='AlCl₃';Q.txt(p[2],x+(bot?(p[2]==='Cs'?-7:p[2]==='Na'?9:0):lf?-9:9),y-(bot?13:(p[2]==='HF'?-2:2)),{al:bot?'center':lf?'right':'left',sz:12.5,b:on});});
    const x=X((a+b)/2),y=Y(d);c.beginPath();c.arc(x,y,9+1.5*Math.sin(T*4),0,TAU);c.fillStyle=col.pb;c.fill();c.strokeStyle=col.stage;c.lineWidth=2.5;c.stroke();
    if(!PTS.some(p=>(p[0]===A&&p[1]===B)||(p[0]===B&&p[1]===A)))Q.txt(A+'–'+B,x+14,y-12,{al:'left',b:1,sz:14,c:col.pb});
    pairCloud(W-92,78,168,116,66,false);c.restore();}
}
/* ---- bucle ---- */
let last=0;
function draw(){
  if(!K)return;const k=key();Q.c=K.ctx;const w=cv.getBoundingClientRect().width;Q.fz=w?clamp(W/w*.78,1,1.4):1;
  COL={a:pa(),b:pb()};K.ctx.clearRect(0,0,W,H);
  if(k==='h2')drawH2();else if(k==='sh')drawShare();else if(k==='net')drawNet();else if(k==='ion')drawIon();else if(k==='met')drawMet();else drawTri();
}
const SPEED={h2:1/1.6,sh:1/1.7,net:1/2,ion:1/2.4,met:1/2.2,tri:1/1};
function tick(dt){
  const k=key();if(!REDUCE)T+=dt;
  if(P!==Pt){if(REDUCE)P=Pt;else{const v=SPEED[k]*dt*Math.max(1,Math.abs(Pt-P));P=P<Pt?Math.min(Pt,P+v):Math.max(Pt,P-v*2);}}
  if(k==='h2'&&dTarget!==null){const e=dTarget-ST.d;ST.d=REDUCE||Math.abs(e)<.6?dTarget:ST.d+e*Math.min(1,dt*2.6);sD.set(Math.round(ST.d));if(ST.d===dTarget)dTarget=null;liveH2();}
  const h=REDUCE?0:dt;if(k==='net')stepWater(h);if(k==='ion'&&P>3)stepIons(h||.0001);if(k==='met')stepSea(h||.0001);
  if(((k==='net'&&P>1.4)||(k==='ion'&&P>1.3&&P<2.3))&&drag===null)ST.yaw+=h*.28;
}
/* actualitza només els números (sense refer el panell) mentre es mou */
function liveH2(){const v=statsFor(0);$$('#sstats .v').forEach((e,i)=>{if(v[i])e.innerHTML=v[i][1];});SE.steps.forEach(s=>{s.stats=v.map(p=>[p[0],String(p[1])]);});}
function frame(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;tick(dt);draw();requestAnimationFrame(frame);}
function onStep(i){Pt=i;if(key()==='h2')dTarget=D0[i];if(key()==='ion'&&i===4)ST.phase='sol';paintCtl();}
function rebuild(){const sp=$('#stepper');sp.innerHTML='';SE.steps.forEach((s,k)=>{const b=document.createElement('button');b.type='button';b.textContent=k+1;b.onclick=()=>stepGo(k);sp.appendChild(b);});}
function restart(){SE.ans={};SE.hint={};P=0;dynTexts();if(key()==='h2'){ST.d=D0[0];sD.set(ST.d);}stepGo(0);stats();paintEx();paintCtl();}
function setTab(tab,cov){
  ST.tab=tab;if(cov)ST.cov=cov;
  SE.steps=STEPDEF[key()].map(x=>Object.assign({},x,x.ask?{ask:Object.assign({},x.ask)}:{}));SE.i=0;rebuild();
  $$('#tabsw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  $$('#covsw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cov===ST.cov)));
  $('#covsw').hidden=tab!=='cov';restart();
}
$$('#tabsw button').forEach(b=>b.onclick=()=>{if(b.dataset.tab!==ST.tab)setTab(b.dataset.tab);});
$$('#covsw button').forEach(b=>b.onclick=()=>{if(b.dataset.cov!==ST.cov)setTab('cov',b.dataset.cov);});
let drag=null;
cv.addEventListener('pointerdown',e=>{const q=K.pt(e);if(key()==='tri'&&SE.i===1){let best=null,bd=22;HIT.forEach(h=>{const d=Math.hypot(h[0]-q.x,h[1]-q.y);if(d<bd){bd=d;best=h[2];}});if(best){ST.A=best[0];ST.B=best[1];paintEx();paintCtl();stats();}return;}
  if(cv.classList.contains('grab')){drag=e.clientX;cv.setPointerCapture(e.pointerId);}});
cv.addEventListener('pointermove',e=>{if(drag===null)return;ST.yaw+=(e.clientX-drag)*.012;drag=e.clientX;});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{drag=null;}));
/* carrega un cas des de les activitats */
function ld(tab,o,step){
  o=o||{};['mol','ion','met','A','B'].forEach(k=>{if(o[k])ST[k]=o[k];});if(o.met)mkSea();
  setTab(tab,o.cov);stepGo(step||0);P=Pt;if(o.d!==undefined){ST.d=clamp(o.d,36,400);dTarget=null;sD.set(ST.d);}if(o.ph){ST.phase=o.ph;}
  paintCtl();stats();RZ.show(cv);
}
App.hooks.push(()=>{if(!SE.steps.length)return;paintEx();paintCtl();stats();});
/* ===== Raona-ho ===== */
const isN=x=>Number.isInteger(x)&&x>0,near=(a,b,e)=>Math.abs(a-b)<=e;
const enOf=(v,met)=>Object.keys(EL).find(e=>e!=='Xe'&&near(EL[e].en,v,.005)&&!!EL[e].m===met);
RZ.init({
 sim:()=>{},
 M:[
  {id:'m1',f:[{l:'m1.l0'},{l:'m1.l1'}],sim:null,ok:()=>({k:'m1_ok'}),
   chk:([a,b])=>(!isN(a)||!isN(b))?{k:'rng'}:3*a!==2*b?{k:'m1_f',p:[a,b,(3*a-2*b>0?'+':'−')+Math.abs(3*a-2*b)]}:a!==2?{k:'m1_s'}:null},
  {id:'m2',f:[{l:'m2.l0'},{l:'m2.l1'}],sim:()=>ld('cov',{cov:'sh',mol:'n2'},2),ok:()=>({k:'m2_ok'}),
   chk:([p,e])=>(!isN(p)||!isN(e))?{k:'rng'}:p!==3?{k:'m2_p',p:[p,t('m2.l0'),5+p]}:e!==6?{k:'m2_e',p:[p,e]}:null},
  {id:'m3',f:[{l:'m3.l0',u:'pm'}],sim:([d])=>ld('cov',{cov:'h2',d},1),ok:()=>({k:'m3_ok'}),
   chk:([d])=>near(d,74,4)?null:{k:d>74?'m3_hi':'m3_lo',p:[nf(d,0),nf(Em(d),0).replace('-','−')]}},
  {id:'m4',f:[{l:'m4.l0'},{l:'m4.l1'}],sim:()=>ld('tri',{A:'Na',B:'Cl'},0),ok:()=>({k:'m4_ok'}),
   chk:([a,b])=>near(a,2.23,.006)&&near(b,.96,.006)?null:{k:'m4_f'}}
 ],
 S:[
  {id:'s1',ans:'D',f:[{l:'s1.l0'},{l:'s1.l1'}],sim:()=>ld('tri',{A:'Na',B:'Cl'},1),cxsim:([a,b])=>ld('tri',{A:enOf(a,true),B:enOf(b,false)},1),
   cx:([a,b])=>!enOf(a,true)?{k:'s1_l',p:[nf(a,2)]}:!enOf(b,false)?{k:'s1_l',p:[nf(b,2)]}:Math.abs(a-b)>=1.7?{k:'s1_f',p:[nf(a,2),nf(b,2),nf(Math.abs(a-b),2)]}:null},
  {id:'s2',ans:'M',sim:()=>ld('cov',{cov:'net'},1)},
  {id:'s3',ans:'S',sim:()=>ld('tri',{A:'Cl',B:'Cl'},0)},
  {id:'s4',ans:'D',f:[{l:'s4.l0'}],sim:()=>ld('cov',{cov:'net'},0),cxsim:()=>ld('cov',{cov:'net'},2),
   cx:([n])=>![1,2,3,4].includes(n)?{k:'s4_n'}:n===1?{k:'s4_f',p:['0']}:n===3?{k:'s4_f',p:['114']}:null},
  {id:'s5',ans:'M',sim:()=>ld('ion',{ion:'nacl',ph:'sol'},4)}
 ],
 E:[
  {id:'e1',who:1,sim:()=>ld('ion',{ion:'nacl'},2)},
  {id:'e2',who:1,sim:()=>ld('met',{met:'cu'},3)},
  {id:'e3',who:1,sim:()=>ld('cov',{cov:'sh',mol:'n2'},1)}
 ],
 D:[
  {id:'d1',chips:{vals:[0,1,2],fmt:x=>'ABC'[x]},sim:()=>ld('ion',{ion:'nacl',ph:'aq'},4),ok:()=>({k:'d1_ok'}),chk:([p])=>p===1?{k:'d1_B'}:p===2?{k:'d1_C'}:null},
  {id:'d2',chips:{vals:[0,1,2],fmt:x=>t('d2.v'+x)},f:[{l:'d2.l0'}],sim:()=>ld('cov',{cov:'net'},2),ok:()=>({k:'d2_ok'}),chk:([p,n])=>p===0?{k:'d2_s'}:p===1?{k:'d2_c'}:n!==4?{k:'d2_n'}:null},
  {id:'d3',chips:{vals:[0,1],fmt:x=>t('d3.v'+x)},f:[{l:'d3.l0'}],sim:()=>ld('met',{met:'al'},2),ok:()=>({k:'d3_ok'}),chk:([p,n])=>p===0?{k:'d3_cu'}:!near(n,2.1,.101)?{k:'d3_n'}:null}
 ]
});
const QDATA=[{id:'r1',lvl:'all',type:'mc',n:3,ans:1},{id:'r2',lvl:'all',type:'num',num:4,tol:0,u:1},{id:'r3',lvl:'all',type:'mc',n:3,ans:2},{id:'r4',lvl:'all',type:'mc',n:3,ans:2},{id:'r5',lvl:'all',type:'mc',n:3,ans:2},{id:'r6',lvl:'all',type:'mc',n:3,ans:1}];
initQuiz(QDATA);
dynTexts();
initLang();applyLang();
K=makeCanvas(cv,W,H);
stepsInit(STEPDEF.h2.map(x=>Object.assign({},x)),onStep);
setTab('cov','h2');
requestAnimationFrame(frame);
