// Coordenadas de garden.webp (1672 × 941), también en móvil y durante el zoom de entrada.
const canvas = document.querySelector('#pond-life');
const pond = document.querySelector('#pond');
const art = document.querySelector('#garden-art .scene-image');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let reduceMotion = reduced.matches;
// Una sola caja para layoutSpots(), el lienzo y la textura de refracción.
// El margen vertical absorbe la escala inicial incluso con la cabecera móvil.
const crop = {x:554, y:660, w:560, h:200};
for (const element of [pond,canvas]) {
  Object.assign(element.dataset, {
    x:100*crop.x/1672, y:100*crop.y/941, w:100*crop.w/1672, h:100*crop.h/941
  });
}

const shore = [
  [617,763],[632,753],[656,745],[669,732],[670,718],[710,714],
  [730,710],[760,706],[788,703],[816,701],[833,693],[857,694],
  [884,695],[907,693],[932,698],[955,697],[980,700],[989,708],
  [1015,713],[1042,713],[1046,722],[1056,725],[1073,737],[1086,758],
  [1094,784],[1076,788],[1058,796],[1047,807],[1044,818],[1021,821],
  [1002,827],[994,824],[982,830],[959,834],[934,834],[906,829],
  [890,831],[865,827],[851,826],[847,821],[831,826],[811,821],
  [784,820],[762,815],[749,811],[733,813],[716,808],[691,808],
  [678,802],[665,797],[654,797],[645,788],[631,780],[617,776]
];
const waterPath = new Path2D();
for (const [x,y] of shore) waterPath.lineTo(x,y);
waterPath.closePath();

// La zona situada a partir de x=970 queda libre para el saludo de la derecha.
const projection = 0.62;
const lap = 38000;
const tau = Math.PI * 2;

// Curvas cerradas con tangentes continuas. Medimos el recorrido en el plano
// del agua antes de proyectar, para no acelerar en las curvas de los extremos.
function route(points) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  const [start,...controls] = points.map(([x,y]) => [x,y/projection]);
  path.setAttribute('d', 'M'+start+' C'+controls.join(' ')+' '+start+' Z');
  const length = path.getTotalLength();
  const count = Math.ceil(length);
  const samples = Array.from({length:count}, (_,i) => path.getPointAtLength(i*length/count));
  function at(distance) {
    const index = ((distance / length + 2) % 1) * count;
    const i = Math.floor(index), f = index-i;
    const a = samples[i], b = samples[(i+1)%count];
    return {x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f};
  }
  return {at,length};
}

const fish = [
  {src:'./assets/koi-vivo.webp', size:116, phase:0.20, period:1860, opacity:.86,
   points:[[679,766], [679,738],[772,743],[821,728],
           [870,713],[936,717],[936,757],
           [936,797],[868,806],[807,793],
           [746,780],[679,794]]},
  {src:'./assets/koi-champan.webp', size:106, phase:0.68, period:2140, opacity:.83,
   points:[[694,762], [694,735],[762,747],[817,734],
           [872,721],[921,720],[921,756],
           [921,792],[865,798],[814,793],
           [763,788],[694,789]]}
];
const layer = document.createElement('canvas');
const body = layer.getContext('2d');
const waves = [];
let frame = 0, last = null, clock = 0, swimTime = 0, visible = false;
let bounds, basePixels, mask;
const tile = document.createElement('canvas');
const tctx = tile.getContext('2d');
const water = document.createElement('canvas');
const waterCtx = water.getContext('2d', {willReadFrequently:true});
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));

function drawFish(f) {
  if (!f.img.complete || !f.img.naturalWidth) return;
  // Desfase estable con pequeñas variaciones de velocidad para no alcanzarse.
  const cycle = (swimTime % lap) / lap + f.phase;
  const distance = (cycle + .019*Math.sin(tau*cycle) + .008*Math.sin(2*tau*cycle+f.phase))*f.length;
  const beat = tau*swimTime/f.period + f.phase*5;
  const slices = 34, width = f.size/slices, height = 1.10*f.size*f.img.height/f.img.width;
  // El agua y sus reflejos se transparentan sobre las escamas.
  body.globalAlpha = f.opacity;
  // La cabeza guía y cada tramo de la cola sigue la curva, con retardo lateral.
  for (let i=0; i<slices; i++) {
    const u = (i+.5)/slices, s = distance + (u-.5)*f.size;
    const center = f.at(s), a = f.at(s-3), b = f.at(s+3);
    const angle = Math.atan2(b.y-a.y,b.x-a.x);
    const flex = Math.max(0,1-u/.69);
    const bend = flex*flex*Math.sin(beat-3*flex)*f.size*.059;
    body.save();
    body.translate(center.x,center.y);
    body.rotate(angle);
    const sw = f.img.width/slices;
    body.drawImage(f.img,i*sw,0,sw,f.img.height,-width/2-.48,-height/2+bend,width+.96,height);
    body.restore();
  }
}

