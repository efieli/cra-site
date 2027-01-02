// Which Mac this is: 'arm' for Apple silicon, 'intel', or '' where it is no Mac or does not say. Chromium tells; Firefox names the
// graphics card; Safari says "Apple GPU" on all of them, but only Apple's own chips unpack ASTC textures.
window.craSystem = (() => { // and which system: 'mac', 'iphone' (iPads too), 'windows' or 'linux'. Where there is no Cra to come, by the size of the screen
  const ua = navigator.userAgent, small = matchMedia('(max-width:760px)').matches ? 'iphone' : 'mac';
  if (self !== top && /[?&]mini\b/.test(location.search)) return 'iphone'; // the phone in the editor
  return /iPhone|iPad|iPod/.test(ua) || /Mac/.test(ua) && navigator.maxTouchPoints > 1 ? 'iphone' : /Android|CrOS/.test(ua) ? small : /Windows/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'mac' : /Linux/.test(ua) ? 'linux' : small;
})();
document.documentElement.dataset.sys = window.craSystem;
window.macArch = (async () => {
  if (!/Mac/.test(navigator.userAgent) || /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1) return '';
  await new Promise(go => setTimeout(go)); // after the page has been read
  try { const { architecture: a } = await navigator.userAgentData.getHighEntropyValues(['architecture']); if (a) return /arm/i.test(a) ? 'arm' : 'intel'; } catch {}
  try {
    const gl = document.createElement('canvas').getContext('webgl'), more = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), can = gl.getSupportedExtensions();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/Intel|AMD|Radeon|NVIDIA|GeForce/i.test(name)) return 'intel'; if (/Apple M\d/.test(name)) return 'arm';
    if (can.some(n => /astc/.test(n))) return 'arm'; if (/Apple GPU/.test(name) && can.some(n => /s3tc/.test(n))) return 'intel';
  } catch {}
  return '';
})();
window.macDmg = arch => `https://github.com/crabrowser/cra/releases/latest/download/Cra${arch === 'intel' ? '-Intel' : ''}.dmg`;
