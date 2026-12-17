/* ===== ajudes compartides de química (enllac, lewis): elements, esferes, electrons i projecció 3D ===== */
const Q=(()=>{
/* v: electrons de valència · en: electronegativitat (Pauling) · c: color · m: metall */
const EL={
H:{v:1,en:2.20,c:'#dfe6f0'},Li:{v:1,en:.98,c:'#b98be0',m:1},Be:{v:2,en:1.57,c:'#9c8fd0',m:1},B:{v:3,en:2.04,c:'#e8a39a'},C:{v:4,en:2.55,c:'#5b6475'},
N:{v:5,en:3.04,c:'#4a73e0'},O:{v:6,en:3.44,c:'#dd4b45'},F:{v:7,en:3.98,c:'#9fc93c'},Na:{v:1,en:.93,c:'#a678d6',m:1},Mg:{v:2,en:1.31,c:'#6fae4e',m:1},
Al:{v:3,en:1.61,c:'#9aa7ba',m:1},Si:{v:4,en:1.90,c:'#c9a66b'},P:{v:5,en:2.19,c:'#ee8a36'},S:{v:6,en:2.58,c:'#e3c02f'},Cl:{v:7,en:3.16,c:'#3fae4f'},
K:{v:1,en:.82,c:'#8f5fc4',m:1},Ca:{v:2,en:1.00,c:'#c08a4a',m:1},Fe:{v:2,en:1.83,c:'#c9703a',m:1},Cu:{v:1,en:1.90,c:'#c77b3f',m:1},Zn:{v:2,en:1.65,c:'#8892ad',m:1},
Br:{v:7,en:2.96,c:'#a8452f'},Ag:{v:1,en:1.93,c:'#b4bcc8',m:1},I:{v:7,en:2.66,c:'#8a4bb0'},Xe:{v:8,en:2.60,c:'#4c9db3'},Cs:{v:1,en:.79,c:'#7a49b8',m:1}};
const o={EL,fz:1,c:null};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(h,w,k)=>{const a=rgb(h);return 'rgb('+a.map(x=>Math.round(x+(w-x)*k)).join(',')+')';};
const lum=h=>{const a=rgb(h);return (.299*a[0]+.587*a[1]+.114*a[2])/255;};
o.rgb=rgb;
o.col=e=>(EL[e]||{c:'#8892ad'}).c;
o.txt=(s,x,y,p)=>{p=p||{};const c=o.c,col=C();c.save();c.globalAlpha*=p.a===undefined?1:p.a;
  c.font=(p.b===0?'500 ':p.b?'700 ':'600 ')+((p.sz||13)*(p.fix?1:o.fz))+'px '+(p.ff||'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif');
  c.textAlign=p.al||'center';c.textBaseline='middle';
  if(!p.nohalo){c.lineWidth=4;c.lineJoin='round';c.strokeStyle=col.stage;c.strokeText(s,x,y);}
  c.fillStyle=p.c||col.ink;c.fillText(s,x,y);c.restore();};
/* esfera amb llum i símbol */
o.ball=(x,y,R,hex,lab,p)=>{p=p||{};const c=o.c;c.save();c.globalAlpha*=p.a===undefined?1:p.a;
  const g=c.createRadialGradient(x-R*.35,y-R*.4,R*.1,x,y,R);g.addColorStop(0,mix(hex,255,.55));g.addColorStop(.55,hex);g.addColorStop(1,mix(hex,0,.38));
  c.beginPath();c.arc(x,y,R,0,TAU);c.fillStyle=g;c.fill();c.lineWidth=1;c.strokeStyle=mix(hex,0,.5);c.stroke();
  if(lab){c.font='700 '+(p.sz||Math.max(10,R*.8))+'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=lum(hex)>.62?'#141b2b':'#fff';c.fillText(lab,x,y+.5);}
  c.restore();};
/* electró */
o.el=(x,y,col,r,a)=>{const c=o.c;c.save();c.globalAlpha*=a===undefined?1:a;c.beginPath();c.arc(x,y,r||4.5,0,TAU);c.fillStyle=col;c.fill();c.lineWidth=1.2;c.strokeStyle=C().stage;c.stroke();c.restore();};
o.line=(x1,y1,x2,y2,col,w,dash,a)=>{const c=o.c;c.save();c.globalAlpha*=a===undefined?1:a;c.strokeStyle=col;c.lineWidth=w||1.5;c.lineCap='round';c.setLineDash(dash||[]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();};
o.arrow=(x1,y1,x2,y2,col,w,a)=>{const c=o.c,d=Math.hypot(x2-x1,y2-y1);if(d<3)return;const ux=(x2-x1)/d,uy=(y2-y1)/d,h=Math.min(4+(w||2)*2.6,d*.6);
  o.line(x1,y1,x2-ux*h*.8,y2-uy*h*.8,col,w||2,[],a);c.save();c.globalAlpha*=a===undefined?1:a;c.fillStyle=col;c.beginPath();c.moveTo(x2,y2);
  c.lineTo(x2-ux*h-uy*h*.5,y2-uy*h+ux*h*.5);c.lineTo(x2-ux*h+uy*h*.5,y2-uy*h-ux*h*.5);c.closePath();c.fill();c.restore();};
/* projecció: z cap amunt, gir (yaw) i inclinació (pitch); torna [x,y,profunditat,escala] amb una mica de perspectiva */
o.proj=(yaw,pitch,cx,cy,sc,persp)=>{const a=Math.cos(yaw),b=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=persp===undefined?.07:persp;
  return p=>{const x=p[0]*a-p[1]*b,y=p[0]*b+p[1]*a,u=p[2]*cp+y*sp,w=y*cp-p[2]*sp,s=1/(1+k*w);return [cx+x*sc*s,cy-u*sc*s,w,s];};};
/* núvol electrònic: densitat |cA·1sA + cB·1sB|² en una quadrícula, pintada amb transparència */
const off=document.createElement('canvas');
o.cloud=(x0,y0,w,h,st,A,B,cA,cB,a0,S,hex,k)=>{const nx=Math.ceil(w/st),ny=Math.ceil(h/st);if(off.width!==nx||off.height!==ny){off.width=nx;off.height=ny;}
  const g=off.getContext('2d'),im=g.createImageData(nx,ny),q=rgb(hex),n=1/(1+2*cA*cB*S);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*st,y=y0+(j+.5)*st,f=cA*Math.exp(-Math.hypot(x-A[0],y-A[1])/a0)+cB*Math.exp(-Math.hypot(x-B[0],y-B[1])/a0),
    d=Math.max(0,1-Math.exp(-k*2*f*f*n)-.12)/.88,t4=4*(j*nx+i);im.data[t4]=q[0];im.data[t4+1]=q[1];im.data[t4+2]=q[2];im.data[t4+3]=Math.round(235*d);}
  g.putImageData(im,0,0);o.c.save();o.c.imageSmoothingEnabled=true;o.c.drawImage(off,x0,y0,nx*st,ny*st);o.c.restore();};
return o;
})();
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const hexOf=s=>{s=s.trim();if(/^#[0-9a-f]{6}$/i.test(s))return s;if(/^#[0-9a-f]{3}$/i.test(s))return '#'+[1,2,3].map(i=>s[i]+s[i]).join('');return '#2350c8';};
/* text que depén del cas triat: omple una clau I18N en els dos idiomes a partir d'una plantilla */
function dyn(key,tpl,p){['ca','es'].forEach(l=>{const q=typeof p==='function'?p(l):(p||{});I18N[l][key]=(I18N[l][tpl]!==undefined?I18N[l][tpl]:I18N.ca[tpl]).replace(/\{(\w+)\}/g,(m,n)=>q[n]!==undefined?q[n]:m);});}