// Guardamos agua y máscara una sola vez. La onda tampoco puede tomar
// como muestra un píxel de tierra al refractar junto al borde.
function prepareWater() {
  tile.width = water.width = crop.w;
  tile.height = water.height = crop.h;
  waterCtx.translate(-crop.x,-crop.y);
  waterCtx.fill(waterPath);
  mask = waterCtx.getImageData(0,0,water.width,water.height).data;
  waterCtx.drawImage(art,0,0);
  basePixels = waterCtx.getImageData(0,0,water.width,water.height).data;
}

// Reflejos del cielo sobre la cresta y un surco de sombra justo detrás.
// El brillo se atenúa en los extremos y cambia según el lado de la onda.
function drawCrests(wave, radius, scale, age) {
  const fade = wave.still ? 1-age : 1-age**2.6*(3-2*age);
  const phase = wave.still ? 0 : age;
  const spacing = wave.still ? 18 : 20 + 15*age;
  const thickness = clamp(2.5*1672/art.clientWidth,3.9,6.7);
  ctx.save();
  ctx.translate(wave.x,wave.y);
  ctx.scale(1,scale);
  for (let i=0; i<3; i++) {
    const r = radius - i*spacing;
    if (r<2) break;
    const strength = fade * Math.min(1,(r-2)/12) * (1-.115*i);
    const light = ctx.createLinearGradient(-r,0,r,0);
    const shadow = ctx.createLinearGradient(-r,0,r,0);
    for (const [t,a] of [[0,.32],[.14,.95],[.36,1],[.58,.76],[.82,1],[1,.23]]) {
      light.addColorStop(t,'rgba(255,254,233,'+a+')');
      shadow.addColorStop(t,'rgba(16,67,77,'+a+')');
    }
    // Las bandas se ensanchan al dispersarse. La ligera asimetría sigue
    // los reflejos del jardín y evita el aspecto de un aro de interfaz.
    const crest = new Path2D();
    for (let j=0; j<=96; j++) {
      const a = tau*j/96;
      const d = r + Math.min(1,r/40) * (1.2*Math.sin(3*a+phase*3+i) + .7*Math.sin(7*a-phase*2));
      crest.lineTo(d*Math.cos(a),d*Math.sin(a));
    }
    crest.closePath();
    ctx.save();
    ctx.translate(0,thickness*.94);
    ctx.strokeStyle=shadow;
    ctx.globalAlpha=.64*strength;
    ctx.lineWidth=thickness*1.38;
    ctx.stroke(crest);
    ctx.restore();
    ctx.strokeStyle=light;
    ctx.globalAlpha=.24*strength;
    ctx.lineWidth=thickness*2.6;
    ctx.stroke(crest);
    ctx.globalAlpha=strength;
    ctx.lineWidth=thickness;
    ctx.stroke(crest);
  }
  ctx.restore();
}

function drawRipple(wave) {
  const age = (clock-wave.start)/wave.duration;
  const gain = (1-age)**1.05, W = water.width, H = water.height;
  const x = wave.x-crop.x, y = wave.y-crop.y, scale = .48;
  // El primer frente del saludo parte del borde del flotador.
  const start = wave.greeting ? 42 : 12;
  const radius = wave.still ? start+60 : start+185*(1-(1-age)**1.32);
  const band = 13, reach = radius+band;
  const x0=clamp(Math.floor(x-reach),0,W), x1=clamp(Math.ceil(x+reach),0,W);
  const y0=clamp(Math.floor(y-reach*scale),0,H), y1=clamp(Math.ceil(y+reach*scale),0,H);
  const width=x1-x0, height=y1-y0;
  const out=tctx.createImageData(width,height), data=out.data;
  let i=0;
  for(let py=y0;py<y1;py++) for(let px=x0;px<x1;px++,i+=4) {
    if(mask[(py*W+px)*4+3]!==255) continue;
    const dx=px-x, dy=(py-y)/scale, d=Math.sqrt(dx*dx+dy*dy);
    if(d<1) continue;
    const a=(d-radius)/band;
    if(a < -2 || a > 1) continue;
    const envelope=Math.exp(-1.6*(a+.5)**2), phase=a*10+(wave.still?0:age*2.3);
    const shift=Math.sin(phase)*envelope*gain*3.2;
    const sx=clamp(Math.round(px+dx/d*shift),0,W-1), sy=clamp(Math.round(py+dy/d*shift*scale),0,H-1);
    const k=(sy*W+sx)*4;
    if(mask[k+3]!==255) continue;
    const spec=Math.cos(phase-.4)*envelope*gain*12;
    data[i]=basePixels[k]+spec;
    data[i+1]=basePixels[k+1]+spec;
    data[i+2]=basePixels[k+2]+spec;
    data[i+3]=255*.60*envelope*gain;
  }
  tctx.putImageData(out,0,0);
  ctx.drawImage(tile,0,0,width,height,crop.x+x0,crop.y+y0,width,height);
  drawCrests(wave,radius,scale,age);
}

