/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: on computers the home page photo bursts into a dither explosion on scroll and comes
   back on scrolling up. Why: asked for by Dan. How: a WebGL canvas of one dot per screen pixel, laid exactly over the photo, so the
   change from photo to dots cannot be seen. Phones keep the normal photo. */
(function () {
  var img = document.querySelector('.home-photo img');
  if (!img || !window.WebGLRenderingContext) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return; /* phones and tablets: normal photo */

  function start() {
    var fig = img.parentNode, canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return;

    /* sample the photo at the size it has on screen */
    var W = Math.min(480, Math.round((img.clientWidth || 320) * Math.min(window.devicePixelRatio || 1, 2))), H = Math.round(W * 1.25);
    var s = document.createElement('canvas'), c = s.getContext('2d'), px;
    s.width = W; s.height = H;
    c.imageSmoothingQuality = 'high';
    var k = Math.min(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    try { c.drawImage(img, (W - dw) / 2, H - dh, dw, dh); px = c.getImageData(0, 0, W, H).data; } catch (e) { return; }
    var data = [];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var i = (y * W + x) * 4, a = px[i + 3] / 255;
      if (a < 0.02) continue;
      data.push((x + 0.5) / W * 2 - 1, 1 - (y + 0.5) / H * 2, 0, px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, a, Math.random());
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
      'uniform float size,burst,pad,grid;varying vec4 v;varying float vB;' +
      'void main(){vec3 q=p;' +
      'float b=smoothstep(seed*0.35,0.55+seed*0.45,burst);' +
      'vec2 out_=normalize(q.xy-vec2(0.0,0.15)+vec2(cos(seed*40.0),sin(seed*40.0))*0.35);' +
      'q.xy+=out_*b*(0.25+1.3*fract(seed*7.31));' +
      'q.xy=mix(q.xy,floor(q.xy*grid+0.5)/grid,step(0.02,b));' +
      'gl_Position=vec4(q.xy/(1.0+2.0*pad),0.0,1.0);gl_PointSize=size*(1.0+b*2.0);' +
      'v=col;v.a*=1.0-smoothstep(0.55,1.0,b);vB=b;}');
    var fs = shader(gl.FRAGMENT_SHADER,
      'precision mediump float;varying vec4 v;varying float vB;' +
      'void main(){vec3 c=v.rgb;if(vB>0.02)c=mix(c,floor(c*3.0+0.5)/3.0*1.15,min(vB*3.0,1.0));' +
      'gl_FragColor=vec4(c,v.a);}');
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
    var U = {}; ['size', 'burst', 'pad', 'grid'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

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

    var seen = true, raf = 0, burst = 0;

    function draw() {
      raf = 0;
      var want = Math.max(0, Math.min(1, (window.scrollY - 20) / (img.clientHeight * 0.9)));
      burst += (want - burst) * 0.12;
      if (Math.abs(want - burst) < 0.002) burst = want;
      var show = burst > 0.002 ? 1 : 0;
      canvas.style.opacity = show; cover.style.opacity = show;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (show) {
        gl.uniform1f(U.burst, burst); gl.uniform1f(U.pad, PAD); gl.uniform1f(U.grid, 55);
        gl.uniform1f(U.size, photoW / W + 0.35);
        gl.drawArrays(gl.POINTS, 0, count);
      }
      if (burst !== want) loop();
    }
    window.addEventListener('scroll', loop, { passive: true });
    window.addEventListener('resize', loop);
    canvas.style.opacity = 0; cover.style.opacity = 0;
    function loop() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); }
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; loop(); }, { rootMargin: '300px' }).observe(img);
    document.addEventListener('visibilitychange', loop);
    canvas.addEventListener('webglcontextlost', function () { canvas.remove(); cover.remove(); seen = false; });
    loop();
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
})();
