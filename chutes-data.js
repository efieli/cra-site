// The approved values of the two C's with the ball (cra-juggle.js); what is not here is as in its DEFAULTS. chutes.html is the editor.
window.CHUTES = {drop: {heel: 1, touches: 2, air: 1.33, high: 70, hop: 64, swing: 16, trap: 0.15, give: 14}, catch: {lob: 50, lifted: 0.52, come: 0.6, hop: 54, beat: 0.49, trap: 0.15, high: 138, over: 0.89, bounce: 1.2}};
// At home, what the editor has saved on this device comes first, and is sent to the Mac that serves the page
if (/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)) try {
  const mine = JSON.parse(localStorage['cra-chutes'] || 'null');
  if (mine) { for (const k in window.CHUTES) Object.assign(window.CHUTES[k], mine[k]); if (location.port === '4180') fetch('/chutes', { method: 'POST', body: JSON.stringify(mine) }).catch(() => {}); }
} catch {}
