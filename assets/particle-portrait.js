/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: home page photo drawn as thousands of 3D points that follow the cursor or finger.
   Why: Dan asked for a particle portrait of his picture. How: WebGL canvas over the existing <img>; if anything is missing, or the
   visitor asked for less motion, the normal photo stays. */
(function () {
  var img = document.querySelector('.home-photo img');
  if (!img || !window.WebGLRenderingContext) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
    var vs = shader(gl.VERTEX_SHADER,
      'attribute vec3 p;attribute vec4 col;attribute float seed;' +
      'uniform float t,intro,size,near;uniform vec2 rot,mouse;varying vec4 v;' +
      'void main(){vec3 q=p;' +
      'vec2 d=(q.xy-mouse)*vec2(1.0,1.25);float f=near*smoothstep(0.34,0.0,length(d));' +
      'q.xy+=normalize(d+0.0001)*f*(0.05+0.09*seed);q.z+=f*(0.15+0.35*seed);' +
      'q.z+=sin(t*1.3+seed*6.283)*0.008;' +
      'vec3 away=vec3(cos(seed*91.0)*1.6,sin(seed*57.0)*1.6,sin(seed*23.0));' +
      'q=mix(q,away,intro*intro);' +
      'q.z-=0.18;' +
      'float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);' +
      'q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);' +
      'q=vec3(q.x,cx*q.y-sx*q.z,sx*q.y+cx*q.z);' +
      'q.z+=0.18;' +
      'float per=2.6/(2.6-q.z+0.18);' +
      'gl_Position=vec4(q.xy*per,0.0,1.0);gl_PointSize=size*per;v=col;}');
    var fs = shader(gl.FRAGMENT_SHADER,
      'precision mediump float;varying vec4 v;' +
      'void main(){float d=length(gl_PointCoord-0.5);if(d>0.5)discard;' +
      'gl_FragColor=vec4(v.rgb,v.a*smoothstep(0.5,0.32,d));}');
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
    var U = {}; ['t', 'intro', 'size', 'near', 'rot', 'mouse'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    /* place the canvas exactly inside the gold frame */
    if (getComputedStyle(fig).position === 'static') fig.style.position = 'relative';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;pointer-events:none;';
    fig.appendChild(canvas);
    function fit() {
      var cs = getComputedStyle(img), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = img.clientWidth, h = img.clientHeight;
      canvas.style.left = img.offsetLeft + parseFloat(cs.borderLeftWidth) + 'px';
      canvas.style.top = img.offsetTop + parseFloat(cs.borderTopWidth) + 'px';
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(img); else window.addEventListener('resize', fit);
    img.style.objectPosition = '-9999px 0'; /* keep the frame and blue background, hide the flat photo */

    var target = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, mouse = { x: 9, y: 9 }, near = 0, wantNear = 0, began = 0, seen = true, raf = 0, idle;
    function point(e) {
      var r = canvas.getBoundingClientRect();
      if (!r.width) return;
      mouse.x = (e.clientX - r.left) / r.width * 2 - 1;
      mouse.y = 1 - (e.clientY - r.top) / r.height * 2;
      target.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (window.innerWidth / 2)));
      target.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (window.innerHeight / 2)));
      wantNear = Math.abs(mouse.x) < 1.2 && Math.abs(mouse.y) < 1.2 ? 1 : 0;
      clearTimeout(idle);
      if (e.pointerType === 'touch') idle = setTimeout(rest, 1500);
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
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.t, now / 1000);
      gl.uniform1f(U.intro, intro);
      gl.uniform1f(U.size, Math.max(canvas.width / W * 1.6, 2.8));
      gl.uniform1f(U.near, near);
      gl.uniform2f(U.rot, cur.x * 0.42, cur.y * 0.22);
      gl.uniform2f(U.mouse, mouse.x, mouse.y);
      gl.drawArrays(gl.POINTS, 0, count);
      loop();
    }
    function loop() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); }
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; loop(); }).observe(img);
    document.addEventListener('visibilitychange', loop);
    canvas.addEventListener('webglcontextlost', function () { img.style.objectPosition = ''; canvas.remove(); seen = false; });
    loop();
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
})();
