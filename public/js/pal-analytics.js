/* PaLMath 접속 기록 — PAL 콘솔(/console)의 Analytics 가 읽는 데이터를 남겨요.
 * PAL 홈페이지의 js/pal-analytics.js 와 같은 형식(analytics/ev/{YYYYMMDD}/{id})으로 저장하고, 앱 이름만 'palmath' 로 고정했어요.
 * 남기는 것: 시각 · 앱 · 경로 · 익명 방문 ID(탭을 닫으면 사라짐) · 유입(도메인만) · 기기 · 언어 · 화면 크기 · (로그인 시) uid
 * 남기지 않는 것: 이름·이메일·IP·쿼리스트링·URL 해시, 문제 내용, 학습 답안
 * 앱 안의 행동은 PalAnalytics.event('행동이름') → 가짜 경로 "/@행동이름" 으로 콘솔 Analytics > 이벤트에 보여요.
 * 끄기: window.PAL_NO_ANALYTICS = true 이거나 브라우저 '추적 안 함(DNT)'을 켜면 기록하지 않아요.
 */
(function () {
  'use strict';
  if (window.PAL_NO_ANALYTICS || window.__palAnalytics) return;
  window.__palAnalytics = true;
  try { if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return; } catch (e) {}
  var APP = 'palmath';
  var DB = 'https://pal-inte-db-default-rtdb.asia-southeast1.firebasedatabase.app';
  // 이 파일이 있는 폴더(…/js/)의 한 단계 위가 서비스 루트예요. 홈페이지 안(/palmath/…)에서도 단독 도메인에서도 같은 경로로 기록돼요.
  var root = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return new URL('..', s).pathname; } catch (e) {} return '/'; })();
  function relPath() { var p = location.pathname.replace(/\/index\.html$/, '/'); if (p.indexOf(root) === 0) p = '/' + p.slice(root.length); return p || '/'; }
  var path = relPath();

  function sid() {
    try { var s = sessionStorage.getItem('pal_sid'); if (!s) { s = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); sessionStorage.setItem('pal_sid', s); } return s; }
    catch (e) { return 'nosession'; }
  }
  function day(t) { var d = new Date(t + 9 * 3600e3); return d.getUTCFullYear() + ('0' + (d.getUTCMonth() + 1)).slice(-2) + ('0' + d.getUTCDate()).slice(-2); }
  function dev() { var ua = navigator.userAgent || ''; if (/ipad|tablet/i.test(ua)) return 'tablet'; return /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop'; }
  function refHost() { try { if (!document.referrer) return ''; var u = new URL(document.referrer); return u.hostname === location.hostname ? '' : u.hostname.slice(0, 120); } catch (e) { return ''; } }

  var lastSent = '';
  function send(p, force) {
    p = String(p || path).slice(0, 200);
    if (!force && p === lastSent) return; lastSent = p;
    var t = Date.now();
    var ev = { t: t, app: APP, path: p, sid: sid(), dev: dev(), lang: String(navigator.language || '').slice(0, 12), scr: (screen.width || 0) + 'x' + (screen.height || 0) };
    var r = refHost(); if (r) ev.ref = r;
    try { if (window.palAuth && window.palAuth.currentUser && window.palAuth.currentUser()) ev.uid = window.palAuth.currentUser().uid; } catch (e) {}
    try { fetch(DB + '/analytics/ev/' + day(t) + '.json', { method: 'POST', body: JSON.stringify(ev), keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(function () {}); } catch (e) {}
  }

  function go() { if (document.visibilityState === 'hidden') { document.addEventListener('visibilitychange', function f() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', f); send(); } }); } else send(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();

  window.PalAnalytics = {
    app: APP,
    event: function (name) { send('/@' + String(name || '').replace(/[^\w가-힣\-]/g, '').slice(0, 60), true); }
  };
})();
