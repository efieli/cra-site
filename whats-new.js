// The What's new page. Its news is written by whats-new/build.mjs; this opens it the way Cra opens, keeps the blue
// behind the top moving, and shows earlier releases in a Peek.

// ---- The opening. The beats, the shape of the blob and the lights are the ones of Cra's first launch
// (WelcomeTimeline.swift and WelcomeParts.swift), told in less time: here someone came to read.
(() => {
  const canvas = $('.heavens'), main = $('#main'), hello = $('.hello'), dim = $('.dim'), html = document.documentElement;
  const clamp = x => Math.min(1, Math.max(0, x)), part = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p;
  const inOut = x => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10)), out = x => 1 - (1 - clamp(x)) ** 3;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  // The letters fall into place one after the other
  const title = $('.fall');
  title.setAttribute('role', 'text');
  title.innerHTML = `<span class="heard">${title.textContent}</span><span aria-hidden="true">${[...title.textContent].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('').replace(/((?:<i[^>]*>[^ ]<\/i>)+)/g, '<span style="white-space:nowrap">$1</span>')}</span>`;

  // The version is a sticker, unrolled after the name once the letters are down: the next one at each release
  const label = $('.fresh'), number = label.dataset.version, { used } = CraStickers;
  let land;
  const landed = new Promise(go => { land = time => setTimeout(go, time); });
  CraStickers.ready.catch(() => {}).then(async () => {
    const turn = +label.dataset.turn, id = used[turn % used.length];
    label.innerHTML = sticker(CraStickers.art(id, number, turn), `Version ${number}`, CraStickers.tilt(id), CraStickers.back(id), '', { path: CraStickers.outline(id), rim: CraStickers.rim(id) });
    if (!calm) {
      const mark = $('svg', label);
      mark.classList.add('waiting');
      mark.dataset.loose = CraStickers.loose(turn);
      await landed;
      await unroll(mark);
    }
    peel(label);
  });

  const FRAGMENT = `precision highp float;
uniform vec2 stage, half_; uniform float t, tall, corner, wander, soft, shown, glow, shade;
vec3 ground(vec2 p){
  vec3 c = vec3(.184,.231,.941);
  float wide = max(stage.x, stage.y * .95);
  #define LIGHT(X,Y,R,S,Q,COLOR,A) { vec2 at = vec2(X + .42*sin(t*S+Q), Y + .46*cos(t*S*.83+Q)) * stage; float d = clamp(distance(p, at) / (R * wide * (1. + .08*sin(t*S*1.3+Q))), 0., 1.); c = mix(c, COLOR, A * (1. - d*d*d*(d*(6.*d-15.)+10.))); }
  LIGHT(.3,.3,.62,.53,0.,vec3(.247,.427,.961),.95)
  LIGHT(.52,.6,.55,.4,1.7,vec3(.11,.122,.769),.75)
  LIGHT(.74,.4,.5,.47,3.4,vec3(.353,.627,1.),.6)
  LIGHT(.6,.36,.36,.6,5.1,vec3(.561,.761,1.),.5)
  LIGHT(.3,.72,.5,.35,6.8,vec3(.416,.302,.941),.7)
  return c;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, tall - gl_FragCoord.y) * SCALE;
  vec3 c = ground(p);
  c = mix(c, vec3(.486,.769,1.), glow * clamp(1. - distance(p, stage * vec2(.54,.46)) / 230., 0., 1.));
  c = mix(c, vec3(.102,.122,.722), shade * clamp(1. - distance(p, stage * .5) / 420., 0., 1.));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) / 128.;
  float a = 1.;
  if (shown < 2.) {
    vec2 q = p - stage * .5; float w = atan(q.y, q.x);
    q /= 1. + wander * (.16*sin(2.*w + t*1.1) + .09*sin(3.*w - t*1.5) + .04*sin(5.*w + t*2.1));
    vec2 d = abs(q) - half_ + corner;
    a = shown * smoothstep(soft, -soft, length(max(d, 0.)) + min(max(d.x, d.y), 0.) - corner);
  }
  gl_FragColor = vec4(c * a, a);
}`;
  const SCALE = 2;
  let at = {}, W = 0, H = 0, clock = 0;
  const ready = gl && (() => {
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0, 1); }'], [gl.FRAGMENT_SHADER, FRAGMENT.replace('SCALE', `${SCALE}.`)]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
    ['stage', 'half_', 't', 'tall', 'corner', 'wander', 'soft', 'shown', 'glow', 'shade'].forEach(name => { at[name] = gl.getUniformLocation(program, name); });
    return true;
  })();
  // The lights are laid out over the window, whatever the height of the page's top, so nothing jumps when one becomes the other
  const measure = () => {
    if (innerWidth !== W || Math.abs(innerHeight - H) > 160) { W = innerWidth; H = innerHeight; }
    const head = parseFloat(getComputedStyle(main).getPropertyValue('--head')), tall = Math.max(H, $('.hero').offsetHeight + head + 12);
    main.style.setProperty('--heavens', `${tall}px`);
    const w = Math.ceil(canvas.clientWidth / SCALE), h = Math.ceil(tall / SCALE);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl?.viewport(0, 0, w, h); }
  };
  const draw = look => {
    if (!ready) return;
    const o = { half: [0, 0], corner: 0, wander: 0, soft: 1, shown: 2, glow: 0, shade: 0, ...look };
    gl.uniform2f(at.stage, canvas.clientWidth, H);
    gl.uniform2f(at.half_, ...o.half);
    gl.uniform1f(at.t, clock);
    gl.uniform1f(at.tall, canvas.height);
    ['corner', 'wander', 'soft', 'shown', 'glow', 'shade'].forEach(name => gl.uniform1f(at[name], o[name]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Afterwards the blue keeps moving while the top of the page is on screen
  let seen = true, frame = 0, last = 0, shade = 0;
  const drift = now => {
    frame = 0;
    if (!seen || calm) return;
    // Its lights are slow and soft: thirty times a second is plenty
    if (now - last > 30) { clock += Math.min(.05, (now - last) / 1000); last = now; shade *= .93; draw({ shade }); }
    frame = requestAnimationFrame(drift);
  };
  const live = () => { if (!frame && seen) frame = requestAnimationFrame(drift); };
  let opening = html.classList.contains('opening');
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; opening || live(); }).observe(canvas);
  new ResizeObserver(() => { measure(); opening || draw({ shade }); }).observe($('.hero'));
  addEventListener('resize', () => { measure(); opening || draw({ shade }); });
  measure();
  if (ready) canvas.classList.add('drawn');
  clock = 9;

  const unfold = () => {
    opening = false;
    html.classList.remove('opening');
    html.classList.add('unfolding');
    land(900);
    [hello, dim].forEach(el => el.remove());
    history.scrollRestoration = 'auto';
    setTimeout(() => html.classList.remove('unfolding'), 2200);
    live();
  };
  clearTimeout(window.unopened);
  if (!opening || !ready) { html.classList.remove('opening'); hello.remove(); dim.remove(); draw(); land(350); return live(); }

  // The whole of it once a visit; after that, only the blue opening up
  let again = false;
  try { again = sessionStorage.opened === '1' && performance.getEntriesByType('navigation')[0]?.type !== 'reload'; sessionStorage.opened = '1'; } catch {}
  const GROW = again ? .25 : 1.5, GROWN = GROW + 1.15, HI = again ? 1e9 : GROWN - .1, MOVE = HI + .3, BYE = HI + 3, END = again ? GROWN - .25 : BYE + .35;
  let t = 0, then = 0, rate = 1, heard = false, moved = false;
  scrollTo({ top: 0, behavior: 'instant' });
  // The C has the sound of Cra's first launch, made for its every move. It starts .4 s before the C does. A browser that wants a
  // click on the page first keeps it quiet, and then the opening is silent: it never comes in late.
  let sound = null;
  if (!again && window.AudioContext) try {
    const audio = new AudioContext(), volume = audio.createGain();
    volume.gain.value = .45;
    volume.connect(audio.destination);
    sound = {
      play: () => {
        if (!sound.data || audio.state !== 'running') return;
        const source = audio.createBufferSource();
        source.buffer = sound.data;
        source.connect(volume);
        source.start();
      },
      fade: seconds => { volume.gain.setTargetAtTime(0, audio.currentTime, seconds / 4); setTimeout(() => audio.close().catch(() => {}), seconds * 1000 + 300); },
    };
    fetch('assets/smile-opening.m4a').then(answer => answer.arrayBuffer()).then(file => audio.decodeAudioData(file)).then(data => { sound.data = data; }).catch(() => {});
  } catch {}
  const quiet = seconds => { sound?.fade(seconds); sound = null; };
  // Anything one does means: get on with it
  const hurry = e => { if (e.type !== 'keydown' || !e.metaKey && !e.ctrlKey) { rate = 5; quiet(.2); } };
  const HURRY = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
  HURRY.forEach(type => addEventListener(type, hurry, { passive: true }));
  hello.style.opacity = 0;
  const play = now => {
    const step = then ? Math.min(.05, (now - then) / 1000) * rate : 0;
    then = now;
    t += step;
    clock += step * 1.25;
    const seenBlob = part(t, 0, again ? .3 : 1), g = inOut(1 - (1 - part(t, GROW, GROWN)) ** 1.6), small = Math.min(210, W * .3) * (again ? 1 : out(seenBlob));
    const hw = mix(small, W / 2 + 60, g), hh = mix(small, H / 2 + 60, g), mark = out(part(t, HI, HI + .5)) * (1 - inOut(part(t, BYE, BYE + .5)));
    shade = .55 * mark;
    // Once it is the window, it is the whole of the page's top, which can be taller
    draw(g === 1 ? { shade } : { half: [hw, hh], corner: mix(Math.min(hw, hh), 40, g ** 1.5), wander: (1 - g) ** 2, soft: 1 + 74 * (1 - g), shown: inOut(seenBlob), glow: .85 * (1 - g), shade });
    dim.style.opacity = again ? 0 : .55 * inOut(part(t, 0, .7));
    if (!heard && t > MOVE - .4) { heard = true; sound?.play(); }
    if (t > BYE) quiet(.5);
    if (t > HI) {
      if (!moved && t > MOVE) { moved = true; hello.start(); }
      const i = out(part(t, HI, HI + .5)), o = inOut(part(t, BYE, BYE + .5));
      Object.assign(hello.style, { opacity: mark, filter: `blur(${14 * (1 - i) + 12 * o}px)`, transform: `translateY(${46 * (1 - i) - 34 * o}px)` });
    }
    if (t < END) return requestAnimationFrame(play);
    HURRY.forEach(type => removeEventListener(type, hurry));
    unfold();
  };
  requestAnimationFrame(play);
})();

