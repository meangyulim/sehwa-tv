/* The dates of a year reckoned from the sun and the moon (needs astro.js): the twenty-four solar terms, and the holidays with those that go by the moon */
const NAMES = ["소한", "대한", "입춘", "우수", "경칩", "춘분", "청명", "곡우", "입하", "소만", "망종", "하지", "소서", "대서", "입추", "처서", "백로", "추분", "한로", "상강", "입동", "소설", "대설", "동지"], DAY = 864e5;
const sunLong = ms => { const s = ASTRO.sun(ms).ra * Math.PI / 180, l = Math.atan2(Math.sin(s) / .917482, Math.cos(s)) * 180 / Math.PI; return (l % 360 + 360) % 360; }, midnight = (y, m, d) => new Date(y, m, d).getTime(), dawn = ms => { const d = new Date(ms); return midnight(d.getFullYear(), d.getMonth(), d.getDate()); };
/* the moment when the sun reaches a longitude, near a guess */
const reach = (to, near) => { let t = near; for (let i = 0; i < 6; i++) t += ((to - sunLong(t) + 540) % 360 - 180) / .98565 * DAY; return t; }, termsOf = y => NAMES.map((_, i) => reach((285 + 15 * i) % 360, midnight(y, 0, 5.5 + 15.22 * i)));
/* the day of the new moon on or before a moment */
const newMoon = ms => { let t = dawn(ms); for (let i = 0; i < 32; i++, t = dawn(t - DAY / 2)) if (ASTRO.moon(t + DAY).age < ASTRO.moon(t).age) return t; return t; };
function feasts(y, T_) { const plus = (t, n) => dawn(t + n * DAY + DAY / 2); return [[midnight(y, 2, 1), "삼일절"], [midnight(y, 4, 5), "어린이날"], [midnight(y, 5, 6), "현충일"], [midnight(y, 7, 15), "광복절"], [midnight(y, 9, 3), "개천절"], [midnight(y, 9, 9), "한글날"], [midnight(y, 11, 25), "성탄절"], [newMoon(T_[3]), "설날"], [plus(newMoon(T_[9]), 7), "부처님오신날"], [plus(newMoon(T_[17]), 14), "추석"]]; }
