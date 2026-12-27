(() => {
  const canvas = document.getElementById('sculpture');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = canvas.parentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const N = 150, M = 22, tau = Math.PI * 2;
  const add = (a,b) => a.map((v,i) => v+b[i]);
  const sub = (a,b) => a.map((v,i) => v-b[i]);
  const mul = (a,k) => a.map(v => v*k);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => mul(a,1/(Math.hypot(...a)||1));
  const center = t => {
    const r = 1.32 + .49*Math.cos(3*t);
    return [r*Math.cos(2*t), r*Math.sin(2*t), .49*Math.sin(3*t)];
  };
  const vertices = [], normals = [];
  for (let i=0;i<N;i++) {
    const t = tau*i/N, c = center(t);
    const tangent = unit(sub(center(t+.001),center(t-.001)));
    const u = unit(cross(tangent,[0,0,1])), v = unit(cross(tangent,u));
    for (let j=0;j<M;j++) {
      const a = tau*j/M;
      const n = add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));
      const radius = .31 + .012*Math.cos(a*6 + t*12);
      vertices.push(add(c,mul(n,radius)));
      normals.push(n);
    }
  }
  const faces = [];
  for (let i=0;i<N;i++) for (let j=0;j<M;j++) {
    const at = (x,y) => (x%N)*M+(y%M);
    faces.push([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]);
  }
  let width = 1, height = 1, targetX = 0, targetY = 0, px = 0, py = 0;
  let frame = 0, last = 0, visible = true, elapsed = 0;
  function resize() {
    const rect = stage.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function rotate(p, ax, ay, az) {
    let [x,y,z] = p;
    let c = Math.cos(ax), s = Math.sin(ax);
    [y,z] = [y*c-z*s,y*s+z*c];
    c = Math.cos(ay); s = Math.sin(ay);
    [x,z] = [x*c+z*s,-x*s+z*c];
    c = Math.cos(az); s = Math.sin(az);
    return [x*c-y*s,x*s+y*c,z];
  }
  const key = unit([-1,1.2,1.8]), rim = unit([1,.1,.5]), warm = unit([-.6,-1,.5]);
  const half = unit(add(key,[0,0,1]));
  function draw() {
    if (!width || !height) return;
    ctx.clearRect(0,0,width,height);
    const ax = .45 + Math.sin(elapsed*.25)*.2 + py*.35;
    const ay = elapsed*.19 + px*.42;
    const az = -.32 + Math.sin(elapsed*.2)*.1;
    const scale = Math.min(width,height)*.205;
    const points = vertices.map(p => rotate(p,ax,ay,az));
    const ns = normals.map(n => rotate(n,ax,ay,az));
    const screen = points.map(([x,y,z]) => {
      const perspective = 5.7/(5.7-z);
      return [width/2+x*scale*perspective,height/2-y*scale*perspective,z];
    });
    const ordered = faces.map(ids => ({ids, z: ids.reduce((a,i)=>a+points[i][2],0)/4})).sort((a,b)=>a.z-b.z);
    for (const {ids} of ordered) {
      const n = unit(ids.reduce((a,i)=>add(a,ns[i]),[0,0,0]));
      if (n[2] < -.12) continue;
      const diffuse = Math.max(0,dot(n,key));
      const edge = Math.pow(1-Math.max(0,n[2]),2);
      const spec = Math.pow(Math.max(0,dot(n,half)),36);
      const copper = Math.pow(Math.max(0,dot(n,warm)),2);
      const teal = Math.max(0,dot(n,rim));
      const rgb = [
        18+diffuse*72+spec*165+copper*125+edge*26,
        35+diffuse*130+spec*130+copper*55+teal*52+edge*38,
        43+diffuse*132+spec*115+copper*22+teal*47+edge*38
      ].map(v=>Math.round(Math.min(255,v)));
      ctx.fillStyle = 'rgb('+rgb.join(',')+')';
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = .65;
      ctx.beginPath();
      ids.forEach((id,i) => i ? ctx.lineTo(screen[id][0],screen[id][1]) : ctx.moveTo(screen[id][0],screen[id][1]));
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  function tick(time) {
    frame = 0;
    if (!visible || reduced.matches || document.hidden) { last = 0; return; }
    if (!last || time-last >= 32) {
      const dt = last ? Math.min((time-last)/1000,.08) : 0;
      elapsed += dt; last = time;
      px += (targetX-px)*.09; py += (targetY-py)*.09;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (!frame && visible && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
    else if (reduced.matches) draw();
  }
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    targetX = (e.clientX-r.left)/r.width*2-1;
    targetY = (e.clientY-r.top)/r.height*2-1;
  });
  stage.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    resume();
  }).observe(stage);
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  resize(); resume();
})();
