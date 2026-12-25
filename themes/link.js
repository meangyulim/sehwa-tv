/* From the telephone to the television. The two cannot reach each other, and this site can only be read; so a letter lies between them in a public drop (textdb.dev), which anyone may write to.
   Therefore every letter is signed. The key to sign with is in the link that the staff room uses (preview/#…), never in this repository; here is only the half that recognises the signature. A letter without it is thrown away.
   In a letter there are names of screens and times, nothing else (themes/plan.js, WORDS). The television leaves a note of its own beside it: what it shows, and which letter it has read */
const LINK = (() => {
  const DROP = "https://textdb.dev/api/data/80f60031-b6a0-4ea5-9dba-319e1c7e99f8", PUB = { kty: "EC", crv: "P-256", x: "LVr2l-LsNB2NFaG7qGmqNT0Zm-L4oZBHYkrBeIl1n4o", y: "N8JLcOLm4asUHRZCdFsn9wePvXBknClD1hC-C-E0tq0" }, WAY = { name: "ECDSA", namedCurve: "P-256" }, SIGN = { name: "ECDSA", hash: "SHA-256" };
  const bytes = s => new TextEncoder().encode(s), pack = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), unpack = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  /* the kind of text is said by hand: with the "charset" that browsers add by themselves, the drop fails */
  const call = async (name, body) => { const stop = new AbortController(), late = setTimeout(() => stop.abort(), 12000); try { const r = await fetch(DROP + name, { method: body === undefined ? "GET" : "POST", body, headers: body === undefined ? {} : { "Content-Type": "text/plain" }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: stop.signal }); if (!r.ok) throw Error("drop " + r.status); return await r.text(); } finally { clearTimeout(late); } };
  let pub, own, last = null, heard = 0; const recognise = () => pub = pub || crypto.subtle.importKey("jwk", PUB, WAY, false, ["verify"]), newest = all => Object.keys(all).reduce((m, k) => Math.max(m, all[k][1]), 0);
  const genuine = async (sign, text) => { try { return await crypto.subtle.verify(SIGN, await recognise(), unpack(sign), bytes(text)); } catch (e) { return false; } };
  /* reads the letter: true if it said something new */
  const hear = async () => { const t = await call(""), i = t.indexOf("."); if (t === last || i < 0) return false; const text = t.slice(i + 1); if (!await genuine(t.slice(0, i), text)) return false; const all = WORDS.merged({}, JSON.parse(text)), was = JSON.stringify(WORDS.mine()); last = t; heard = newest(all); WORDS.keep(WORDS.merged(WORDS.mine(), all)); return JSON.stringify(WORDS.mine()) !== was; };
  /* the key: from the link, and after that remembered. A new one starts with a clean sheet, so that what was tried on this telephone before does not go out with it */
  const KEY = "tv-key", open = async () => { let k = location.hash.slice(1), had = ""; try { had = localStorage.getItem(KEY) || ""; } catch (e) {} if (!/^[\w-]{43}$/.test(k)) k = had; if (!k) return false;
    try { const q = await crypto.subtle.importKey("jwk", { ...PUB, d: k, ext: true }, WAY, false, ["sign"]); if (!await genuine(pack(await crypto.subtle.sign(SIGN, q, bytes("?"))), "?")) return false; own = q; } catch (e) { return false; }
    if (k === had) return "known"; try { WORDS.keep({}); localStorage.setItem(KEY, k); } catch (e) {} return "new"; };
  /* sends everything this telephone knows, after reading what others have said meanwhile. Gives back the time of its latest word */
  const send = async () => { await hear(); const all = WORDS.mine(), text = JSON.stringify(all); if (!own) throw Error("no key"); const t = pack(await crypto.subtle.sign(SIGN, own, bytes(text))) + "." + text; await call("", t); last = t; return heard = newest(all); };
  const unsent = () => newest(WORDS.mine()) > heard;
  /* the note of the television, and how it is read. It is not signed: good for showing, and only screens of the plan pass */
  const note = page => call("-tv", JSON.stringify({ page, heard, at: Date.now(), said: WORDS.mine() })).catch(() => {});
  const ask = async () => { try { const n = JSON.parse(await call("-tv")); if (!isScreen(n.page) || !(n.at > 0) || n.at > Date.now() + 36e5) return null; WORDS.told(n.said); return { page: n.page, at: n.at, heard: +n.heard || 0 }; } catch (e) { return null; } };
  return { hear, open, send, unsent, note, ask, check: text => call("-check", text) };
})();
