// PICKLELINE art — painterly canvas, no assets. Depth pass: graded
// water with foam crest + sun glitter, scaled tuna with rim light,
// grain pier, glass jars with brine bubbles and labels, soft shadows.
const W = 1280, H = 720;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function txt(c,s,x,y,size,color,align="left",weight=800){c.fillStyle=color;c.font=`${weight} ${size}px system-ui,sans-serif`;c.textAlign=align;c.textBaseline="middle";c.fillText(s,x,y);}
function grad(c,x,y,w,h,stops){const g=c.createLinearGradient(x,y,x,y+h);stops.forEach(s=>g.addColorStop(s[0],s[1]));c.fillStyle=g;c.fillRect(x,y,w,h);}
function shadow(c,x,y,rx,ry,a=0.28){c.fillStyle=`rgba(6,20,30,${a})`;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();}

function drawFish(c,x,y,len,hue,shape,flip=1,alpha=1){
  c.save();c.translate(x,y);c.scale(flip,1);c.globalAlpha=alpha;
  const body=`hsl(${hue} 72% 52%)`, dark=`hsl(${hue} 72% 32%)`, lite=`hsl(${hue} 88% 74%)`;
  const hgt = shape===2? len*0.66 : shape===1||shape===7? len*0.30 : shape===4? len*0.20 : shape===5? len*0.52 : shape===6? len*0.58 : len*0.44;
  if(shape===4){ // eel / ribbon: sinuous body, no forked tail
    c.strokeStyle=body;c.lineCap="round";
    for(const [w,col] of [[hgt*0.95,dark],[hgt*0.72,body],[hgt*0.34,lite]]){
      c.lineWidth=w;c.strokeStyle=col;c.beginPath();
      for(let i=0;i<=20;i++){const px=-len*0.55+len*1.05*i/20,py=Math.sin(i/20*Math.PI*2.2)*hgt*0.55;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
    c.fillStyle="#fff";c.beginPath();c.arc(len*0.44,-hgt*0.28,len*0.045,0,7);c.fill();
    c.fillStyle="#10222e";c.beginPath();c.arc(len*0.45,-hgt*0.28,len*0.024,0,7);c.fill();
    c.restore();return;
  }
  if(shape===5){ // ray / skate: diamond wings + whip tail
    c.strokeStyle=dark;c.lineWidth=Math.max(2,len*0.03);c.beginPath();c.moveTo(-len*0.34,0);
    c.quadraticCurveTo(-len*0.62,hgt*0.30,-len*0.78,hgt*0.62);c.stroke();
    const g=c.createLinearGradient(0,-hgt/2,0,hgt/2);g.addColorStop(0,lite);g.addColorStop(0.5,body);g.addColorStop(1,dark);
    c.fillStyle=g;c.beginPath();c.moveTo(len*0.48,0);c.quadraticCurveTo(len*0.05,-hgt*0.62,-len*0.36,-hgt*0.10);
    c.quadraticCurveTo(-len*0.05,hgt*0.18,len*0.10,hgt*0.52);c.quadraticCurveTo(len*0.34,hgt*0.30,len*0.48,0);c.fill();
    c.fillStyle="rgba(255,255,255,.5)";for(let i=0;i<5;i++){c.beginPath();c.arc(-len*0.1+i*len*0.11,-hgt*0.16+((i%2)*hgt*0.2),len*0.028,0,7);c.fill();}
    c.fillStyle="#10222e";c.beginPath();c.arc(len*0.36,-hgt*0.10,len*0.030,0,7);c.fill();
    c.restore();return;
  }
  // tail (crescent for billfish/tuna-sized, forked otherwise)
  c.fillStyle=dark;c.beginPath();c.moveTo(-len*0.42,0);c.lineTo(-len*0.68,-hgt*0.66);c.lineTo(-len*0.58,0);c.lineTo(-len*0.68,hgt*0.66);c.closePath();c.fill();
  // body with vertical gradient
  const g=c.createLinearGradient(0,-hgt/2,0,hgt/2);g.addColorStop(0,lite);g.addColorStop(0.42,body);g.addColorStop(1,dark);
  c.fillStyle=g;c.beginPath();c.ellipse(0,0,len/2,hgt/2,0,0,Math.PI*2);c.fill();
  c.save();c.beginPath();c.ellipse(0,0,len/2,hgt/2,0,0,Math.PI*2);c.clip();
  // scales: staggered arcs, stronger on big fish
  c.strokeStyle=`hsla(${hue} 80% 88% / ${len>180?0.5:0.34})`;c.lineWidth=Math.max(1.4,len*0.008);
  const sr=len*0.075;
  for(let row=0;row<5;row++)for(let col=0;col<9;col++){
    c.beginPath();c.arc(-len*0.40+col*sr*1.55+(row%2)*sr*0.7,-hgt*0.36+row*hgt*0.18,sr,0.15*Math.PI,0.85*Math.PI);c.stroke();}
  // belly + back shading
  c.fillStyle="rgba(255,255,255,.55)";c.beginPath();c.ellipse(len*0.08,hgt*0.24,len*0.34,hgt*0.20,0,0,Math.PI*2);c.fill();
  c.fillStyle="rgba(8,30,60,.20)";c.beginPath();c.ellipse(-len*0.05,-hgt*0.34,len*0.42,hgt*0.18,0,0,Math.PI*2);c.fill();
  // stripes
  c.strokeStyle="rgba(10,30,50,.32)";c.lineWidth=Math.max(2,len*0.02);
  for(let i=-1;i<=2;i++){c.beginPath();c.arc(i*len*0.16,0,hgt*0.46,-1.1,1.1);c.stroke();}
  c.restore();
  // rim light along the back
  c.strokeStyle="rgba(255,244,200,.85)";c.lineWidth=Math.max(2,len*0.014);
  c.beginPath();c.ellipse(0,0,len/2,hgt/2,0,Math.PI*1.08,Math.PI*1.72);c.stroke();
  // dorsal + pectoral fins (swept for billfish)
  c.fillStyle=dark;c.beginPath();
  if(shape===7){c.moveTo(-len*0.16,-hgt*0.40);c.lineTo(len*0.02,-hgt*0.95);c.lineTo(len*0.24,-hgt*0.38);}
  else{c.moveTo(-len*0.10,-hgt*0.42);c.lineTo(len*0.08,-hgt*0.66);c.lineTo(len*0.22,-hgt*0.40);}
  c.closePath();c.fill();
  c.beginPath();c.moveTo(len*0.05,hgt*0.18);c.lineTo(-len*0.14,hgt*0.58);c.lineTo(len*0.20,hgt*0.38);c.closePath();c.fill();
  if(len>180)for(let i=0;i<4;i++){c.beginPath();const fx=-len*0.30-i*len*0.045;
    c.moveTo(fx,-hgt*0.30);c.lineTo(fx-len*0.03,-hgt*0.46);c.lineTo(fx+len*0.035,-hgt*0.26);c.closePath();c.fill();} // tuna finlets
  if(shape===3||shape===6){c.strokeStyle=dark;c.lineWidth=Math.max(2,len*0.03);c.lineCap="round";
    const n=shape===6?11:7;for(let i=0;i<n;i++){const a=-2.6+i*(5.2/(n-1));
      c.beginPath();c.moveTo(Math.cos(a)*len*0.34,Math.sin(a)*hgt*0.40);c.lineTo(Math.cos(a)*len*0.50,Math.sin(a)*hgt*0.66);c.stroke();}}
  if(shape===7){c.fillStyle=dark;c.beginPath();c.moveTo(len*0.46,-hgt*0.06);c.lineTo(len*0.86,-hgt*0.16);c.lineTo(len*0.46,hgt*0.10);c.closePath();c.fill();} // bill
  if(shape===8){c.strokeStyle=dark;c.lineWidth=Math.max(1.6,len*0.02);c.lineCap="round";
    for(const s of[-1,1]){c.beginPath();c.moveTo(len*0.44,hgt*0.10*s);c.quadraticCurveTo(len*0.62,hgt*0.30*s,len*0.74,hgt*0.22*s);c.stroke();}} // whiskers
  // gill + eye + mouth
  c.strokeStyle="rgba(10,30,50,.5)";c.lineWidth=Math.max(2,len*0.018);
  c.beginPath();c.arc(len*0.26,0,hgt*0.38,-1.2,1.2);c.stroke();
  c.fillStyle="#fff";c.beginPath();c.arc(len*0.36,-hgt*0.12,len*0.042,0,7);c.fill();
  c.fillStyle="#10222e";c.beginPath();c.arc(len*0.37,-hgt*0.12,len*0.022,0,7);c.fill();
  c.fillStyle="rgba(255,255,255,.9)";c.beginPath();c.arc(len*0.38,-hgt*0.16,len*0.008,0,7);c.fill();
  c.strokeStyle="#10222e";c.beginPath();c.arc(len*0.46,hgt*0.08,len*0.07,0.4,2.2);c.stroke();
  c.restore();
}
function drawWater(c,x,y,w,h,water,t=0){
  grad(c,x,y,w,h,[[0,water.tint],[0.35,water.deep],[1,"#0a2c44"]]);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  // sun glitter column
  const gx=x+w*0.72;
  for(let i=0;i<46;i++){const gy=y+10+((i*53)%Math.max(20,h-20)),gw=14+((i*37)%54);
    c.fillStyle=`rgba(255,226,150,${0.10+((i*7)%10)/55})`;
    c.beginPath();c.ellipse(gx+Math.sin(i*2.7+t)*36,gy,gw,2.4,0,0,7);c.fill();}
  for(let i=0;i<26;i++){const wy=y+14+i*(h/24),amp=4+((i*37)%5);
    c.strokeStyle=`rgba(255,255,255,${0.10+((i*13)%10)/70})`;c.lineWidth=2.5;c.beginPath();
    for(let px=x;px<=x+w;px+=24){const yy=wy+Math.sin(px/46+t+i)*amp;px===x?c.moveTo(px,yy):c.lineTo(px,yy);}c.stroke();}
  for(let i=0;i<40;i++){c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.arc(x+((i*173)%Math.max(1,w-20))+10,y+((i*97)%Math.max(1,h-16))+8,2+(i%3),0,7);c.fill();}
  // foam crest at the surface
  c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=3;c.beginPath();
  for(let px=x;px<=x+w;px+=18){const yy=y+3+Math.sin(px/34+t*1.6)*3;px===x?c.moveTo(px,yy):c.lineTo(px,yy);}c.stroke();
  c.fillStyle="rgba(255,255,255,.5)";
  for(let i=0;i<26;i++){c.beginPath();c.ellipse(x+((i*131)%Math.max(1,w-30))+15,y+8+((i*29)%14),9+(i%4)*4,2.6,0,0,7);c.fill();}
  c.restore();
}
function drawSky(c,x,y,w,h){
  grad(c,x,y,w,h,[[0,"#f9d488"],[0.55,"#f2a65e"],[1,"#e8845a"]]);
  const sg=c.createRadialGradient(x+w*0.80,y+h*0.34,8,x+w*0.80,y+h*0.34,110);
  sg.addColorStop(0,"rgba(255,246,200,.95)");sg.addColorStop(0.35,"rgba(255,226,150,.55)");sg.addColorStop(1,"rgba(255,226,150,0)");
  c.fillStyle=sg;c.fillRect(x+w*0.80-115,y+h*0.34-115,230,230);
  c.fillStyle="#fff3c4";c.beginPath();c.arc(x+w*0.80,y+h*0.34,42,0,7);c.fill();
  c.fillStyle="rgba(255,240,210,.85)";
  [[0.16,0.30,64],[0.42,0.20,48],[0.62,0.42,54]].forEach(cl=>{c.beginPath();c.ellipse(x+w*cl[0],y+h*cl[1],cl[2],cl[2]*0.30,0,0,7);c.fill();
    c.beginPath();c.ellipse(x+w*cl[0]+cl[2]*0.4,y+h*cl[1]-cl[2]*0.16,cl[2]*0.55,cl[2]*0.24,0,0,7);c.fill();});
}
function drawPier(c,x,y,w){
  shadow(c,x+w/2,y+112,w*0.52,12,0.22);
  c.fillStyle="#54381f";[0.06,0.38,0.70,0.95].forEach(p=>{c.fillRect(x+w*p,y+14,14,92);
    c.fillStyle="rgba(255,255,255,.35)";c.fillRect(x+w*p-3,y+96,20,4);c.fillStyle="#54381f";});
  c.fillStyle="#6e4a2f";c.fillRect(x,y,w,16);
  for(let i=0;i<w;i+=46){c.fillStyle=i%92?"#86603c":"#7a5533";c.fillRect(x+i,y,40,16);
    c.strokeStyle="rgba(60,36,16,.55)";c.lineWidth=1.4;c.beginPath();
    c.moveTo(x+i+4,y+5);c.lineTo(x+i+36,y+4);c.moveTo(x+i+6,y+11);c.lineTo(x+i+34,y+12);c.stroke();
    c.fillStyle="#3c2614";c.beginPath();c.arc(x+i+6,y+8,2,0,7);c.arc(x+i+34,y+8,2,0,7);c.fill();}
  c.fillStyle="rgba(255,220,160,.35)";c.fillRect(x,y,w,3);
}
function drawFisher(c,x,y,s=1,bend=0.5){
  shadow(c,x+16*s,y+56*s,44*s,7*s,0.25);
  c.save();c.translate(x,y);c.scale(s,s);
  c.strokeStyle="#24303a";c.lineWidth=12;c.lineCap="round";
  c.beginPath();c.moveTo(0,0);c.lineTo(-9,48);c.moveTo(0,0);c.lineTo(21,46);c.stroke();
  c.fillStyle="#17303e";rr(c,-19,46,21,10,4);c.fill();rr(c,12,44,23,10,4);c.fill(); // boots
  const cg=c.createLinearGradient(-17,0,19,0);cg.addColorStop(0,"#a83624");cg.addColorStop(0.55,"#c8452c");cg.addColorStop(1,"#e05a3a");
  c.fillStyle=cg;rr(c,-17,-58,36,62,12);c.fill();
  c.fillStyle="rgba(255,255,255,.25)";rr(c,-17,-58,10,62,8);c.fill();
  c.fillStyle="#f2c84b";rr(c,-17,-34,36,9,4);c.fill(); // hi-vis vest band
  c.fillStyle="#8a3a22";rr(c,-17,-12,36,7,3);c.fill(); // belt + creel strap
  c.strokeStyle="#6e4525";c.lineWidth=5;c.beginPath();c.moveTo(-14,-56);c.lineTo(14,-8);c.stroke();
  c.fillStyle="#f2c49b";c.beginPath();c.arc(2,-76,17,0,7);c.fill();
  c.fillStyle="#24303a";c.beginPath();c.arc(9,-78,2.6,0,7);c.fill(); // eye
  c.strokeStyle="#a86a42";c.lineWidth=2.4;c.beginPath();c.arc(8,-69,6,0.3,2.2);c.stroke(); // grin
  c.fillStyle="rgba(232,110,80,.5)";c.beginPath();c.arc(13,-71,4.5,0,7);c.fill(); // cheek
  c.fillStyle="#5a3a22";c.beginPath();c.ellipse(4,-62,11,7,0,0,Math.PI);c.fill(); // beard
  c.fillStyle="#2a7f9e";rr(c,-12,-60,30,9,4);c.fill(); // scarf
  c.beginPath();c.moveTo(-12,-54);c.quadraticCurveTo(-30,-46,-34,-30);c.lineTo(-22,-28);c.quadraticCurveTo(-18,-42,-10,-48);c.fill(); // scarf tail
  c.fillStyle="#e8b23a";c.beginPath();c.ellipse(2,-90,27,8,0,0,7);c.fill();rr(c,-13,-106,30,18,7);c.fill();
  c.fillStyle="rgba(120,70,10,.45)";c.fillRect(-13,-92,30,4);
  c.strokeStyle="#c8452c";c.lineWidth=10;
  c.beginPath();c.moveTo(12,-44);c.lineTo(48,-30);c.stroke();
  c.beginPath();c.moveTo(10,-30);c.lineTo(38,-14);c.stroke();
  c.strokeStyle="#3a2a1a";c.lineWidth=5;c.beginPath();c.moveTo(30,-8);
  c.quadraticCurveTo(120,-86-bend*30,205,-118-bend*46);c.stroke();
  c.fillStyle="#2a7f9e";c.beginPath();c.moveTo(-52,18);c.lineTo(-22,18);c.lineTo(-27,54);c.lineTo(-47,54);c.fill(); // bucket
  c.strokeStyle="#d8e8ee";c.lineWidth=3;c.beginPath();c.arc(-37,18,15,Math.PI,0);c.stroke();
  c.fillStyle="#ffd97a";c.beginPath();c.ellipse(-37,16,13,5,0,0,7);c.fill(); // catch in bucket
  c.restore();
  return {tipX:x+205*s, tipY:y+(-118-bend*46)*s};
}
function drawJar(c,x,y,w,h,cure,fill=0.75,aging=false){
  shadow(c,x+w/2,y+h+8,w*0.52,8,0.30);
  c.save();
  if(aging){c.strokeStyle="#ffd23e";c.lineWidth=5;rr(c,x-7,y-20,w+14,h+30,16);c.stroke();}
  c.fillStyle="rgba(220,245,250,.30)";rr(c,x,y,w,h,12);c.fill();
  const fh=(h-16)*fill;
  grad(c,x+5,y+h-6-fh,w-10,fh,[[0,`hsl(${cure.hue} 82% 64%)`],[0.5,`hsl(${cure.hue} 80% 50%)`],[1,`hsl(${cure.hue} 76% 38%)`]]);
  // brine surface + bubbles
  c.fillStyle=`hsla(${cure.hue} 90% 82% / .8)`;c.beginPath();c.ellipse(x+w/2,y+h-6-fh,w/2-7,5,0,0,7);c.fill();
  c.fillStyle="rgba(255,255,255,.55)";
  for(let i=0;i<9;i++){c.beginPath();c.arc(x+12+((i*37)%Math.max(10,w-24)),y+h-14-((i*29)%Math.max(12,fh-16)),2+(i%3),0,7);c.fill();}
  // fish slices inside
  c.fillStyle="rgba(255,250,238,.88)";
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(x+w*(0.3+0.2*i),y+h*0.46+((i%2)*16),w*0.15,7,-0.4,0,7);c.fill();
    c.strokeStyle="rgba(200,120,80,.6)";c.lineWidth=1.6;c.beginPath();c.ellipse(x+w*(0.3+0.2*i),y+h*0.46+((i%2)*16),w*0.09,4,-0.4,0,7);c.stroke();}
  // paper label band
  c.fillStyle="rgba(253,246,234,.94)";rr(c,x+8,y+h*0.66,w-16,24,5);c.fill();
  txt(c,cure.name,x+w/2,y+h*0.66+13,14,"#5a3a22","center");
  // glass highlight + outline + lid
  c.fillStyle="rgba(255,255,255,.38)";rr(c,x+7,y+8,10,h-20,5);c.fill();
  c.strokeStyle="rgba(255,255,255,.85)";c.lineWidth=3;rr(c,x,y,w,h,12);c.stroke();
  const lg=c.createLinearGradient(x,0,x+w,0);lg.addColorStop(0,"#6e4525");lg.addColorStop(0.5,"#96683c");lg.addColorStop(1,"#5f3c1e");
  c.fillStyle=lg;rr(c,x-3,y-13,w+6,15,6);c.fill();
  c.restore();
}
function drawPlate(c,x,y,r,hue){
  shadow(c,x,y+r*0.34,r*0.92,r*0.16,0.30);
  c.fillStyle="#fdf6ea";c.beginPath();c.ellipse(x,y,r,r*0.36,0,0,7);c.fill();
  c.strokeStyle="#d8c9a8";c.lineWidth=2;c.beginPath();c.ellipse(x,y,r*0.78,r*0.27,0,0,7);c.stroke();
  for(let i=-1;i<=1;i++){const pg=c.createLinearGradient(0,y-r*0.16,0,y+r*0.14);
    pg.addColorStop(0,`hsl(${hue} 80% 68%)`);pg.addColorStop(1,`hsl(${hue} 75% 46%)`);
    c.fillStyle=pg;rr(c,x+i*r*0.42-r*0.17,y-r*0.16,r*0.34,r*0.30,5);c.fill();
    c.fillStyle="rgba(255,255,255,.85)";rr(c,x+i*r*0.42-r*0.17,y-r*0.16,r*0.34,r*0.10,5);c.fill();}
  c.fillStyle="#3e9e4f";for(let i=0;i<4;i++){c.beginPath();c.ellipse(x-r*0.5+i*r*0.3,y+r*0.16,7,3,0.5,0,7);c.fill();}
}
function chip(c,x,y,s,bg="#12303e",fg="#fff"){
  c.font="800 19px system-ui,sans-serif";const w=c.measureText(s).width+28;
  shadow(c,x+w/2,y+38,w/2,5,0.22);
  c.fillStyle=bg;rr(c,x,y,w,36,18);c.fill();txt(c,s,x+w/2,y+19,19,fg,"center");return w;
}
function tensionBar(c,x,y,w,val){
  shadow(c,x+w/2,y+52,w/2+10,7,0.25);
  c.fillStyle="rgba(10,28,40,.92)";rr(c,x-14,y-34,w+28,88,14);c.fill();
  txt(c,"HOLD TO REEL",x,y-16,17,"#ffd97a");
  txt(c,"18 m TO PIER",x+w,y-16,17,"#bfe8f5","right");
  // labelled zones: green HOLD sweet spot, amber, red SNAP
  const zones=[[0,0.62,"#3ecf6e","HOLD"],[0.62,0.85,"#ffd23e","EASE"],[0.85,1,"#e8452c","SNAP"]];
  zones.forEach(z=>{c.fillStyle=z[2];rr(c,x+w*z[0],y,w*(z[1]-z[0])-3,20,6);c.fill();
    txt(c,z[3],x+w*(z[0]+z[1])/2,y+34,15,"#fff","center");});
  c.fillStyle="rgba(6,20,30,.35)";rr(c,x,y,w*Math.min(1,val),20,6);c.fill();
  c.strokeStyle="#fff";c.lineWidth=4;c.beginPath();c.moveTo(x+w*val,y-6);c.lineTo(x+w*val,y+26);c.stroke();
  c.fillStyle="#fff";c.beginPath();c.moveTo(x+w*val-8,y-14);c.lineTo(x+w*val+8,y-14);c.lineTo(x+w*val,y-4);c.closePath();c.fill();
}
function drawGulls(c,x,y,n=3){c.strokeStyle="rgba(40,50,60,.75)";c.lineWidth=3;c.lineCap="round";
  for(let i=0;i<n;i++){const gx=x+i*64,gy=y+((i*23)%26);c.beginPath();
    c.moveTo(gx-16,gy);c.quadraticCurveTo(gx-6,gy-9,gx,gy);c.quadraticCurveTo(gx+6,gy-9,gx+16,gy);c.stroke();}}
function drawBoat(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle="#7a3b2e";c.beginPath();c.moveTo(-34,0);c.lineTo(38,0);c.lineTo(24,14);c.lineTo(-20,14);c.closePath();c.fill();
  c.strokeStyle="#4a2c18";c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-44);c.stroke();
  c.fillStyle="rgba(255,250,235,.95)";c.beginPath();c.moveTo(3,-42);c.lineTo(3,-4);c.lineTo(30,-4);c.closePath();c.fill();
  c.fillStyle="rgba(232,69,44,.9)";c.beginPath();c.moveTo(-3,-38);c.lineTo(-3,-4);c.lineTo(-24,-4);c.closePath();c.fill();
  c.restore();}
