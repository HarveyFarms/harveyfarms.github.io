const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const caption = document.querySelector('figcaption span');
const {sin,cos,PI} = Math;
const shapes = ['Trefoil knot','Torus','Cinquefoil knot'];
let shape = 0, angle = .35, drag;

// Sweep a circular cross-section along each parametric curve.
function point(t) {
  if (shape === 1) return [2*cos(t),2*sin(t),0];
  const n = shape === 0 ? 3 : 5;
  const r = 2 + cos(n*t);
  return [r*cos(2*t),r*sin(2*t),sin(n*t)];
}
function unit(v) {return v.map(x=>x/Math.hypot(...v))}
function cross([a,b,c],[x,y,z]) {return [b*z-c*y,c*x-a*z,a*y-b*x]}
function ring(t) {
  const p = point(t);
  const tangent = unit(point(t+.001).map((v,i)=>v-p[i]));
  const u = unit(cross(tangent,[0,0,1]));
  const v = cross(tangent,u);
  const radius = [.69,.83,.46][shape];
  const tilt = shape === 1 ? .95 : .48;
  return Array.from({length:36},(_,j)=>{
    const a = j*PI/18;
    const [x,y,z] = p.map((k,i)=>k+radius*(cos(a)*u[i]+sin(a)*v[i]));
    const b = x*sin(angle)+y*cos(angle);
    return [x*cos(angle)-y*sin(angle),b*cos(tilt)-z*sin(tilt),b*sin(tilt)+z*cos(tilt)];
  });
}
function draw() {
  const count = [156,88,216][shape];
  const rings = Array.from({length:count},(_,i)=>ring(2*PI*i/count));
  const points = rings.flat();
  const bounds = [0,1].map(i=>{
    const coords = points.map(p=>p[i]);
    return [Math.min(...coords),Math.max(...coords)];
  });
  const [[l,r],[t,b]] = bounds;
  const scale = Math.min(1100/(r-l),890/(b-t));
  const faces = [];
  rings.forEach((row,i)=>{
    const next = rings[(i+1)%count];
    row.forEach((p,j)=>{
      const k = (j+1)%row.length;
      const quad = [p,row[k],next[k],next[j]];
      faces.push({quad,z:quad.reduce((s,q)=>s+q[2],0)});
    });
  });
  ctx.clearRect(0,0,1200,960);
  ctx.fillStyle='#faf9f5';
  ctx.strokeStyle='#234ae2';
  ctx.lineWidth=2.2;
  ctx.lineJoin='round';
  // Paint distant faces first so the front mesh hides the back.
  faces.sort((a,b)=>a.z-b.z).forEach(({quad})=>{
    ctx.beginPath();
    for(const [x,y] of quad) ctx.lineTo(600+(x-(l+r)/2)*scale,480+(y-(t+b)/2)*scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}
function show(index) {
  shape = (index+shapes.length)%shapes.length;
  caption.textContent = 'Fig. 0'+(shape+1)+' — '+shapes[shape];
  draw();
}
document.querySelectorAll('button').forEach((button,i)=>{
  button.onclick = ()=>show(shape+(i?1:-1));
});
canvas.onpointerdown = e=>{
  canvas.setPointerCapture(e.pointerId);
  drag=e.clientX;
};
canvas.onlostpointercapture = ()=>drag=undefined;
canvas.onpointermove = e=>{
  if(drag===undefined) return;
  angle+=(e.clientX-drag)/100;
  drag=e.clientX;
  draw();
};
show(0);
