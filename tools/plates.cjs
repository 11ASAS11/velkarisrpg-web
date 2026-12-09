// Pixel-art rank plates drawn in code: chunky beveled tag, dark outline, bold pixel letters.
const sharp=require('sharp'),path=require('path');
const OUT=process.argv[2];
const G={
V:['10001','10001','10001','10001','01010','01010','00100'],
I:['111','010','010','010','010','010','111'],
P:['11110','10001','10001','11110','10000','10000','10000'],
M:['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
C:['01110','10001','10000','10000','10000','10001','01110'],
U:['10001','10001','10001','10001','10001','10001','01110'],
S:['01111','10000','10000','01110','00001','00001','11110'],
T:['11111','00100','00100','00100','00100','00100','00100'],
O:['01110','10001','10001','10001','10001','10001','01110'],
E:['11111','10000','10000','11110','10000','10000','11111'],
L:['10000','10000','10000','10000','10000','10000','11111'],
K:['10001','10010','10100','11000','10100','10010','10001'],
A:['01110','10001','10001','11111','10001','10001','10001'],
R:['11110','10001','10001','11110','10100','10010','10001'],
'+':['00000','00100','00100','11111','00100','00100','00000'],
};
// bold: OR each row with itself shifted one cell right
const bold=g=>g.map(r=>{const a=(r+'0').split('');return a.map((c,i)=>c==='1'||(i>0&&r[i-1]==='1')?'1':'0').join('')});
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const css=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
const hsl=(h,s,l)=>{const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return [f(0),f(8),f(4)].map(v=>Math.round(v*255))};
const RANKS=[
 ['vip','VIP',['#7dff8a','#33d457','#1f9a3c','#12632a']],
 ['vipp','VIP+',['#e6ff70','#b4ee1e','#7fae10','#4d6a08']],
 ['mvp','MVP',['#8ff6ff','#1fd3ea','#0f97ad','#0a5d6c']],
 ['mvpp','MVP+',['#9bbcff','#4a7dff','#2c52c9','#1b317d']],
 ['mvppp','MVP++',['#ffc27a','#ff8424','#cf5a12','#7d330b']],
 ['mvpppp','MVP+++',['#fff08a','#ffc81f','#cf930b','#7d5607']],
 ['custom','CUSTOM',null],
 ['plus','VELKARIS+',['#ffe98a','#ffb21f','#d9730f','#7d3a08']],
];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const [id,text,pal] of RANKS){
  seed=7+id.length*31;
  const glyphs=[...text].map(ch=>ch==='M'?G[ch]:bold(G[ch]));
  const tw=glyphs.reduce((s,g)=>s+g[0].length,0)+2*(glyphs.length-1);
  const padX=5,padT=3,padB=4,TH=7,SIDE=3,M=1;
  const fw=tw+padX*2,fh=TH+padT+padB;
  const W=fw+M*2+2,H=fh+SIDE+M*2+3;
  const px=new Map();const put=(x,y,c)=>px.set(x+','+y,c);const get=(x,y)=>px.get(x+','+y);
  const x0=M+1,y0=M+1,x1=x0+fw-1,yf=y0+fh-1,ys=yf+SIDE;
  const OL=hex('#140b22'),SH=[10,5,20,0.45];
  const colAt=(x,row)=>{ // face colour per column (rainbow for CUSTOM)
    if(pal) return pal.map(hex);
    const h=290+((x-x0)/fw)*-110; // magenta -> cyan
    return [hsl(h,1,.74),hsl(h,.95,.6),hsl(h,.85,.42),hsl(h,.8,.26)];
  };
  const corner=(x,y,a,b,c,d)=>(x===a||x===b)&&(y===c||y===d);
  // drop shadow
  for(let y=y0+2;y<=ys+2;y++)for(let x=x0+1;x<=x1+1;x++)if(!corner(x,y,x0+1,x1+1,y0+2,ys+2))put(x,y,SH);
  // outline box
  for(let y=y0-1;y<=ys+1;y++)for(let x=x0-1;x<=x1+1;x++)if(!corner(x,y,x0-1,x1+1,y0-1,ys+1))put(x,y,OL);
  // face + side
  for(let y=y0;y<=ys;y++)for(let x=x0;x<=x1;x++){
    if(corner(x,y,x0,x1,y0,ys))continue;
    const [L,Md,D,Sd]=colAt(x);
    let c;
    if(y>yf){c=y===yf+1?mix(D,Sd,.35):Sd; if((x-x0)%6===5&&y>yf+1)c=mix(Sd,OL,.35);} // side with seams
    else{
      const t=(y-y0)/fh;c=mix(L,Md,Math.min(1,t*1.6));
      if(y===y0||x===x0)c=mix(L,[255,255,240],.45);
      if(y===y0+1&&x>x0)c=mix(c,L,.6);
      if(y===yf||x===x1)c=D;
      const r=rnd();if(y>y0+1&&y<yf&&x>x0&&x<x1){if(r<.09)c=mix(c,L,.5);else if(r>.93)c=mix(c,D,.35);}
    }
    put(x,y,c);
  }
  // studs on top ranks
  if(['mvppp','mvpppp','custom','plus'].includes(id)){
    for(const [sx,sy] of [[x0+2,y0+2],[x1-2,y0+2],[x0+2,yf-2],[x1-2,yf-2]]){put(sx,sy,[255,250,225]);put(sx,sy+1,colAt(sx)[2]);}
  }
  // letters: outline, extrude, fill
  const on=new Set();let cx=x0+padX;
  for(const g of glyphs){g.forEach((r,yy)=>[...r].forEach((b,xx)=>{if(b==='1')on.add((cx+xx)+','+(y0+padT+yy))}));cx+=g[0].length+2;}
  const cells=[...on].map(k=>k.split(',').map(Number));
  for(const [x,y] of cells)for(let dy=-1;dy<=2;dy++)for(let dx=-1;dx<=1;dx++)if(!on.has((x+dx)+','+(y+dy)))put(x+dx,y+dy,OL);
  for(const [x,y] of cells)if(!on.has(x+','+(y+1)))put(x,y+1,mix(colAt(x)[3],OL,.3));
  const CREAM=[255,248,228],TOP=[255,255,250],LOW=[236,226,205];
  for(const [x,y] of cells){const top=!on.has(x+','+(y-1)),bot=!on.has(x+','+(y+1));put(x,y,top?TOP:bot?LOW:CREAM);}
  // SVG with merged horizontal runs
  let r='';for(let y=0;y<H;y++){let x=0;while(x<W){const c=get(x,y);if(!c){x++;continue}let n=1;while(get(x+n,y)===c||(get(x+n,y)&&String(get(x+n,y))===String(c)))n++;
    const fill=c.length===4?`rgba(${c[0]},${c[1]},${c[2]},${c[3]})`:css(c);r+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${fill}"/>`;x+=n;}}
  const U=16;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*U}" height="${H*U}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${r}</svg>`;
  sharp(Buffer.from(svg)).webp({lossless:true}).toFile(path.join(OUT,`rank-${id}.webp`)).then(i=>console.log(id,i.width+'x'+i.height,i.size));
}
