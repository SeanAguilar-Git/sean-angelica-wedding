/* Shows the ceremony time in each visitor's own time zone (auto-detected, with a picker to change it). */
(() => {
  const W = window.WEDDING || {}, boxes = [...document.querySelectorAll('[data-localtime]')];
  if (!W.ceremony || !boxes.length) return;
  const when = new Date(W.ceremony), PH = 'Asia/Manila';
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let detected = PH; try { detected = Intl.DateTimeFormat().resolvedOptions().timeZone || PH; } catch {}
  let tz = ls.get('sa_tz') || detected;
  const fmt = (z, o) => when.toLocaleString('en-US', { timeZone: z, ...o });
  try { fmt(tz, {}); } catch { tz = PH; }
  const city = z => z.split('/').pop().replace(/_/g, ' ');
  let zones = []; try { zones = Intl.supportedValuesOf('timeZone'); } catch {}
  if (zones.length && !zones.includes(detected)) zones.unshift(detected);
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const mes = [], sels = [];

  boxes.forEach(box => {
    const ph = mk('p', 'lt-ph'), me = mk('p', 'lt-me'), a = mk('span'), b = mk('b');
    ph.textContent = 'Ceremony · ' + fmt(PH, { hour: 'numeric', minute: '2-digit' }) + ' Philippine Time';
    me.append(a, b); box.replaceChildren(ph, me); mes.push({ me, a, b });
    if (zones.length) {
      const lab = mk('label', 'lt-pick'), s = document.createElement('select');
      zones.forEach(z => s.add(new Option(z.replace(/_/g, ' '), z)));
      s.onchange = () => { tz = s.value; ls.set('sa_tz', tz); render(); };
      lab.append('Change time zone ', s); box.append(lab); sels.push(s);
    }
  });
  function render() {
    mes.forEach(({ me, a, b }) => {
      me.hidden = tz === PH;
      a.textContent = 'In your time · ' + city(tz);
      b.textContent = fmt(tz, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    });
    sels.forEach(s => { s.value = tz; });
  }
  render();
})();
