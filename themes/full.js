/* Full screen for the whole address, so it stays while the screens change. On a television a press of OK anywhere is enough: aiming at a small button with a remote control is not */
const hall = (() => { try { return top.document; } catch (e) { return document; } })(), TV = /[?&]tv\b/.test(location.search) || /Tizen|SMART-?TV|Web0S|webOS|NetCast|HbbTV|BRAVIA|GoogleTV|Android TV|\bAFT[A-Z]|CrKey|VIDAA/i.test(navigator.userAgent);
/* Christmas is made for a wall: slow, and drawn by the graphics chip in a way that is not certain on every telephone. In the hand: drawn the plain way, begun where the trees stand, and a little quicker */
const HANDY = !TV && matchMedia("(pointer: coarse)").matches, inHand = { ask: (page, search = "") => HANDY && /christmas/.test(page) ? search + (search ? "&" : "?") + "2d" : search, start: f => { if (HANDY) try { f.contentWindow.eval('if (typeof speed === "number" && t < 22) { t = 22; speed = 1.6; }'); } catch (e) {} } };
const isFull = () => !!(hall.fullscreenElement || hall.webkitFullscreenElement);
function full() {
  const e = hall.documentElement; if (isFull()) { (hall.exitFullscreen || hall.webkitExitFullscreen).call(hall); return; }
  const go = e.requestFullscreen || e.webkitRequestFullscreen; if (!go) return noFull(); try { const p = go.call(e); if (p && p.catch) p.catch(noFull); } catch (q) { noFull(); } setTimeout(() => { if (!isFull()) noFull(); }, 1500);
}
/* a browser that refuses: say where its own switch is */
function noFull() {
  if (document.getElementById("nofull")) return; const d = document.createElement("div"); d.id = "nofull"; d.textContent = "이 브라우저는 버튼으로 전체 화면이 되지 않습니다. 오른쪽 위 메뉴(≡) → 설정 → 일반에서 탭과 도구 모음 숨기기를 찾아 켜 주세요";
  d.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:70%;padding:4vh;background:#14181f;color:#fff;font:700 3.4vh/1.5 Pretendard,sans-serif;text-align:center;border-radius:1.4vh;z-index:9;word-break:keep-all"; document.body.append(d); setTimeout(() => d.remove(), 12000);
}
if (TV) addEventListener("click", e => { if (!isFull() && !(e.target.closest && e.target.closest("a, button, [role=button]"))) full(); });
/* a television always looks through the frame of the main address, or full screen would end with every change of page */
if (TV && top === self && location.protocol !== "file:" && /\/(preview|themes)\//.test(location.pathname)) location.replace(location.pathname.replace(/(preview|themes)\/.*/, "") + "?open=" + encodeURIComponent(location.pathname.replace(/^.*\/(?=(preview|themes)\/)/, "") + location.search));