function draw() {
  if (!bounds || !visible || document.hidden) return;
  const {x,y,w,h} = bounds;
  body.resetTransform();
  body.clearRect(0,0,layer.width,layer.height);
  body.setTransform(layer.width/w,0,0,projection*layer.height/h,-x*layer.width/w,-y*layer.height/h);
  fish.forEach(drawFish);
  ctx.resetTransform();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,-x*canvas.width/w,-y*canvas.height/h);
  ctx.clip(waterPath);
  ctx.shadowOffsetY = 5*canvas.height/h;
  ctx.shadowBlur = 4*canvas.width/w;
  ctx.shadowColor = 'rgba(25,65,68,.32)';
  ctx.drawImage(layer,x,y,w,h);
  ctx.shadowColor = 'transparent';
  for (const wave of waves) drawRipple(wave);
  ctx.restore();
}

function step(now) {
  frame = 0;
  if (!visible || document.hidden) return;
  const delta = last===null ? 0 : Math.min(now-last,60);
  clock += delta;
  if (!reduceMotion) swimTime += delta;
  last = now;
  while (waves.length && clock-waves[0].start >= waves[0].duration) waves.shift();
  if (canvas.dataset.waves !== String(waves.length)) canvas.dataset.waves = String(waves.length);
  draw();
  if (!reduceMotion || waves.length) frame=requestAnimationFrame(step);
}

function sync() {
  cancelAnimationFrame(frame);
  frame=0;
  last=null;
  if (!visible || document.hidden) return;
  draw();
  if (!reduceMotion || waves.length) frame=requestAnimationFrame(step);
}

function resize() {
  const image=art.getBoundingClientRect();
  if (!art.naturalWidth || !image.width || !image.height) return;
  // Al pasar a móvil el texto se coloca antes de la imagen. Puede cambiar
  // su posición después de layoutSpots(), aunque la imagen ya tenga su ancho.
  const top = art.offsetTop + art.offsetHeight*crop.y/art.naturalHeight;
  if (Math.abs(parseFloat(canvas.style.top)-top)>.1) {
    pond.style.top=canvas.style.top=top+'px';
  }
  const box=canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const sx=art.naturalWidth/image.width, sy=art.naturalHeight/image.height;
  const x=(box.left-image.left)*sx, y=(box.top-image.top)*sy;
  const w=box.width*sx, h=box.height*sy;
  bounds={x,y,w,h};
  // El botón comparte la caja del lienzo, pero solo el agua acepta puntero.
  pond.style.clipPath='polygon('+shore.map(([px,py]) =>
    (px-x)*100/w+'% '+(py-y)*100/h+'%').join(',')+')';
  const dpr=Math.min(devicePixelRatio||1,2);
  const width=Math.max(1,Math.round(box.width*dpr)), height=Math.max(1,Math.round(box.height*dpr));
  if (canvas.width!==width || canvas.height!==height) {
    canvas.width=width;
    canvas.height=height;
    // Evita que una tira de la aleta ocupe menos de un píxel en móvil.
    layer.width=Math.max(crop.w,width);
    layer.height=Math.max(crop.h,height);
  }
  draw();
}

for (const f of fish) {
  Object.assign(f,route(f.points));
  f.img=new Image();
  f.img.onload=draw;
  f.img.src=f.src;
}
const observer = new ResizeObserver(resize);
observer.observe(canvas);
observer.observe(art);
observer.observe(art.parentElement);
new MutationObserver(resize).observe(canvas,{attributes:true,attributeFilter:['style']});
art.addEventListener('load',resize);
art.closest('.garden-view').addEventListener('animationend',event => {
  if (event.animationName==='appear') resize();
});
new IntersectionObserver(([entry]) => {
  visible=entry.isIntersecting;
  sync();
}).observe(canvas);
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',event => {
  reduceMotion=event.matches;
  waves.length=0;
  canvas.dataset.waves='0';
  sync();
});
resize();

export function touchPond(point) {
  if (!bounds || document.hidden || !visible) return;
  // El flotador está anclado a la ilustración. El tamaño mínimo de su botón
  // en móvil no debe desplazar la onda hasta las piedras de la orilla.
  // Con teclado, dejar libre el centro que ocupa la etiqueta de foco.
  let x=art.clientWidth<560 ? 686 : 742, y=765;
  if (point==='piplup') {
    x=1020;
    y=773;
  } else if (point) {
    const image=art.getBoundingClientRect();
    if (!image.width || !image.height) return;
    x=(point.x-image.left)*art.naturalWidth/image.width;
    y=(point.y-image.top)*art.naturalHeight/image.height;
  }
  // Fuera de draw() el contexto vuelve a la matriz identidad.
  if (!ctx.isPointInPath(waterPath,x,y)) return;
  if (!basePixels) prepareWater();
  if (waves.length===3) waves.shift();
  waves.push({x,y,start:clock,greeting:point==='piplup',still:reduceMotion,
              duration:reduceMotion?360:2150});
  canvas.dataset.waves=String(waves.length);
  if (!frame) sync();
}

