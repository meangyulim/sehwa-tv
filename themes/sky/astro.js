/* Where things stand in the sky over the school: sun, moon and the planets seen with the naked eye, for any moment. Angles in degrees; right ascension and declination of J2000, near enough for a wall.
   Sun: the short series of the almanac. Moon: the largest terms of its series, with the parallax. Planets: the mean orbits of Standish (JPL, 1800–2050) */
const ASTRO = (() => {
  const R = Math.PI / 180, sin = x => Math.sin(x * R), cos = x => Math.cos(x * R), turn = x => ((x % 360) + 360) % 360, LAT = 37.502, LON = 126.991, E = 23.4393;
  const days = ms => ms / 864e5 + 2440587.5 - 2451545, lst = ms => turn(280.46062 + 360.98564737 * days(ms) + LON);
  const eq = (l, b) => { const x = cos(b) * cos(l), y = cos(b) * sin(l) * cos(E) - sin(b) * sin(E), z = cos(b) * sin(l) * sin(E) + sin(b) * cos(E); return { ra: turn(Math.atan2(y, x) / R), de: Math.asin(z) / R }; };
  /* height above the horizon, and how far to the right (west) of south */
  const place = (o, ms) => { const h = lst(ms) - o.ra, s = sin(LAT) * sin(o.de) + cos(LAT) * cos(o.de) * cos(h); return { alt: Math.asin(s) / R, side: Math.atan2(cos(o.de) * sin(h), cos(h) * cos(o.de) * sin(LAT) - sin(o.de) * cos(LAT)) / R }; };
  const sunLon = d => { const g = 357.528 + .9856003 * d; return turn(280.46 + .9856474 * d + 1.915 * sin(g) + .02 * sin(2 * g)); };
  const sun = ms => eq(sunLon(days(ms)), 0);
  function moon(ms) {
    const d = days(ms), t = d / 36525, L = 218.316 + 481267.8813 * t, D = 297.85 + 445267.1115 * t, M = 357.53 + 35999.0503 * t, A = 134.963 + 477198.8676 * t, F = 93.272 + 483202.0175 * t;
    const l = turn(L + 6.289 * sin(A) + 1.274 * sin(2 * D - A) + .658 * sin(2 * D) + .214 * sin(2 * A) - .186 * sin(M) - .114 * sin(2 * F) + .059 * sin(2 * D - 2 * A) + .057 * sin(2 * D - M - A) + .053 * sin(2 * D + A) + .046 * sin(2 * D - M) - .041 * sin(M - A) - .035 * sin(D) - .03 * sin(M + A));
    const b = 5.128 * sin(F) + .281 * sin(A + F) + .278 * sin(A - F) + .173 * sin(2 * D - F) + .055 * sin(2 * D - A + F) + .046 * sin(2 * D - A - F) + .033 * sin(2 * D + F);
    const o = eq(l, b), a = place(o, ms), far = turn(l - sunLon(d)); a.alt -= .95 * cos(a.alt);                 // seen from here it stands a little lower than from the middle of the earth
    return Object.assign(o, a, { age: far, lit: (1 - cos(b) * cos(far)) / 2 });
  }
  /* semi-major axis, eccentricity, inclination, mean longitude, perihelion, node, and their change in a century; brightness at one unit from both */
  const ORBITS = {
    수성: [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 3.7e-7, 1.906e-5, -.00594749, 149472.67411175, .16047689, -.12534081, -.4],
    금성: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 3.9e-6, -4.107e-5, -.0007889, 58517.81538729, .00268329, -.27769418, -4.4],
    화성: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 1.847e-5, 7.882e-5, -.00813131, 19140.30268499, .44441088, -.29257343, -1.5],
    목성: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -1.1607e-4, -1.3253e-4, -.00183714, 3034.74612775, .21252668, .20469106, -9.4],
    토성: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -5.0991e-4, .00193609, 1222.49362201, -.41897216, -.28867794, -8.9] }, EARTH = [1.00000261, .01671123, -1.531e-5, 100.46457166, 102.93768193, 0, 5.62e-6, -4.392e-5, -.01294668, 35999.37244981, .32327364, 0];
  function helio(o, t) {
    const [a, e, i, l, p, n] = [0, 1, 2, 3, 4, 5].map(k => o[k] + o[k + 6] * t), M = turn(l - p); let u = M; for (let k = 0; k < 6; k++) u -= (u - e / R * sin(u) - M) / (1 - e * cos(u));
    const x = a * (cos(u) - e), y = a * Math.sqrt(1 - e * e) * sin(u), w = p - n; const X = x * cos(w) - y * sin(w), Y = x * sin(w) + y * cos(w); return [X * cos(n) - Y * cos(i) * sin(n), X * sin(n) + Y * cos(i) * cos(n), Y * sin(i)];
  }
  function planets(ms) {
    const t = days(ms) / 36525, H = helio(EARTH, t); return Object.keys(ORBITS).map(name => { const o = ORBITS[name], q = helio(o, t), v = q.map((c, k) => c - H[k]), r = Math.hypot(...v), s = Math.hypot(...q), k = Math.hypot(...H), phase = Math.acos((r * r + s * s - k * k) / (2 * r * s)) / R;
      const at = eq(Math.atan2(v[1], v[0]) / R, Math.asin(v[2] / r) / R); return Object.assign(at, place(at, ms), { name, mag: o[12] + 5 * Math.log10(r * s) + phase * (name === "수성" ? .035 : name === "금성" ? .012 : name === "화성" ? .016 : 0) }); });
  }
  /* the day of the sun: rising, highest, setting (with the bending of the air), as times */
  function day(ms) {
    const d = new Date(ms), noon = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 30).getTime(); let top = noon; for (let k = 0; k < 3; k++) top -= (turn(lst(top) - sun(top).ra + 180) - 180) / 15.041 * 36e5;
    const cross = dir => { let a = top, b = top + dir * 9 * 36e5; for (let k = 0; k < 26; k++) { const m = (a + b) / 2; if (place(sun(m), m).alt > -.833) a = m; else b = m; } return a; }; return { top, rise: cross(-1), set: cross(1) };
  }
  return { LAT, LON, lst, place, sun, moon, planets, day, days };
})();
if (typeof module !== "undefined") module.exports = ASTRO;
