/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: on computers the home page photo forms from 3D dots, settles into the real photo,
   follows the cursor as dots, and bursts into a dither explosion on scroll. Phones keep the normal photo.
   Why: Dan asked for a particle portrait of his picture. How: WebGL canvas over the existing <img>; if anything is missing, or the
   visitor asked for less motion, the normal photo stays. */
(function () {
  var img = document.querySelector('.home-photo img');
  if (!img || !window.WebGLRenderingContext) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return; /* phones and tablets: normal photo */

  function start() {
    var fig = img.parentNode, canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return;

    /* sample the photo */
    var W = 240, H = 300, s = document.createElement('canvas'), c = s.getContext('2d'), px;
    s.width = W; s.height = H;
    var k = Math.min(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    try { c.drawImage(img, (W - dw) / 2, H - dh, dw, dh); px = c.getImageData(0, 0, W, H).data; } catch (e) { return; }
    var data = [];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var i = (y * W + x) * 4, a = px[i + 3] / 255;
      if (a < 0.08) continue;
      var r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
      var nx = (x + 0.5) / W * 2 - 1, ny = 1 - (y + 0.5) / H * 2;
      /* depth: a soft dome over the face and body, plus a little relief from light and shade */
      var z = Math.max(0, 1 - nx * nx * 1.6 - (ny - 0.15) * (ny - 0.15) * 0.7) * 0.34 + (0.299 * r + 0.587 * g + 0.114 * b) * 0.07;
      data.push(nx, ny, z, r, g, b, a, Math.random());
    }
    if (!data.length) return;
    var count = data.length / 8;

    function shader(type, src) {
      var sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    }
    var PAD = 0.7; /* extra room round the photo for the burst */
    var vs = shader(gl.VERTEX_SHADER,
      'attribute vec3 p;attribute vec4 col;attribute float seed;' +
      'uniform float t,intro,size,near,burst,pad,grid;uniform vec2 rot,mouse;varying vec4 v;varying float vB;' +
      'void main(){vec3 q=p;' +
      'vec2 d=(q.xy-mouse)*vec2(1.0,1.25);float f=near*smoothstep(0.34,0.0,length(d));' +
      'q.xy+=normalize(d+0.0001)*f*(0.05+0.09*seed);q.z+=f*(0.15+0.35*seed);' +
      'q.z+=sin(t*1.3+seed*6.283)*0.008;' +
      'vec3 away=vec3(cos(seed*91.0)*1.6,sin(seed*57.0)*1.6,sin(seed*23.0));' +
      'q=mix(q,away,intro*intro);' +
      'float b=smoothstep(seed*0.35,0.55+seed*0.45,burst);' +
      'vec2 out_=normalize(q.xy-vec2(0.0,0.15)+vec2(cos(seed*40.0),sin(seed*40.0))*0.35);' +
      'q.xy+=out_*b*(0.25+1.3*fract(seed*7.31));q.z+=b*(fract(seed*3.7)-0.3)*0.8;' +
      'q.xy=mix(q.xy,floor(q.xy*grid+0.5)/grid,step(0.02,b));' +
      'q.z-=0.18;' +
      'float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);' +
      'q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);' +
      'q=vec3(q.x,cx*q.y-sx*q.z,sx*q.y+cx*q.z);' +
      'q.z+=0.18;' +
      'float per=2.6/(2.6-q.z+0.18);' +
      'gl_Position=vec4(q.xy*per/(1.0+2.0*pad),0.0,1.0);gl_PointSize=size*per*(1.0+b*0.7);' +
      'v=col;v.a*=1.0-smoothstep(0.55,1.0,b);vB=b;}');
    var fs = shader(gl.FRAGMENT_SHADER,
      'precision mediump float;varying vec4 v;varying float vB;' +
      'void main(){float d=length(gl_PointCoord-0.5);if(vB<0.02&&d>0.5)discard;' +
      'vec3 c=v.rgb;if(vB>0.02)c=mix(c,floor(c*3.0+0.5)/3.0*1.15,min(vB*3.0,1.0));' +
      'gl_FragColor=vec4(c,v.a*(vB<0.02?smoothstep(0.5,0.32,d):1.0));}');
    if (!vs || !fs) return;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    [['p', 3, 0], ['col', 4, 3], ['seed', 1, 7]].forEach(function (at) {
      var loc = gl.getAttribLocation(prog, at[0]);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, at[1], gl.FLOAT, false, 32, at[2] * 4);
    });
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    var U = {}; ['t', 'intro', 'size', 'near', 'rot', 'mouse', 'burst', 'pad', 'grid'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    /* place the canvas exactly inside the gold frame */
    if (getComputedStyle(fig).position === 'static') fig.style.position = 'relative';
    var cover = document.createElement('div'); /* blue sheet that hides the flat photo while the dots are showing */
    canvas.setAttribute('aria-hidden', 'true'); cover.setAttribute('aria-hidden', 'true');
    cover.style.cssText = 'position:absolute;pointer-events:none;';
    canvas.style.cssText = 'position:absolute;pointer-events:none;z-index:5;';
    fig.appendChild(cover); fig.appendChild(canvas);
    var photoW = 1;
    function fit() {
      var cs = getComputedStyle(img), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = img.clientWidth, h = img.clientHeight;
      var left = img.offsetLeft + parseFloat(cs.borderLeftWidth), top = img.offsetTop + parseFloat(cs.borderTopWidth);
      cover.style.left = left + 'px'; cover.style.top = top + 'px';
      cover.style.width = w + 'px'; cover.style.height = h + 'px'; cover.style.background = cs.backgroundImage;
      canvas.style.left = left - w * PAD + 'px'; canvas.style.top = top - h * PAD + 'px';
      canvas.style.width = w * (1 + 2 * PAD) + 'px'; canvas.style.height = h * (1 + 2 * PAD) + 'px';
      canvas.width = Math.round(w * (1 + 2 * PAD) * dpr); canvas.height = Math.round(h * (1 + 2 * PAD) * dpr);
      photoW = w * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(img); else window.addEventListener('resize', fit);

    var target = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, mouse = { x: 9, y: 9 }, near = 0, wantNear = 0, began = 0, seen = true, raf = 0, idle, show = 1, burst = 0;
    function point(e) {
      var r = img.getBoundingClientRect();
      if (!r.width) return;
      mouse.x = (e.clientX - r.left) / r.width * 2 - 1;
      mouse.y = 1 - (e.clientY - r.top) / r.height * 2;
      target.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (window.innerWidth / 2)));
      target.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (window.innerHeight / 2)));
      wantNear = Math.abs(mouse.x) < 1.2 && Math.abs(mouse.y) < 1.2 ? 1 : 0;
      clearTimeout(idle);
      idle = setTimeout(rest, 1800); /* mouse stops: settle back into the real photo */
    }
    function rest() { wantNear = 0; target.x = target.y = 0; }
    window.addEventListener('pointermove', point, { passive: true });
    window.addEventListener('pointerdown', point, { passive: true });
    document.documentElement.addEventListener('pointerleave', rest);

    function draw(now) {
      raf = 0;
      if (!began) began = now;
      var intro = Math.max(0, 1 - (now - began) / 1600);
      cur.x += (target.x - cur.x) * 0.08; cur.y += (target.y - cur.y) * 0.08; near += (wantNear - near) * 0.12;
      var wantBurst = Math.max(0, Math.min(1, (window.scrollY - 20) / (img.clientHeight * 0.9)));
      burst += (wantBurst - burst) * 0.12;
      var wantShow = intro > 0 || wantNear || burst > 0.015 || now - began < 2000 ? 1 : 0;
      show += (wantShow - show) * 0.07;
      canvas.style.opacity = show; cover.style.opacity = show;
      gl.uniform1f(U.burst, burst); gl.uniform1f(U.pad, PAD); gl.uniform1f(U.grid, 55);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.t, now / 1000);
      gl.uniform1f(U.intro, intro);
      gl.uniform1f(U.size, Math.max(photoW / W * 1.6, 2.8));
      gl.uniform1f(U.near, near);
      gl.uniform2f(U.rot, cur.x * 0.42, cur.y * 0.22);
      gl.uniform2f(U.mouse, mouse.x, mouse.y);
      gl.drawArrays(gl.POINTS, 0, count);
      loop();
    }
    function loop() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); }
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; loop(); }, { rootMargin: '300px' }).observe(img);
    document.addEventListener('visibilitychange', loop);
    canvas.addEventListener('webglcontextlost', function () { canvas.remove(); cover.remove(); seen = false; });
    loop();
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
})();
