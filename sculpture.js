(() => {
  const canvas = document.getElementById('sculpture');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let w = 1, h = 1, dpr = 1, time = 0, frame = 0, visible = true;
  let mouseX = 0, mouseY = 0, lookX = 0, lookY = 0, previous = 0;
  const path = (shape, fill, stroke, line = 1) => {
    const p = new Path2D(shape);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(p); }
  };
  function gradient(x,y,X,Y,stops) {
    const g = ctx.createLinearGradient(x,y,X,Y);
    stops.forEach(([n,c]) => g.addColorStop(n,c));
    return g;
  }
  function radial(x,y,r,stops) {
    const g = ctx.createRadialGradient(x-r*.24,y-r*.25,r*.03,x,y,r);
    stops.forEach(([n,c]) => g.addColorStop(n,c));
    return g;
  }
  function oval(x,y,rx,ry,fill,angle=0) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    ctx.fillStyle=fill; ctx.fill();
  }
  function draw() {
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const scale = Math.min(w,h)/520;
    ctx.translate((w-520*scale)/2,(h-520*scale)/2);
    ctx.scale(scale,scale);
    const glow = ctx.createRadialGradient(260,260,40,260,260,245);
    glow.addColorStop(0,'#55d8c427'); glow.addColorStop(.7,'#55d8c410'); glow.addColorStop(1,'#55d8c400');
    oval(260,260,245,245,glow);
    ctx.save();
    ctx.translate(260,480);
    ctx.scale(1,.16);
    oval(0,0,165,65,radial(0,0,165,[[0,'#0009'],[.65,'#0004'],[1,'#0000']]));
    ctx.restore();
    ctx.save();
    ctx.translate(260+lookX*4,465+Math.sin(time*1.5)*3+lookY*2);
    ctx.scale(1,1);
    ctx.translate(-260,-465);
    // Shoulders and sweatshirt
    const cloth = gradient(85,315,430,465,[[0,'#365364'],[.22,'#243c4d'],[.53,'#152b3b'],[.78,'#102332'],[1,'#244456']]);
    path('M105 463 C107 406 119 365 156 341 L210 314 Q260 299 310 314 L364 341 C401 365 413 406 415 463 Q260 481 105 463Z',cloth,'#537182',1.2);
    path('M106 461 Q112 380 156 348 Q146 395 159 464Z',gradient(104,360,164,420,[[0,'#476879'],[.55,'#294656'],[1,'#182e3d']]));
    path('M415 461 Q406 381 364 348 Q376 401 361 465Z',gradient(360,350,415,450,[[0,'#122636'],[.6,'#294657'],[1,'#1a303e']]));
    path('M156 357 Q143 401 158 459 M364 357 Q376 402 361 459',null,'#0d202e',2);
    path('M116 429 Q125 382 150 365 M374 365 Q396 386 402 422',null,'#6d8b984f',2);
    // Hood behind neck
    path('M191 324 Q179 298 207 290 Q260 276 313 290 Q341 300 329 324 L304 354 L216 354Z',gradient(190,288,328,348,[[0,'#4a6776'],[.4,'#1d3443'],[1,'#0b1b28']]),'#405d6c',1.4);
    // Neck
    path('M232 267 L230 306 Q224 317 214 322 Q258 354 306 322 Q291 314 290 304 L288 266Z',gradient(220,275,299,325,[[0,'#995b3e'],[.4,'#c38259'],[.75,'#aa6548'],[1,'#75432f']]));
    path('M232 277 Q257 299 289 277 L289 292 Q261 313 231 296Z','#75432f80');
    // Collar folds
    path('M206 302 Q224 323 260 337 Q240 345 226 363 Q197 342 187 320 Q188 307 206 302Z',gradient(188,300,250,359,[[0,'#496776'],[.5,'#263f50'],[1,'#172c3c']]),'#405967',1);
    path('M314 302 Q296 323 260 337 Q280 345 294 363 Q323 342 333 320 Q332 307 314 302Z',gradient(270,305,330,360,[[0,'#243d4e'],[.6,'#385466'],[1,'#142938']]),'#405967',1);
    path('M219 337 Q228 360 226 386 M301 337 Q292 360 294 386',null,'#0b1c29',4);
    path('M219 337 Q228 360 226 386 M301 337 Q292 360 294 386',null,'#7894a0',1.5);
    oval(226,387,2.5,5,'#91adb6'); oval(294,387,2.5,5,'#91adb6');
    // Small embroidered code emblem
    path('m329 398-6 5 6 5m12-10 6 5-6 5m-5-12-3 14',null,'#79ddcd',1.8);
    path('M193 448 Q260 441 327 448',null,'#456173',1.2);
    // Head follows pointer gently
    ctx.save();
    ctx.translate(260+lookX*8,292+lookY*3);
    ctx.rotate(lookX*.035+Math.sin(time*.7)*.012);
    ctx.translate(-260,-292);
    oval(195,211,13,23,radial(195,211,27,[[0,'#d8976b'],[.6,'#b36d4b'],[1,'#79452f']]),-.15);
    oval(325,211,13,23,radial(325,211,27,[[0,'#d8976b'],[.6,'#b36d4b'],[1,'#79452f']]),.15);
    path('M194 203 Q204 205 199 220 M326 203 Q316 205 321 220',null,'#874b35',2);
    const skin = radial(256,202,100,[[0,'#f0b889'],[.38,'#dfa174'],[.72,'#c38259'],[1,'#8c5038']]);
    path('M197 182 Q196 128 260 124 Q324 128 323 182 L319 232 Q315 262 289 282 Q275 294 260 295 Q245 294 231 282 Q205 262 201 232Z',skin,'#9c6042',1);
    oval(218,233,14,7,'#c9785b43'); oval(302,233,14,7,'#c9785b43');
    // Brows
    path('M210 190 Q225 179 243 188 M277 188 Q295 179 310 190',null,'#392b28',5);
    const blink = Math.pow(Math.max(0,Math.cos(time*1.65)),160);
    const eyeHeight = Math.max(1,6*(1-blink));
    for (const x of [229,291]) {
      oval(x,207,13,eyeHeight,'#f3e4d5');
      if (eyeHeight>2) {
        oval(x+lookX*2,207+lookY,5,Math.min(5,eyeHeight),'#403129');
        oval(x+lookX*2,207+lookY,2.7,Math.min(3.8,eyeHeight),'#151b20');
        oval(x-1.8,205,1.3,1.3,'#fff4df');
      }
    }
    path('M258 207 Q254 222 250 230 Q258 236 268 230',null,'#a76145',2);
    path('M245 251 Q259 257 275 250',null,'#804739',2.2);
    path('M251 258 Q261 261 269 257',null,'#e6a17a',1.4);
    // Sculpted hair silhouette and layered highlights
    const hair = gradient(195,125,320,205,[[0,'#40505b'],[.22,'#26333b'],[.55,'#18232c'],[1,'#0c1922']]);
    path('M196 207 Q184 180 191 157 Q183 139 204 128 Q204 110 226 108 Q242 91 262 101 Q282 92 299 106 Q323 109 329 133 Q344 151 331 181 L322 207 L316 181 Q305 171 298 154 Q277 172 249 168 Q220 167 204 184 L202 208Z',hair,'#34434a',1.5);
    path('M198 156 Q207 124 242 119 Q270 114 290 107 Q271 130 242 137 Q216 141 198 166Z',gradient(200,117,268,158,[[0,'#52616a'],[.45,'#33434e'],[1,'#1b2933']]));
    path('M205 174 Q223 147 258 145 Q286 142 304 121 Q294 149 259 157 Q225 157 205 180Z',gradient(210,136,296,159,[[0,'#394b56'],[.5,'#283742'],[1,'#172630']]));
    path('M203 148 Q220 123 250 122 M210 157 Q229 135 259 132 M224 160 Q247 150 267 148 M267 139 Q291 130 302 115 M303 134 Q320 149 323 169',null,'#71818a80',1.7);
    ctx.restore();
    ctx.restore();
  }
  function resize() {
    const r=stage.getBoundingClientRect();
    w=r.width; h=r.height; dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr); draw();
  }
  function tick(now) {
    frame=0;
    if (!visible || document.hidden || reduced.matches) { previous=0; return; }
    const dt=previous ? Math.min((now-previous)/1000,.05) : 0;
    previous=now; time+=dt;
    lookX+=(mouseX-lookX)*.06; lookY+=(mouseY-lookY)*.06;
    draw(); frame=requestAnimationFrame(tick);
  }
  function resume() {
    if (!frame && visible && !document.hidden && !reduced.matches) frame=requestAnimationFrame(tick);
    else if (reduced.matches) draw();
  }
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect();
    mouseX=(e.clientX-r.left)/r.width*2-1; mouseY=(e.clientY-r.top)/r.height*2-1;
  });
  stage.addEventListener('pointerleave',()=>{ mouseX=0; mouseY=0; });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(es=>{ visible=es[0].isIntersecting; resume(); }).observe(stage);
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  resize(); resume();
})();