// Under the version, a star between two names, and none where a line ends
const starred = () => { const names = $$('.heads li'); names.forEach((name, i) => name.classList.toggle('ends', names[i + 1]?.offsetTop !== name.offsetTop)); };
new ResizeObserver(starred).observe($('.heads'));
document.fonts.ready.then(starred);

// The ticker goes at the pace of the one on the features page, however much there is to tell
document.fonts.ready.then(() => { const track = $('.track'); track.style.animationDuration = `${Math.round(track.scrollWidth / 2 / 66)}s`; });

// ---- Earlier releases, each in a Peek
const told = {}, version = button => button.dataset.release;
const buttonOf = id => $(`[data-release="${CSS.escape(id)}"]`);
const fetchOf = id => told[id] ||= fetch(`whats-new/releases/${id}.html`).then(answer => { if (!answer.ok) throw answer.status; return answer.text(); })
  .then(html => { told[id].html = html; return html; }).catch(() => { delete told[id]; return ''; });
const order = () => $$('.rel').map(version);
const Peek = makePeek({
  order,
  address: id => `crabrowser.app/whats-new#${id}`,
  page: id => `<div class="peek-page">${told[id]?.html || `<div class="peek-show"><div class="peek-frame"><div class="big">${id}</div></div></div><div class="peek-text loading"><div class="peek-head"><h2 id="peek-name">${$('b', buttonOf(id)).innerHTML}</h2></div></div>`}
    <div class="peek-tip"><p>${hovers ? '<kbd>←</kbd><kbd>→</kbd> flip through every release, back to the first.' : 'Done? Pull the page down, or up at the end, and it closes.'}</p></div><div class="peek-foot"><cra-smile></cra-smile></div></div>`,
  ready: (box, id) => {
    if (!told[id]?.html) fetchOf(id).then(html => {
      if (html) return Peek.renew(id);
      $('.loading', box)?.insertAdjacentHTML('beforeend', `<p class="peek-lede">This one didn’t load. <a class="learn" href="https://crabrowser.app/release-notes/all">See it on crabrowser.app →</a></p>`);
    });
    // The ones on either side, so they are there at once
    const all = order(), at = all.indexOf(id);
    [1, -1].forEach(way => fetchOf(all[(at + way + all.length) % all.length]));
  },
});
document.addEventListener('pointerover', e => { const button = e.target.closest?.('.rel'); if (button) fetchOf(version(button)); });
document.addEventListener('click', e => {
  const button = e.target.closest?.('.rel'), clip = !e.target.closest?.('.hold') && e.target.closest?.('main .clip');
  if (button) return fetchOf(version(button)).then(() => Peek.open(version(button), button));
  if (clip && !$('video', clip)?.controls) Solo.open(clip);
});
// whats-new.html#1.0.5 opens on that release
const arrive = () => {
  const id = decodeURIComponent(location.hash.slice(1)), button = /^[\d.]+$/.test(id) && buttonOf(id);
  if (!button) return;
  history.replaceState(history.state, '', location.pathname + location.search);
  const shelf = button.closest('details');
  if (shelf) shelf.open = true;
  button.scrollIntoView({ block: 'center', behavior: 'instant' });
  fetchOf(id).then(() => Peek.open(id, button));
};
addEventListener('hashchange', arrive);
arrive();
