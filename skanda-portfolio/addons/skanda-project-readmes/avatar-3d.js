(() => {
  const actor = document.querySelector(".avatarWalk");
  const canvas = actor?.querySelector("canvas");
  const gl = canvas?.getContext("webgl",{alpha:true,antialias:true});
  if (!gl) return;

  function shader(type,source) {
    const result = gl.createShader(type);
    gl.shaderSource(result,source);
    gl.compileShader(result);
    return gl.getShaderParameter(result,gl.COMPILE_STATUS) ? result : null;
  }
  const vertex = shader(gl.VERTEX_SHADER,`
    attribute vec3 point;
    attribute vec3 normal;
    uniform vec3 size;
    uniform mat4 model;
    varying mediump vec3 lightNormal;
    varying mediump vec3 localPoint;
    void main() {
      vec4 p = model * vec4(point * size,1.0);
      localPoint = point;
      lightNormal = mat3(model) * (normal / size);
      gl_Position = vec4(p.x / 1.1,(p.y - 1.52) / 1.74,-p.z / 4.0,1.0);
    }
  `);
  const fragment = shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying mediump vec3 lightNormal;
    varying mediump vec3 localPoint;
    uniform vec3 color;
    uniform float material;
    uniform sampler2D portraitTexture;
    void main() {
      vec3 n = normalize(lightNormal);
      vec3 l = normalize(vec3(-0.45,0.75,0.75));
      float direct = max(dot(n,l),0.0);
      float shine = pow(max(dot(n,normalize(l+vec3(0.0,0.0,1.0))),0.0),18.0);
      vec3 base = color;
      if (material > 1.5) {
        vec4 portrait = texture2D(portraitTexture,
          vec2(localPoint.x + 0.5,0.5 - localPoint.y));
        if (portrait.a < 0.35) discard;
        gl_FragColor = portrait;
      } else {
        if (material > 0.5) {
          float thread = smoothstep(.86,.99,cos(localPoint.x * 170.0));
          base += vec3(.072 * thread);
        }
        gl_FragColor = vec4(base * (0.46+0.54*direct)+vec3(0.16*shine),1.0);
      }
    }
  `);
  if (!vertex || !fragment) return;
  const program = gl.createProgram();
  gl.attachShader(program,vertex);
  gl.attachShader(program,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  const point = gl.getAttribLocation(program,"point");
  const normal = gl.getAttribLocation(program,"normal");
  const model = gl.getUniformLocation(program,"model");
  const size = gl.getUniformLocation(program,"size");
  const color = gl.getUniformLocation(program,"color");
  const material = gl.getUniformLocation(program,"material");
  const portraitTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,portraitTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([170,107,75,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  let photoReady = false;
  const reference = new Image();
  function loadFace() {
    if (!reference?.naturalWidth) return;
    gl.bindTexture(gl.TEXTURE_2D,portraitTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,reference);
    photoReady = true;
    schedule();
  }
  gl.enableVertexAttribArray(point);
  gl.enableVertexAttribArray(normal);

  function mesh(vertices) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    return {buffer,count:vertices.length / 6};
  }
  const sphere = [];
  const ballPoint = (i,j) => {
    const a = Math.PI * i / 12;
    const b = 2 * Math.PI * j / 16;
    const p = [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];
    return [...p.map(v => v*.5),...p];
  };
  for (let i=0;i<12;i++) for (let j=0;j<16;j++) {
    const a=ballPoint(i,j), b=ballPoint(i+1,j), c=ballPoint(i+1,j+1), d=ballPoint(i,j+1);
    sphere.push(...a,...b,...c,...a,...c,...d);
  }
  const box = [];
  for (let axis=0;axis<3;axis++) for (const direction of [-1,1]) {
    const n=[0,0,0];
    n[axis]=direction;
    for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
      const p=n.map(value=>value*.5);
      p[(axis+1)%3]=u*.5;
      p[(axis+2)%3]=v*.5;
      box.push(...p,...n);
    }
  }
  const round = mesh(sphere), block = mesh(box);
  const facePanel = mesh([
    -.5,-.5,0,0,0,1, .5,-.5,0,0,0,1, .5,.5,0,0,0,1,
    -.5,-.5,0,0,0,1, .5,.5,0,0,0,1, -.5,.5,0,0,0,1
  ]);
  const identity = () => [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  function multiply(a,b) {
    return Array.from({length:16},(_,i) => {
      const row=i%4,col=Math.floor(i/4)*4;
      return a[row]*b[col]+a[row+4]*b[col+1]+a[row+8]*b[col+2]+a[row+12]*b[col+3];
    });
  }
  function joint(parent,x,y,z,pitch=0,yaw=0,roll=0) {
    const t=identity(), p=identity(), q=identity(), r=identity();
    t[12]=x;t[13]=y;t[14]=z;
    p[5]=p[10]=Math.cos(pitch);p[6]=Math.sin(pitch);p[9]=-p[6];
    q[0]=q[10]=Math.cos(yaw);q[8]=Math.sin(yaw);q[2]=-q[8];
    r[0]=r[5]=Math.cos(roll);r[1]=Math.sin(roll);r[4]=-r[1];
    return multiply(multiply(multiply(multiply(parent,t),q),p),r);
  }
  function part(geometry,parent,dims,tint,surface=0) {
    gl.bindBuffer(gl.ARRAY_BUFFER,geometry.buffer);
    gl.vertexAttribPointer(point,3,gl.FLOAT,false,24,0);
    gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);
    gl.uniformMatrix4fv(model,false,parent);
    gl.uniform3fv(size,dims);
    gl.uniform3fv(color,tint);
    gl.uniform1f(material,surface);
    gl.drawArrays(gl.TRIANGLES,0,geometry.count);
  }
  const skin=[.75,.47,.29],hair=[.10,.07,.052],jacket=[.20,.22,.26],
        collar=[.29,.31,.35],shirt=[.92,.94,.98],pants=[.10,.12,.16],
        shoe=[.32,.19,.12],lens=[.055,.09,.16],gold=[.88,.61,.16];

  function pose(time,run,direction,wave,still) {
    const stride=still||wave?0:Math.sin(time*(run?12:7))*(run?.72:.4);
    const lift=still||wave?0:Math.abs(stride)*.13;
    const root=joint(identity(),0,lift,0,run&&!wave?.12:0,wave?.05:direction*.65);
    part(round,joint(root,0,1.49,0),[.68,.45,.43],pants);
    part(round,joint(root,0,1.93,0),[.84,.95,.49],jacket,1);
    part(round,joint(root,0,2.08,.24),[.33,.61,.13],shirt);
    for (const side of [-1,1]) {
      part(round,joint(root,side*.18,2.08,.25,0,0,side*.48),[.11,.61,.09],collar);
      const leg=joint(root,side*.19,1.45,0,side*stride);
      part(round,joint(leg,0,-.35,0),[.32,.79,.36],pants);
      const shin=joint(leg,0,-.7,0,Math.max(0,-side*stride)*1.1);
      part(round,joint(shin,0,-.28,0),[.27,.68,.3],pants);
      part(round,joint(shin,0,-.61,.12),[.33,.22,.55],shoe);
      const carrying=side===1;
      const arm=joint(root,side*.43,2.19,0,carrying?-stride*.9:stride*.9,0,
        wave&&!carrying?-2.18+Math.sin(time*15)*.13:side*.2);
      part(round,joint(arm,0,-.23,0),[.26,.55,.29],jacket,1);
      const wrist=joint(arm,0,-.47,0,carrying?-1.13:-.26,0,wave&&!carrying?-.25+Math.sin(time*15)*.42:0);
      part(round,joint(wrist,0,-.18,0),[.22,.44,.23],jacket,1);
      part(round,joint(wrist,0,-.36,0),[.205,.11,.205],shirt);
      part(round,joint(wrist,0,-.43,0),[.21,.24,.2],skin);
      if (carrying) {
        const chip=joint(wrist,0,-.54,.09,.1,.12+stride*.5);
        part(block,chip,[.29,.27,.08],gold);
        part(block,joint(chip,0,0,.05),[.21,.2,.04],[.19,.31,.30]);
        for (const offset of [-.085,0,.085]) {
          part(block,joint(chip,.151,offset,0),[.07,.028,.027],gold);
          part(block,joint(chip,-.151,offset,0),[.07,.028,.027],gold);
        }
      }
    }
    const head=joint(root,0,2.59,0,.01, wave?0:-direction*.57);
    part(round,joint(head,0,-.19,0),[.3,.37,.3],skin);
    if (photoReady) {
      const headHeight = .9;
      const aspect = reference.naturalWidth / reference.naturalHeight;
      const face = joint(identity(),0,2.63+lift,.47,0,0,wave?0:stride*.065);
      part(facePanel,face,[headHeight*aspect,headHeight,1],skin,2);
      return;
    }
    part(round,head,[.59,.77,.57],skin);
    part(round,joint(head,0,.19,-.14),[.61,.48,.47],hair);
    for (const [x,y,z] of [[-.2,.29,.09],[-.04,.33,.08],[.15,.32,.05],[.25,.25,.02]]) {
      part(round,joint(head,x,y,z),[.23,.25,.32],hair);
    }
    for (const side of [-1,1]) {
      part(round,joint(head,side*.33,-.02,0),[.13,.23,.17],skin);
      part(round,joint(head,side*.155,.04,.285,0,side*.24),[.29,.2,.1],lens);
    }
    part(round,joint(head,0,.055,.305),[.16,.049,.05],hair);
    part(round,joint(head,0,-.07,.3),[.115,.17,.13],skin);
    part(round,joint(head,0,-.21,.265),[.28,.12,.13],[.29,.14,.1]);
    part(round,joint(head,0,-.197,.329),[.17,.044,.025],shoe);
  }

  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let elapsed=0;
  let previous=0;
  let frame=0;
  let visible=false;
  let hovering=false;
  let focused=false;
  function render(now) {
    frame=0;
    if (!visible||document.hidden) return;
    const wave=hovering||focused;
    if (!wave && !reduced.matches && previous) elapsed+=Math.min((now-previous)/1000,.05);
    previous=now;
    const lap=elapsed%13;
    const outward=lap<7.5;
    const distance=outward ? lap/7.5 : 1-(lap-7.5)/5.5;
    actor.style.setProperty("--avatar-position",(12+distance*73)+"%");
    const pixelRatio=Math.min(devicePixelRatio||1,2);
    const w=Math.round(canvas.clientWidth*pixelRatio), h=Math.round(canvas.clientHeight*pixelRatio);
    if (w&&h&&(canvas.width!==w||canvas.height!==h)) {
      canvas.width=w; canvas.height=h;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    pose(wave?now/1000:elapsed,!outward,outward?1:-1,wave,reduced.matches);
    if (!reduced.matches) schedule();
  }
  function schedule() {
    if (!frame&&visible&&!document.hidden) frame=requestAnimationFrame(render);
  }
  actor.addEventListener("pointerenter",() => {hovering=true; schedule();});
  actor.addEventListener("pointerleave",() => {hovering=false; schedule();});
  actor.addEventListener("focus",() => {focused=true; schedule();});
  actor.addEventListener("blur",() => {focused=false; schedule();});
  document.addEventListener("visibilitychange",() => {previous=0; schedule();});
  reduced.addEventListener("change",() => {previous=0; schedule();});
  canvas.addEventListener("webglcontextlost",() => {
    visible=false;
    actor.classList.remove("is3D");
  });
  const file = document.querySelector("#avatar-model-script")?.src;
  if (file) {
    reference.addEventListener("load",loadFace,{once:true});
    reference.src = new URL("portrait-head.png",file).href;
  }
  actor.classList.add("is3D");
  new ResizeObserver(schedule).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    previous=0;
    schedule();
  }).observe(actor);
})();