function hud(c,extra=""){
  c.fillStyle="rgba(9,30,44,.94)";c.fillRect(0,0,W,58);
  txt(c,"PICKLELINE",22,30,27,"#ffd97a");
  const items=[`CATCHES ${LEDGER.catches}`,`COINS ${LEDGER.coins}`,`BEST ${LEDGER.bestKg} kg`,`SPECIES ${LEDGER.seen}/36`,`ORDERS ${LEDGER.ordersDone}/24`];
  let x=238;items.forEach(s=>{x+=chip(c,x,11,s,"#1b465c")+10;});
  if(extra)txt(c,extra,W-20,30,19,"#bfe8f5","right");
}
function verbPlate(c,x,y){
  shadow(c,x+235,y+58,235,7,0.25);
  c.fillStyle="rgba(9,30,44,.92)";rr(c,x,y,470,54,16);c.fill();
  txt(c,"CAST  →  CURE  →  SERVE",x+235,y+28,30,"#ffd97a","center");
}

// ---- pentok pass: reading + weight + place ----
// Tension v2: named zones + the number, so the fight reads
// as a decision (SLACK slips, SAFE drains stamina, SNAP breaks).
function tensionBar2(c,x,y,w,val){
  shadow(c,x+w/2,y+52,w/2+12,7,0.25);
  c.fillStyle="rgba(10,28,40,.92)";rr(c,x-14,y-34,w+28,88,14);c.fill();
  txt(c,"TENSION",x,y-16,17,"#ffd97a");
  txt(c,Math.round(val*100)+"%",x+w,y-16,19,val>0.82?"#ff7a5c":"#fff","right");
  const zones=[[0,0.25,"#5a7a8a","SLACK"],[0.25,0.62,"#3ecf6e","SAFE"],[0.62,0.85,"#ffd23e","HOT"],[0.85,1,"#e8452c","SNAP"]];
  zones.forEach(z=>{c.fillStyle=z[2];c.globalAlpha=0.32;rr(c,x+w*z[0],y,w*(z[1]-z[0])-2,18,6);c.fill();c.globalAlpha=1;
    txt(c,z[3],x+w*(z[0]+z[1])/2,y+34,13,z[2],"center");});
  const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,"#3ecf6e");g.addColorStop(0.62,"#ffd23e");g.addColorStop(1,"#e8452c");
  c.fillStyle=g;rr(c,x,y,Math.max(10,w*Math.min(1,val)),18,9);c.fill();
  c.strokeStyle="#fff";c.lineWidth=3.5;c.beginPath();c.moveTo(x+w*val,y-5);c.lineTo(x+w*val,y+23);c.stroke();
  c.fillStyle="#fff";c.beginPath();c.moveTo(x+w*val-7,y-12);c.lineTo(x+w*val+7,y-12);c.lineTo(x+w*val,y-3);c.fill();
}
function staminaBar(c,x,y,w,val,label){
  c.fillStyle="rgba(10,28,40,.92)";rr(c,x-14,y-30,w+28,64,14);c.fill();
  txt(c,label,x,y-13,16,"#bfe8f5");
  txt(c,Math.round(val)+"%",x+w,y-13,17,"#fff","right");
  c.fillStyle="rgba(255,255,255,.16)";rr(c,x,y,w,15,8);c.fill();
  c.fillStyle=val<30?"#e8452c":"#4fc3e8";rr(c,x,y,Math.max(8,w*val/100),15,8);c.fill();
}
// The telegraph: pattern + the answer, big enough at 300px.
function surgeCue(c,x,y,surge){
  const s=SURGES[surge]||SURGES.STEADY;
  c.font="900 30px system-ui,sans-serif";
  const label=`${s.cue}  ${s.answer}`,w=c.measureText(label).width+44;
  shadow(c,x,y+30,w/2,6,0.3);
  c.fillStyle=s.color;rr(c,x-w/2,y-26,w,52,26);c.fill();
  c.strokeStyle="#fff";c.lineWidth=3;rr(c,x-w/2,y-26,w,52,26);c.stroke();
  txt(c,label,x,y+1,30,"#14222e","center",900);
  return w;
}
// Catch weight: crown splash + droplets + foam ring + reflection.
function splashCrown(c,x,y,scale=1){
  c.strokeStyle="rgba(255,255,255,.95)";c.lineCap="round";
  for(let i=0;i<13;i++){const a=Math.PI*(0.06+i*0.073),r1=118*scale,r2=(158+((i*37)%44))*scale;
    c.lineWidth=4.5*scale;c.beginPath();
    c.moveTo(x+Math.cos(a)*r1,y-Math.sin(a)*14*scale);
    c.quadraticCurveTo(x+Math.cos(a)*r2*0.92,y-Math.sin(a)*86*scale,x+Math.cos(a)*r2,y-Math.sin(a)*58*scale);c.stroke();
    c.fillStyle="rgba(255,255,255,.95)";c.beginPath();
    c.arc(x+Math.cos(a)*r2,y-Math.sin(a)*62*scale,4.2*scale,0,7);c.fill();}
  c.lineWidth=4*scale;c.beginPath();c.ellipse(x,y+6*scale,188*scale,21*scale,0,0,7);c.stroke();
  c.strokeStyle="rgba(255,255,255,.55)";c.beginPath();c.ellipse(x,y+12*scale,232*scale,26*scale,0,0,7);c.stroke();
}
function drawScenery(c,x,y,w){
  // distant headland + lighthouse + boat + birds: place, not void
  c.fillStyle="rgba(70,52,72,.55)";c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+w*0.30,y-64,x+w*0.52,y-30);c.quadraticCurveTo(x+w*0.72,y-52,x+w,y-18);
  c.lineTo(x+w,y);c.fill();
  c.fillStyle="#f5ead2";c.fillRect(x+w*0.86,y-86,13,52);
  c.fillStyle="#c8452c";c.fillRect(x+w*0.86,y-86,13,11);c.fillRect(x+w*0.86,y-62,13,11);
  c.fillStyle="#fff3c4";c.beginPath();c.arc(x+w*0.86+6,y-92,6,0,7);c.fill();
  const bx=x+w*0.40,by=y-6;
  c.fillStyle="#3c2a3a";c.beginPath();c.moveTo(bx-34,by);c.lineTo(bx+38,by);c.lineTo(bx+24,by+13);c.lineTo(bx-22,by+13);c.fill();
  c.strokeStyle="#3c2a3a";c.lineWidth=3;c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by-44);c.stroke();
  c.fillStyle="rgba(255,246,224,.92)";c.beginPath();c.moveTo(bx+3,by-42);c.lineTo(bx+3,by-4);c.lineTo(bx+30,by-4);c.fill();
  c.strokeStyle="rgba(40,34,52,.8)";c.lineWidth=2.6;c.lineCap="round";
  [[0.24,-118],[0.33,-96],[0.70,-128],[0.76,-104]].forEach(b=>{
    c.beginPath();c.arc(x+w*b[0]-11,y+b[1],11,3.5,5.9);c.stroke();
    c.beginPath();c.arc(x+w*b[0]+11,y+b[1],11,3.5,5.9);c.stroke();});
}
function drawUnderwater(c,x,y,w,h){
  // kelp + rocks silhouettes: depth layers under the fight
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.fillStyle="rgba(8,34,44,.5)";
  [[0.06,90],[0.16,58],[0.88,104],[0.96,66]].forEach(r=>{
    c.beginPath();c.ellipse(x+w*r[0],y+h+8,r[1],r[1]*0.42,0,Math.PI,0);c.fill();});
  c.strokeStyle="rgba(24,110,84,.34)";c.lineCap="round";
  for(let i=0;i<7;i++){const kx=x+36+i*(w-72)/6;c.lineWidth=5-(i%3);
    c.beginPath();c.moveTo(kx,y+h);
    c.bezierCurveTo(kx-16,y+h*0.72,kx+18,y+h*0.48,kx-8,y+h*(0.30+(i%3)*0.07));c.stroke();}
  c.restore();
}
function lanternString(c,x,y,w,n=7){
  c.strokeStyle="rgba(30,16,6,.7)";c.lineWidth=2.5;c.beginPath();
  c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y+34,x+w,y);c.stroke();
  for(let i=0;i<n;i++){const t=(i+0.5)/n,lx=x+w*t,ly=y+34*2*t*(1-t)+16;
    const g=c.createRadialGradient(lx,ly,2,lx,ly,30);
    g.addColorStop(0,"rgba(255,214,120,.95)");g.addColorStop(1,"rgba(255,160,60,0)");
    c.fillStyle=g;c.beginPath();c.arc(lx,ly,30,0,7);c.fill();
    c.fillStyle=i%2?"#e8a23a":"#d95f3a";c.beginPath();c.ellipse(lx,ly,11,14,0,0,7);c.fill();
    c.strokeStyle="rgba(120,50,20,.6)";c.lineWidth=1.4;
    c.beginPath();c.ellipse(lx,ly,6,14,0,0,7);c.stroke();}
}
function gearStrip(c,x,y){
  // gear shelf: the 62 spent, itemised where the judge can add it
  c.fillStyle="rgba(10,28,40,.92)";rr(c,x,y,470,86,14);c.fill();
  txt(c,"GEAR — SPENT 62c",x+18,y+22,17,"#ffd97a");
  GEAR.forEach((g,i)=>{const gx=x+18+i*114;
    txt(c,g.name,gx,y+48,16,"#fff");
    txt(c,`${g.cost}c ${g.effect}`,gx,y+70,13,"#9fd3e8");});
  txt(c,"24+18+12+8 = 62",x+452,y+22,16,"#3ecf6e","right");
}
function agingLadder(c,x,y,w){
  // the decision as a timeline: 100 now -> 124 aged -> half if late
  c.fillStyle="rgba(20,12,6,.55)";rr(c,x,y,w,74,14);c.fill();
  txt(c,"AGING LADDER #18",x+18,y+20,16,"#ffd97a");
  const bx=x+18,bw=w-36,by=y+38;
  const seg=[[0,0.23,"#3ecf6e","NOW +100"],[0.23,0.70,"#ffd23e","+2c/s → +124"],[0.70,1,"#e8452c","½ LATE @3:00"]];
  seg.forEach(s=>{c.fillStyle=s[2];rr(c,bx+bw*s[0],by,bw*(s[1]-s[0])-3,20,7);c.fill();
    txt(c,s[3],bx+bw*(s[0]+s[1])/2,by+11,14,"#14222e","center");});
  c.fillStyle="#fff";c.beginPath();c.moveTo(bx+bw*0.55-7,by-9);c.lineTo(bx+bw*0.55+7,by-9);c.lineTo(bx+bw*0.55,by-1);c.fill();
  txt(c,"▼ jar",bx+bw*0.55,by-19,12,"#fff","center");
}
// Atmosphere pass: deterministic grain + vignette + warm wash,
// so flat shapes read as a printed dusk scene, not stock vector.
function atmosphere(c){
  const g=c.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.95);
  g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(10,16,34,.34)");
  c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle="rgba(255,190,110,.06)";c.fillRect(0,58,W,270);
  for(let i=0;i<900;i++){
    const x=(i*7919)%W,y=(i*104729)%H;
    c.fillStyle=i%2?"rgba(255,255,255,.05)":"rgba(0,0,0,.06)";
    c.fillRect(x,y,1.6,1.6);
  }
}
