// ==UserScript==
// @name         Jaroo · Google Calendar E-Book Companion
// @namespace    jaroo.calendar.ebook
// @version      0.11.5
// @description  Cool E-Ink Graph Paper · native Calendar event labels, More popup and local agenda.
// @match        https://calendar.google.com/calendar/*
// @run-at       document-start
// @noframes
// @grant        none
// @updateURL    https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/calendar-ebook-v0.1/calendar-ebook/companion.user.js
// @downloadURL  https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/calendar-ebook-v0.1/calendar-ebook/companion.user.js
// ==/UserScript==
/* JAROO DOODLE 2.1.0 | design/v2.1.0 @ 08178129cf928e10e78097a8d609e0e9a0ae4e0b */

/*
 * Jaroo Calendar E-Book v0.11.5 · 2027-01-02
 * Retain paired CSS 0.11.4; isolate panel keyboard and coalesce interaction scans.
 * Requires the paired E-Book Stylus CSS and native Light appearance.
 * Forked from the working Calendar Companion v1.3.7; history below is retained.
 * v1.3.1: preserve visually present month-grid/list colors when Calendar temporarily
 * marks the background inaccessible (aria-hidden) while event details open.
 * v1.3.2: style native Month More-popup event chips even if Google renders that popup
 * in a portal/dialog outside the calendar main root. Keep event detail cards excluded.
 * v1.3.6: the same month view can load at /calendar/u/0/r/ (default) or /month/... (explicit).
 * Preserve popup recoloring and click-triggered rescans on both routes, only if a real month grid is verified.
 * v1.3.5: live DOM-confirmed More popup is role=dialog > role=gridcell > role=button.
 * Paint its short tagged rows directly. The former generic ancestor walk stops
 * at gridcell and never reaches the dialog (seen as 0 verified overlays).
 * Quick-detail dialogs without a multi-row gridcell are never targeted.
 * v1.3.4: do not exclude a REAL floating More-popup merely because Google
 * nests it under a calendar gridcell. Diagnose popovers by geometry and
 * multi-event header/close evidence before coloring, no data sent anywhere.
 * Support headings with split title children and retain CSS v1.2 unchanged.
 * Six category colors share Model.CATEGORIES with the event palette and panel.
 * Header placement uses verified native date text and available control-free space.
 * No native header layout edits, calendar event edits or stored color changes.
 * Native rendered DOM is the only schedule source; no API or network requests.
 * Title/date/classification behavior remains v1.2. Display preferences are local; event data, query, focus and pins are document-local.
 * Controlled tests do not establish compatibility with every live Calendar layout.
 */
(function boot() {
  'use strict';
  if (location.hostname !== 'calendar.google.com' || window.top !== window.self) return;
  // document-start can precede the HTML root. Start once as soon as it exists.
  if(!document.documentElement){
    const wait=new MutationObserver(()=>{if(document.documentElement){wait.disconnect();boot();}});
    wait.observe(document,{childList:true});return;
  }

  const RUNTIME = '__jarooCalendarCompanionV1';
  if(window[RUNTIME]?.version==='0.11.5')return;
  window[RUNTIME]?.dispose?.();
  const originalThemeAttribute=document.documentElement.getAttribute('data-jaroo-calendar-theme');
  document.documentElement.setAttribute('data-jaroo-calendar-theme','ebook');
  // Short first-paint bridge; the installed Stylus CSS owns the final style.
  function installFirstPaint(css, readyToken, id) {
    let style=null,timer=0,stopped=false;
    function stop(){
      if(stopped)return;stopped=true;
      if(timer)clearTimeout(timer);timer=0;style?.remove();style=null;
    }
    function check(){
      if(stopped)return true;
      if(getComputedStyle(document.documentElement).getPropertyValue(readyToken).trim()){stop();return true;}
      return false;
    }
    timer=setTimeout(stop,1600);
    if(!check()){
      style=document.createElement('style');style.id=id;style.textContent=css;
      (document.head||document.documentElement).appendChild(style);
    }
    return {check,dispose:stop};
  }
  const firstPaint=installFirstPaint("@font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono Regular\"),local(\"IBMPlexMono-Regular\"),local(\"IBM Plex Mono\");\n    font-weight:400;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono Medium\"),local(\"IBMPlexMono-Medium\"),local(\"IBM Plex Mono\");\n    font-weight:500;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono SemiBold\"),local(\"IBMPlexMono-SemiBold\"),local(\"IBM Plex Mono\");\n    font-weight:600;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono Bold\"),local(\"IBMPlexMono-Bold\"),local(\"IBM Plex Mono\");\n    font-weight:700;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n@media(forced-colors:none){\n:where(html[data-jaroo-calendar-theme=\"ebook\"]){color-scheme:light!important;--jaroo-cal-boot-font:\"Jaroo Cal Plex Latin\",\"Pretendard Variable\",\"Pretendard\",\"Noto Sans KR\",sans-serif;background-color:#EFF1F2!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] body){background-color:#EFF1F2!important;color:#292D30!important;font-family:var(--jaroo-cal-boot-font)!important;--gm3-sys-color-background:#EFF1F2!important;--gm3-sys-color-surface:#F5F6F6!important;--gm3-sys-color-surface-container-low:#EFF1F2!important;--gm3-sys-color-surface-container:#E7EAEB!important;--gm3-sys-color-surface-container-high:#E4E8EA!important;--gm3-sys-color-on-surface:#292D30!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] :is(main,[role=\"main\"])){background-color:#EFF1F2!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] :is([role=\"banner\"],[role=\"complementary\"])){background-color:#E7EAEB!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] body[data-viewfamily=\"EVENT\"][data-viewkey=\"MONTH\"] div.SGWAac){background-color:#EFF1F2!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] body[data-viewfamily=\"EVENT\"][data-viewkey=\"MONTH\"] :is(main,[role=\"main\"]) [role=\"grid\"]:has([data-datekey]):not(:is([role=\"dialog\"] *,[role=\"menu\"] *,[role=\"listbox\"] *,[role=\"complementary\"] *,[role=\"grid\"] [role=\"grid\"]))){background-color:#EFF1F2!important;background-image:linear-gradient(to right,rgba(85,97,105,.055) 1px,transparent 1px),linear-gradient(to bottom,rgba(85,97,105,.055) 1px,transparent 1px)!important;background-size:22px 22px!important}\n}",'--jaroo-cal-style-version','jaroo-calendar-first-paint');
  // BEGIN_JAROO_MODEL
  // MODEL_BEGIN -- date-only values never acquire an invented time/duration.
  const Model = (() => {
    const PALETTE = Object.freeze({
      meeting: '#D9FF83', manage: '#65F5C4', plan: '#B8A3FF', action: '#FF9FCC',
      travel: '#FFAA87', personal: '#83CAFF', holiday:'#D4D9DB', other:'#C6CED3', important: '#F2D778', archived: '#A2A8AC', stopped: '#C83B42'
    });
    const CATEGORIES = Object.freeze(Object.fromEntries([
      ['meeting', '회의·협의'], ['manage', '제작·관리'], ['plan', '기획·검토'],
      ['action', '실행·연락'], ['travel', '출장·외근'], ['personal', '개인·휴식'],
      ['holiday','휴일·기념일'], ['other','기타·미분류']
    ].map(([key, label]) => [key, Object.freeze({ label, color: PALETTE[key] })])));
    const CATEGORY_TAGS = Object.freeze({
      '회의': 'meeting', '협의': 'meeting', '제작': 'manage', '관리': 'manage', '작업': 'manage',
      '기획': 'plan', '검토': 'plan', '실행': 'action', '연락': 'action',
      '출장': 'travel', '외근': 'travel', '개인': 'personal', '휴가': 'personal',
      '공휴일':'holiday','휴일':'holiday','기타':'other'
    });
    const STATUS_TAGS = Object.freeze({ '완료': 'completed', '취소': 'cancelled', '취소·종결': 'cancelled', '중단': 'stopped' });
    const STATUS_LABELS = Object.freeze({ completed: '완료', cancelled: '취소', stopped: '중단' });
    // Activity words only: never classify by a customer, company, person or project.
    // Boundaries avoid substring matches such as "회의연구소" or "전략기획본부".
    const ACTIVITY_WORDS = Object.freeze({
      meeting: '(?:회의|미팅|협의|면담|인터뷰|상담|(?:제안|계약|사업|업무)?검토회의|전략회의|정례회의|정기회의|주간회의|경영회의|팀장미팅)',
      manage: '(?:작성|제작|편집|수정|정리|검수|취합|업데이트|보완|재본|출력|(?:보고서|제안서|회의자료|업무보고|원고|자료)(?:작성|제작|수정|정리|검수)|(?:일정|업무)\\s*관리|디자인\\s*작업|자료\\s*준비)',
      plan: '(?:기획|검토|분석|설계|전략|(?:제안|수주|사업|운영)전략|(?:계획|전략)\\s*수립|(?:제안|자료|문서|전략)검토|(?:사전|착수|최종)?점검)',
      action: '(?:전화|통화|연락|회신|발송|제출|전달|청구|구매|결제|접수|신청|의뢰)',
      travel: '(?:출장|해외출장|국내출장|외근|현장\\s*방문|고객사\\s*방문|공항\\s*이동|기차\\s*이동)',
      personal: '(?:휴가|연차|휴식|휴무|진료|검진|치료|(?:[가-힣]{1,12})?치과|병원|가족\\s*(?:식사|외식)|저녁\\s*식사|점심\\s*식사|생일|결혼\\s*기념일|기념일|경조사|결혼식|운동)'
    });
    const ACTIVITY_RULES = Object.freeze(Object.entries(ACTIVITY_WORDS).map(([category, words]) => Object.freeze({
      category,
      present: new RegExp(`(?:^|[^\\p{L}\\p{N}_])${words}(?=$|[^\\p{L}\\p{N}_])`, 'u'),
      terminal: new RegExp(`(?:^|[^\\p{L}\\p{N}_])${words}\\s*$`, 'u')
    })));
    function keywordCategory(text) {
      // Long/negative/unclear prose keeps its native color. No frequency scoring.
      if (!text || text.length > 360) return null;
      const plain = text.replace(/\[[^\]\r\n]*\]/gu, ' ');
      if (/취소|중단|보류|미정|불참|불가|반려|제외|아님|없음|하지\s*않|안\s*(?:함|하기|해|하는|한다)|개인\s*정보/u.test(plain)) return null;
      const clauses = plain.split(/\s+(?:및|후|뒤|하고|또는|다음)\s+|[·+&/;,，]/u);
      if (clauses.length > 8) return null;
      let selected = null;
      for (const clause of clauses) {
        // A meeting/trip named as a document subject is not the scheduled activity.
        const activity = clause.replace(/(?:회의|협의|미팅|통화|출장)\s*(?=자료|보고서|계획서|기록|결과|내용|메모|요청사항)/gu, '')
          .replace(/\[[^\]\r\n]*\]/gu, ' ').replace(/\s*(?:완료|예정|착수|진행)\s*$/u, '').trim();
        const matches = ACTIVITY_RULES.filter(rule => rule.present.test(activity));
        if (!matches.length) continue;
        // Travel/personal beat generic preparation/reservation, but not another
        // substantive activity such as a meeting or document production.
        if (matches.length > 1 && matches.some(rule => rule.category === 'travel' || rule.category === 'personal')) return null;
        const terminal = matches.filter(rule => rule.terminal.test(activity));
        const category = matches.length === 1 ? matches[0].category : terminal.length === 1 ? terminal[0].category : null;
        if (!category || (selected && selected !== category)) return null;
        selected = category;
      }
      return selected;
    }
    // Calendar observance names only; this is not a statutory holiday
    // determination. Project names and customer/person names never infer type.
    function observanceName(value){
      const v=String(value||'').trim().replace(/^(?:[○•●]\s*)+/u,'').replace(/\s+/g,'');
      return /^(?:새해첫날|새해|신정|설날(?:연휴|전날|다음날)?|구정(?:연휴)?|추석(?:연휴|전날|다음날)?|한가위|삼일절|3[·.ㆍ]?1절|어린이날|부처님오신날|석가탄신일|현충일|광복절|개천절|한글날|크리스마스(?:이브)?|성탄절(?:전야)?|국민주권의날|섣달그믐(?:날)?|제헌절|근로자의날|노동절|대체공휴일|임시공휴일|공휴일|newyear'?sday|christmas(?:day|eve)?|chuseok|seollal)$/iu.test(v);
    }
    function supplementaryCategory(value,blocks=[]){
      const body=String(value||'').trim().replace(/^(?:[○•●]\s*)+/u,'');
      if(observanceName(body))return 'holiday';
      // Do not reinterpret negative/unclear prose as a definite activity.
      if(!body||body.length>360||/취소|중단|보류|미정|불참|불가|반려|제외|아님|없음|하지\s*않/u.test(body))return null;
      if(/(?:^|[^\p{L}\p{N}_])(?:건강검진|종합검진|정기검진|예방접종|가족행사|가족\s*행사|개인\s*일정|학교\s*행사|가족여행)(?=$|[^\p{L}\p{N}_])/u.test(body))return 'personal';
      const tail=body.replace(/\s*\((?:[01]?\d|2[0-3]):[0-5]\d\)\s*$/u,'')
        .replace(/\s*\([^()]{1,24}\)\s*$/u,'').replace(/\s*(?:예정|목표|진행)\s*$/u,'').trim();
      if(/(?:^|[^\p{L}\p{N}_])(?:확인|확정|결정|합의|평가|점검|검토|판단|진단|선정|수립)\s*$/u.test(tail))return 'plan';
      if(/(?:^|[^\p{L}\p{N}_])(?:완성|준비|보완|제본|초안|취합|정리|작성|구성|개발|제작|정비)\s*$/u.test(tail))return 'manage';
      if(/(?:^|[^\p{L}\p{N}_])(?:설치|개찰|승인|수령|보고|처리|이관|인계|인수인계|발주|신청|제출|회신|요청|조치|위임)\s*$/u.test(tail))return 'action';
      if(/(?:^|[^\p{L}\p{N}_])(?:워크숍|워크샵|조회|설명회|발표|발표회)\s*$/u.test(tail))return 'meeting';
      if(blocks.includes('준비'))return 'manage';
      return null;
    }
    function semantic(text) {
      const empty = { category: null, label: '', color: null, source: 'native', status: null, statusLabel: '' };
      if (typeof text !== 'string' || !text.trim() || text.length > 2048) return empty;
      // A native time/all-day prefix may precede authored tags in visible text.
      // Strip it only from this classification view, with a valid clock and an
      // immediate bracket next. It supplies no date, time, duration or status.
      const metadata = text.trimStart().replace(/^(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:오전|오후)\s*(?:1[0-2]|0?[1-9])(?:시(?:\s*[0-5]?\d분)?|:[0-5]\d)|종일)\s*(?=\[)/u, '');
      // Category and other status tags retain the leading bracket contract.
      // An exact [완료] anywhere in the title explicitly wins as completed.
      const prefix = metadata.match(/^\s*(?:\[[^\]\r\n]{1,48}\]\s*)+/u)?.[0] || '';
      const blocks = [...prefix.matchAll(/\[([^\]\r\n]{1,48})\]/gu)].map(match => match[1].trim());
      const statuses = new Set(blocks.map(block => Object.hasOwn(STATUS_TAGS, block) ? STATUS_TAGS[block] : null).filter(Boolean));
      const status = metadata.includes('[완료]') ? 'completed' : statuses.size === 1 ? [...statuses][0] : null;
      const categories = new Set(blocks.map(block => Object.hasOwn(CATEGORY_TAGS, block) ? CATEGORY_TAGS[block] : null).filter(Boolean));
      const statusFields = { status, statusLabel: status ? STATUS_LABELS[status] : '' };
      if (categories.size > 1) return { ...empty, source: 'conflict', ...statusFields };
      const explicit = categories.size === 1 ? [...categories][0] : null;
      const body=metadata.slice(prefix.length).trim();
      const category = explicit || (observanceName(body)?'holiday':keywordCategory(body)||supplementaryCategory(body,blocks));
      if (!category) return { ...empty, ...statusFields };
      return { category, label: CATEGORIES[category].label, color: CATEGORIES[category].color, source: explicit ? 'tag' : 'keyword', ...statusFields };
    }
    function isoDate(year, month, day) {
      if (![year, month, day].every(Number.isInteger) || year < 1970 || year > 2199 || month < 1 || month > 12 || day < 1 || day > 31) return null;
      const date = new Date(Date.UTC(year, month - 1, day));
      return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
        ? `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
    }
    function decodeDateKey(raw) {
      // Public Google Calendar overlays document this packed key. It is NOT YYYYMMDD.
      if (!/^\d{1,6}$/.test(String(raw ?? ''))) return null;
      const n = Number(raw), year = 1970 + Math.floor(n / 512), month = Math.floor((n % 512) / 32), day = n % 32;
      if ((year - 1970) * 512 + month * 32 + day !== n) return null;
      return isoDate(year, month, day);
    }
    function explicitDates(label) {
      const found = new Set();
      for (const match of String(label || '').matchAll(/\b(20\d{2}|21\d{2})(?:년\s*|[-/.])(\d{1,2})(?:월\s*|[-/.])(\d{1,2})(?!\d)(?:일)?/g)) {
        const date = isoDate(+match[1], +match[2], +match[3]);
        if (date) found.add(date);
      }
      return [...found];
    }
    function oneDate(keys, label = '') {
      if (!keys.length) return null;
      const decoded = keys.map(decodeDateKey);
      if (decoded.some(date => !date) || new Set(decoded).size !== 1) return null;
      const datesInLabel = explicitDates(label);
      if (datesInLabel.length && (datesInLabel.length !== 1 || datesInLabel[0] !== decoded[0])) return null;
      return decoded[0];
    }
    function parseNativeDateSuffix(label) {
      // Read a Korean date suffix from a native accessibility label, never a date
      // embedded in a title. The adapter must establish that the label is native.
      // A range's endDate is its displayed last date, not an API exclusive end.
      if (typeof label !== 'string') return null;
      const match = label.trim().match(/(?:^|[,，])\s*(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일(?:\s*([~～〜–—-])\s*(?:(?:(\d{4})\s*년\s*)?(\d{1,2})\s*월\s*)?(\d{1,2})\s*일)?$/u);
      if (!match) return null;
      const year = Number(match[1]), month = Number(match[2]);
      const date = isoDate(year, month, Number(match[3]));
      if (!date) return null;
      if (!match[4]) return { date, endDate: null, isRange: false, evidence: 'native-label-date-suffix' };
      // Omitted fields inherit only the stated year/month. Never roll an earlier
      // day into the next month, or an earlier month into the next year.
      const endDate = isoDate(match[5] ? Number(match[5]) : year, match[6] ? Number(match[6]) : month, Number(match[7]));
      if (!endDate || endDate < date) return null;
      return { date, endDate, isRange: true, evidence: 'native-label-range-suffix' };
    }
    const dayFormatters=new Map();
    function today(timeZone, now = new Date()) {
      let formatter=dayFormatters.get(timeZone);
      if(!formatter){
        formatter=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'});
        if(dayFormatters.size>=4)dayFormatters.clear();dayFormatters.set(timeZone,formatter);
      }
      const parts=formatter.formatToParts(now);
      const get = type => parts.find(part => part.type === type)?.value;
      return `${get('year')}-${get('month')}-${get('day')}`;
    }
    function addDays(date, n) {
      const [year, month, day] = date.split('-').map(Number);
      const next = new Date(Date.UTC(year, month - 1, day + n));
      return next.toISOString().slice(0, 10);
    }
    function dayDiff(a, b) { return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000); }
    function tags(text) {
      // Exact authored brackets only: ordinary prose containing "마감" is not a deadline.
      const blocks = [...String(text || '').matchAll(/\[([^\]\r\n]{1,32})\]/g)].map(match => match[1].replace(/\s+/g, ' ').trim());
      const deadline = blocks.some(block => /^(?:(?:내부|최종|제출|공식|회신|오늘) )?마감(?:\s+(?:[01]?\d|2[0-3]):[0-5]\d)?$/.test(block));
      const priority = blocks.includes('중요') || blocks.includes('최우선');
      return { deadline, priority };
    }
    function timeHint(text) {
      // Preserve the exact visible time text. Do not manufacture start/end timestamps.
      const value = String(text || '').replace(/\[[^\]\r\n]*\]/g, ' ');
      const korean = value.match(/(?:오전|오후)\s*(?:1[0-2]|0?[1-9])(?:\s*[:시]\s*[0-5]?\d(?:분)?|시)(?!\d)/);
      if (korean) return korean[0].trim();
      const clock = value.match(/(?:^|\s|,)((?:[01]?\d|2[0-3]):[0-5]\d)(?=\s|$|,|~|–|-)/);
      return clock ? clock[1] : null;
    }
    // data-eventid stays opaque. A display-time label is not an occurrence ID.
    function occurrenceKey(id, date) { return JSON.stringify([id, date || null]); }
    function deduplicate(items) {
      const result = new Map();
      for (const item of items) {
        const old = result.get(item.key);
        const confidence = Number.isFinite(item.titleConfidence) ? item.titleConfidence : 0;
        const oldConfidence = Number.isFinite(old?.titleConfidence) ? old.titleConfidence : 0;
        if (!old || confidence > oldConfidence || (confidence === oldConfidence && item.title.length > old.title.length)) result.set(item.key, item);
      }
      return [...result.values()].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.title.localeCompare(b.title, 'ko'));
    }
    function within(records, first, last) {
      const validDate = value => {
        const match = typeof value === 'string' && value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        return !!match && isoDate(Number(match[1]), Number(match[2]), Number(match[3])) === value;
      };
      return records.filter(record => {
        if (!record.isRange) return record.date && record.date >= first && record.date <= last;
        // Native label endpoints are displayed dates, not server end-exclusive
        // timestamps. Include a range only when its validated endpoints overlap.
        if (!validDate(record.date) || !validDate(record.endDate) || record.endDate < record.date) return false;
        return record.date <= last && record.endDate >= first;
      });
    }
    return { PALETTE, CATEGORIES, semantic, isoDate, decodeDateKey, explicitDates, oneDate, parseNativeDateSuffix, today, addDays, dayDiff, tags, timeHint, occurrenceKey, deduplicate, within };
  })();
  // MODEL_END
  // END_JAROO_MODEL

  // BEGIN_JAROO_ADAPTER
  const VERSION = '0.11.5';
  const CSS_VERSION = '0.11.4';
  const CONFIG = Object.freeze({ timeZone: 'Asia/Seoul', futureDays: 7, maxPins: 3, maxEvents: 1200, recoveryMs: 5000, minScanGapMs: 60 });
  const EVENT = '[data-eventid]';
  const EXCLUDE = '[role="dialog"],[role="menu"],[role="listbox"],[hidden],[inert],[aria-hidden="true"]';
  const MARKERS = ['data-jaroo-cal-event','data-jaroo-cal-event-ready','data-jaroo-cal-color','data-jaroo-cal-title','data-jaroo-cal-date-label','data-jaroo-cal-today','data-jaroo-cal-selected','data-jaroo-cal-grid','data-jaroo-cal-month-grid','data-jaroo-cal-month-title','data-jaroo-cal-today-label','data-jaroo-cal-month-frame','data-jaroo-cal-month-vertical','data-jaroo-cal-month-column-layer','data-jaroo-cal-month-horizontal','data-jaroo-cal-month-row-rule','data-jaroo-cal-week-gutter','data-jaroo-cal-week-number','data-jaroo-cal-month-today-cell','data-jaroo-cal-month-today-layer','data-jaroo-cal-today-ring','data-jaroo-cal-today-ring-part','data-jaroo-cal-month-weekend','data-jaroo-cal-date-tone','data-jaroo-cal-day-header','data-jaroo-cal-more-label','data-jaroo-cal-event-time','data-jaroo-cal-time-display','data-jaroo-cal-brand','data-jaroo-cal-section','data-jaroo-cal-mini','data-jaroo-cal-mini-title','data-jaroo-cal-mini-day','data-jaroo-cal-mini-number','data-jaroo-cal-calendar-label','data-jaroo-cal-create-label','data-jaroo-cal-create-paint','data-jaroo-cal-create-shell','data-jaroo-cal-people-search-shell','data-jaroo-cal-people-search-paint','data-jaroo-cal-people-search-width','data-jaroo-cal-people-search-offset','data-jaroo-cal-people-search-group','data-jaroo-cal-people-search-caption','data-jaroo-cal-people-search-input','data-jaroo-cal-people-search-control','data-jaroo-cal-people-search-field','data-jaroo-cal-people-search-icon','data-jaroo-cal-event-decor','data-jaroo-cal-event-layer','data-jaroo-cal-event-row','data-jaroo-cal-time-wrap','data-jaroo-cal-event-clean','data-jaroo-cal-completion-paint','data-jaroo-cal-native-completed','data-jaroo-cal-date-control','data-jaroo-cal-month-selection-layer','data-jaroo-cal-mini-week-rail','data-jaroo-cal-mini-week-clear','data-jaroo-cal-mini-week-label','data-jaroo-cal-mini-week-paper','data-jaroo-cal-mini-week-x','data-jaroo-cal-mini-week-y','data-jaroo-cal-mini-week-w','data-jaroo-cal-mini-week-h','data-jaroo-cal-mini-week-segment','data-jaroo-cal-control','data-jaroo-cal-header-switch','data-jaroo-cal-switch-part','data-jaroo-cal-sidebar-panel','data-jaroo-cal-surface','data-jaroo-cal-deadline','data-jaroo-cal-priority','data-jaroo-cal-semantic','data-jaroo-cal-category','data-jaroo-cal-status'];
  const eventStyles = new Map(), marked = new Set(), ownedMarkers=new WeakMap(), dateCache = new WeakMap(), textRenderCache = new WeakMap();
  let markerPlan = null, layoutSnapshot=null, layoutDirty=true, layoutProbeNeeded=false;
  let moreRequestUntil=0, moreOpenLastScan=false;
  const perfStats={popupOnlyScans:0,totalScanMs:0,scans:0,layoutScans:0,layoutReuses:0,morePasses:0,moreSkipped:0,lastMs:0,maxMs:0,lastQueueMs:0,coalesced:0,scrollDeferred:0,geometryReuses:0,geometryFallbacks:0};
  let moreProbe = { textCandidates:0, gridAnchoredCandidates:0, verifiedOverlays:0, rowCandidates:0 };
  let roots = [], grids = [], records = [], coverage = new Set(), stats = {}, selectedDay = null;
  let enabled = true, semanticEnabled = true, disposed = false, pending = 0, recoveryTimer = 0, scanNumber = 0, dirty = true;
  let route = location.pathname+location.search, scope = accountScope(), currentDay = Model.today(CONFIG.timeZone), lastError = '';
  let host = null, shadow = null, panelOpen = false, panelFilter = 'today', uiSignature = '';
  const pins = new Set(); // Current document only. No event titles or account data persist.
  // v0.6: only fixed, non-content display preferences may persist. Never save
  // records, calendar/account identifiers, project names or search text.
  const PREF_KEY='jaroo.calendar.ebook.display.v1';
  const PREF_DEFAULT=Object.freeze({font:'auto',grid:55,contrast:'normal',kind:'label',today:true,week:true,past:false,edges:true,urgent:true,density:true});
  const PREF_ENUM={font:['small','auto','large','xlarge'],contrast:['soft','normal','strong'],kind:['icon','label','label-only']};
  function normalizePreferences(value){
    const v=value&&typeof value==='object'?value:{},out={...PREF_DEFAULT};
    for(const k of Object.keys(PREF_ENUM))if(PREF_ENUM[k].includes(v[k]))out[k]=v[k];
    if(typeof v.grid==='number'&&Number.isFinite(v.grid))out.grid=Math.max(0,Math.min(100,Math.round(v.grid/5)*5));
    for(const k of ['today','week','past','edges','urgent','density'])if(typeof v[k]==='boolean')out[k]=v[k];
    return out;
  }
  function loadPreferences(){try{return normalizePreferences(JSON.parse(localStorage.getItem(PREF_KEY)));}catch(_){return {...PREF_DEFAULT};}}
  let displayPrefs=loadPreferences(), projectFocus='',categoryFocus='',findQuery='',searchTimer=0,searchComposing=false;
  let currentCounts=new Map(),panelRevision=0,projectOptionsSignature='',projectOptionsRevision='',listLimit=80,recordsSignatureRevision=-1,recordsSignature='';
  const prefRoot=document.documentElement, prefOriginal=new Map();
  function prefAttribute(key,value){
    const name='data-jaroo-cal-pref-'+key;
    if(!prefOriginal.has(name))prefOriginal.set(name,prefRoot.getAttribute(name));
    if(prefRoot.getAttribute(name)!==String(value))prefRoot.setAttribute(name,String(value));
  }
  function applyPreferences(){
    for(const [k,v] of Object.entries(displayPrefs))prefAttribute(k,v);
    prefAttribute('focus',Boolean(projectFocus||categoryFocus));
  }
  function persistPreferences(){try{localStorage.setItem(PREF_KEY,JSON.stringify(displayPrefs));return true;}catch(_){return false;}}
  function updatePreferences(patch){
    const prev=displayPrefs;displayPrefs=normalizePreferences({...displayPrefs,...patch});
    applyPreferences();const stored=persistPreferences();
    // A font-size change can alter native row geometry; only this setting
    // requires an immediate full pass. Other controls are paint-only.
    if(prev.font!==displayPrefs.font||prev.kind!==displayPrefs.kind){uiSignature='';scheduleScan({immediate:true});renderUI();}
    else if(prev.contrast!==displayPrefs.contrast){uiSignature='';scheduleScan({immediate:true,layout:false});}
    if(!stored)announce('이 브라우저에서 설정 저장이 차단되어 현재 탭에만 적용했어.');
    syncPreferenceUI();syncCategoryUI();
  }
  applyPreferences();
  const NON_PROJECT=new Set(['회의','협의','제작','관리','작업','기획','검토','실행','연락','출장','외근','개인','휴가','공휴일','휴일','기타',
    '완료','취소','취소·종결','중단','중요','최우선','마감','목표','준비','업무','일정','운영','공유','보고']);
  const projectCache=new WeakMap();
  function projectTags(title){
    const raw=String(title||'').trimStart().replace(/^(?:[•●]\s*)?(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:오전|오후)\s*\d{1,2}(?:시(?:\s*\d{1,2}분)?|:\d{2})|종일)\s*/u,'');
    const prefix=raw.match(/^(?:\[[^\]\r\n]{1,48}\]\s*)+/u)?.[0]||'';
    return [...new Set([...prefix.matchAll(/\[([^\]\r\n]{1,48})\]/gu)].map(m=>m[1].trim().normalize('NFC'))
      .filter(t=>t&&!NON_PROJECT.has(t)&&!Model.tags('['+t+']').deadline))];
  }
  function matchesProject(record,focus=projectFocus){return !focus||(record.projects||projectTags(record.title)).includes(focus);}
  function categoryKey(value){return typeof value==='string'&&Object.hasOwn(Model.CATEGORIES,value)?value:'';}
  function displayCategory(record){return record.titleConfidence&&record.semantic?.category||'other';}
  function matchesCategory(record,focus=categoryFocus){return !focus||displayCategory(record)===focus;}
  function matchesFocus(record,project=projectFocus,category=categoryFocus){return matchesProject(record,project)&&matchesCategory(record,category);}
  function syncCategoryUI(){
    const control=shadow?.getElementById('jaroo-cal-category-focus');
    if(control){control.value=categoryFocus;control.disabled=!enabled||!semanticEnabled;}
    hdrLegendController.selection();
  }
  function setCategoryFocus(value,{toggle=false}={}){
    const next=enabled&&semanticEnabled?categoryKey(value):'';
    const chosen=toggle&&next===categoryFocus?'':next;
    if(chosen===categoryFocus)return;
    categoryFocus=chosen;listLimit=80;
    if(chosen&&panelFilter==='today')panelFilter='all';
    prefAttribute('focus',Boolean(projectFocus||categoryFocus));
    // Keep scan coalescing; a focus action is not a structural DOM mutation.
    uiSignature='';summarySignature='';scheduleScan({immediate:true,layout:false});
    syncCategoryUI();renderUI();
    announce(chosen?Model.CATEGORIES[chosen].label+' 일정에 집중해. 다시 선택하면 해제돼.':'유형 집중을 해제했어.');
  }
  // Use the first genuine non-time leaf; do not insert a badge midway through
  // a split title. Visible aria-hidden native text is valid visual evidence.
  const kindLeafCache=new WeakMap(),kindFallbacks=new Map();
  function firstKindText(record){
    const root=record.node;
    return record.titleNodes.find(leaf=>root.contains(leaf)&&text(leaf.textContent)&&!isStandaloneEventTime(leaf.textContent)&&
      !leaf.closest('svg,[role="checkbox"],[data-jaroo-cal-kind-fallback]'))||null;
  }
  function categoryLeaf(record){
    const root=record.node,leaf=firstKindText(record);
    if(!leaf||leaf===root||leaf.childElementCount||!leaf.matches('span,div')||
      leaf.matches('button,a,input,[role="button"],[role="checkbox"],[contenteditable="true"]'))return null;
    const signature=leaf.getAttribute('class')||'',prior=kindLeafCache.get(leaf);
    if(prior?.signature===signature)return prior.safe?leaf:null;
    const before=getComputedStyle(leaf,'::before').content;
    const safe=emptyPseudo(before)||leaf.hasAttribute('data-jaroo-cal-kind');
    kindLeafCache.set(leaf,{signature,safe});return safe?leaf:null;
  }
  function removeKindFallback(root){
    const saved=kindFallbacks.get(root);if(!saved)return;
    kindFallbacks.delete(root);saved.badge.remove();
  }
  function fallbackKindBadge(record,category){
    // A visual-only, empty span for native direct text, complex task titles
    // and occupied pseudo elements. No original text/ARIA/IDs are changed.
    const root=record.node,leaf=firstKindText(record);
    const anchor=leaf&&leaf!==root&&leaf.matches('span,div,p')&&
      !leaf.closest('[contenteditable="true"],[role="checkbox"],svg')?leaf:root;
    let saved=kindFallbacks.get(root);
    if(!saved||saved.anchor!==anchor||saved.badge.parentElement!==anchor){
      removeKindFallback(root);
      const badge=document.createElement('span');
      badge.setAttribute('aria-hidden','true');badge.setAttribute('data-jaroo-cal-kind-fallback','true');
      anchor.prepend(badge);saved={anchor,badge};kindFallbacks.set(root,saved);
    }
    mark(saved.badge,'data-jaroo-cal-kind',category);
    mark(root,'data-jaroo-cal-kind-ready');
  }
  function reconcileKindFallbacks(){
    for(const [root,saved] of kindFallbacks){
      if(!root.isConnected||!saved.badge.isConnected||!markerPlan?.get(saved.badge)?.has('data-jaroo-cal-kind'))removeKindFallback(root);
    }
  }
  // Display-only: remove matching leading category tags, not project, status,
  // deadline or authored body text. The native title/ARIA and model stay intact.
  function compactCategoryTitle(value,category){
    const raw=text(value);
    const prefix=raw.match(/^(?:\[[^\]\r\n]{1,48}\]\s*)+/u)?.[0]||'';
    if(!prefix||!raw.slice(prefix.length).trim())return null;
    let removed=false;
    const kept=prefix.replace(/\[([^\]\r\n]{1,48})\]\s*/gu,(whole,tag)=>{
      const classified=Model.semantic('['+tag.trim()+']');
      if(classified.source==='tag'&&classified.category===category){removed=true;return '';}
      return whole;
    });
    return removed?(kept+raw.slice(prefix.length)).trim():null;
  }
  function emptyPseudo(content){return !content||content==='none'||content==='normal'||content==='""';}
  function compactTitleLeaf(record,leaf,category){
    // The badge is anchored on a verified single text leaf. Only use a
    // generated replacement if the leaf is the first non-time title text
    // and its native after pseudo isn't already occupied.
    if(record.titleConfidence!==2||record.titleNodes.find(n=>text(n.textContent)&&!isStandaloneEventTime(n.textContent))!==leaf)return null;
    const clean=compactCategoryTitle(leaf.textContent,category);
    if(clean===null)return null;
    if(!leaf.hasAttribute('data-jaroo-cal-compact-title')&&!emptyPseudo(getComputedStyle(leaf,'::after').content))return null;
    return clean;
  }
  function trailingTimePlan(record,display){
    if(!display)return [];
    const root=record.node,time=display.leaf;
    const title=record.titleNodes.find(n=>n!==time&&n!==root&&root.contains(n)&&text(n.textContent)&&!isStandaloneEventTime(n.textContent));
    if(!title||title.contains(time)||time.contains(title))return [];
    let row=time.parentElement;
    while(row&&root.contains(row)&&!row.contains(title))row=row.parentElement;
    if(!row||!root.contains(row))return [];
    const style=getComputedStyle(row);
    if(!/^(?:inline-)?flex$/.test(style.display)||!/^row$/.test(style.flexDirection||'row'))return [];
    const branch=n=>{while(n&&n.parentElement!==row)n=n.parentElement;return n;};
    const clock=branch(time),subject=branch(title);
    const protectedSelector='button,a,input,[role="button"],[role="checkbox"],[role="switch"],[aria-checked],[aria-pressed],[tabindex]';
    if(!clock||!subject||clock===subject||clock.matches(protectedSelector)||clock.querySelector(protectedSelector)||
       subject.matches(protectedSelector)||text(clock.textContent)!==display.before)return [];
    // Never reorder a mixed text branch, a multiline event, or native controls.
    // Only horizontal, compact native event rows with two independent branches.
    if(record.titleNodes.some(n=>n!==time&&text(n.textContent)&&!subject.contains(n)))return [];
    if(row.getBoundingClientRect().width<45)return [];
    return [[row,'data-jaroo-cal-trailing-row','true'],[clock,'data-jaroo-cal-trailing-clock','true'],
      [subject,'data-jaroo-cal-trailing-subject','true'],[time,'data-jaroo-cal-trailing-time','true']];
  }
  function endedBefore(record,day){return Boolean(record.date&&(record.isRange?record.endDate:record.date)<day);}
  function isOpenDeadline(record,day){
    return Boolean(record.titleConfidence&&record.deadline&&record.date&&!record.isRange&&record.date>=day&&
      !record.semantic?.status&&!record.nativeDone);
  }
  function collectDayCounts(items,days,focus='',category=''){
    // Lower bound only: count one visible occurrence per verified date;
    // never count unknown dates or infer hidden More-popup items.
    const counts=new Map([...days].map(date=>[date,0]));
    const dates=[...counts.keys()].sort();
    for(const r of items){
      if(!r.date||!matchesFocus(r,focus,category))continue;
      if(!r.isRange){if(counts.has(r.date))counts.set(r.date,counts.get(r.date)+1);continue;}
      if(!r.endDate||r.endDate<r.date)continue;
      for(const date of dates)if(date>=r.date&&date<=r.endDate)counts.set(date,counts.get(date)+1);
    }
    return counts;
  }
  function weekStart(day){const utc=new Date(day+'T00:00:00Z');return Model.addDays(day,-((utc.getUTCDay()+6)%7));}
  function searchMatches(record,query){
    if(!query)return true;
    const value=[record.title,record.date,record.endDate,record.semantic?.label,record.semantic?.statusLabel].filter(Boolean).join(' ').normalize('NFC').toLocaleLowerCase('ko');
    return query.split(/\s+/u).every(token=>value.includes(token));
  }
  function syncPreferenceUI(){
    if(!shadow)return;
    for(const [k,v] of Object.entries(displayPrefs)){
      const el=shadow.getElementById('jaroo-cal-pref-'+k);if(!el)continue;
      if(el.type==='checkbox')el.checked=v;
      else if(el.value!==String(v))el.value=String(v);
    }
    shadow.getElementById('jaroo-cal-grid-value').textContent=displayPrefs.grid+'%';
  }
  const text = value => String(value || '').replace(/\s+/g, ' ').trim();
  function accountScope() { return location.pathname.match(/\/u\/(\d+)(?:\/|$)/)?.[1] || 'unknown'; }
  function mark(node, name, value = 'true') {
    if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    marked.add(node);
    let owned=ownedMarkers.get(node);if(!owned){owned=new Set();ownedMarkers.set(node,owned);}owned.add(name);
    if (markerPlan) {
      let planned=markerPlan.get(node);
      if(!planned){planned=new Set();markerPlan.set(node,planned);}
      planned.add(name);
    }
  }
  function removeMarker(node,name){
    if(node.hasAttribute(name))node.removeAttribute(name);
    ownedMarkers.get(node)?.delete(name);markerPlan?.get(node)?.delete(name);
  }
  function visible(node) {
    if (!(node instanceof Element) || !node.isConnected || !node.getClientRects().length) return false;
    const excluded = node.closest(EXCLUDE);
    if (excluded) {
      // Calendar can set aria-hidden on the *visibly remaining* month layer
      // when its native quick-details card opens. That is an accessibility
      // state, not a paint/visibility state. Previously, the scanner dropped
      // all such events and reconcileMarkers() removed their Dracula colors.
      // Permit ONLY verified native event controls or the visible main root;
      // continue excluding actual dialogs, menus, hidden/inert and offscreen UI.
      const liveCalendarLayer = Boolean(node.closest('[aria-hidden="true"]')) &&
        !node.closest('[role="dialog"],[role="menu"],[role="listbox"],[hidden],[inert]') &&
        (node.matches('main,[role="main"]') || Boolean(node.closest(EVENT)));
      if (!liveCalendarLayer) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1 ||
          rect.right <= 0 || rect.bottom <= 0 ||
          rect.left >= window.innerWidth || rect.top >= window.innerHeight) return false;
    }
    if (typeof node.checkVisibility === 'function') return node.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const style = getComputedStyle(node);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse' && style.opacity !== '0';
  }
  function inRoots(node) { return roots.some(root => root === node || root.contains(node)); }
  function usableColor(value) {
    if (!value || value === 'transparent' || value === 'currentcolor' || /^(?:var|url)\(/i.test(value)) return null;
    if (!CSS.supports('color', value)) return null;
    if (/rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/i.test(value) || /\/\s*0(?:%|\.0+)?\s*\)$/.test(value)) return null;
    return value;
  }
  function originalColor(node) {
    // Native inline paint only; never read our computed tint back as source color.
    for (const value of [node.style.backgroundColor, node.style.borderColor, node.parentElement?.style.borderColor]) {
      const color = usableColor(value); if (color) return color;
    }
    return null;
  }

  // Paint-only SVG, encoded locally. The shallow uneven path is drawn into a
  // background image, never overlaid on native text/controls. Bounded cache.
  const BRUSH_PATH="M1 3Q16 0 36 2T76 2Q93 0 114 2T153 2Q171 1 180 2L178 14Q160 13 142 15T101 15Q82 13 65 15T27 14L0 16Z";
  const BRUSH_PROPS=['--jaroo-cal-event-color','--jaroo-cal-event-brush','--jaroo-cal-event-brush-hover'];
  const brushCache=new Map();
  function brushImage(color,opacity){
    const key=opacity+"|"+color;
    if(brushCache.has(key))return brushCache.get(key);
    const escaped=String(color).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 18" preserveAspectRatio="none"><path d="'+BRUSH_PATH+'" fill="'+escaped+'" fill-opacity="'+opacity+'"/></svg>';
    const result='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
    if(brushCache.size>=96)brushCache.clear();
    brushCache.set(key,result);return result;
  }
  function rememberStyle(node,color,semantic=false,status=null) {
    if(!color){restoreStyle(node);return;}
    let saved=eventStyles.get(node);
    if(!saved){
      saved={props:BRUSH_PROPS.map(name=>[name,node.style.getPropertyValue(name),node.style.getPropertyPriority(name)])};
      eventStyles.set(node,saved);
    }
    const factor=displayPrefs.contrast==='soft'?.72:displayPrefs.contrast==='strong'?1.34:1;
    const strength=Math.min(.9,(semantic?.59:.20)*factor),hover=Math.min(.95,(semantic?.69:.28)*factor);
    const values=[color,status?'none':brushImage(color,strength),status?'none':brushImage(color,hover)];
    for(let i=0;i<BRUSH_PROPS.length;i++){
      if(node.style.getPropertyValue(BRUSH_PROPS[i])!==values[i])node.style.setProperty(BRUSH_PROPS[i],values[i]);
    }
  }
  function restoreStyle(node) {
    const saved=eventStyles.get(node);if(!saved)return;
    for(const [name,value,priority] of saved.props){
      if(value)node.style.setProperty(name,value,priority);
      else node.style.removeProperty(name);
    }
    eventStyles.delete(node);
  }
  function cleanupNode(node) {
    for(const attr of ownedMarkers.get(node)||[])removeMarker(node,attr);
    ownedMarkers.delete(node);restoreStyle(node);marked.delete(node);
  }
  function mainRoots() {
    const candidates = [...document.querySelectorAll('main,[role="main"]')].filter(visible);
    return candidates.filter(node => !candidates.some(other => other !== node && other.contains(node)));
  }
  function bindRoots() {
    const next = mainRoots();
    if (next.length === roots.length && next.every((root, index) => root === roots[index])) return false;
    observer.disconnect(); roots = next;
    observeRoots();
    dirty=true;layoutDirty=true;layoutSnapshot=null;return true;
  }
  function dateFromCellLabel(label) {
    const value = text(label).replace(/^(?:오늘|선택됨)[,，]?\s*/, '')
      .replace(/[,，]?\s*[월화수목금토일]요일$/, '').replace(/\s*\([월화수목금토일]\)$/, '')
      .replace(/[,，]?\s*오늘$/, '').trim();
    if (!/^(?:20|21)\d{2}년\s*\d{1,2}월\s*\d{1,2}일$/.test(value) && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    return Model.explicitDates(value)[0] || null;
  }
  function dateInfo(node) {
    const cell = node.closest('[role="gridcell"]');
    if (!cell || !inRoots(cell) || cell.closest('[role="dialog"]')) return null;
    const cached = dateCache.get(cell);
    if (cached?.scan === scanNumber) return cached.value;
    const keys = [];
    if (cell.hasAttribute('data-datekey')) keys.push(cell.getAttribute('data-datekey'));
    for (const dateNode of cell.querySelectorAll('[data-datekey]')) {
      if (!dateNode.closest(EVENT) && dateNode.closest('[role="gridcell"]') === cell) keys.push(dateNode.getAttribute('data-datekey'));
    }
    if (!keys.length) {
      const parent = cell.parentElement?.closest('[data-datekey]');
      if (parent && inRoots(parent) && !parent.closest(EVENT) && parent.closest('[role="grid"]') === cell.closest('[role="grid"]')) keys.push(parent.getAttribute('data-datekey'));
    }
    const labelDate = dateFromCellLabel(cell.getAttribute('aria-label'));
    const keyDates = keys.map(Model.decodeDateKey).filter(Boolean);
    const conflict = new Set(keyDates).size > 1 || Boolean(labelDate && keyDates.some(date => date !== labelDate));
    const date = keys.length ? Model.oneDate(keys, cell.getAttribute('aria-label')) : labelDate;
    const value = date && (!labelDate || labelDate === date) ? { date, cell,
      evidence: keys.length ? 'packed-datekey-in-date-cell' : 'explicit-date-cell-label' } : null;
    dateCache.set(cell, { scan: scanNumber, value, conflict });
    return value;
  }
  function textIsRendered(node) {
    if (!(node instanceof Element) || !node.isConnected) return false;
    const cached = textRenderCache.get(node);
    if (cached?.scan === scanNumber) return cached.value;
    // aria-hidden is intentionally NOT a visual hiding test: visible Calendar
    // title fragments may be hidden only from screen-reader announcements.
    const style = getComputedStyle(node), rects = node.getClientRects();
    const clip = String(style.clip || '').match(/^rect\(([^)]+)\)$/);
    const edges = clip ? clip[1].split(/[,\s]+/).filter(Boolean).map(parseFloat) : [];
    const fullyClipped = edges.length === 4 && edges.every(Number.isFinite) && (edges[2] <= edges[0] || edges[1] <= edges[3]);
    const tiny = rects.length > 0 && [...rects].every(rect => rect.width <= 2 && rect.height <= 2);
    let value = !node.hasAttribute('hidden') && !node.hasAttribute('inert') &&
      !['none'].includes(style.display) && !['hidden','collapse'].includes(style.visibility) && style.opacity !== '0' &&
      !fullyClipped && !/inset\(\s*50%/i.test(String(style.clipPath || '')) && !tiny &&
      (style.display === 'contents' || rects.length > 0) && !/material|symbol|icon/i.test(style.fontFamily || '');
    if (value && node.parentElement && inRoots(node.parentElement)) value = textIsRendered(node.parentElement);
    textRenderCache.set(node, { scan: scanNumber, value });
    return value;
  }
  function nativeDescription(value) {
    // These metadata fields are present in the user's Korean Calendar capture.
    // A title that merely mentions a date is not treated as a schedule date.
    return /(?:^|[,，])\s*(?:수락됨|위치 없음|거절됨|미응답|accepted|declined|no location)\s*(?:[,，]|$)/i.test(value);
  }
  function titleParts(button, owner) {
    const labels = [], chunks = [], leaves = new Set();
    for (const element of new Set([button, owner])) {
      const label = text(element.getAttribute('aria-label')); if (label) labels.push(label);
      const ids = text(element.getAttribute('aria-labelledby')).split(' ').filter(Boolean).slice(0, 12);
      const labelled = ids.map(id => text(document.getElementById(id)?.textContent)).filter(Boolean).join(' ');
      if (labelled) labels.push(labelled);
    }
    let visited = 0;
    function visit(parent) {
      for (const child of parent.childNodes) {
        if (++visited > 200) return;
        if (child.nodeType === 3) {
          const value = text(child.textContent); if (!value) continue;
          if (parent.closest('[role="menu"],[role="listbox"],svg,button[aria-haspopup]')) continue;
          if (textIsRendered(parent)) {
            if (!/^(?:check|event|task|more_vert|done|close|cancel|notifications|location_on)$/i.test(value)) {
              chunks.push(value); leaves.add(parent);
            }
          } else if (nativeDescription(value) && Model.parseNativeDateSuffix(value)) labels.push(value);
        } else if (child instanceof Element) {
          if(child.hasAttribute('data-jaroo-cal-kind-fallback'))continue;
          if (child.closest('[role="menu"],[role="listbox"],svg,button[aria-haspopup]')) continue;
          if (!textIsRendered(child)) {
            const combined = text(child.textContent);
            if (nativeDescription(combined) && Model.parseNativeDateSuffix(combined)) { labels.push(combined); continue; }
          }
          visit(child);
        }
      }
    }
    visit(button);
    // Keep title punctuation and authored repetitions. Never split on commas.
    const rendered = chunks.join(' ').trim();
    const uniqueLabels = [...new Set(labels)];
    const descriptions = uniqueLabels.filter(nativeDescription);
    const simpleLabel = uniqueLabels.find(value => !nativeDescription(value));
    const title = (rendered || simpleLabel || '일정 제목 확인 필요').slice(0, 700);
    const candidates = descriptions.map(value => Model.parseNativeDateSuffix(value)).filter(Boolean);
    const fingerprints = new Set(candidates.map(value => JSON.stringify([value.date,value.endDate,value.isRange])));
    return { title, leaves: [...leaves], titleSource: rendered ? 'rendered-text' : simpleLabel ? 'simple-accessible-label' : 'unknown',
      titleConfidence: rendered ? 2 : simpleLabel ? 1 : 0,
      inkTime: descriptions[0]?.split(/[,，]/,1)[0]?.trim().slice(0,50), nativeDate: fingerprints.size === 1 ? candidates[0] : null, nativeDateConflict: fingerprints.size > 1 };
  }
  function eligibleEventButton(node) {
    if (!node || node.hasAttribute('aria-haspopup') || node.hasAttribute('aria-checked') || node.hasAttribute('aria-pressed') ||
        node.hasAttribute('disabled') || node.getAttribute('aria-disabled') === 'true') return false;
    const label = text(node.getAttribute('aria-label'));
    // A task checkbox or completion action is not an event-details opener.
    return !/^(?:완료로 표시|완료 표시|완료 취소|할 일 완료|미완료로 표시|mark (?:as )?(?:complete|incomplete)|complete task|uncomplete task)(?:$|[.:：])/i.test(label);
  }
  function eventButtons() {
    const found = new Set(); let total = 0;
    for (const root of roots) {
      for (const owner of root.querySelectorAll(EVENT)) {
        const id = owner.getAttribute('data-eventid');
        if (!id) continue;
        const choices = owner.matches('button,[role="button"]') ? [owner] : [...owner.querySelectorAll('button,[role="button"]')]
          .filter(node => node.closest(EVENT) === owner && eligibleEventButton(node));
        const button = choices.length === 1 ? choices[0] : null;
        if (!eligibleEventButton(button) || !visible(button)) continue;
        total++;
        if (found.size < CONFIG.maxEvents) found.add(button);
      }
    }
    return { buttons: [...found], total };
  }
  function recordFor(button,verified=false) {
    const owner=button.closest(EVENT),id=owner?.getAttribute('data-eventid');
    if(!id||!inRoots(button)||(!verified&&(!eligibleEventButton(button)||!visible(button))))return null;
    const parts = titleParts(button, owner); if (!parts.title) return null;
    const info = dateInfo(button), nativeDate = parts.nativeDate;
    const cellEvidence = dateCache.get(button.closest('[role="gridcell"]'));
    let date = nativeDate?.date || info?.date || null;
    let endDate = nativeDate?.endDate || null, isRange = Boolean(nativeDate?.isRange);
    let dateEvidence = nativeDate?.evidence || info?.evidence || null;
    const conflict = parts.nativeDateConflict || (cellEvidence?.scan === scanNumber && cellEvidence.conflict) || (nativeDate && info &&
      (isRange ? info.date < date || info.date > endDate : info.date !== date));
    if (conflict) { date = null; endDate = null; isRange = false; dateEvidence = 'conflicting-native-date-evidence'; }
    return { id, key: Model.occurrenceKey(id, date), date, endDate, isRange, dateEvidence,
      title: parts.title, titleSource: parts.titleSource, titleConfidence: parts.titleConfidence,
      inkTime: parts.inkTime, time: Model.timeHint(parts.title), ...Model.tags(parts.title), node: button, owner,
      titleNodes: parts.leaves, nativeColor: originalColor(button),
      semantic: Model.semantic(parts.titleConfidence > 0 ? parts.title : '') };
  }

  function eventPresentation(record) {
    // Presentation rules never overwrite native event colors, dates or task state.
    const active = enabled && semanticEnabled;
    const semantic = active && record.titleConfidence > 0 ? record.semantic : null;
    const status = semantic?.status || null;
    const statusColor = status === 'stopped' ? Model.PALETTE.stopped : status ? Model.PALETTE.archived : null;
    const color = statusColor || semantic?.color || record.nativeColor || null;
    const isSemantic = Boolean(semantic?.color || status),category=active?displayCategory(record):null;
    return { active, color, semantic: isSemantic, category,
      label: category?Model.CATEGORIES[category].label:'', source: semantic?.category?semantic.source:active?'fallback':'native', status,
      statusLabel: semantic?.statusLabel || '',
      ink: status === 'completed' ? '#A2A8AC' : status === 'stopped' ? '#A52D35' : status ? '#535B60' : isSemantic ? '#16191B' : null,
      priority: Boolean(active && record.priority && !status),
      deadline: Boolean(active && record.deadline && !status) };
  }


  // Presentation-only: require a separate native time leaf and a different
  // non-time title leaf. Never strip text or change the event record.

  // Display conversion only. The source Text node and accessible/native
  // label, event identity, dates and title used for decisions never change.
  function clock24(value){
    const v=text(value);let h,m,meridiem;
    let hit=v.match(/^(오전|오후)\s*(1[0-2]|0?[1-9])(?:\s*:\s*([0-5]\d)|\s*시(?:\s*([0-5]?\d)\s*분)?)?$/u);
    if(hit){meridiem=hit[1]==='오후'?'PM':'AM';h=Number(hit[2]);m=Number(hit[3]??hit[4]??0);}
    else if((hit=v.match(/^(1[0-2]|0?[1-9])(?:\s*:\s*([0-5]\d))?\s*(AM|PM)$/iu))){
      h=Number(hit[1]);m=Number(hit[2]??0);meridiem=hit[3].toUpperCase();
    }else if((hit=v.match(/^([01]?\d|2[0-3]):([0-5]\d)$/u))){
      h=Number(hit[1]);m=Number(hit[2]);
    }else return null;
    if(meridiem)h=h%12+(meridiem==='PM'?12:0);
    return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  }
  function leadingTimeDisplay(record,timeLeaves){
    // Only a separated, first rendered time label followed by a real
    // title. Never substitute dates, authored title text, or all-day labels.
    if(record.titleConfidence!==2||!timeLeaves.length||!Array.isArray(record.titleNodes))return null;
    const first=record.titleNodes.find(n=>text(n.textContent));
    if(!first||!timeLeaves.includes(first))return null;
    const before=text(first.textContent),after=clock24(before),title=text(record.title);
    if(!after||!title.startsWith(before)||!/\s/u.test(title.charAt(before.length)))return null;
    return {leaf:first,before,after};
  }

  function isStandaloneEventTime(value){
    return clock24(value)!==null||/^(?:종일|All day)$/iu.test(text(value));
  }
  function eventTimeLeaves(record){
    if(record.titleConfidence<=0||record.titleNodes.length<2)return [];
    const node=record.node;
    const leaves=record.titleNodes.filter(leaf=>leaf!==node&&node.contains(leaf)&&!leaf.childElementCount&&text(leaf.textContent)&&
      !leaf.closest('[role="menu"],[role="listbox"],svg')&&!/material|symbol|icon/i.test(getComputedStyle(leaf).fontFamily||''));
    if(!leaves.some(leaf=>!isStandaloneEventTime(leaf.textContent)))return [];
    return leaves.filter(leaf=>isStandaloneEventTime(leaf.textContent));
  }


  // Only presentation: do not mutate the native time/title or task controls.
  function eventInlinePlan(record,display){
    const root=record.node,owner=record.owner||root,labels=record.titleNodes.filter(n=>n!==root&&root.contains(n)&&text(n.textContent));
    if(!labels.length)return [];
    const rr=root.getBoundingClientRect(),first=labels[0],fr=first.getBoundingClientRect();
    if(rr.width<24||rr.height<9||fr.height<3)return [];
    const plan=[],add=(n,key)=>{
      if(n&&!plan.some(([x,k])=>x===n&&k===key))plan.push([n,key,'true']);
    };
    add(root,'data-jaroo-cal-event-clean');
    const closeLayer=n=>{
      const r=n.getBoundingClientRect();
      return r.width>=rr.width*.82&&r.width<=rr.width+10&&r.height>=rr.height*.65&&r.height<=rr.height+8&&
        Math.abs(r.left-rr.left)<=7&&Math.abs(r.top-rr.top)<=5;
    };
    if(owner!==root&&owner.contains(root)&&closeLayer(owner))add(owner,'data-jaroo-cal-event-layer');
    const protectedSelector='button,a,input,[role="button"],[role="checkbox"],[role="switch"],[aria-checked],[aria-pressed],[tabindex],[aria-label],[title]';
    const decorative=n=>{
      if(n.hasAttribute('data-jaroo-cal-kind-fallback'))return false;
      if(n.matches(protectedSelector)||n.querySelector(protectedSelector)||labels.some(l=>l===n||n.contains(l)||l.contains(n)))return false;
      const v=text(n.textContent);
      if(v&&!/^(?:circle|fiber_manual_record)$/iu.test(v))return false;
      if(n.querySelector('svg path,svg use,path,use'))return false;
      for(let p=n.parentElement;p&&p!==root;p=p.parentElement)if(p.matches(protectedSelector))return false;
      if(n.hasAttribute('data-jaroo-cal-event-decor'))return true;
      const r=n.getBoundingClientRect();
      return r.width>=2&&r.width<=27&&r.height>=2&&r.height<=rr.height+4&&
        r.left>=rr.left-5&&r.right<=fr.left+4&&r.top>=rr.top-4&&r.bottom<=rr.bottom+4;
    };
    // Restrict to one verified event. Empty lead slots collapse, but native
    // checkboxes, check marks, meaningful SVG and actual text remain.
    const nodes=[...root.querySelectorAll('div,span,i,svg')].slice(0,70);
    for(const n of nodes){
      if(decorative(n)){add(n,'data-jaroo-cal-event-decor');continue;}
      if(n!==root&&!n.matches(protectedSelector)&&n.contains(first)&&closeLayer(n))
        add(n,'data-jaroo-cal-event-layer');
    }
    if(display){
      const time=display.leaf,next=labels.find(n=>n!==time&&!time.contains(n)&&!n.contains(time)&&!isStandaloneEventTime(n.textContent));
      if(next){
        for(let p=time.parentElement,d=0;p&&d<6&&root.contains(p);p=p.parentElement,d++){
          if(p.contains(next)){
            const st=getComputedStyle(p);
            if(/^(?:inline-)?flex$/.test(st.display))add(p,'data-jaroo-cal-event-row');
            break;
          }
          if(p!==root&&!p.matches(protectedSelector)&&text(p.textContent)===display.before)
            add(p,'data-jaroo-cal-time-wrap');
        }
      }
    }
    return plan;
  }


  // The authored status model is unchanged. Recognize native completed
  // task paint separately, without touching task values or labels.
  function nativeCompletionPaint(record){
    const node=record.node,owner=record.owner||node;
    const completeLabel=v=>/^(?:완료 취소|완료 표시 취소|미완료로 표시|할 일 완료 취소|mark (?:as )?incomplete|uncomplete task)(?:$|[.:：,])/iu.test(text(v));
    const check='[role="checkbox"][aria-checked="true"],input[type="checkbox"]:checked';
    const action='[role="checkbox"],button,[role="button"],input[type="checkbox"]';
    const controls=[...owner.querySelectorAll(action)].slice(0,35);
    if(owner.matches(check)||controls.some(n=>n.matches(check)||[n.getAttribute('aria-label'),n.getAttribute('title')].some(completeLabel)))return true;
    // Existing authored terminal decoration must not be mistaken for native
    // completion if the node has just been recycled or its tag was removed.
    if(node.hasAttribute('data-jaroo-cal-status'))return false;
    const labels=record.titleNodes.filter(n=>text(n.textContent)&&!isStandaloneEventTime(n.textContent));
    if(!labels.length)return false;
    // Our native-completed rule changes ink and background ONLY. It never
    // adds strike-through, so this check cannot read back its own paint.
    return labels.every(label=>{
      for(let p=label;p&&node.contains(p);p=p.parentElement){
        if(/\bline-through\b/.test(getComputedStyle(p).textDecorationLine||''))return true;
        if(p===node)break;
      }
      return false;
    });
  }

  // Month-only visual disclosure of a positively identified native Task
  // completion control. It remains in the DOM, in tab order and operable.
  // Never treat a decorative dot or an ordinary event button as a checkbox.
  function taskTogglePlan(record){
    const root=record.node,owner=record.owner||root;
    const host=owner!==root&&owner.hasAttribute('data-eventid')&&owner.contains(root)?owner:root;
    const controls='[role="checkbox"],input[type="checkbox"],button,[role="button"]';
    const completionLabel=v=>/^(?:(?:할\s*일|작업|태스크)\s*)?(?:완료로\s*표시(?:하기)?|완료\s*표시(?:하기|\s*취소)?|완료\s*처리(?:하기)?|완료\s*취소|미완료로\s*표시(?:하기)?|mark\s+(?:as\s+)?(?:complete|incomplete)|complete\s+task|uncomplete\s+task)(?:$|[.:：,])/iu.test(text(v));
    const isCompletion=n=>n.matches('[role="checkbox"],input[type="checkbox"]')||
      [n.getAttribute('aria-label'),n.getAttribute('title')].some(completionLabel);
    const candidates=[...host.querySelectorAll(controls)].slice(0,40).filter(n=>
      n!==root&&n!==host&&!n.contains(root)&&isCompletion(n)&&
      (!host.hasAttribute('data-eventid')||n.closest(EVENT)===host)&&
      !n.closest('[role="dialog"],[role="menu"],[role="listbox"],[contenteditable="true"]'));
    // Nested native implementation details can duplicate the role/input.
    const outer=candidates.filter(n=>!candidates.some(other=>other!==n&&other.contains(n)));
    if(outer.length!==1)return [];
    const control=outer[0];
    const title=firstKindText(record);
    if(title&&control.contains(title))return [];
    const hr=host.getBoundingClientRect(),cr=control.getBoundingClientRect();
    const retained=control.hasAttribute('data-jaroo-cal-task-control')&&host.hasAttribute('data-jaroo-cal-task-hover');
    // Recheck the leading-edge geometry when the real native control is not
    // already collapsed by our own marker; disallow broad/ambiguous controls.
    if(!retained){
      if(hr.width<28||hr.height<9||cr.width<2||cr.width>42||cr.height<2||cr.height>Math.max(35,hr.height+6))return [];
      if(cr.left<hr.left-5||cr.left>hr.left+Math.min(44,hr.width*.45)||cr.top<hr.top-6||cr.bottom>hr.bottom+6)return [];
      if(title&&title!==host&&title!==root&&!title.contains(control)&&cr.right>title.getBoundingClientRect().left+7)return [];
    }
    // Collapse only a single-child, noninteractive wrapper dedicated to this
    // checkbox; never hide a title, a separate control or the event itself.
    let slot=control;
    for(let p=control.parentElement,d=0;p&&p!==host&&p!==root&&d<3;p=p.parentElement,d++){
      if((title&&p.contains(title))||p.childElementCount!==1||
        p.matches('button,a,input,[role="button"],[role="checkbox"],[role="switch"],[aria-checked],[aria-pressed],[tabindex],[aria-label],[title]')||
        text(p.textContent)!==text(control.textContent))break;
      const r=p.getBoundingClientRect();
      if(!p.hasAttribute('data-jaroo-cal-task-slot')&&(r.width>44||r.height>Math.max(35,hr.height+6)))break;
      slot=p;
    }
    return [[host,'data-jaroo-cal-task-hover','true'],[slot,'data-jaroo-cal-task-slot','true'],[control,'data-jaroo-cal-task-control','true']];
  }

  const paintOps={mark,removeMarker,rememberStyle,restoreStyle,fallbackKindBadge};
  function batchPaint(items,presentations){
    const edits=[];
    const ops={};
    for(const [key,fn] of Object.entries(paintOps))ops[key]=(...args)=>edits.push([fn,args]);
    for(const item of items)paintRecord(item,presentations?.get(item),ops);
    for(const [fn,args] of edits)fn(...args);
  }
  function paintRecord(record,presentation=eventPresentation(record),ops=paintOps) {
    const {mark,removeMarker,rememberStyle,restoreStyle,fallbackKindBadge}=ops;
    const node=record.node;
    let nativeDone=false;
    if(!record.semantic?.status)try{nativeDone=nativeCompletionPaint(record);}catch(_){/* Native state detection is optional. */}
    const done=presentation.active&&(presentation.status==='completed'||nativeDone);
    record.nativeDone=nativeDone;
    const priorProject=projectCache.get(node);
    record.projects=record.titleConfidence?(priorProject?.title===record.title?priorProject.tags:projectTags(record.title)):[];
    projectCache.set(node,{title:record.title,tags:record.projects});
    if(record.date&&endedBefore(record,currentDay))mark(node,'data-jaroo-cal-past');
    if((projectFocus||categoryFocus)&&!matchesFocus(record))mark(node,'data-jaroo-cal-focus-muted');
    mark(node,'data-jaroo-cal-event');
    if(done){
      mark(node,'data-jaroo-cal-completion-paint');
      if(nativeDone)mark(node,'data-jaroo-cal-native-completed');
      const owner=record.owner;
      if(owner&&owner!==node&&owner.contains(node)&&owner.hasAttribute('data-eventid'))mark(owner,'data-jaroo-cal-completion-paint');
    }
    if(record.owner&&record.owner!==node&&record.owner.hasAttribute('data-eventid'))mark(record.owner,'data-jaroo-cal-event-ready');
    for (const titleNode of record.titleNodes) { mark(titleNode, 'data-jaroo-cal-title'); }
    let timeLeaves=[];
    try{
      timeLeaves=eventTimeLeaves(record);
      for(const leaf of timeLeaves)mark(leaf,'data-jaroo-cal-event-time');
      const display=leadingTimeDisplay(record,timeLeaves);
      let shown=null;
      if(display){
        const leaf=display.leaf,content=getComputedStyle(leaf,'::after').content;
        if(display.before===display.after||leaf.hasAttribute('data-jaroo-cal-time-display')||!content||content==='none'||content==='normal'||content==='""'){
          shown=display;
          if(display.before!==display.after)mark(leaf,'data-jaroo-cal-time-display',display.after);
        }
      }
      if(presentation.active&&presentation.color&&isMonthCalendarView()&&inRoots(node)&&!node.closest('[role="dialog"]'))
        for(const [element,key,value] of eventInlinePlan(record,shown))mark(element,key,value);
      if(presentation.active&&isMonthCalendarView()&&inRoots(node)&&!node.closest('[role="dialog"]'))
        for(const [element,key,value] of trailingTimePlan(record,shown))mark(element,key,value);
    }catch(_){/* Optional time paint cannot block normal event rendering. */}
    // Do not use the legacy decorative marker: this is a functional control
    // and keyboard users must be able to reveal it. Touch devices keep it visible.
    if(presentation.active&&isMonthCalendarView()&&inRoots(node)&&!node.closest('[role="dialog"]')){
      try{for(const [element,key,value] of taskTogglePlan(record))mark(element,key,value);}catch(_){/* Preserve the native control if detection fails. */}
    }
    const paint = presentation.active && presentation.color && record.titleNodes.length;
    if(presentation.active&&presentation.category){
      try{
        const leaf=categoryLeaf(record);
        if(leaf){
          mark(leaf,'data-jaroo-cal-kind',presentation.category);mark(node,'data-jaroo-cal-kind-ready');
          const compact=compactTitleLeaf(record,leaf,presentation.category);
          if(compact!==null)mark(leaf,'data-jaroo-cal-compact-title',compact);
        }else fallbackKindBadge(record,presentation.category);
      }catch(_){/* Never block native Calendar rendering. */}
    }
    // Never shrink Google's draggable surface. Fit the marker to an existing title leaf.
    if(paint&&!done&&!presentation.status&&displayPrefs.kind!=='label-only'){
      const week=/\/week(?:\/|$)/.test(location.pathname)||document.body?.getAttribute?.('data-viewkey')==='WEEK';
      if(week)mark(node,'data-jd-week');
      if(week||isMonthCalendarView()){
        const t=firstKindText(record);
        if(t&&t!==node&&!t.childElementCount&&t.matches('span,div')&&!timeLeaves.includes(t)&&!t.hasAttribute('data-jaroo-cal-event-time')&&!t.closest('button[aria-haspopup],[role=checkbox],[contenteditable=true]')){
          mark(t,'data-jd-text');mark(node,'data-jd-subject');
        }
      }
    }
    if (paint) { rememberStyle(node,presentation.color,presentation.semantic,done?'completed':presentation.status); mark(node, 'data-jaroo-cal-color'); }
    else { removeMarker(node, 'data-jaroo-cal-color'); restoreStyle(node); }
    for (const [attribute, value] of [
      ['data-jaroo-cal-semantic', paint && presentation.semantic ? 'true' : null],
      ['data-jaroo-cal-category', paint ? presentation.category : null],
      ['data-jaroo-cal-status', paint ? presentation.status : null]
    ]) { if (value) mark(node, attribute, value); else removeMarker(node, attribute); }
    for (const [attribute, on] of [['data-jaroo-cal-deadline',presentation.deadline],['data-jaroo-cal-priority',presentation.priority]]) {
      if (on) mark(node, attribute); else removeMarker(node, attribute);
    }
  }
  function readDates() {
    const result = [], seen = new Set();
    for (const grid of grids) {
      for (const cell of grid.querySelectorAll('[role="gridcell"]')) {
        if (seen.has(cell) || cell.closest('[role="dialog"],[role="menu"],[hidden],[inert]') || !textIsRendered(cell)) continue;
        seen.add(cell);
        const info = dateInfo(cell); if (!info) continue;
        const dayLabel = String(Number(info.date.slice(-2)));
        const labels = [...cell.querySelectorAll('button,[role="button"],span,div')].filter(label =>
          !label.childElementCount && text(label.textContent) === dayLabel && !label.closest(EVENT));
        result.push({ ...info, labels, selected: cell.getAttribute('aria-selected') === 'true' || info.date === selectedDay });
      }
      // Some Calendar views put date metadata on the date label, outside a gridcell.
      for (const node of grid.querySelectorAll('[data-datekey],[aria-current="date"]')) {
        if (seen.has(node) || node.closest(EVENT) || node.closest('[role="dialog"],[role="menu"],[hidden],[inert]') || !textIsRendered(node)) continue;
        seen.add(node);
        const key = node.getAttribute('data-datekey'), labelDate = dateFromCellLabel(node.getAttribute('aria-label'));
        const date = key !== null ? Model.decodeDateKey(key) : labelDate || (node.getAttribute('aria-current') === 'date' ? currentDay : null);
        if (!date || labelDate && labelDate !== date) continue;
        const labels = text(node.textContent) === String(Number(date.slice(-2))) ? [node] : [];
        result.push({ date, cell: node, labels, selected: node.getAttribute('aria-selected') === 'true' || date === selectedDay });
      }
    }
    return result;
  }
  function paintDates(dates) {
    coverage = new Set(dates.map(info => info.date));
    for (const grid of grids) { mark(grid, 'data-jaroo-cal-grid'); }
    for (const info of dates) {
      if (info.date === currentDay) mark(info.cell, 'data-jaroo-cal-today');
      if (info.selected) mark(info.cell, 'data-jaroo-cal-selected');
      for(const label of info.labels){
        mark(label,'data-jaroo-cal-date-label');
        if(info.date===currentDay)mark(label,'data-jaroo-cal-today-label');
      }
    }
  }
  function reconcileMarkers() {
    reconcileKindFallbacks();
    // Recycled Calendar nodes can change roles; keep only this scan's exact markers.
    for (const node of [...marked]) {
      const expected = markerPlan?.get(node);
      if (!node.isConnected || !expected) { cleanupNode(node); continue; }
      for(const attr of ownedMarkers.get(node)||[])if(!expected.has(attr))removeMarker(node,attr);
      if (!expected.has('data-jaroo-cal-color')) restoreStyle(node);
    }
  }
  // v1.3.2: Calendar's native month "More" popup is commonly rendered in an
  // overlay portal outside main (and sometimes inside a role=dialog). Main-root
  // only scanning therefore cannot reach its event chips. Use a deliberately
  // narrow presentation-only bridge. It does not add entries to the agenda or
  // alter the event/date model, and never colors ordinary details dialogs.
  function popupRendered(node) {
    if (!(node instanceof Element) || !node.isConnected ||
        node.closest('#jaroo-calendar-companion-v1,[hidden],[inert]')) return false;
    if (typeof node.checkVisibility === 'function' &&
        !node.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1 && rect.right > 0 && rect.bottom > 0 &&
      rect.left < window.innerWidth && rect.top < window.innerHeight;
  }
  function morePopupEligible(node) {
    if (!popupRendered(node) || node.matches('main,[role="main"],[role="grid"],[role="gridcell"]') ||
        node.querySelector('[role="grid"],[role="gridcell"],input:not([type="hidden"]),textarea,[contenteditable="true"]')) return false;
    const rect = node.getBoundingClientRect();
    if (rect.width < 100 || rect.width > Math.min(460, window.innerWidth * .9) ||
        rect.height < 45 || rect.height > Math.min(820, window.innerHeight)) return false;
    // Two independent rows suffice; a single detail card remains excluded.
    let chips=0;
    for(const el of node.querySelectorAll(EVENT))
      if(!el.closest('[role="grid"],[role="gridcell"]')&&popupRendered(el)&&++chips>=2)return true;
    let tagged=0;
    for(const el of node.querySelectorAll('button,[role="button"]')){
      if(el.closest('[role="grid"],[role="gridcell"]'))continue;
      const value=text(el.textContent);
      if((/^(?:(?:오전|오후)\s*\S+\s*)?\[[^\]\r\n]{1,48}\]/u.test(value)||value.includes('[완료]'))&&
          popupRendered(el)&&++tagged>=2)return true;
    }
    return false;
  }
  // Google Calendar retains the chosen Month view even when the URL is its
  // account root (/calendar/u/N/r/). Older code only checked '/month', so
  // More-popup discovery AND the click-triggered rescan were both disabled at
  // that valid root route (as seen on the user's home computer).
  // On the ambiguous root route, demand a real month-sized date grid to avoid
  // accidentally affecting Week/Day/Agenda views.
  function isMonthCalendarView() {
    if (/\/month(?:\/|$)/.test(location.pathname)) return true;
    if (!/^\/calendar\/u\/\d+\/r\/?$/.test(location.pathname)) return false;
    return roots.length > 0 && grids.length > 0 && coverage.size >= 28;
  }
  function morePopupRoots() {
    if (!isMonthCalendarView()) return [];
    const result = new Set(), eligibility = new WeakMap();
    const eligible = node => {
      if(!eligibility.has(node))eligibility.set(node,morePopupEligible(node));
      return eligibility.get(node);
    };
    const addAncestor = node => {
      for (let parent = node.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        if (parent.matches('main,[role="main"],[role="grid"],[role="gridcell"]') ||
            parent.querySelector('[role="grid"]')) break;
        if (eligible(parent)) { result.add(parent); break; }
      }
    };
    for (const owner of document.querySelectorAll(EVENT)) {
      if (owner.closest('[role="grid"],[role="gridcell"]') || !popupRendered(owner)) continue;
      addAncestor(owner);
    }
    // Some Calendar popover variants expose event-title buttons but no
    // data-eventid. Only a multi-item native dialog/listbox can use this path.
    for (const dialog of document.querySelectorAll('[role="dialog"],[role="listbox"]')) {
      if (eligible(dialog)) result.add(dialog);
    }
    // Prefer the outermost verified popover when both wrapper and inner list
    // were discovered; prevents duplicate coloring and keeps click native.
    const candidates = [...result];
    return candidates.filter(el => !candidates.some(other => other !== el && other.contains(el)));
  }
  function popupRecord(button) {
    if (!popupRendered(button) || !eligibleEventButton(button)) return null;
    const owner = button.closest(EVENT);
    const display = text(button.textContent) || text(button.getAttribute('aria-label'));
    if (!display || display.length > 700) return null;
    const parts = owner ? titleParts(button, owner) : null;
    const title = parts?.titleConfidence ? parts.title : display;
    const titleNodes = (parts?.leaves?.length ? parts.leaves :
      [...button.querySelectorAll('span,div')].filter(el =>
        !el.children.length && popupRendered(el) && text(el.textContent)));
    if (!titleNodes.length) titleNodes.push(button);
    const semantic = Model.semantic(title);
    // For untagged items, accept only verified native event owners. Never
    // recast arbitrary popup controls/buttons as calendar events.
    if (!owner && !semantic.color && !semantic.status) return null;
    return { node:button, owner:owner || button, title, titleNodes,
      titleConfidence:parts?.titleConfidence || 2, semantic,
      nativeColor:originalColor(button), deadline:false, priority:false };
  }
  function paintMorePopup() {
    let count = 0;
    for (const popup of morePopupRoots()) {
      mark(popup,'data-jaroo-cal-surface','more');
      const seen = new Set();
      for (const owner of popup.querySelectorAll(EVENT)) {
        if (owner.closest('[role="grid"],[role="gridcell"]')) continue;
        const choices = owner.matches('button,[role="button"]') ? [owner] :
          [...owner.querySelectorAll('button,[role="button"]')].filter(node =>
            node.closest(EVENT) === owner && eligibleEventButton(node));
        const button = choices.length === 1 ? choices[0] :
          choices.length ? null : owner;
        if (!button || seen.has(button)) continue;
        const record = popupRecord(button);
        if (!record) continue;
        seen.add(button); paintRecord(record); count++;
        if (count >= CONFIG.maxEvents) break;
      }
      // Fallback for a native More-list layout without event-id attributes.
      for (const button of popup.querySelectorAll('button,[role="button"]')) {
        if (seen.has(button) || button.closest(EVENT) || !popupRendered(button)) continue;
        const record = popupRecord(button);
        if (!record?.semantic?.color && !record?.semantic?.status) continue;
        seen.add(button); paintRecord(record); count++;
        if (count >= CONFIG.maxEvents) break;
      }
      if (count >= CONFIG.maxEvents) break;
    }
    return count;
  }
  // v1.3.3: Google may render the small Month More list using plain DIV chips,
  // neither button nor data-eventid. The former detector did not consider such
  // chips. This adapter deliberately requires a multi-event OVERLAY outside
  // the date grid; a single details card / calendar list is never targeted.
  const MORE_TAG_START = /^\s*(?:[•●]\s*)?(?:(?:오전|오후)\s*\d{1,2}(?:시|:\d{2})\s*|\d{1,2}:\d{2}\s*)?(?:\[[^\]\r\n]{1,48}\]\s*)+/u;
  function hasMoreTitleTag(value){return MORE_TAG_START.test(value)||value.includes('[완료]');}
  function moreSemanticText(value) {
    const cleaned = text(value).replace(/^\s*[•●]\s*/u, '');
    if (!cleaned || cleaned.length > 220 || !hasMoreTitleTag(cleaned)) return null;
    const semantic = Model.semantic(cleaned);
    return semantic.color || semantic.status ? { title:cleaned, semantic } : null;
  }
  function moreChipCandidate(node,cache) {
    if(cache.has(node))return cache.get(node);
    let candidate=null;
    if(popupRendered(node)){
      const rect=node.getBoundingClientRect();
      if(rect.width>=43&&rect.width<=430&&rect.height>=13&&rect.height<=48){
        const info=moreSemanticText(node.textContent);
        if(info){
          const bg=getComputedStyle(node).backgroundColor||'';
          const coloredBg=bg&&bg!=='transparent'&&!/^rgba?\(0,\s*0,\s*0,\s*0(?:\.0+)?\)$/.test(bg);
          const interactive=node.matches('button,[role="button"],[data-eventid],[role="listitem"],[tabindex]');
          candidate={info,baseScore:(coloredBg?6:0)+(interactive?8:0)+(rect.width>100?2:0)+(rect.height>16?1:0)};
        }
      }
    }
    cache.set(node,candidate);return candidate;
  }
  function moreChipForLeaf(leaf,cache) {
    if(!leaf?.isConnected||!popupRendered(leaf))return null;
    if(leaf.closest('#jaroo-calendar-companion-v1,[hidden],[inert]'))return null;
    let best=null,bestScore=-999;
    for(let node=leaf,depth=0;node&&node!==document.body&&depth<8;node=node.parentElement,depth++){
      if(node.matches('[role="gridcell"],[role="grid"],main,[role="main"]'))break;
      const candidate=moreChipCandidate(node,cache);
      if(!candidate)continue;
      const score=candidate.baseScore+depth*.35;
      if(score>bestScore){best={node,info:candidate.info};bestScore=score;}
    }
    return best;
  }
  function overlayForMoreChip(node) {
    for (let ancestor=node.parentElement, depth=0; ancestor && ancestor!==document.body && depth<9;
          ancestor=ancestor.parentElement, depth++) {
      if (!popupRendered(ancestor)) continue;
      const rect=ancestor.getBoundingClientRect();
      if (rect.width < 105 || rect.width > 440 || rect.height < 53 || rect.height > 850) continue;
      // Never color the whole date grid. A nested popup is evaluated BEFORE
      // reaching this boundary, even if its parent gridcell contains it.
      if (ancestor.matches('[role="grid"],[role="gridcell"],main,[role="main"]')) break;
      if (ancestor.querySelector('[role="grid"],[role="gridcell"]')) continue;
      const txt=text(ancestor.textContent);
      if (!txt || txt.length > 1800) continue;
      const tags=[...txt.matchAll(/\[[^\]\r\n]{1,48}\]/gu)];
      if (tags.length < 2) continue;
      const role=ancestor.getAttribute('role');
      let floating = role==='dialog' || role==='listbox';
      for (let parent=ancestor; parent && parent!==document.body && !floating; parent=parent.parentElement) {
        const st=getComputedStyle(parent);
        if (st.position==='fixed' || (st.position==='absolute' && st.zIndex!=='auto')) floating=true;
      }
      // Google More cards have a day header and close button, and may be
      // absolutely positioned without a declared dialog role.
      const controls=[...ancestor.querySelectorAll('button,[role="button"]')].slice(0,30);
      const close=controls.some(el => /(?:^|\s)(?:×|✕|x|close|닫기)(?:\s|$)/iu.test(
          text(el.getAttribute('aria-label')) || text(el.getAttribute('title')) || text(el.textContent)));
      const day=/\b\d{1,2}\b/u.test(txt.slice(0,60));
      if (!floating && !(close && day)) continue;
      // The first compact ancestor containing at least two event tags is the
      // safest match; it excludes the whole month calendar and detail panels.
      return ancestor;
    }
    return null;
  }
  // v1.3.5 - TARGETED REPAIR, grounded in the representative's actual
  // Calendar DOM capture (2026-11-21). The More popup is not a detached list:
  // dialog (224x314) > presentation wrappers > gridcell (216x216) >
  // presentation > absolute-positioned row > role=button (205x22).
  // Previous fallback stopped at gridcell, so never verified the dialog.
  // Require TWO independent compact tagged event controls inside the same
  // visible dialog+gridcell. This avoids coloring a single event's detail card.
  function paintNativeGridDialogMore() {
    const ready=[];let painted = 0, popups = 0, discoveredRows = 0;
    for (const dialog of document.querySelectorAll('[role="dialog"]')) {
      if (!popupRendered(dialog) || dialog.closest('#jaroo-calendar-companion-v1')) continue;
      const box = dialog.getBoundingClientRect();
      if (box.width < 130 || box.width > 470 || box.height < 75 || box.height > 850) continue;
      if (!dialog.querySelector('[role="gridcell"]')) continue;
      const rows = [];
      const used = new Set();
      for (const button of dialog.querySelectorAll('[role="gridcell"] [role="button"],[role="gridcell"] button')) {
        if (used.has(button) || !popupRendered(button) || !eligibleEventButton(button)) continue;
        const cell = button.closest('[role="gridcell"]');
        if (!cell || !dialog.contains(cell)) continue;
        const r = button.getBoundingClientRect();
        if (r.width < 32 || r.width > 460 || r.height < 11 || r.height > 55) continue;
        const info = moreSemanticText(button.textContent);
        if (!info) continue;
        used.add(button); rows.push({ button, info });
      }
      discoveredRows += rows.length;
      if (rows.length < 2) continue;
      mark(dialog,'data-jaroo-cal-surface','more');
      popups++;
      for (const { button, info } of rows) {
        const titleNodes = [...button.querySelectorAll('span,div')].filter(node =>
          !node.childElementCount && popupRendered(node) && text(node.textContent));
        if (!titleNodes.length) titleNodes.push(button);
        const record = {
          node: button, owner: button, title: info.title, titleNodes,
          titleConfidence: 2, semantic: info.semantic,
          nativeColor: originalColor(button), deadline: false, priority: false
        };
        ready.push(record);
        if (++painted >= CONFIG.maxEvents) break;
      }
      if (painted >= CONFIG.maxEvents) break;
    }
    batchPaint(ready);return { painted, popups, discoveredRows };
  }
  function paintMorePlainRows(nested=paintNativeGridDialogMore()) {
    if (!isMonthCalendarView()) return 0;
    // Prefer the verified live dialog/gridcell path. Keep the previous
    // portal/plain-row adapter only for Calendar variants without this layout.

    if (nested.popups) {
      moreProbe = { textCandidates:nested.discoveredRows,
        gridAnchoredCandidates:nested.discoveredRows,
        verifiedOverlays:nested.popups, rowCandidates:nested.painted };
      return nested.painted;
    }
    const leaves=new Set(), seen=new Map(), chipCache=new WeakMap(), overlayCache=new WeakMap();
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let scanned=0;
    for(let t=walker.nextNode();t && scanned++<16000;t=walker.nextNode()){
      const str=String(t.nodeValue||'').trim();
      if(str && str.length<=220 && hasMoreTitleTag(str) && t.parentElement) leaves.add(t.parentElement);
    }
    // Google sometimes separates the authored tag and title into neighboring
    // spans. The individual text nodes then do not start with a complete tag.
    // Use only SHORT visible row candidates, not broad panel text blocks.
    // Do not depend on data-eventid, dialog roles or portal placement.
    let candidates=0;
    for(const el of document.querySelectorAll('button,[role="button"],[role="listitem"],span,div')){
      if(++candidates>14000) break;
      if(el.childElementCount>5 || !el.isConnected) continue;
      const val=text(el.textContent);
      if(!val || val.length>220 || !hasMoreTitleTag(val)) continue;
      if(el.closest('#jaroo-calendar-companion-v1,[hidden],[inert]')) continue;
      const rect=el.getBoundingClientRect();
      if(rect.width<24 || rect.width>440 || rect.height<10 || rect.height>52) continue;
      leaves.add(el);
    }
    moreProbe={ textCandidates:leaves.size,gridAnchoredCandidates:0,verifiedOverlays:0,rowCandidates:0 };
    for(const leaf of leaves){
      if(!popupRendered(leaf)) continue;
      if(leaf.closest('[role="grid"],[role="gridcell"]')) moreProbe.gridAnchoredCandidates++;
      const chip=moreChipForLeaf(leaf,chipCache);
      if(!chip) continue;
      if(!overlayCache.has(chip.node))overlayCache.set(chip.node,overlayForMoreChip(chip.node));
      const pop=overlayCache.get(chip.node);
      if(!pop) continue;
      let group=seen.get(pop);if(!group){group=new Map();seen.set(pop,group);}
      group.set(chip.node,chip.info);
    }
    moreProbe.verifiedOverlays=seen.size;
    let painted=0;
    for (const [popup,groups] of seen) {
      if (groups.size<2) continue;
      mark(popup,'data-jaroo-cal-surface','more');
      moreProbe.rowCandidates+=groups.size;
      for(const [node,info] of groups) {
        const titleNodes=[...node.querySelectorAll('span,div')].filter(x=>
          !x.childElementCount && popupRendered(x) && text(x.textContent));
        if(!titleNodes.length) titleNodes.push(node);
        const r={node,owner:node,title:info.title,titleNodes,
          titleConfidence:2,semantic:info.semantic,nativeColor:originalColor(node),
          deadline:false,priority:false};
        paintRecord(r);painted++;
        if(painted>=CONFIG.maxEvents) return painted;
      }
    }
    return painted;
  }

  // v0.2: discover only the calendar's presentation chrome. The existing
  // calendar scan owns scheduling/cleanup. This never creates event records,
  // relocates DOM nodes, clicks native controls, or rewrites text.
  const CHROME_CONTROL='button,[role="button"],[role="tab"]';
  const CHROME_LABEL='span,div,h1,h2,h3,[role="heading"],button,[role="button"],a';
  const CHROME_EXCLUDED='[hidden],[inert],[role="dialog"],[role="menu"],[role="listbox"],[data-eventid]';
  function chromeControlKind(values,area,isSegment=false,hasPopup=false){
    const labels=values.map(text).filter(Boolean);
    if(area==='sidebar'){
      return labels.some(v=>/^(?:만들기|일정 만들기|새 일정 만들기|Create(?: event)?)$/iu.test(v))?'create':null;
    }
    if(labels.some(v=>/^(?:오늘|Today)(?:\s*\([^)]*\))?$/iu.test(v)))return 'today';
    if(labels.some(v=>/^(?:업그레이드|Upgrade)$/iu.test(v)))return 'upgrade';
    if(isSegment&&labels.some(v=>/^(?:Calendar|Google Calendar|Tasks|Google Tasks|캘린더|할 일|일정)$/iu.test(v)))return 'segment';
    if(hasPopup&&labels.some(v=>/^(?:월|월간|주|주간|일|일간|연도|일정|4일|Month|Week|Day|Year|Schedule|4 days)(?:\s*보기)?$/iu.test(v)))return 'view';
    return null;
  }
  function chromeBox(node,cache){
    if(cache.has(node))return cache.get(node);
    let result=null;
    if(node instanceof Element&&node.isConnected&&!node.closest(CHROME_EXCLUDED)){
      const r=node.getBoundingClientRect(),s=getComputedStyle(node);
      if(r.width>2&&r.height>2&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight&&
         s.display!=='none'&&!['hidden','collapse'].includes(s.visibility)&&s.opacity!=='0'&&
         !/inset\(\s*50%/i.test(s.clipPath||'')&&!/^rect\(0(?:px)?[, ]+0(?:px)?[, ]+0(?:px)?[, ]+0(?:px)?\)$/i.test(s.clip||''))result=r;
    }
    cache.set(node,result);return result;
  }
  function exactChromeLabels(root,match,cache,limit=700){
    const found=[];
    let n=0;
    for(const node of root.querySelectorAll(CHROME_LABEL)){
      if(++n>limit)break;
      if(node.closest(CHROME_EXCLUDED))continue;
      const value=text(node.textContent);
      if(value.length>80||!match(value)||!chromeBox(node,cache))continue;
      found.push(node);
    }
    return found.filter(node=>!found.some(other=>node!==other&&node.contains(other)));
  }
  function railPanelPaintEligible(style,owned=false){
    if(owned)return true;
    const rgb=(style.backgroundColor||'').match(/[\d.]+/g)?.map(Number)||[];
    return rgb.length>=3&&Math.min(...rgb.slice(0,3))>=195&&
      Math.max(...rgb.slice(0,3))-Math.min(...rgb.slice(0,3))<=18&&
      (rgb.length===3||rgb[3]>=.75)&&(!style.backgroundImage||style.backgroundImage==='none');
  }

  function headerSegmentGroup(segments,header,box){
    if(segments.length!==2)return null;
    const pair=segments.map(node=>({node,r:box(node)}));
    if(pair.some(x=>!x.r))return null;
    pair.sort((a,b)=>a.r.left-b.r.left);
    const [a,b]=pair;
    if(Math.abs(a.r.top-b.r.top)>3||Math.abs(a.r.bottom-b.r.bottom)>3||Math.abs(a.r.right-b.r.left)>4)return null;
    for(let p=a.node.parentElement,depth=0;p&&p!==header&&depth<4;p=p.parentElement,depth++){
      if(!p.contains(b.node))continue;
      const r=box(p);
      if(!r||Math.abs(r.left-a.r.left)>5||Math.abs(r.right-b.r.right)>5||Math.abs(r.top-a.r.top)>5||Math.abs(r.bottom-a.r.bottom)>5)continue;
      if([...p.querySelectorAll(CHROME_CONTROL)].some(n=>n!==a.node&&n!==b.node&&!a.node.contains(n)&&!b.node.contains(n)))continue;
      return {group:p,first:a.node,last:b.node};
    }
    return null;
  }


  // Sidebar only. Identify a week column by 7 consecutive day labels and
  // its adjacent, consecutive week labels. Do not depend on obfuscated classes.
  function miniDayFollows(a,b){return b===a+1||(b===1&&a>=28&&a<=31);}
  function miniWeekRows(items){
    const grouped=[];
    for(const item of [...items].sort((a,b)=>a.cy-b.cy||a.cx-b.cx)){
      let row=grouped.find(r=>Math.abs(r.cy-item.cy)<=5);
      if(!row){row={cy:item.cy,items:[]};grouped.push(row);}
      const same=row.items.findIndex(x=>Math.abs(x.cx-item.cx)<=3&&x.value===item.value);
      if(same<0)row.items.push(item);
      else if(item.r.width<row.items[same].r.width)row.items[same]=item;
    }
    const rows=[];
    for(const row of grouped){
      const items=row.items.sort((a,b)=>a.cx-b.cx);
      if(items.length!==8)continue;
      const [week,...days]=items;
      if(week.value<1||week.value>53||days.some(d=>d.value<1||d.value>31))continue;
      if(days.some((d,i)=>i&&!miniDayFollows(days[i-1].value,d.value)))continue;
      const gaps=items.slice(1).map((d,i)=>d.cx-items[i].cx),sorted=[...gaps].sort((a,b)=>a-b),pitch=sorted[3];
      if(pitch<12||pitch>55||gaps.some(g=>Math.abs(g-pitch)>Math.max(5,pitch*.25)))continue;
      rows.push({week,days,cy:row.cy,pitch});
    }
    if(rows.length<4||rows.length>6)return [];
    rows.sort((a,b)=>a.cy-b.cy);
    const first=rows[0],step=rows[1].cy-first.cy;
    if(step<12||step>55)return [];
    if(rows.some((r,i)=>Math.abs(r.week.cx-first.week.cx)>5||
      Math.abs(r.pitch-first.pitch)>5||
      i&&(Math.abs(r.cy-rows[i-1].cy-step)>6||
        !miniDayFollows(rows[i-1].days[6].value,r.days[0].value)||
        !(r.week.value===rows[i-1].week.value+1||(r.week.value===1&&[52,53].includes(rows[i-1].week.value))))))return [];
    return rows;
  }
  function miniWeekPlan(mini,rail,box,metrics=null){
    const mr=box(mini);if(!mr)return [];
    const selector='span,div,button,[role="button"],[role="rowheader"],[role="gridcell"],td,th';
    const nodes=[...rail.querySelectorAll(selector)].slice(0,1600),items=[];
    for(const node of nodes){
      if(node.childElementCount)continue;
      const v=text(node.textContent);
      if(!/^(?:[1-9]|[1-4]\d|5[0-3])$/.test(v))continue;
      const r=box(node);if(!r||r.width>55||r.height>45||r.left<mr.left-45||r.right>mr.right+6||r.top<mr.top-6||r.bottom>mr.bottom+6)continue;
      items.push({node,value:Number(v),r,cx:(r.left+r.right)/2,cy:(r.top+r.bottom)/2});
    }
    const rows=miniWeekRows(items);if(!rows.length)return [];
    if(metrics)metrics.rows=rows;
    const step=rows[1].cy-rows[0].cy,pitch=rows[0].pitch,cx=rows[0].week.cx,top=rows[0].cy-step/2,bottom=rows.at(-1).cy+step/2;
    const weeks=rows.map(r=>r.week.node),days=rows.flatMap(r=>r.days.map(d=>d.node)),plan=[],narrow=new Set();
    const isNarrow=r=>r&&r.width>=5&&r.width<=pitch*1.35&&r.left>=cx-pitch*.83&&r.right<=cx+pitch*.83&&r.top>=top-8&&r.bottom<=bottom+8;
    for(const node of weeks){
      plan.push([node,'data-jaroo-cal-mini-week-label','true']);
      for(let p=node,d=0;p&&p!==rail&&d<8;p=p.parentElement,d++){
        if(isNarrow(box(p))&&!days.some(n=>p.contains(n)))narrow.add(p);
      }
    }
    // Native capsule may be a sibling paint layer rather than the label wrapper.
    for(const node of nodes){
      if(narrow.has(node)||node.childElementCount||text(node.textContent)||node.matches(CHROME_CONTROL+',a,[tabindex]'))continue;
      const r=box(node);if(isNarrow(r)&&r.height>=step*.6)narrow.add(node);
    }
    const full=[...narrow].filter(n=>{
      const r=box(n);
      return !n.matches(CHROME_CONTROL+',a,[tabindex]')&&r.width>=pitch*.58&&r.top<=top+7&&r.bottom>=bottom-7&&
        (weeks.every(w=>n.contains(w))||(!n.childElementCount&&!text(n.textContent)));
    }).sort((a,b)=>Number(weeks.every(w=>b.contains(w)))-Number(weeks.every(w=>a.contains(w)))||box(b).height-box(a).height);
    const capsule=full[0];
    for(const node of narrow)if(node!==capsule)plan.push([node,'data-jaroo-cal-mini-week-clear','true']);
    if(capsule){plan.push([capsule,'data-jaroo-cal-mini-week-rail','true']);return plan;}
    // A single paper background is the non-layout fallback for separate
    // week rows. It lives only on a compact wrapper covering all eight columns.
    let paper=null;
    for(let p=mini,d=0;p&&p!==rail&&d<5;p=p.parentElement,d++){
      const r=box(p);
      if(r&&r.width<=370&&r.height<=350&&r.left<=cx-pitch*.4&&r.right>=rows[0].days.at(-1).cx&&r.top<=top+1&&r.bottom>=bottom-1&&weeks.every(w=>p.contains(w))){paper=p;break;}
    }
    if(paper&&typeof CSS!=='undefined'&&CSS.supports('width','attr(data-jaroo-cal-mini-week-w type(<length>), 0px)')){
      const r=box(paper),w=Math.min(pitch*.82,24),h=bottom-top;
      plan.push([paper,'data-jaroo-cal-mini-week-paper','true']);
      for(const [key,value] of [['x',cx-w/2-r.left],['y',top-r.top],['w',w],['h',h]])plan.push([paper,'data-jaroo-cal-mini-week-'+key,Math.round(value*10)/10+'px']);
    }else{
      // Older browser / unavailable host: use native row wrappers as fallback.
      for(let i=0;i<rows.length;i++){
        const candidates=[...narrow].filter(n=>n.contains(weeks[i])&&box(n).height<=step+6&&box(n).width>=pitch*.5);
        candidates.sort((a,b)=>box(b).height-box(a).height);
        if(candidates[0])plan.push([candidates[0],'data-jaroo-cal-mini-week-segment',i===0?'first':i===rows.length-1?'last':'middle']);
      }
    }
    return plan;
  }
  function createCaption(value){
    const v=text(value).replace(/^(?:\+|add|add_circle)\s*/iu,'').replace(/\s*(?:▾|▼|arrow_drop_down|expand_more)$/iu,'').trim();
    return /^(?:만들기|일정 만들기|새 일정 만들기|Create(?: event)?)$/iu.test(v);
  }
  function findSidebarCreate(rail,header,box){
    const rr=box(rail);if(!rr)return [];
    const controls='button,[role="button"],[aria-haspopup],[tabindex],[jsaction]';
    const excluded=n=>!n||inRoots(n)||header?.contains(n)||n.closest(CHROME_EXCLUDED)||n.closest('[role="grid"],table');
    const fits=n=>{
      if(excluded(n))return false;
      const r=box(n);
      return r&&r.width>=55&&r.width<=235&&r.height>=26&&r.height<=85&&
        r.left>=rr.left-9&&r.right<=rr.right+12&&r.top>=Math.max(0,rr.top-140)&&r.top<=rr.top+190;
    };
    const named=n=>[n.getAttribute('aria-label'),n.getAttribute('title'),n.textContent].some(createCaption);
    const found=new Set();
    const search=scope=>{
      if(!scope)return;
      for(const node of scope.querySelectorAll(controls)){
        if(excluded(node)||!named(node)||!fits(node))continue;
        found.add(node);
      }
      if(!found.size)for(const label of scope.querySelectorAll('span,div')){
        if(label.childElementCount||!createCaption(label.textContent)||excluded(label))continue;
        for(let n=label.parentElement,d=0;n&&d<6;n=n.parentElement,d++){
          if(excluded(n))break;
          if(n.matches(controls)&&fits(n)){found.add(n);break;}
        }
      }
    };
    search(rail);
    if(!found.size)search(rail.parentElement);
    if(!found.size)search(document);
    const candidates=[...found].sort((a,b)=>box(a).top-box(b).top||
      Number(b.matches('button,[role="button"]'))-Number(a.matches('button,[role="button"]')));
    if(!candidates.length)return [];
    // Only the upper create control; nested button candidates are one surface.
    const first=candidates[0],fr=box(first);
    const related=candidates.filter(n=>n===first||n.contains(first)||first.contains(n)||
      (Math.abs(box(n).top-fr.top)<=5&&Math.abs(box(n).left-fr.left)<=5&&Math.abs(box(n).right-fr.right)<=5));
    return [related.find(n=>n.matches('button,[role="button"]'))||first];
  }
  function createSurfacePlan(control,rail,box){
    const r=box(control);if(!r)return [];
    const close=n=>{
      const v=box(n);return v&&Math.abs(v.left-r.left)<=9&&Math.abs(v.right-r.right)<=9&&
        Math.abs(v.top-r.top)<=9&&Math.abs(v.bottom-r.bottom)<=9;
    };
    let shell=control;const layers=new Set([control]);
    for(let p=control.parentElement,d=0;p&&p!==rail&&d<5;p=p.parentElement,d++){
      if(!close(p)||p.matches('main,[role="main"],[role="dialog"],[role="grid"]'))break;
      const unrelated=[...p.querySelectorAll('button,[role="button"]')].some(n=>n!==control&&!control.contains(n)&&!n.contains(control));
      if(unrelated)break;
      layers.add(p);shell=p;
    }
    for(const n of [...shell.querySelectorAll('div,span')].slice(0,70))
      if(close(n)&&!n.matches('button,[role="button"],a,[tabindex]'))layers.add(n);
    const plan=[[shell,'data-jaroo-cal-create-shell','true'],[control,'data-jaroo-cal-control','create']];
    for(const n of layers)if(n!==shell)plan.push([n,'data-jaroo-cal-create-paint','true']);
    return plan;
  }


  // People search may be a native button, combobox or text input. Match
  // its exact accessible/visible caption inside the verified left rail.
  function isPeopleSearchCaption(value){
    return /^(?:사용자\s*검색|사용자\s*찾기|Search (?:for )?people|Find people)$/iu.test(text(value));
  }
  function peopleSearchPlan(rail,box){
    const rr=box(rail);if(!rr)return [];
    const interactive='button,[role="button"],input,[role="combobox"],[role="searchbox"],[tabindex],[jsaction]';
    const labelSelector=interactive+',span,div,label';
    const names=n=>[n.getAttribute('aria-label'),n.getAttribute('placeholder'),n.getAttribute('title'),n.textContent];
    const fits=n=>{
      const r=box(n);
      return r&&r.width>=65&&r.width<=Math.min(340,rr.width+6)&&r.height>=22&&r.height<=72&&r.left>=rr.left-3&&r.right<=rr.right+3&&r.top>=rr.top&&r.bottom<=rr.bottom+3;
    };
    const eligible=n=>!n.closest(CHROME_EXCLUDED+', [role="grid"],table,[role="checkbox"]');
    const targets=new Set();
    for(const node of [...rail.querySelectorAll(labelSelector)].slice(0,1400)){
      if(!names(node).some(isPeopleSearchCaption)||!eligible(node))continue;
      for(let p=node,d=0;p&&p!==rail&&d<6;p=p.parentElement,d++){
        if(p.matches(interactive)&&fits(p)){targets.add(p);break;}
      }
    }
    if(!targets.size){
      for(const node of [...rail.querySelectorAll('div,span,label')].slice(0,1000)){
        if(!eligible(node)||!isPeopleSearchCaption(node.textContent))continue;
        for(let p=node,d=0;p&&p!==rail&&d<5;p=p.parentElement,d++){
          if(fits(p)&&eligible(p)&&isPeopleSearchCaption(p.textContent)){targets.add(p);break;}
        }
      }
    }
    const choices=[...targets].filter(n=>![...targets].some(other=>other!==n&&other.contains(n)));
    if(choices.length!==1)return [];
    const control=choices[0],cr=box(control);
    let shell=control;
    for(let p=control.parentElement,d=0;p&&p!==rail&&d<5;p=p.parentElement,d++){
      if(!fits(p)||!eligible(p))break;
      const r=box(p);
      if(Math.abs(r.top-cr.top)>14||Math.abs(r.bottom-cr.bottom)>14||r.width-cr.width>65)break;
      // Do not style an entire sidebar section or unrelated adjacent input.
      if([...p.querySelectorAll('button,[role="button"],input,[role="combobox"],[role="searchbox"]')].some(n=>n!==control&&!control.contains(n)&&!n.contains(control)))break;
      shell=p;
    }
    const plan=[[shell,'data-jaroo-cal-people-search-shell','true'],[control,'data-jaroo-cal-people-search-control','true']];
    if(shell!==control)plan.push([control,'data-jaroo-cal-people-search-paint','true']);
    const sr=box(shell);
    for(const n of [...shell.querySelectorAll('div,span,input,[role="combobox"],[role="searchbox"]')].slice(0,60)){
      if(n===control||!eligible(n)||n.matches('button,[role="button"],a,[role="checkbox"]'))continue;
      const r=box(n);
      if(r&&r.width>=sr.width*.55&&r.height>=sr.height*.45&&r.left>=sr.left-2&&r.right<=sr.right+2&&r.top>=sr.top-2&&r.bottom<=sr.bottom+2)plan.push([n,'data-jaroo-cal-people-search-paint','true']);
    }
    return plan;
  }



  function miniSearchBounds(mini,rows,box){
    const r=box(mini);if(!r)return null;
    // The supplied DevTools DOM contains a real table and td[data-date].
    // Prefer physical date-cell edges, including the optional week header,
    // rather than inferring the width from text centers or a broad grid.
    const tables=[...(mini.matches('table')?[mini]:[]),...mini.querySelectorAll('table')];
    for(const table of tables){
      const cells=[...table.querySelectorAll('td[data-date],td[data-datekey]')];
      if(cells.length<28)continue;
      const tr=box(table);if(!tr)continue;
      const edges=[...cells,...table.querySelectorAll('th[scope="row"],[role="rowheader"]')].map(box).filter(Boolean);
      if(edges.length<28)continue;
      const l=Math.min(...edges.map(x=>x.left)),q=Math.max(...edges.map(x=>x.right));
      if(q-l>=75&&q-l<=370&&l>=tr.left-5&&q<=tr.right+5)return {left:l,right:q};
    }
    if(rows?.length>=4){
      const left=rows.map(row=>row.week.cx-row.pitch/2).sort((a,b)=>a-b);
      const right=rows.map(row=>row.days.at(-1).cx+row.pitch/2).sort((a,b)=>a-b);
      const l=left[Math.floor(left.length/2)],q=right[Math.floor(right.length/2)];
      if(q-l>=75&&q-l<=370&&l>=r.left-45&&q<=r.right+15)return {left:l,right:q};
    }
    return {left:r.left,right:r.right};
  }
  function peopleSearchAlignment(plan,bounds,rail,box){
    const shell=plan.find(([,key])=>key==='data-jaroo-cal-people-search-shell')?.[0];
    if(!shell)return [];
    const rr=box(rail),out=[];
    // Write width independently of the parent's visibility/box. In the
    // actual screenshot the shell is marked, but both old size attrs are
    // absent. A CSS width fallback remains available without any attrs.
    if(bounds&&rr){
      const width=bounds.right-bounds.left;
      if(width>=75&&width<=370&&width<=rr.width+4&&bounds.left>=rr.left-5&&bounds.right<=rr.right+5){
        const parent=box(shell.parentElement)||rr;
        const ps=shell.parentElement?getComputedStyle(shell.parentElement):{};
        const n=v=>parseFloat(v)||0;
        const left=parent.left+n(ps.borderLeftWidth)+n(ps.paddingLeft);
        const right=parent.right-n(ps.borderRightWidth)-n(ps.paddingRight);
        const delta=(bounds.left+bounds.right-left-right)/2;
        out.push([shell,'data-jaroo-cal-people-search-width',Math.round(width*10)/10+'px']);
        out.push([shell,'data-jaroo-cal-people-search-offset',(Math.abs(delta)<=40?Math.round(delta*10)/10:0)+'px']);
      }
    }
    // The actual input has aria-label="사용자 검색", placeholder=" " and
    // role=combobox. Its immediate span and the preceding icon span live
    // in the same native flex row. Do not require a visible SVG descendant:
    // Google can draw this icon via CSS instead.
    const inputs=[...(shell.matches('input')?[shell]:[]),...shell.querySelectorAll('input')];
    const input=inputs.find(n=>[n.getAttribute('aria-label'),n.getAttribute('placeholder'),n.getAttribute('title')].some(isPeopleSearchCaption));
    if(input){
      out.push([input,'data-jaroo-cal-people-search-input','true']);
      for(let field=input.parentElement,d=0;field&&field!==shell&&d<5;field=field.parentElement,d++){
        const group=field.parentElement;if(!group||!shell.contains(group))break;
        const siblings=[...group.children],index=siblings.indexOf(field);
        if(index<=0)continue;
        const icon=siblings[index-1],st=getComputedStyle(group);
        if(!/^(?:inline-)?flex$/.test(st.display||'')&&!icon.matches('span,svg,i,img'))continue;
        if(!icon.matches('span,svg,i,img,[aria-hidden="true"]')||icon.querySelector('input,button,[role="button"],a'))continue;
        out.push([field,'data-jaroo-cal-people-search-field','true'],[icon,'data-jaroo-cal-people-search-icon','true'],[group,'data-jaroo-cal-people-search-group','true']);
        break;
      }
      return out;
    }
    const labels=[...shell.querySelectorAll('span,div,label')].slice(0,70).filter(n=>!n.childElementCount&&isPeopleSearchCaption(n.textContent)&&box(n));
    if(labels.length===1){
      const leaf=labels[0];out.push([leaf,'data-jaroo-cal-people-search-caption','true']);
      for(let p=leaf.parentElement,d=0;p&&shell.contains(p)&&d<6;p=p.parentElement,d++){
        if(p===shell||p.querySelector('svg,img,[aria-hidden="true"],i')){out.push([p,'data-jaroo-cal-people-search-group','true']);break;}
      }
    }
    return out;
  }
  function createBoldLabels(control,plan,box){
    const shell=plan.find(([,k])=>k==='data-jaroo-cal-create-shell')?.[0]||control;
    const exact=v=>/^(?:만들기|일정 만들기|새 일정 만들기|Create(?: event)?)$/iu.test(text(v));
    // Direct text-node wrappers also qualify; Google may not expose a
    // standalone leaf span. Do not apply weight/stroke to icon nodes.
    const nodes=[control,...shell.querySelectorAll('span,div,label,button,[role="button"]')].slice(0,100);
    const labels=nodes.filter(n=>{
      // aria-hidden is not visual hiding: Google may mark visible captions
      // as redundant for accessibility. Exact visible text still qualifies.
      if(n.closest('svg')||!box(n))return false;
      return exact(n.textContent)||[...n.childNodes].some(child=>child.nodeType===3&&exact(child.textContent));
    });
    return labels.filter(n=>!labels.some(other=>other!==n&&n.contains(other)));
  }

  function inspectCalendarChrome(){
    const cache=new WeakMap(),box=node=>chromeBox(node,cache),plan=[];
    const miniDayPriority=new Map();
    const add=(node,name,value='true')=>{
      if(!node)return;
      if(name==='data-jaroo-cal-mini-day'){
        if(miniDayPriority.get(node)==='today')return;
        miniDayPriority.set(node,value);
      }
      plan.push([node,name,value]);
    };
    const mainBoxes=roots.map(box).filter(Boolean);
    const mainLeft=mainBoxes.length?Math.min(...mainBoxes.map(r=>r.left)):innerWidth;
    const headers=[...document.querySelectorAll('[role="banner"],header')].filter(node=>{
      const r=box(node);return r&&r.top<100&&r.height>=26&&r.height<=160&&r.width>=Math.min(280,innerWidth*.6)&&!node.closest(EVENT);
    }).slice(0,12);
    let header=null,month=null;
    for(const node of headers){
      const labels=exactChromeLabels(node,hdrPeriod,cache,500);
      if(labels.length===1){header=node;month=labels[0];break;}
    }
    header=header||headers.find(n=>n.matches('[role="banner"]'))||headers[0]||null;
    const names=node=>[node.getAttribute('aria-label'),node.getAttribute('title'),node.textContent];
    const roleControl=(node,area)=>{
      const segment=node.hasAttribute('aria-pressed')||node.hasAttribute('aria-selected')||node.getAttribute('role')==='tab';
      const popup=node.hasAttribute('aria-haspopup')||node.hasAttribute('aria-expanded');
      const result=chromeControlKind(names(node),area,segment,popup);
      if(result)return result;
      // Material controls may include text glyphs (add / arrow_drop_down).
      // Only small control descendants with an exact label are considered.
      if(node.childElementCount>8)return null;
      const leaves=[...node.querySelectorAll('span,div')].slice(0,24)
        .filter(n=>!n.childElementCount&&n.getAttribute('aria-hidden')!=='true')
        .map(n=>n.textContent);
      return chromeControlKind(leaves,area,segment,popup);
    };
    if(header){
      add(header,'data-jaroo-cal-surface','header');add(month,'data-jaroo-cal-month-title');
      const brands=exactChromeLabels(header,v=>/^(?:Calendar|Google Calendar|캘린더)$/iu.test(v),cache,500)
        .filter(node=>!node.closest('[aria-pressed],[aria-selected],[role="tab"]'));
      if(brands.length===1){
        const brand=brands[0];add(brand,'data-jaroo-cal-brand');
        const b=box(brand);
        if(b&&innerWidth>=760){
          const candidates=[...header.querySelectorAll('img,[role=img],div[aria-hidden=true]')].slice(0,48).filter(el=>{
            if(el.closest('button,a,[role=button]')||el.contains(brand)||el.childElementCount>2)return false;
            const r=box(el);
            return r&&r.width>=27&&r.width<=56&&r.height>=25&&r.height<=54&&r.right<=b.left+1&&b.left-r.right<18&&Math.abs(r.top+r.height/2-b.top-b.height/2)<10
          });
          // A painted logo no longer has Google's original dimensions.
          const previous=header.querySelector('[data-jd-logo]');
          const p=previous&&box(previous);
          const stable=p&&p.right<=b.left+2&&b.left-p.right<36&&Math.abs(p.top+p.height/2-b.top-b.height/2)<16;
          const logo=stable?previous:candidates.find(el=>el.tagName==='IMG')||candidates[0];
          if(logo){
            add(logo,'data-jd-logo');
            let group=logo.parentElement;
            while(group&&group!==header&&!group.contains(brand))group=group.parentElement;
            if(group&&group!==header&&!group.querySelector('button,[role=button],input')&&text(group.textContent)===text(brand.textContent)){
              add(group,'data-jd-mast');
              for(const leaf of [logo,brand]){
                for(let n=leaf.parentElement;n&&n!==group;n=n.parentElement)add(n,'data-jd-mast-part');
              }
            }
          }
        }
      }
      const segments=[];
      for(const control of header.querySelectorAll(CHROME_CONTROL)){
        const kind=roleControl(control,'header');
        if(kind&&box(control)){
          add(control,'data-jaroo-cal-control',kind);
          if(kind==='segment')segments.push(control);
        }
      }
      const pair=headerSegmentGroup(segments,header,box);
      if(pair){
        add(pair.group,'data-jaroo-cal-header-switch');
        add(pair.first,'data-jaroo-cal-switch-part','first');
        add(pair.last,'data-jaroo-cal-switch-part','last');
      }
    }
    // Find the real left rail using its own calendar labels and bounded
    // geometry. In particular, never mark main or a right-side add-on rail.
    const sectionMatch=v=>/^(?:내 캘린더|다른 캘린더|예약 페이지|My calendars|Other calendars|Booking pages)$/iu.test(v);
    const railCandidates=new Set(document.querySelectorAll('aside,[role="complementary"],[role="navigation"]'));
    const railBox=node=>{
      if(!node||node===document.body||node===document.documentElement||roots.some(root=>root===node||root.contains(node)||node.contains(root))||header?.contains(node)||(header&&node.contains(header)))return null;
      const r=box(node);
      return r&&r.width>=115&&r.width<=430&&r.height>=160&&r.left>=-6&&r.left<=100&&r.right<=mainLeft+16?r:null;
    };
    for(const root of roots){
      for(let p=root,depth=0;p&&depth<5&&p!==document.body;p=p.parentElement,depth++){
        for(const sibling of p.parentElement?.children||[]){
          if(sibling!==p&&railBox(sibling))railCandidates.add(sibling);
        }
      }
    }
    // Fallback for Calendar builds without semantic aside/complementary.
    // Only the explicitly named create control is used as an anchor.
    let controlsSeen=0;
    for(const control of document.querySelectorAll(CHROME_CONTROL)){
      if(inRoots(control)||header?.contains(control)||control.closest(CHROME_EXCLUDED))continue;
      if(++controlsSeen>180)break;
      if(roleControl(control,'sidebar')!=='create'||!box(control))continue;
      for(let p=control.parentElement,depth=0;p&&depth<10&&p!==document.body;p=p.parentElement,depth++)
        if(railBox(p))railCandidates.add(p);
    }
    const rails=[];
    for(const node of railCandidates){
      const r=railBox(node);if(!r)continue;
      const label=text(node.textContent);
      const hasSection=/(?:내 캘린더|다른 캘린더|예약 페이지|My calendars|Other calendars|Booking pages)/iu.test(label);
      const hasMini=Boolean(node.querySelector('[role="grid"],table'));
      const hasCreate=[...node.querySelectorAll(CHROME_CONTROL)].slice(0,100).some(c=>roleControl(c,'sidebar')==='create');
      if((hasSection&&(hasMini||hasCreate))||(hasMini&&hasCreate))rails.push({node,r});
    }
    rails.sort((a,b)=>b.r.width*b.r.height-a.r.width*a.r.height);
    const rail=rails[0]?.node||null;
    if(rail){
      add(rail,'data-jaroo-cal-surface','sidebar');
      const railRect=box(rail),panels=new Set();
      const markRailAncestors=anchor=>{
        for(let p=anchor.parentElement,depth=0;p&&p!==rail&&depth<8;p=p.parentElement,depth++){
          if(p.matches(CHROME_CONTROL+',label,[role="checkbox"],[role="grid"],table')||p.closest('[role="grid"],table'))continue;
          const r=box(p);if(!r||r.width<railRect.width*.70||r.height<20)continue;
          const style=getComputedStyle(p);
          // Keep an already-owned paint marker on the same verified rail
          // wrapper. Its computed background is now transparent by design.
          // Re-testing that as native paint would alternate every scan.
          if(!railPanelPaintEligible(style,p.hasAttribute('data-jaroo-cal-sidebar-panel')))continue;
          if(!panels.has(p)){panels.add(p);add(p,'data-jaroo-cal-sidebar-panel');}
        }
      };
      for(const label of exactChromeLabels(rail,sectionMatch,cache)){
        add(label,'data-jaroo-cal-section');markRailAncestors(label);
      }
      for(const row of rail.querySelectorAll('[role="checkbox"],label')){
        if(!box(row)||row.closest('[role="grid"],table'))continue;
        if(row.matches('label')&&!row.querySelector('input[type="checkbox"]'))continue;
        const leaves=[...row.querySelectorAll('span,div')].slice(0,25).filter(node=>
          !node.childElementCount&&node.getAttribute('aria-hidden')!=='true'&&text(node.textContent).length>0&&
          text(node.textContent).length<=80&&box(node)&&!/material|symbol|icon/i.test(getComputedStyle(node).fontFamily||''));
        if(leaves.length===1)add(leaves[0],'data-jaroo-cal-calendar-label');
      }
      for(const control of findSidebarCreate(rail,header,box)){
        if(rail.contains(control))markRailAncestors(control);
        const createPlan=createSurfacePlan(control,rail,box);
        for(const [node,key,value] of createPlan)add(node,key,value);
        for(const label of createBoldLabels(control,createPlan,box))add(label,'data-jaroo-cal-create-label');
      }
      const searchPlan=peopleSearchPlan(rail,box);
      for(const [node,key,value] of searchPlan)add(node,key,value);
      const miniGrids=[...rail.querySelectorAll('[role="grid"],table')].filter(node=>{
        const r=box(node);
        return r&&r.width>=75&&r.width<=370&&r.height>=75&&r.height<=350&&node.querySelectorAll('[role="gridcell"],td,button,[role="button"]').length>=20&&!node.querySelector(EVENT);
      });
      const mini=miniGrids.find(node=>!miniGrids.some(other=>other!==node&&other.contains(node)));
      if(!mini)for(const [node,key,value] of peopleSearchAlignment(searchPlan,null,rail,box))add(node,key,value);
      if(mini){
        add(mini,'data-jaroo-cal-mini');markRailAncestors(mini);
        const metrics={};
        for(const [node,key,value] of miniWeekPlan(mini,rail,box,metrics))add(node,key,value);
        for(const [node,key,value] of peopleSearchAlignment(searchPlan,miniSearchBounds(mini,metrics.rows,box),rail,box))add(node,key,value);
        const number=v=>/^(?:[1-9]|[12]\d|3[01])$/u.test(v);
        for(const leaf of mini.querySelectorAll('span,div,button,[role="button"],[role="gridcell"],td')){
          if(leaf.childElementCount||!number(text(leaf.textContent))||!box(leaf)||
             /material|symbol|icon/i.test(getComputedStyle(leaf).fontFamily||''))continue;
          add(leaf,'data-jaroo-cal-mini-number');
        }
        const candidates=[...mini.querySelectorAll('[aria-current="date"],[aria-selected="true"]')];
        for(const node of candidates){
          if(!box(node))continue;
          const numeric=v=>/^(?:[1-9]|[12]\d|3[01])$/u.test(v);
          const today=node.getAttribute('aria-current')==='date';
          let target=null;
          if(node.matches(CHROME_CONTROL)&&numeric(text(node.textContent)))target=node;
          else {
            const buttons=[...node.querySelectorAll(CHROME_CONTROL)].filter(n=>numeric(text(n.textContent))&&box(n));
            if(buttons.length===1)target=buttons[0];
            else if(numeric(text(node.textContent)))target=node;
          }
          if(target)add(target,'data-jaroo-cal-mini-day',today||target.getAttribute('aria-current')==='date'?'today':'selected');
        }
        // Some builds expose the current mini day only as a date label. Do
        // not guess from the day number: require an explicit full date.
        for(const node of mini.querySelectorAll('[aria-label],[data-datekey]')){
          if(!box(node)||!node.matches(CHROME_CONTROL)||!/^\d{1,2}$/.test(text(node.textContent)))continue;
          const labelDate=dateFromCellLabel(node.getAttribute('aria-label'));
          const rawKey=node.getAttribute('data-datekey');const key=rawKey===null?null:Model.decodeDateKey(rawKey);
          if((labelDate||key)===currentDay&&(!labelDate||!key||labelDate===key))add(node,'data-jaroo-cal-mini-day','today');
        }
        const miniTitles=exactChromeLabels(rail,hdrIsMonthLabel,cache);
        if(miniTitles.length===1)add(miniTitles[0],'data-jaroo-cal-mini-title');
      }
    }
    // Native event detail/editor dialogs are not event-classification sources.
    // Only paint their own bounded, opaque surface, not transparent overlays,
    // color-picker contents, or full-viewport modal wrappers.
    for(const dialog of document.querySelectorAll('[role="dialog"]')){
      if(!popupRendered(dialog)||dialog.closest('#jaroo-calendar-companion-v1'))continue;
      const r=dialog.getBoundingClientRect(),s=getComputedStyle(dialog);
      if(r.width<180||r.width>Math.min(innerWidth*.94,880)||r.height<70||r.height>innerHeight*.95)continue;
      if(s.backgroundColor==='transparent'||/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/i.test(s.backgroundColor))continue;
      if(dialog.querySelector('[role="gridcell"],[role="listbox"],[role="menu"]'))continue;
      add(dialog,'data-jaroo-cal-surface','detail');
    }
    return plan;
  }


  // Require an exact visible month heading and a month-sized set of dates
  // in the same grid. No date is guessed from a day number.
  function displayMonthKey(value){
    const v=text(value);
    if(!hdrIsMonthLabel(v))return null;
    let m=v.match(/^(\d{4})년\s*(\d{1,2})월$/u);
    if(m)return m[1]+'-'+m[2].padStart(2,'0');
    m=v.match(/^([A-Za-z]+)\s+(\d{4})$/u);
    if(!m)return null;
    const n=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[1].slice(0,3).toLowerCase());
    return n<0?null:m[2]+'-'+String(n+1).padStart(2,'0');
  }
  function monthDateKind(date,month){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!month)return null;
    const day=new Date(date+'T00:00:00Z');
    if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date)return null;
    return {outside:date.slice(0,7)!==month,weekend:day.getUTCDay()===0||day.getUTCDay()===6};
  }
  function weekdayKind(value){
    const v=text(value).toLowerCase();
    if(/^(?:토(?:요일)?|일(?:요일)?|sat(?:urday)?\.?|sun(?:day)?\.?)$/u.test(v))return 'weekend';
    if(/^(?:[월화수목금](?:요일)?|mon(?:day)?\.?|tue(?:sday)?\.?|wed(?:nesday)?\.?|thu(?:rsday)?\.?|fri(?:day)?\.?)$/u.test(v))return 'weekday';
    return null;
  }
  function isMoreLabel(value){
    return /^(?:\+?\d{1,3}\s*(?:개\s*)?(?:더\s*보기|more)|(?:더\s*보기|more)\s*\(\d{1,3}\))$/iu.test(text(value));
  }
  function paintMonthDetails(dates,chromePlan){
    if(!isMonthCalendarView())return;
    const headings=chromePlan.filter(([,key])=>key==='data-jaroo-cal-month-title').map(([node])=>displayMonthKey(node.textContent));
    if(headings.length!==1||!headings[0])return;
    const month=headings[0],groups=new Map();
    for(const info of dates){
      const grid=info.cell.closest('[role="grid"]');
      if(!grid||!grids.includes(grid))continue;
      if(!groups.has(grid))groups.set(grid,[]);
      groups.get(grid).push(info);
    }
    for(const [grid,items] of groups){
      const distinct=new Set(items.map(i=>i.date));
      if(distinct.size<28||[...distinct].filter(d=>d.slice(0,7)===month).length<20)continue;
      for(const info of items){
        const kind=monthDateKind(info.date,month);if(!kind)continue;
        if(kind.weekend&&info.cell.hasAttribute('data-datekey'))mark(info.cell,'data-jd-weekend',new Date(info.date+'T00:00:00Z').getUTCDay()===6?'sat':'sun');
        if(kind.weekend&&info.cell.matches('[role="gridcell"]'))mark(info.cell,'data-jaroo-cal-month-weekend');
        if(kind.outside&&info.date!==currentDay&&!info.selected)for(const label of info.labels)
          if(textIsRendered(label))mark(label,'data-jaroo-cal-date-tone','outside');
      }
      for(const header of grid.querySelectorAll('[role="columnheader"]')){
        if(header.closest('[role="grid"]')!==grid||header.closest(EVENT)||!textIsRendered(header))continue;
        // The long accessible weekday and the short visible one are sibling spans.
        const weekday=[header.getAttribute('aria-label'),header.textContent,...Array.from(header.children,n=>n.textContent)].find(v=>weekdayKind(v));
        const kind=weekdayKind(weekday);
        if(kind){
          mark(header,'data-jaroo-cal-day-header',kind);
          const name=text(weekday).match(/^([일월화수목금토])(?:요일)?$/u);
          if(name)mark(header,'data-jd-day',['Sun','Mon','Tue','Wed','Thu','Fri','Sat']['일월화수목금토'.indexOf(name[1])]);
        }
      }
      for(const control of grid.querySelectorAll('button,[role="button"]')){
        if(control.closest('[role="grid"]')!==grid||control.closest(EVENT)||!textIsRendered(control)||!isMoreLabel(control.textContent))continue;
        const leaves=[...control.querySelectorAll('span,div')].filter(n=>!n.childElementCount&&isMoreLabel(n.textContent)&&textIsRendered(n));
        mark(leaves.length===1?leaves[0]:control,'data-jaroo-cal-more-label');
      }
    }
  }


  // Monthly presentation only. Group actual date cells by their measured
  // row baseline. No class-name assumptions or inferred event/date changes.
  const MONTH_NO_PAINT='[data-eventid],[data-jaroo-cal-event],[role="dialog"],[role="menu"],[role="listbox"],[hidden],[inert],svg';
  function monthRect(node){
    if(!node?.isConnected||node.closest(MONTH_NO_PAINT))return null;
    const r=node.getBoundingClientRect();
    return r.width>0&&r.height>0?r:null;
  }
  function isoWeekForDate(date){
    const d=new Date(date+'T00:00:00Z');
    if(!Number.isFinite(d.getTime()))return null;
    d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));
    const y=new Date(Date.UTC(d.getUTCFullYear(),0,1));
    return Math.ceil(((d-y)/86400000+1)/7);
  }
  function dateCaptionMatches(value,date){
    const [year,month,day]=date.split('-').map(Number),v=text(value);
    return v===String(day)||v===month+'월 '+day+'일'||v===month+'월'+day+'일'||
      v===year+'년 '+month+'월 '+day+'일';
  }
  function groupMonthRows(entries){
    const groups=[];
    for(const entry of [...entries].sort((a,b)=>a.r.top-b.r.top||a.r.left-b.r.left)){
      let g=groups.find(row=>Math.abs(row.top-entry.r.top)<=8);
      if(!g){g={top:entry.r.top,items:[]};groups.push(g);}
      if(!g.items.some(x=>x.date===entry.date))g.items.push(entry);
    }
    return groups.filter(row=>row.items.length>=6).map(row=>{
      const items=row.items.sort((a,b)=>a.r.left-b.r.left);
      return {...row,items,left:items[0].r.left,right:items.at(-1).r.right,
        bottom:Math.max(...items.map(x=>x.r.bottom)),weeks:new Set(items.map(x=>isoWeekForDate(x.date)))};
    });
  }
  function matchingWeekRow(value,rect,rows){
    if(!/^(?:[1-9]|[1-4]\d|5[0-3])$/.test(value))return null;
    return rows.find(row=>rect.right<=row.left+3&&rect.left>=row.left-65&&
      rect.top>=row.top-12&&rect.top<=row.top+Math.min(52,Math.max(18,(row.bottom-row.top)*.45))&&
      row.weeks.has(Number(value)))||null;
  }
  function paintMonthPaper(dates){
    if(!isMonthCalendarView())return;
    for(const grid of grids){
      const gr=monthRect(grid);if(!gr||gr.width<140)continue;
      const infos=dates.filter(info=>info.cell.closest('[role="grid"]')===grid);
      if(new Set(infos.map(info=>info.date)).size<28)continue;
      const cells=new Map(),entries=[],ws=weekStart(currentDay),we=Model.addDays(ws,6);
      for(const info of infos){
        const cell=info.cell.closest('[role="gridcell"]');
        const cr=monthRect(cell);
        if(!cr||cell.closest('[role="grid"]')!==grid||cr.width<gr.width*.065||cr.width>gr.width*.24||cr.height<10)continue;
        if(cells.has(cell))continue;
        cells.set(cell,info.date);entries.push({cell,date:info.date,r:cr});
        mark(cell,'data-jaroo-cal-month-frame');
        // Fully verified date cells, not the mini calendar or a date number.
        if(cr.height>=45&&info.date>=ws&&info.date<=we)mark(cell,'data-jaroo-cal-current-week');
        const labels=[...cell.querySelectorAll('button,[role="button"],span,div')].filter(node=>{
          if(node.childElementCount||!dateCaptionMatches(node.textContent,info.date)||!textIsRendered(node))return false;
          const nr=monthRect(node);
          return nr&&nr.top>=cr.top-3&&nr.top<=cr.top+Math.min(35,cr.height*.6)&&nr.width<cr.width*.9;
        });
        for(const label of labels)mark(label,'data-jaroo-cal-date-label');
        if(info.date===currentDay){
          mark(cell,'data-jaroo-cal-month-today-cell');
          const todayLabels=[...new Set([...labels,...info.labels])].filter(n=>cell.contains(n)&&n!==cell&&textIsRendered(n)&&dateCaptionMatches(n.textContent,info.date));
          for(const label of todayLabels){
            mark(label,'data-jaroo-cal-today-label');
            // Prefer the existing compact circular date control, not the
            // entire cell/row. Only decoration attributes are written.
            let ring=null;
            for(let p=label,depth=0;p&&p!==cell&&depth<4;p=p.parentElement,depth++){
              const pr=monthRect(p);
              if(!pr||pr.width<13||pr.width>44||pr.height<13||pr.height>44||pr.width/pr.height<.65||pr.width/pr.height>1.55||!dateCaptionMatches(p.textContent,info.date))continue;
              if(!ring)ring=p;
              const s=getComputedStyle(p);
              if(p.matches('button,[role="button"],a')||parseFloat(s.borderTopLeftRadius)>=5){ring=p;break;}
            }
            if(ring){
              mark(ring,'data-jaroo-cal-today-ring');
              for(let p=label;p&&p!==ring;p=p.parentElement)mark(p,'data-jaroo-cal-today-ring-part');
              // Clear only date-label wrappers tightly enclosing the ring.
              for(let p=ring.parentElement,depth=0;p&&p!==cell&&depth<2;p=p.parentElement,depth++){
                const pr=monthRect(p),rr=monthRect(ring);
                if(!pr||!rr||pr.width>rr.width+6||pr.height>rr.height+6||!dateCaptionMatches(p.textContent,info.date))break;
                mark(p,'data-jaroo-cal-today-ring-part');
              }
            }
          }
        }
      }
      const rows=groupMonthRows(entries);
      if(rows.length<4||rows.length>6)continue;
      const left=Math.min(...rows.map(row=>row.left)),right=Math.max(...rows.map(row=>row.right));
      const top=rows[0].top,bottom=Math.max(...rows.map(row=>row.bottom)),dayWidth=(right-left)/7;
      if(dayWidth<16)continue;
      // The native week rail can be a sibling of the date grid. Expand
      // only to its immediate enclosing element within the known main.
      const parent=grid.parentElement,pr=monthRect(parent);
      const scope=parent&&pr&&inRoots(parent)&&pr.width<=gr.width+100&&pr.height<=gr.height+160?parent:grid;
      const rects=new WeakMap(),box=n=>{if(!rects.has(n))rects.set(n,monthRect(n));return rects.get(n);};
      const scan=[...scope.querySelectorAll('div,span,[role="row"],[role="rowheader"],[role="columnheader"],[role="gridcell"],button,a')].slice(0,7000);
      const boundaries=rows.slice(1).map(row=>row.top);
      const columnEdges=rows.flatMap(row=>row.items.flatMap(x=>[x.r.left,x.r.right]));
      const ruleYs=[];
      for(const node of scan){
        // Empty leaves cannot contain nested events. Reject cheaply before geometry.
        if(node.childElementCount||text(node.textContent)||node.closest(MONTH_NO_PAINT)||node.matches('button,a,[role="button"],[role="link"],input,[tabindex]'))continue;
        const nr=box(node);if(!nr)continue;
        if(nr.width<=3&&nr.height>=18&&nr.top>=top-40&&nr.bottom<=bottom+6&&columnEdges.some(x=>Math.abs(x-nr.left)<=3)){
          mark(node,'data-jaroo-cal-month-vertical');
        }else if(nr.height<=3&&nr.width>=(right-left)*.70&&nr.left<=left+8&&nr.right>=right-8&&boundaries.some(y=>Math.abs(y-nr.top)<=4)){
          mark(node,'data-jaroo-cal-month-horizontal');ruleYs.push(nr.top);
        }
      }
      // Recognize date-cell ancestors as structural frame nodes. Recolor
      // their existing borders without changing width, height or positioning.
      for(const {cell,r:cr} of entries){
        for(let p=cell.parentElement,depth=0;p&&p!==grid&&depth<5;p=p.parentElement,depth++){
          const nr=box(p);if(!nr||nr.width<cr.width*.85||nr.top<top-6||nr.bottom>bottom+6)continue;
          if(nr.width<=dayWidth*1.2||p.matches('[role="row"]')||nr.width>=(right-left)*.85)mark(p,'data-jaroo-cal-month-frame');
        }
      }
      for(const row of rows.slice(0,-1)){
        const next=rows[rows.indexOf(row)+1];
        if(ruleYs.some(y=>Math.abs(y-next.top)<=4))continue;
        // Only a full-width, one-week wrapper can receive a fallback line.
        let target=null;
        for(let p=row.items[0].cell.parentElement,depth=0;p&&p!==grid&&depth<6;p=p.parentElement,depth++){
          const nr=box(p);if(!nr||nr.left>row.left+4||nr.right<row.right-4||Math.abs(nr.top-row.top)>8||Math.abs(nr.bottom-next.top)>8)continue;
          if(row.items.every(item=>p.contains(item.cell))){target=p;break;}
        }
        if(target){
          mark(target,'data-jaroo-cal-month-frame');
          if(parseFloat(getComputedStyle(target).borderBottomWidth||'0')<.5)mark(target,'data-jaroo-cal-month-row-rule');
        }
      }
      // Exact ISO week numbers, in the narrow rail beside their actual date
      // row. A date/event/title number in the main columns cannot qualify.
      for(const node of scan){
        if(node.childElementCount)continue;
        const v=text(node.textContent);if(!/^(?:[1-9]|[1-4]\d|5[0-3])$/.test(v))continue;
        const nr=box(node),row=nr&&matchingWeekRow(v,nr,rows);
        if(!row||!textIsRendered(node))continue;
        mark(node,'data-jaroo-cal-week-number');
        for(let p=node.parentElement,depth=0;p&&p!==scope&&p!==grid&&depth<8;p=p.parentElement,depth++){
          const rr=box(p);
          if(rr&&rr.left>=left-75&&rr.right<=left+4&&rr.width<=75&&!p.querySelector('[data-eventid]')&&!p.matches('button,a,[role="button"],[role="link"]'))mark(p,'data-jaroo-cal-week-gutter');
        }
      }
      // A blue full-height gutter can be a separate, empty native layer.
      for(const node of scan){
        if(node.childElementCount||text(node.textContent)||node.closest(MONTH_NO_PAINT)||node.matches('button,a,[role="button"],[role="link"],[tabindex]'))continue;
        const nr=box(node);
        if(nr&&nr.width>=8&&nr.width<=65&&nr.left>=left-75&&nr.right<=left+4&&nr.top<=top+8&&nr.bottom>=bottom-8)mark(node,'data-jaroo-cal-week-gutter');
      }
    }
  }


  // v0.4.4: date headers and the native week-number rail can be in
  // independent DOM layers. Use verified date LABEL centers, not full-height
  // gridcell geometry, and search the entire containing main root.
  function monthHeaderRows(entries){
    const grouped=[];
    for(const item of [...entries].sort((a,b)=>a.cy-b.cy||a.cx-b.cx)){
      let row=grouped.find(r=>Math.abs(r.cy-item.cy)<=10);
      if(!row){row={cy:item.cy,items:[]};grouped.push(row);}
      if(!row.items.some(x=>x.date===item.date))row.items.push(item);
    }
    const rows=[];
    for(const row of grouped){
      const items=row.items.sort((a,b)=>a.cx-b.cx);
      if(items.length!==7)continue;
      if(items.some((x,i)=>i&&Date.parse(x.date+'T00:00:00Z')-Date.parse(items[i-1].date+'T00:00:00Z')!==86400000))continue;
      const gaps=items.slice(1).map((x,i)=>x.cx-items[i].cx).sort((a,b)=>a-b),pitch=(gaps[2]+gaps[3])/2;
      if(pitch<24||gaps.some(x=>Math.abs(x-pitch)>Math.max(9,pitch*.20)))continue;
      rows.push({cy:row.cy,items,pitch,left:items[0].cx-pitch/2,right:items[6].cx+pitch/2,weeks:new Set(items.map(x=>isoWeekForDate(x.date)))});
    }
    return rows.sort((a,b)=>a.cy-b.cy);
  }
  function weekAtHeader(value,r,rows){
    if(!/^(?:[1-9]|[1-4]\d|5[0-3])$/.test(value))return null;
    const cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
    return rows.find(row=>row.weeks.has(Number(value))&&
      cx>=row.left-78&&cx<=row.left+Math.min(8,row.pitch*.10)&&
      Math.abs(cy-row.cy)<=Math.min(28,Math.max(12,row.pitch*.25)))||null;
  }

  // Recover separate grid decorations by the measured date-header columns.
  // Do not remove the graph-paper grid, week-row rule, event/drag handle,
  // or outside rails. Use the same bounded scan and rectangle cache.
  function monthColumnPaint(node,r,rows,gridBottom,entries){
    if(!r||!rows.length)return null;
    const first=rows[0],left=first.left,right=first.right,pitch=first.pitch,top=first.cy-45;
    if(r.top<top||r.bottom>gridBottom+6||r.left<left-5||r.right>right+5)return null;
    if(r.width<=4&&r.height>=12){
      if(node.childElementCount||text(node.textContent))return null;
      for(let i=1;i<7;i++)if(Math.abs((r.left+r.right)/2-(left+i*pitch))<=4)return 'vertical';
      return null;
    }
    if(r.width<pitch*.82||r.width>pitch*1.16||r.height<20)return null;
    const col=Math.round((r.left-left)/pitch);
    if(col<0||col>6||Math.abs(r.left-(left+col*pitch))>Math.max(8,pitch*.12)||Math.abs(r.right-(left+(col+1)*pitch))>Math.max(8,pitch*.12))return null;
    const hasDate=entries.some(e=>node.contains(e.label));
    if(!hasDate&&(text(node.textContent)||node.querySelector('[data-eventid]')))return null;
    return 'column';
  }

  function paintMonthCorrections(dates){
    if(!isMonthCalendarView())return;
    const rects=new WeakMap(),box=n=>{
      if(!n)return null;
      if(!rects.has(n))rects.set(n,monthRect(n));
      return rects.get(n);
    };
    const cssTag='span,div,button,[role="button"],a,[role="link"],[role="rowheader"],[role="gridcell"],time,hr,[role="separator"]';
    const interactive='button,a,[role="button"],[role="link"],input,[tabindex]';
    const center=r=>({cx:(r.left+r.right)/2,cy:(r.top+r.bottom)/2});
    const dayLabel=(node,date)=>node&&dateCaptionMatches(node.textContent,date)&&!node.childElementCount&&box(node)&&textIsRendered(node);
    const cleanRing=label=>{
      let target=label;
      const lr=box(label);if(!lr)return;
      // Prefer an existing compact ancestor with room for a circle. Even
      // a short text-only label is valid: the CSS gives it a 22px paint box.
      for(let p=label.parentElement,i=0;p&&i<4;p=p.parentElement,i++){
        const pr=box(p);if(!pr||!dateCaptionMatches(p.textContent,currentDay)||pr.width>44||pr.height>42)break;
        if(pr.width>=18&&pr.height>=17&&pr.width/pr.height>=.65&&pr.width/pr.height<=1.55){
          target=p;if(p.matches(interactive))break;
        }
      }
      mark(target,'data-jaroo-cal-today-ring');
      mark(label,'data-jaroo-cal-today-label');
      for(let p=label;p&&p!==target;p=p.parentElement)mark(p,'data-jaroo-cal-today-ring-part');
      for(let p=target.parentElement,i=0;p&&i<2;p=p.parentElement,i++){
        const pr=box(p),tr=box(target);
        if(!pr||!tr||pr.width>tr.width+8||pr.height>tr.height+8||!dateCaptionMatches(p.textContent,currentDay))break;
        mark(p,'data-jaroo-cal-today-ring-part');
      }
    };
    for(const grid of grids){
      const gr=box(grid);if(!gr||gr.width<140)continue;
      const infos=dates.filter(x=>x.cell.closest('[role="grid"]')===grid);
      if(new Set(infos.map(x=>x.date)).size<28)continue;
      const root=roots.find(x=>x.contains(grid))||grid;
      const entriesByDate=new Map();
      for(const info of infos){
        const ir=box(info.cell);if(!ir)continue;
        const candidates=new Set([info.cell,...info.labels]);
        // A datekey can live on a small header rather than a full cell.
        // The exact full date is still the source of truth.
        for(const n of info.cell.querySelectorAll(cssTag)){
          if(!n.childElementCount&&dateCaptionMatches(n.textContent,info.date))candidates.add(n);
        }
        const candidatesVisible=[...candidates].filter(n=>dayLabel(n,info.date)).map(n=>({n,r:box(n)}))
          .filter(({r})=>r.width<=Math.max(100,gr.width*.24)&&r.height<=45&&r.top>=ir.top-4&&r.top<=ir.top+Math.min(45,ir.height+4))
          .sort((a,b)=>a.r.top-b.r.top||a.r.width-b.r.width);
        const first=candidatesVisible[0];if(!first)continue;
        const old=entriesByDate.get(info.date);
        if(!old||first.r.top<old.r.top-2||Math.abs(first.r.top-old.r.top)<=2&&first.r.width<old.r.width)
          entriesByDate.set(info.date,{date:info.date,label:first.n,r:first.r,cell:info.cell,...center(first.r)});
      }
      const entries=[...entriesByDate.values()];
      for(const item of entries){
        mark(item.label,'data-jaroo-cal-date-label');
        for(let n=item.label,d=0;n&&d<4;n=n.parentElement,d++){
          const r=box(n);
          if(!r||r.width>65||r.height>45||!dateCaptionMatches(n.textContent,item.date))break;
          mark(n,'data-jaroo-cal-date-control');
        }
      }
      const today=entriesByDate.get(currentDay);
      if(today)cleanRing(today.label);
      const rows=monthHeaderRows(entries);
      if(rows.length<4||rows.length>6)continue;
      const scan=[...root.querySelectorAll(cssTag)].slice(0,12000);
      const left=Math.min(...rows.map(r=>r.left)),top=rows[0].cy,bottom=gr.bottom;
      // Grid decorations can be siblings of the date grid.
      for(const n of scan){
        if(n.matches(interactive)||n.closest(MONTH_NO_PAINT))continue;
        const kind=monthColumnPaint(n,box(n),rows,bottom,entries);
        if(kind==='vertical')mark(n,'data-jaroo-cal-month-vertical');
        else if(kind==='column')mark(n,'data-jaroo-cal-month-column-layer');
      }
      const weekNodes=new Set();
      for(const n of scan){
        if(n.childElementCount)continue;
        const value=text(n.textContent);
        if(!/^(?:[1-9]|[1-4]\d|5[0-3])$/.test(value))continue;
        const nr=box(n);
        if(!nr||!weekAtHeader(value,nr,rows)||!textIsRendered(n))continue;
        if(entries.some(e=>e.label===n||e.label.contains(n)||n.contains(e.label)))continue;
        weekNodes.add(n);mark(n,'data-jaroo-cal-week-number');
        for(let p=n.parentElement,d=0;p&&p!==root&&d<10;p=p.parentElement,d++){
          const r=box(p);
          if(!r||r.width>95||r.left<left-95||r.right>left+12||p.matches(interactive)||p.querySelector('[data-eventid]'))continue;
          mark(p,'data-jaroo-cal-week-gutter');
        }
      }
      // A separate narrow background rail need not contain the week labels.
      if(weekNodes.size>=3)for(const n of scan){
        if(n.matches(interactive))continue;
        const r=box(n);if(!r||r.width<7||r.width>90||r.left<left-95||r.right>left+12)continue;
        if(entries.some(e=>e.label===n||n.contains(e.label))||n.querySelector('[data-eventid]'))continue;
        const full=r.top<=top+8&&r.bottom>=bottom-12;
        const rowStrip=r.height>30&&rows.some(row=>r.top<=row.cy+5&&r.bottom>=row.cy+25);
        if(full||rowStrip)mark(n,'data-jaroo-cal-week-gutter');
      }
      // The date number and the colored full-day background can be siblings.
      // Match a one-column/one-week layer, not an event or a whole row.
      const selectedDates=new Set(infos.filter(info=>info.selected).map(info=>info.date));
      const ws=weekStart(currentDay),we=Model.addDays(ws,6);
      const weekEntries=entries.filter(item=>item.date>=ws&&item.date<=we);
      for(const item of weekEntries)mark(item.label,'data-jaroo-cal-week-label');
      // Check all candidate layers in the existing bounded scan once. Restrict
      // to verified day-width/day-height paint layers (not full column/event).
      const weekRows=rows.filter(row=>row.items.some(item=>weekEntries.includes(item)));
      for(const row of weekRows){
        const ri=rows.indexOf(row),step=ri+1<rows.length?rows[ri+1].cy-row.cy:ri>0?row.cy-rows[ri-1].cy:0;
        if(step<45)continue;
        const targets=row.items.filter(item=>weekEntries.includes(item));
        for(const n of scan){
          const r=rects.get(n);
          if(!r||r.width<row.pitch*.82||r.width>row.pitch*1.16||r.height<step*.72||r.height>step*1.13||Math.abs(r.top-row.cy)>36)continue;
          const target=targets.find(t=>Math.abs((r.left+r.right)/2-t.cx)<=Math.max(12,row.pitch*.13));
          if(!target||n.matches(interactive)||n.closest(MONTH_NO_PAINT)||entries.some(e=>e!==target&&n.contains(e.label)))continue;
          if(n.contains(target.label)||!text(n.textContent)&&!n.querySelector(EVENT))mark(n,'data-jaroo-cal-current-week');
        }
      }
      const layerTargets=entries.filter(item=>item===today||selectedDates.has(item.date));
      for(const target of layerTargets){
      const row=rows.find(r=>r.items.includes(target));if(!row)continue;
      const ri=rows.indexOf(row),step=ri+1<rows.length?rows[ri+1].cy-row.cy:ri>0?row.cy-rows[ri-1].cy:0;
      if(step<45)continue;
      const expectedLeft=target.cx-row.pitch/2,expectedRight=target.cx+row.pitch/2;
      const eligible=r=>r&&r.width>=row.pitch*.82&&r.width<=row.pitch*1.16&&
        Math.abs(r.left-expectedLeft)<=Math.max(12,row.pitch*.13)&&Math.abs(r.right-expectedRight)<=Math.max(12,row.pitch*.13)&&
        r.height>=step*.72&&r.height<=step*1.13&&Math.abs(r.top-row.cy)<=36;
      const layers=[];
      for(const n of scan){
        const r=box(n);if(!eligible(r)||n.matches(interactive))continue;
        const hasToday=n.contains(target.label),hasOther=entries.some(e=>e!==target&&n.contains(e.label));
        if(hasOther)continue;
        const empty=!text(n.textContent)&&!n.querySelector('[data-eventid]');
        if(hasToday||empty||n===target.cell)layers.push({n,r,hasToday});
      }
      // Clear matching today backgrounds in both structural and empty
      // paint layers; draw exactly one thin outline on the structural cell.
      if(target!==today){for(const {n} of layers)mark(n,'data-jaroo-cal-month-selection-layer');continue;}
      for(const {n} of layers)mark(n,'data-jaroo-cal-month-today-layer');
      const preferred=layers.filter(x=>x.hasToday||x.n===target.cell).sort((a,b)=>Number(b.n.matches('[role="gridcell"]'))-Number(a.n.matches('[role="gridcell"]'))||b.r.height-a.r.height);
      const frame=preferred[0]?.n||layers[0]?.n;
      if(frame)mark(frame,'data-jaroo-cal-month-today-cell');
      }
    }
  }


  function sameNodes(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i]);}
  function sameDates(a,b){
    return a.length===b.length&&a.every((x,i)=>x.cell===b[i].cell&&x.date===b[i].date&&
      x.selected===b[i].selected&&sameNodes(x.labels,b[i].labels));
  }
  // Event paint mutations can change a color/class without moving the date
  // grid. Confirm actual month geometry before reusing structural markers.
  // Translation of the whole grid during scrolling is not a size change.
  function layoutGeometry(dates){
    if(!isMonthCalendarView()||!grids.length||dates.length>192)return null;
    const boxes=new Map(),seen=new Set(),out=[];
    const push=(r,left,top)=>out.push(r.left-left,r.top-top,r.width,r.height);
    for(const grid of grids){
      if(!grid.isConnected)return null;
      const r=grid.getBoundingClientRect();boxes.set(grid,r);out.push(r.width,r.height);
    }
    for(const info of dates){
      const cell=info.cell,grid=cell.closest('[role="grid"]'),g=boxes.get(grid);
      if(!g||!cell.isConnected)return null;
      for(const n of [cell,...info.labels]){
        if(seen.has(n))continue;
        if(!n.isConnected||seen.size>=192)return null;
        seen.add(n);push(n.getBoundingClientRect(),g.left,g.top);
      }
    }
    return out.every(Number.isFinite)?out:null;
  }
  function geometryMatches(a,b){
    return Boolean(a&&b&&a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<=.5));
  }
  function reusableLayout(dates){
    const stable=!layoutDirty&&layoutSnapshot&&sameNodes(layoutSnapshot.grids,grids)&&
      sameDates(layoutSnapshot.dates,dates)&&layoutSnapshot.marks.every(([node])=>node.isConnected);
    if(!stable)return false;
    if(!layoutProbeNeeded)return true;
    const same=geometryMatches(layoutSnapshot.geometry,layoutGeometry(dates));
    if(same)perfStats.geometryReuses++;else perfStats.geometryFallbacks++;
    return same;
  }
  function rememberLayout(dates){
    return {grids:[...grids],dates,geometry:layoutGeometry(dates),marks:[...markerPlan].map(([node,attrs])=>
      [node,[...attrs].map(name=>[name,node.getAttribute(name)])])};
  }
  function replayLayout(snapshot){
    for(const [node,attrs] of snapshot.marks)for(const [name,value] of attrs)
      if(value!==null)mark(node,name,value);
  }
  function popupWorkNeeded(){
    if(!isMonthCalendarView())return false;
    if(moreOpenLastScan||performance.now()<moreRequestUntil)return true;
    // Cheap semantic portal check. A normal month with no open popup never
    // runs the old body-wide text walker / 14,000 candidate scan.
    return [...document.querySelectorAll('[role="dialog"],[role="listbox"]')].some(node=>{
      if(!popupRendered(node))return false;
      const r=node.getBoundingClientRect();
      return r.width>=100&&r.width<=Math.min(470,innerWidth*.95)&&r.height>=45&&r.height<=850;
    });
  }

  let popupMarks=new Set(),popupOnly=false,wideProbe=false;
  function paintOverlay(){
    const base=markerPlan;
    markerPlan=new Map();
    const previous=popupMarks;
    let count=0;
    try{
      if(popupWorkNeeded()){
        perfStats.morePasses++;
        const native=paintNativeGridDialogMore();
        if(native.popups)count=paintMorePlainRows(native);
        else{
          count=paintMorePopup();
          moreProbe={textCandidates:0,gridAnchoredCandidates:0,verifiedOverlays:0,rowCandidates:count};
          // Only a late, nonstandard More portal needs the broad text fallback.
          if(!count&&(wideProbe||moreOpenLastScan||!moreRequestUntil||performance.now()>=moreRequestUntil))count=paintMorePlainRows(native);
        }
      }else perfStats.moreSkipped++;
      if(!count)moreProbe={textCandidates:0,gridAnchoredCandidates:0,verifiedOverlays:0,rowCandidates:0};
      popupMarks=new Set(markerPlan.keys());
      if(base){
        for(const [n,attrs] of markerPlan){
          if(!base.has(n))base.set(n,attrs);
          else for(const name of attrs)base.get(n).add(name);
        }
      }else{
        for(const n of previous){
          const attrs=markerPlan.get(n);
          if(!n.isConnected||!attrs){removeKindFallback(n);cleanupNode(n);continue}
          for(const name of ownedMarkers.get(n)||[])if(!attrs.has(name))removeMarker(n,name);
          if(!attrs.has('data-jaroo-cal-color'))restoreStyle(n);
          const fallback=kindFallbacks.get(n);
          if(fallback&&!popupMarks.has(fallback.badge))removeKindFallback(n)
        }
      }
      moreOpenLastScan=count>0;
      if(count)moreRequestUntil=0;
      return count;
    }finally{markerPlan=base;wideProbe=false}
  }
  function collect() {
    scanNumber++;
    grids=[...new Set(roots.flatMap(root=>[...root.querySelectorAll('[role="grid"]')]))]
      .filter(grid=>visible(grid)&&(grid.querySelector('[data-datekey],[aria-current="date"]')||grid.querySelector(EVENT)));
    const dates=readDates(),reuse=reusableLayout(dates);
    let chromePlan=[],layoutOK=true;
    if(!reuse)try{chromePlan=inspectCalendarChrome();}catch(_){layoutOK=false;}
    const {buttons,total}=eventButtons();
    const collected=buttons.map(button=>recordFor(button,true)).filter(Boolean);
    const presentations=new Map(collected.map(record=>[record,eventPresentation(record)]));
    let weekMarks=[];
    try{weekMarks=inkCalendar.weekPlan(grids,collected)}catch(_){/* A changed week layout keeps native paint. */}
    let morePopupPainted=0;
    markerPlan=new Map();
    try{
      if(reuse){
        replayLayout(layoutSnapshot);coverage=new Set(dates.map(info=>info.date));perfStats.layoutReuses++;
      }else{
        perfStats.layoutScans++;
        for(const root of roots){mark(root,'data-jaroo-cal-surface','main');}
        for(const [node,attr,value] of chromePlan){mark(node,attr,value);}
        paintDates(dates);
        if(isMonthCalendarView())for(const grid of grids)
          if(grid.querySelector('[role="gridcell"]')){mark(grid,'data-jaroo-cal-month-grid');}
        try{paintMonthDetails(dates,chromePlan);}catch(_){layoutOK=false;}
        try{paintMonthPaper(dates);}catch(_){layoutOK=false;}
        try{paintMonthCorrections(dates);}catch(_){layoutOK=false;}
        layoutSnapshot=layoutOK?rememberLayout(dates):null;layoutDirty=!layoutOK;
      }
      for(const [el,key,val] of weekMarks)mark(el,key,val);
      batchPaint(collected,presentations);
      records=Model.deduplicate(collected);
      try{inkCalendar.decorate(dates)}catch{}
      currentCounts=collectDayCounts(records,coverage,projectFocus,categoryFocus);
      if(isMonthCalendarView()&&dates.length<=192){
        const dateLabels=new Map();
        for(const info of dates)for(const label of info.labels){
          if(label.isConnected&&label.hasAttribute('data-jaroo-cal-date-label')&&!label.childElementCount&&!dateLabels.has(info.date))dateLabels.set(info.date,label);
        }
        for(const [date,label] of dateLabels){
          const count=currentCounts.get(date)||0;
          if(count>0)mark(label,'data-jaroo-cal-density',String(count<=2?1:count<=4?2:count<=6?3:4));
        }
      }
      morePopupPainted=paintOverlay();
      reconcileMarkers();
    }finally{markerPlan=null;}
    panelRevision++;
    let datedRecords=0,nativeLabelDatedRecords=0,rangeRecords=0,unknownTitles=0,semanticItems=0,inferredCategoryItems=0,explicitStatusItems=0,coloredElements=0;
    for(const record of collected){const p=presentations.get(record);if(p.active&&p.color&&record.titleNodes.length)coloredElements++;}
    for(const record of records){
      const p=presentations.get(record);
      if(record.date)datedRecords++;
      if(record.dateEvidence?.startsWith('native-label-'))nativeLabelDatedRecords++;
      if(record.isRange)rangeRecords++;
      if(!record.titleConfidence)unknownTitles++;
      if(p.semantic)semanticItems++;
      if(p.source==='keyword')inferredCategoryItems++;
      if(p.status)explicitStatusItems++;
    }
    stats={grids:grids.length,dateCells:coverage.size,eventElements:total,datedRecords,undatedRecords:records.length-datedRecords,nativeLabelDatedRecords,rangeRecords,unknownTitles,coloredElements,semanticItems,inferredCategoryItems,explicitStatusItems,morePopupPainted,truncated:total>CONFIG.maxEvents,scannedAt:new Date().toISOString()};
  }
  // END_JAROO_ADAPTER

  // BEGIN_JAROO_UI
  // Shadow UI owns its own styles; it does not replace Calendar's native views.
  let uiReturnFocus = null;
  const uiDateFormatter = new Intl.DateTimeFormat('ko-KR', {
    timeZone: CONFIG.timeZone, month: 'long', day: 'numeric', weekday: 'short'
  });
  const uiCSS = `
    :host{all:initial;position:fixed;right:64px;bottom:22px;z-index:2147483000;
      color-scheme:light;color:#292D30;font:13px/1.55 var(--jd-body,"Jaroo Cal Plex Latin",Pretendard,sans-serif);
      pointer-events:none;text-align:left;direction:ltr}
    *{box-sizing:border-box}
    [hidden]{display:none!important}
    button,input,textarea{font:inherit}
    button{color:inherit;cursor:pointer}
    button:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{
      outline:2px solid #517E89;outline-offset:2px}
    .wrap{display:flex;flex-direction:column;align-items:flex-end;gap:10px}
    .launch{pointer-events:auto;display:flex;align-items:center;gap:9px;min-height:38px;
      padding:8px 14px;background:#EFF1F2;border:1px solid transparent;border-radius:999px;
      box-shadow:0 4px 12px #27303826,0 1px 3px #27303812;color:#303438;font-weight:600}
    .launch:hover{background:#E4E8EA}
    .launch-dot{width:6px;height:6px;background:#FF9FCC;border-radius:50%;flex:none}
    .panel{background:linear-gradient(90deg,var(--jd-grid) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(var(--jd-grid) 1px,transparent 1px) 0 0/22px 22px,var(--jd-sheet,#eff1f3);pointer-events:auto;width:390px;max-width:calc(100vw - 32px);
      max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);overflow:auto;
      background-color:#eff1f3;border:1px solid #303438;border-radius:12px;
      box-shadow:0 5px 16px #27303822;overscroll-behavior:contain;scrollbar-width:thin}
    .head{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:16px 16px 12px;border-bottom:1px solid #C5CDD0;margin-bottom:10px}
    .brand{font-family:var(--jd-heading,"IBM Plex Mono","Pretendard Variable",Pretendard,sans-serif);font-size:17px;font-weight:700;letter-spacing:-.3px;background:linear-gradient(transparent 54%,#FF9FCC 54% 93%,transparent 93%);width:max-content;max-width:100%}
    .date{font-size:13px;color:#535B60;margin-top:4px;font-variant-numeric:tabular-nums}
    .close{min-width:32px;min-height:32px;padding:0;border:1px solid #C5CDD0;
      border-radius:8px;background:transparent;font-size:21px;line-height:1}
    .close:hover{background:#DCE2E4}
    .filters{display:flex;gap:4px;background:#E7EAEB;border:1px solid #C5CDD0;border-radius:5px;padding:4px;margin:0 16px 12px}
    .filters button{flex:1;min-width:0;padding:7px 4px;border:0;border-radius:6px;
      background:transparent;color:#535B60;white-space:nowrap}
    .filters button[aria-pressed=true]{background:#65F5C480;color:#141e36;box-shadow:none;font-weight:600}
    .control-stack{display:grid;gap:7px;padding:0 16px 10px}
    .control-stack label,.pref-field{display:grid;gap:4px;font-size:12px;font-weight:600;color:#41494D}
    .control-stack input,.control-stack select,.pref-field select{width:100%;min-height:32px;padding:5px 8px;border:1px solid #B9C1C5;border-radius:4px;background:#EFF1F2;color:#292D30;font:inherit}
    .find-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:end}
    .pref-field input[type=range]{width:100%;accent-color:#303438}
    .pref-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .summary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
    .summary-item{font-size:12px;display:flex;justify-content:space-between;gap:6px;padding:5px 7px;background:#E7EAEB;border-radius:4px}
    .summary-item b{font-variant-numeric:tabular-nums}
    .event-title-ink mark{background:#F2D778;color:#292D30}
    .density-list{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:8px 0}
    .density-day{display:flex;flex-direction:column;text-align:center;padding:3px 0;font-size:11px;border:1px solid #C5CDD0}
    .density-day[data-level="0"]{background:#F5F6F6}
    .density-day[data-level="1"]{background:#DBE1E4}
    .density-day[data-level="2"]{background:#B8CCD1}
    .density-day[data-level="3"]{background:#8CAEB8}
    .density-day[data-level="4"]{background:#517E89;color:white}
    .scope{font-size:13px;color:#5C676D;margin:0 16px 13px;overflow-wrap:anywhere}
    .status{font-size:13px;color:#535B60;padding:9px 11px;margin:0 16px 12px;
      background:#E4E8EA;border-radius:7px;overflow-wrap:anywhere}
    .status.warn{color:#303438}
    .section{padding:0 16px 12px}
    .section-heading{display:flex;gap:9px;justify-content:space-between;align-items:baseline;
      margin:0 0 9px;padding-bottom:6px;border-bottom:1px solid #C5CDD0;font-size:14px;font-weight:600}
    .meta,.small{font-size:13px;font-weight:400;color:#5C676D}
    .small{margin:5px 0 8px;overflow-wrap:anywhere}
    .day-heading{font-size:13px;font-weight:600;color:#535B60;margin:17px 0 8px;padding-bottom:4px;border-bottom:1px solid #D4DADC}
    .day-heading:first-child{margin-top:0}
    .event{--accent:#737D83;display:grid;grid-template-columns:minmax(0,1fr) 36px;
      gap:7px;align-items:start;padding:10px 0 11px 10px;border-left:1px solid var(--accent);
      margin:0 0 9px;background:transparent;border-radius:0}
    .event-open{display:block;width:100%;text-align:left;background:none;border:0;padding:0;
      min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.65}
    .event[data-semantic=true],.event[data-status]{background:transparent;border-left-color:transparent}
    .event[data-semantic=true] .event-open{color:var(--ink,#16191B)}
    .event-open{font-size:14px;font-weight:500}
    .event[data-semantic=true]:not([data-status]) .event-title-ink{
      background-image:var(--event-title-brush,none);background-size:100% 100%;background-repeat:no-repeat;
      -webkit-box-decoration-break:clone;box-decoration-break:clone;
    }
    .event[data-status] .event-open{text-decoration:line-through;text-decoration-thickness:1px;font-weight:400}
    .event-open:hover{text-decoration:underline}
    .event[data-status] .event-open:hover{text-decoration-line:line-through underline}
    .event-tags{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 5px}
    .tag{font-size:13px;line-height:1.45;color:#98375C;padding:1px 5px;background:#F8E1E9;border-radius:4px}
    .tag.priority{color:#303438;background:#F9EDC5}
    .tag.category{color:#535B60;background:transparent;font-weight:500;padding-inline:0}
    .tag.category[data-kind=label]{padding:0 4px;background:color-mix(in srgb,var(--category-tone) 38%,#F5F6F6);border:1px solid #30343820;border-radius:3px}
    .category-icon{width:12px;height:12px;display:inline-block;vertical-align:-1px;margin-inline-end:4px;background:currentColor;mask:var(--category-icon) center / contain no-repeat}
    .event[data-status] .tag.category{background:transparent}
    .tag.state{color:var(--ink,#535B60);background:#F5F6F6}
    .pin{width:30px;min-height:30px;background:transparent;border:1px solid #C5CDD0;
      border-radius:6px;padding:0;font-size:17px;line-height:1.2;color:#737D83}
    .pin[aria-pressed=true]{color:#303438;border-color:#A88636}
    .pin[aria-disabled=true]{opacity:.45}
    .empty{font-size:13px;color:#535B60;line-height:1.8;padding:6px 0 10px;overflow-wrap:anywhere}
    .separator{border:0;border-top:1px solid #C5CDD0;margin:3px 16px 14px}
    details{border-top:1px solid #C5CDD0;padding:12px 16px 15px}
    summary{font-size:13px;color:#535B60;cursor:pointer;width:fit-content}
    .settings-body{padding-top:12px;display:grid;gap:10px}
    .legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 10px;color:#41494D}
    .legend-item{display:flex;gap:7px;align-items:center;min-width:0}
    .swatch{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--swatch);box-shadow:inset 0 0 0 1px #30343822;flex:none}
    .check{display:flex;align-items:center;gap:9px;color:#41494D}
    .check input{accent-color:#303438;width:16px;height:16px;margin:0}
    .actions{display:flex;gap:6px;flex-wrap:wrap}
    .action{font-size:13px;min-height:33px;padding:5px 9px;background:#E4E8EA;
      border:1px solid #B9C1C5;border-radius:6px}
    .action:hover{background:#DCE2E4}
    textarea{width:100%;min-height:145px;resize:vertical;background:#E7EAEB;color:#292D30;
      border:1px solid #B9C1C5;border-radius:6px;padding:9px;font-family:ui-monospace,monospace;font-size:13px}
    .diagnostics{display:grid;gap:8px}
    .sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
      clip:rect(0,0,0,0);white-space:nowrap;border:0}
    @media(max-width:600px){:host{right:16px;bottom:16px}.panel{max-height:calc(100dvh - 86px)}}
    @media(pointer:coarse){button.close,button.pin,.action,.filters button{min-height:44px}.pin{width:36px}}
    @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
    @media(forced-colors:active){.panel,.launch{border-color:ButtonText}.event{border-color:CanvasText}
      .event[data-semantic=true]{background:Canvas}.event[data-semantic=true] .event-open,.tag.category,.tag.state{color:CanvasText}
      .event[data-semantic=true]:not([data-status]) .event-title-ink{background-image:none}
      .swatch{border:1px solid CanvasText}}
  @media screen and (forced-colors:none){:is(.actions .action,.find-line button,button.close){box-sizing:border-box;min-height:44px;padding:9px 14px;border:1px solid #b9c0c5;border-radius:7px;background:#eceff1;color:#252b30;box-shadow:2px 3px 0 #51606e33;max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.35}:is(.actions .action,.find-line button,button.close):is(.active,[aria-pressed=true],:active){background:#dce3e6;box-shadow:none;transform:none}:is(.actions .action,.find-line button,button.close):focus-visible{outline:2px solid #283846;outline-offset:2px}@media(hover:hover) and (prefers-reduced-motion:no-preference){:is(.actions .action,.find-line button,button.close):hover:not(:active,.active,[aria-pressed=true],:disabled){transform:translateY(-1px);box-shadow:3px 4px 0 #51606e42}}@media(max-width:1100px){:is(.actions .action,.find-line button,button.close){padding-inline:11px}}@media(max-width:520px){:is(.actions .action,.find-line button,button.close){padding-inline:9px}}.panel,.popup{border:2px solid #181b20;border-radius:12px;box-shadow:none;}.head,.popup-head{align-items:flex-start;gap:12px}.brand{background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20180%2018%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20fill%3D%22%23F6B5CA%22%20d%3D%22M1%203Q16%200%2036%202T76%202Q93%200%20114%202T153%202Q171%201%20180%202L178%2014Q160%2013%20142%2015T101%2015Q82%2013%2065%2015T27%2014L0%2016Z%22/%3E%3C/svg%3E") left 95%/100% 43% no-repeat}.filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:9px;padding:0;background:none;border:none}.filters button{border:1px solid #b9c0c5;padding:9px;min-height:44px;background:#eceff1;border-radius:7px;box-shadow:2px 3px 0 #51606e33}.filters button[aria-pressed=true]{background:#dce3e6;box-shadow:none}.actions{gap:12px}.event{border-radius:0;box-shadow:none;border:0;border-bottom:1px solid #c8cfd4;padding:12px 14px 15px;min-width:0;align-items:start}.event[data-semantic=true]:not([data-status]) .event-title-ink{background-size:100% .67em;background-position:left 94%;box-decoration-break:clone;-webkit-box-decoration-break:clone}.find-line input{min-width:0;flex:1}.find-line{gap:9px}.control-stack{min-width:0}.pref-grid{align-items:start}}`;
  function uiElement(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = String(value);
    return node;
  }
  function uiButton(className, label, action) {
    const button = uiElement('button', className, label); button.type = 'button';
    if (action) button.dataset.action = action;
    return button;
  }
  const uiDateLabels=new Map();
  function uiDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return '날짜 미확인';
    if(uiDateLabels.has(date))return uiDateLabels.get(date);
    const label=uiDateFormatter.format(new Date(`${date}T12:00:00+09:00`));
    if(uiDateLabels.size>=128)uiDateLabels.clear();
    uiDateLabels.set(date,label);
    return label;
  }
  function setupUI() {
    if (disposed) return;
    if (host?.isConnected && shadow) return;
    host = document.createElement('div'); host.id = 'jaroo-calendar-companion-v1';
    shadow = host.attachShadow({ mode: 'open' });
    const style = uiElement('style'); style.textContent = uiCSS;
    const wrap = uiElement('div', 'wrap');
    const panel = uiElement('section', 'panel'); panel.id = 'jaroo-cal-panel'; panel.hidden = !panelOpen;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'jaroo-cal-panel-title');
    const head = uiElement('div', 'head'), title = uiElement('div');
    const brand = uiElement('div', 'brand', "Jaroo's Calendar"); brand.id = 'jaroo-cal-panel-title';
    const date = uiElement('div', 'date'); date.id = 'jaroo-cal-ui-date'; title.append(brand, date);
    const close = uiButton('close', '×', 'close'); close.setAttribute('aria-label', '일정 요약 닫기'); head.append(title, close);
    const filters = uiElement('div', 'filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', '일정 표시 범위');
    for (const [value, label] of [['today','오늘'],['next','다음 7일'],['all','화면 전체'],['due','마감']]) {
      const button = uiButton('', label); button.dataset.filter = value;
      button.setAttribute('aria-pressed', String(panelFilter === value)); button.setAttribute('aria-controls', 'jaroo-cal-list'); filters.append(button);
    }
    const scopeNote = uiElement('div', 'scope', '현재 화면에서 확인한 일정만 · 한국 시간');
    const controls=uiElement('div','control-stack'),quick=uiElement('div','actions');
    quick.append(uiButton('action','표시 설정','open-settings'),uiButton('action','업무 통계','open-summary'));controls.append(quick);
    const searchLine=uiElement('div','find-line'),searchLabel=uiElement('label','','일정 검색'),search=uiElement('input');
    search.type='search';search.id='jaroo-cal-search';search.placeholder='제목, 날짜, 분류, 태그';search.maxLength=120;search.autocomplete='off';search.value=findQuery;
    searchLabel.append(search);searchLine.append(searchLabel,uiButton('action','지우기','clear-search'));controls.append(searchLine);
    const projectLabel=uiElement('label','','프로젝트 집중 · 제목 앞 [태그]'),project=uiElement('select');project.id='jaroo-cal-project';projectLabel.append(project);controls.append(projectLabel);
    const categoryLabel=uiElement('label','','일정 유형 집중'),categorySelect=uiElement('select');categorySelect.id='jaroo-cal-category-focus';
    for(const [key,name] of [['','전체 유형'],...Object.entries(Model.CATEGORIES).map(([key,value])=>[key,value.label])]){
      const option=uiElement('option','',name);option.value=key;categorySelect.append(option);
    }
    categorySelect.value=categoryFocus;categoryLabel.append(categorySelect);controls.append(categoryLabel);
    const summary=uiElement('details');summary.id='jaroo-cal-summary';summary.append(uiElement('summary','','업무 통계 · 날짜별 일정 수'));
    const summaryBody=uiElement('div','settings-body');summaryBody.id='jaroo-cal-summary-body';summary.append(summaryBody);
    summary.addEventListener('toggle',()=>{if(summary.open)renderSummary();});
    const status = uiElement('div', 'status'); status.id = 'jaroo-cal-ui-status'; status.setAttribute('role', 'status');
    const pinned = uiElement('section', 'section'); pinned.id = 'jaroo-cal-pinned';
    const separator = uiElement('hr', 'separator'); separator.id = 'jaroo-cal-pin-separator';
    const list = uiElement('section', 'section'); list.id = 'jaroo-cal-list'; list.setAttribute('aria-label', '확인된 일정 목록');
    const settings = uiElement('details'); settings.id = 'jaroo-cal-settings'; settings.append(uiElement('summary', '', '표시 설정 · 진단'));
    const settingsBody = uiElement('div', 'settings-body'), check = uiElement('label', 'check');
    const toggle = uiElement('input'); toggle.type = 'checkbox'; toggle.id = 'jaroo-cal-enabled'; toggle.checked = enabled;
    check.append(toggle, uiElement('span', '', 'E-Book 테마 표시'));
    const semanticCheck = uiElement('label','check'), semanticToggle = uiElement('input');
    semanticToggle.type = 'checkbox'; semanticToggle.id = 'jaroo-cal-semantic-enabled'; semanticToggle.checked = semanticEnabled;
    semanticCheck.append(semanticToggle, uiElement('span','','GPT 업무 색상 적용'));
    const prefGrid=uiElement('div','pref-grid');
    function selectPref(key,label,options){
      const field=uiElement('label','pref-field',label),select=uiElement('select');select.id='jaroo-cal-pref-'+key;
      for(const [value,name] of options){const option=uiElement('option','',name);option.value=value;select.append(option);}select.value=displayPrefs[key];field.append(select);return field;
    }
    function checkPref(key,label){
      const field=uiElement('label','check'),input=uiElement('input');input.type='checkbox';input.id='jaroo-cal-pref-'+key;input.checked=displayPrefs[key];field.append(input,uiElement('span','',label));return field;
    }
    prefGrid.append(selectPref('font','일정 글자 크기',[['small','작게'],['auto','기본'],['large','크게'],['xlarge','매우 크게']]),
      selectPref('contrast','일정 색상 대비',[['soft','부드럽게'],['normal','기본'],['strong','선명하게']]));
    const categoryFormat=selectPref('kind','일정 유형 표시',[['icon','아이콘 + 형광펜'],['label','라벨 + 형광펜'],['label-only','라벨만']]);
    const gridField=uiElement('label','pref-field','모눈 배경 강도'),gridOutput=uiElement('span');gridOutput.id='jaroo-cal-grid-value';
    const gridInput=uiElement('input');gridInput.id='jaroo-cal-pref-grid';gridInput.type='range';gridInput.min='0';gridInput.max='100';gridInput.step='5';gridInput.value=String(displayPrefs.grid);gridField.append(gridOutput,gridInput);
    const displayControls=uiElement('div','settings-body');
    displayControls.append(prefGrid,categoryFormat,gridField,checkPref('edges','날짜 경계선 강화'),checkPref('today','오늘 영역 강조'),checkPref('week','이번 주 영역 강조'),checkPref('past','지난 일정 흐리게'),checkPref('urgent','중요·마감 일정 강조'),checkPref('density','날짜별 일정 밀도 표시'),uiButton('action','표시 기본값 복원','reset-display'));
    const legend = uiElement('div','legend'); legend.setAttribute('role','list'); legend.setAttribute('aria-label','업무별 색상');
    for (const [key,category] of Object.entries(Model.CATEGORIES)) {
      const row = uiElement('div','legend-item'); row.setAttribute('role','listitem');
      const swatch = uiElement('span','swatch'); swatch.style.setProperty('--swatch',category.color); swatch.setAttribute('aria-hidden','true');
      row.append(swatch,categoryIcon(key),uiElement('span','',category.label)); legend.append(row);
    }
    const actions = uiElement('div', 'actions'); actions.append(uiButton('action','화면 다시 읽기','refresh'), uiButton('action','고정 모두 해제','clear-pins'), uiButton('action','진단 보기','diagnostics'),uiButton('action','8초 성능 진단','profile'));
    const diagnostics = uiElement('div', 'diagnostics'); diagnostics.id = 'jaroo-cal-diagnostics'; diagnostics.hidden = true;
    const area = uiElement('textarea'); area.id = 'jaroo-cal-diagnostic-text'; area.readOnly = true; area.spellcheck = false;
    area.setAttribute('aria-label', '개인정보를 제외한 진단 정보');
    diagnostics.append(area, uiButton('action','진단 복사','copy-diagnostics'));
    settingsBody.append(check, semanticCheck, displayControls, legend,
      uiElement('div','small','유형 표시 형식을 바꾸거나 상단 범례를 눌러 유형에 집중할 수 있어. 다시 누르면 해제돼. 제목 단어로 색을 분류해. 제목 맨 앞의 [회의]·[제작]·[기획]·[실행]·[출장]·[개인] 표기가 우선이야. 애매한 일정은 기존 색 계열을 유지해.'),
      uiElement('div','small','[중요]·[최우선]·[마감]은 제목의 태그와 요약 패널에서 확인해. [완료]는 제목 어디에 있든 연한 회색 취소선으로 표시해. [취소]·[중단]은 기존 앞부분 태그 규칙을 유지해. 실제 할 일의 완료 상태를 바꾸지는 않아.'),
      actions, uiElement('div','small','글자·색·격자·강조 설정만 브라우저에 저장돼. 테마/업무색 토글, 검색·프로젝트·유형 집중·고정은 현재 탭에만 유지돼. 일정 데이터는 저장하지 않아. 마감 D-day는 확인된 단일 날짜 기준이야.'), diagnostics);
    settings.append(settingsBody); panel.append(head, filters, controls, scopeNote, status, pinned, separator, list, summary, settings);
    const launch = uiButton('launch', '', 'toggle'); launch.id = 'jaroo-cal-launch'; launch.setAttribute('aria-controls', panel.id);
    launch.setAttribute('aria-expanded', String(panelOpen)); launch.append(uiElement('span','launch-dot'),uiElement('span','','오늘·다음'));
    const live = uiElement('div','sr'); live.id = 'jaroo-cal-announcement'; live.setAttribute('aria-live','polite'); live.setAttribute('aria-atomic','true');
    wrap.append(panel, launch, live); shadow.append(style, wrap); (document.body || document.documentElement).append(host);
    shadow.addEventListener('click', uiClick);
    syncPreferenceUI();syncCategoryUI();
    shadow.addEventListener('compositionstart',e=>{if(e.target===search)searchComposing=true;});
    shadow.addEventListener('compositionend',e=>{if(e.target===search){searchComposing=false;queueSearch(search.value);}});
    shadow.addEventListener('input',e=>{
      if(e.target===search&&!searchComposing&&!e.isComposing)queueSearch(search.value);
      if(e.target===gridInput){displayPrefs=normalizePreferences({...displayPrefs,grid:Number(gridInput.value)});prefAttribute('grid',displayPrefs.grid);gridOutput.textContent=displayPrefs.grid+'%';}
    });
    shadow.addEventListener('change', event => {
      if (disposed) return;
      if(event.target===categorySelect){setCategoryFocus(categorySelect.value);return;}
      if(event.target===project){projectFocus=project.value;listLimit=80;prefAttribute('focus',Boolean(projectFocus||categoryFocus));uiSignature='';scheduleScan({immediate:true,layout:false});renderUI();return;}
      if(event.target.id.startsWith('jaroo-cal-pref-')){
        const key=event.target.id.slice('jaroo-cal-pref-'.length);
        if(Object.hasOwn(PREF_DEFAULT,key)){const value=event.target.type==='checkbox'?event.target.checked:key==='grid'?Number(event.target.value):event.target.value;updatePreferences({[key]:value});}
        return;
      }
      if (event.target.id === 'jaroo-cal-semantic-enabled') {
        semanticEnabled=event.target.checked;if(!semanticEnabled)setCategoryFocus('');syncCategoryUI();syncFastPaint(dirty);
        syncHeaderLegend(enabled && semanticEnabled && !document.hidden);
        dirty = true; uiSignature = ''; scheduleScan({immediate:true}); renderUI();
        announce(semanticEnabled ? 'GPT 업무 색상을 켰어.' : '일정의 기본 색으로 돌아갔어.');
        return;
      }
      if (event.target.id !== 'jaroo-cal-enabled') return;
      enabled=event.target.checked;if(!enabled)setCategoryFocus('');syncCategoryUI();syncFastPaint(dirty);
      if (enabled) document.documentElement.setAttribute('data-jaroo-calendar-theme', 'ebook');
      else {document.documentElement.setAttribute('data-jaroo-calendar-theme','off');firstPaint.dispose();}
      syncHeaderLegend(enabled && semanticEnabled && !document.hidden);
      dirty = true; uiSignature = ''; scheduleScan({immediate:true}); renderUI(); announce(enabled ? '테마 표시를 켰어.' : '테마 표시를 껐어.');
    });
    shadow.addEventListener('keydown', event => { if (event.key === 'Escape' && panelOpen) setPanelOpen(false); });
    uiSignature = '';summarySignature='';projectOptionsSignature='';
  }
  function normalizeSearch(value){return String(value||'').trim().normalize('NFC').toLocaleLowerCase('ko').slice(0,120);}
  function queueSearch(value){
    if(searchTimer)clearTimeout(searchTimer);
    // The native editor keeps focus; one short quiet period groups fast input, including IME.
    searchTimer=setTimeout(()=>{searchTimer=0;if(disposed||document.hidden)return;
      const query=normalizeSearch(value);
      if(query===findQuery)return;
      findQuery=query;
      if(findQuery&&panelFilter==='today')panelFilter='all';listLimit=80;
      uiSignature='';renderUI();
    },65);
  }
  function refreshProjectOptions(){
    const control=shadow.getElementById('jaroo-cal-project'),key=panelRevision+'|'+projectFocus;
    if(key===projectOptionsRevision&&control.options.length)return;
    projectOptionsRevision=key;const counts=new Map();
    for(const r of records)for(const tag of r.projects||[])counts.set(tag,(counts.get(tag)||0)+1);
    const options=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko')).slice(0,80);
    if(projectFocus&&!options.some(([tag])=>tag===projectFocus))options.unshift([projectFocus,0]);
    const signature=JSON.stringify(options);
    if(signature!==projectOptionsSignature||!control.options.length){
      projectOptionsSignature=signature;const first=uiElement('option','','전체 프로젝트');first.value='';control.replaceChildren(first);
      for(const [tag,n] of options){const o=uiElement('option','',tag+' · '+n+(n?'':' (현재 화면에 없음)'));o.value=tag;control.append(o);}
    }
    if(control.value!==projectFocus)control.value=projectFocus;
  }
  let summarySignature='';
  function renderSummary(){
    if(!panelOpen||!shadow.getElementById('jaroo-cal-summary').open)return;
    const signature=[panelRevision,projectFocus,categoryFocus,dirty].join('|');if(signature===summarySignature)return;summarySignature=signature;
    const body=shadow.getElementById('jaroo-cal-summary-body'),items=records.filter(r=>matchesFocus(r));
    body.replaceChildren();const counts=Object.fromEntries(Object.keys(Model.CATEGORIES).map(k=>[k,0]));
    let complete=0,due=0;
    for(const r of items){counts[displayCategory(r)]++;if(r.nativeDone||r.semantic?.status==='completed')complete++;if(isOpenDeadline(r,currentDay))due++;}
    const cards=uiElement('div','summary-grid');
    for(const [label,n] of [['확인된 일정',items.length],['완료 표시',complete],['예정 마감',due],['날짜 미확인',items.filter(r=>!r.date).length],...Object.entries(counts).map(([k,n])=>[Model.CATEGORIES[k]?.label||'기타·미분류',n])]){
      const item=uiElement('div','summary-item');item.append(uiElement('span','',label),uiElement('b','',n));cards.append(item);
    }
    body.append(cards,uiElement('div','small','현재 화면에서 읽힌 일정 기준. 숨겨진 일정·화면 밖 일정은 포함하지 않으며, 일정 수는 업무 시간이나 실제 부하가 아니야.'));
    if(!isMonthCalendarView()||coverage.size<28||coverage.size>60)return;
    const countByDay=collectDayCounts(items,coverage),chart=uiElement('div','density-list');
    const covered=[...coverage].sort(),span=Model.dayDiff(covered[0],covered[covered.length-1]);
    if(span<0||span>59)return;
    const days=Array.from({length:span+1},(_,i)=>Model.addDays(covered[0],i)),before=(new Date(days[0]+'T00:00:00Z').getUTCDay()+6)%7;
    for(const day of ['월','화','수','목','금','토','일'])chart.append(uiElement('span','meta',day));
    for(let i=0;i<before;i++)chart.append(uiElement('span'));
    for(const day of days){const n=countByDay.get(day),block=uiElement('div','density-day');
      if(n===undefined){block.title=day+' · 날짜 미확인';block.append(uiElement('span','',day.slice(-2)),uiElement('b','','–'));chart.append(block);continue;}
      block.dataset.level=String(n===0?0:n<=2?1:n<=4?2:n<=6?3:4);
      block.title=day+' · 확인된 일정 '+n+'개';block.append(uiElement('span','',day.slice(-2)),uiElement('b','',n));chart.append(block);}
    body.append(chart);
  }
  function highlightTitle(node,value){
    const q=findQuery.split(/\s+/u).filter(Boolean).sort((a,b)=>b.length-a.length).slice(0,8);
    if(!q.length){node.textContent=value;return;}
    const t=String(value).normalize('NFC'),lower=t.toLocaleLowerCase('ko');
    let last=0;
    while(last<t.length){
      let at=-1,token='';
      for(const term of q){const i=lower.indexOf(term,last);if(i>=0&&(at<0||i<at)){at=i;token=term;}}
      if(at<0)break;
      node.append(document.createTextNode(t.slice(last,at)),uiElement('mark','',t.slice(at,at+token.length)));
      last=at+token.length;
    }
    node.append(document.createTextNode(t.slice(last)));
  }
  function announce(message) {
    if (disposed) return;
    setupUI(); shadow.getElementById('jaroo-cal-announcement').textContent = message;
  }
  function setPanelOpen(open) {
    if (disposed) return;
    setupUI();
    if (open && !panelOpen) uiReturnFocus = document.activeElement;
    panelOpen = Boolean(open); renderUI();
    if (panelOpen) shadow.querySelector(`button[data-filter="${panelFilter}"]`)?.focus({ preventScroll: true });
    else if (document.activeElement === host) {
      if (uiReturnFocus?.isConnected && uiReturnFocus !== host) uiReturnFocus.focus({ preventScroll: true });
      else shadow.getElementById('jaroo-cal-launch').focus({ preventScroll: true });
    }
  }
  function showDiagnostics() {
    if (disposed) return;
    setupUI();
    if (!panelOpen) setPanelOpen(true);
    shadow.getElementById('jaroo-cal-settings').open = true;
    shadow.getElementById('jaroo-cal-diagnostics').hidden = false;
    shadow.getElementById('jaroo-cal-diagnostic-text').value = JSON.stringify(makeDiagnostics(), null, 2);
    announce('진단 정보를 표시했어.');
  }
  let profileTimer=0,profileStart=null;
  function stopProfile(show=false){
    if(profileTimer)clearTimeout(profileTimer);profileTimer=0;
    if(!profileStart)return;
    const start=profileStart;profileStart=null;
    if(!show||disposed||document.hidden)return;
    showDiagnostics();const area=shadow.getElementById('jaroo-cal-diagnostic-text');
    const counters={};for(const k of ['scans','popupOnlyScans','layoutScans','layoutReuses','morePasses','moreSkipped','coalesced','scrollDeferred','geometryReuses','geometryFallbacks'])counters[k]=perfStats[k]-start.counters[k];
    area.value=JSON.stringify({...makeDiagnostics(),sample:{elapsedMs:Math.round(performance.now()-start.at),...counters,scriptScanMs:Math.round((perfStats.totalScanMs-start.total)*100)/100,note:'Local passive sample; no extra scans, no FPS or CPU claim.'}},null,2);
    announce('8초 성능 진단을 완료했어.');
  }
  function startProfile(){
    stopProfile();profileStart={at:performance.now(),total:perfStats.totalScanMs,counters:{...perfStats}};
    announce('8초 동안 실제 스캔 시간만 기록할게. 평소처럼 달력을 이용해줘.');
    profileTimer=setTimeout(()=>stopProfile(true),8000);
  }
  async function uiClick(event) {
    if (disposed) return;
    const button = event.target.closest?.('button'); if (!button) return;
    if (button.dataset.filter) { panelFilter = button.dataset.filter; listLimit=80;uiSignature = ''; renderUI(); return; }
    if (button.dataset.openKey) { openRecord(button.dataset.openKey); return; }
    if (button.dataset.pinKey) {
      const key = button.dataset.pinKey;
      if (pins.has(key)) { pins.delete(key); announce('고정을 해제했어.'); }
      else if (pins.size >= CONFIG.maxPins) { announce('고정은 최대 3개야. 먼저 기존 고정을 해제해줘.'); return; }
      else { pins.add(key); announce('이 탭에 일정을 고정했어. 새로고침하면 해제돼.'); }
      uiSignature = ''; renderUI(); return;
    }
    switch (button.dataset.action) {
      case 'toggle': setPanelOpen(!panelOpen); break;
      case 'close': setPanelOpen(false); break;
      case 'refresh': dirty = true; uiSignature = ''; scheduleScan({immediate:true}); renderUI(); announce('현재 화면을 다시 읽는 중이야.'); break;
      case 'clear-pins': pins.clear(); uiSignature = ''; renderUI(); announce('고정을 모두 해제했어.'); break;
      case 'diagnostics': showDiagnostics(); break;
      case 'profile': startProfile(); break;
      case 'open-settings': {const details=shadow.getElementById('jaroo-cal-settings');details.open=true;details.scrollIntoView({block:'start',behavior:'instant'});break;}
      case 'open-summary': {const details=shadow.getElementById('jaroo-cal-summary');details.open=true;renderSummary();details.scrollIntoView({block:'start',behavior:'instant'});break;}
      case 'more-items': listLimit+=80;uiSignature='';renderUI();break;
      case 'clear-search': {const input=shadow.getElementById('jaroo-cal-search');input.value='';queueSearch('');input.focus();break;}
      case 'reset-display': updatePreferences({...PREF_DEFAULT});announce('표시 설정을 기본값으로 복원했어.');break;
      case 'copy-diagnostics': {
        const area = shadow.getElementById('jaroo-cal-diagnostic-text');
        try { await navigator.clipboard.writeText(area.value); announce('진단 정보를 복사했어.'); }
        catch { area.focus(); area.select(); announce('진단 내용을 선택했어. Ctrl+C로 복사해줘.'); }
        break;
      }
    }
  }
  function uiEvent(record) {
    const item = uiElement('div','event'), presentation = eventPresentation(record);
    if (presentation.color) item.style.setProperty('--accent', presentation.color);
    if (presentation.semantic) { item.dataset.semantic = 'true'; item.style.setProperty('--ink', presentation.ink);
      if(presentation.color&&!presentation.status&&!(presentation.category&&displayPrefs.kind==='label-only'))item.style.setProperty('--event-title-brush',brushImage(presentation.color,displayPrefs.contrast==='soft'?.42:displayPrefs.contrast==='strong'?.78:.58)); }
    if (presentation.status) item.dataset.status = presentation.status;
    const content = uiElement('div');
    const due=panelFilter==='due'&&isOpenDeadline(record,currentDay);
    if (due||presentation.deadline || presentation.priority || presentation.category || presentation.status) {
      const tags = uiElement('div','event-tags');
      if (presentation.category) {
        const category = uiElement('span','tag category',presentation.label);
        if(displayPrefs.kind==='icon'){category.textContent='';category.append(categoryIcon(presentation.category),document.createTextNode(presentation.label));}
        if(displayPrefs.kind==='label'||displayPrefs.kind==='label-only'){
          category.dataset.kind='label';category.style.setProperty('--category-tone',Model.CATEGORIES[presentation.category].color);
        }
        category.title = presentation.source === 'fallback'?'유형을 확신할 수 없어 기타로 표시':presentation.source === 'keyword' ? '제목 단어로 자동 분류' : '제목 앞 분류 표기 기준'; tags.append(category);
      }
      if (presentation.status) {
        const state = uiElement('span','tag state',presentation.statusLabel); state.title = '제목에 직접 적힌 상태 표기'; tags.append(state);
      }
      if (due||presentation.deadline) {
        let label = '마감';
        if (record.date && !record.isRange) { const days = Model.dayDiff(currentDay, record.date); label += days === 0 ? ' · D-day' : days > 0 ? ` · D-${days}` : ` · D+${-days}`; }
        tags.append(uiElement('span','tag',label));
      }
      if (presentation.priority) tags.append(uiElement('span','tag priority','중요'));
      content.append(tags);
    }
    if (record.isRange && record.date && record.endDate) content.append(uiElement('div','small',`${uiDate(record.date)} ~ ${uiDate(record.endDate)} · 기간 일정`));
    const open = uiButton('event-open'); open.dataset.openKey = record.key;
    // Inline text only: a wrapping highlighter, with the same native button
    // target, accessible label, open key and delegated click behavior.
    const titleInk=uiElement('span','event-title-ink');highlightTitle(titleInk,record.title);open.append(titleInk);
    open.setAttribute('aria-label', `${record.title} · 기본 캘린더에서 열기`); content.append(open);
    const pin = uiButton('pin', pins.has(record.key) ? '★' : '☆'); pin.dataset.pinKey = record.key;
    pin.setAttribute('aria-pressed', String(pins.has(record.key)));
    pin.setAttribute('aria-disabled', String(!pins.has(record.key) && pins.size >= CONFIG.maxPins));
    pin.setAttribute('aria-label', `${record.title} · ${pins.has(record.key) ? '고정 해제' : '이 탭에 고정'}`);
    item.append(content, pin); return item;
  }
  function summarizeWindow(records,coverage,currentDay,futureDays) {
    const first=Model.addDays(currentDay,1),last=Model.addDays(currentDay,futureDays);
    const todayItems=[],nextItems=[],covered=new Set(coverage);
    const days=Array.from({length:futureDays},(_,i)=>Model.addDays(first,i));
    for(const record of Model.within(records,currentDay,last)){
      if(!record.isRange){
        if(record.date===currentDay)todayItems.push(record);
        else if(record.date>=first&&record.date<=last)nextItems.push(record);
        covered.add(record.date);continue;
      }
      if(record.date<=currentDay&&record.endDate>=currentDay){
        todayItems.push(record);covered.add(currentDay);
      }
      if(record.date<=last&&record.endDate>=first){
        nextItems.push(record);
        for(const date of days)if(record.date<=date&&record.endDate>=date)covered.add(date);
      }
    }
    return {todayItems,nextItems,todayKnown:covered.has(currentDay),coveredDays:days.filter(date=>covered.has(date)).length};
  }
  function renderUI() {
    if (disposed) return;
    setupUI(); const panel=shadow.getElementById('jaroo-cal-panel');
    if(panel.hidden===panelOpen)panel.hidden=!panelOpen;
    const launch=shadow.getElementById('jaroo-cal-launch'),expanded=String(panelOpen);
    if(launch.getAttribute('aria-expanded')!==expanded)launch.setAttribute('aria-expanded',expanded);
    if (!panelOpen) return;
    const css=getComputedStyle(document.documentElement);
    const cssApplied=!enabled||Boolean(css.getPropertyValue('--jaroo-cal-bg').trim());
    const cssVersion=css.getPropertyValue('--jaroo-cal-style-version').trim();
    refreshProjectOptions();renderSummary();
    if(recordsSignatureRevision!==panelRevision){recordsSignatureRevision=panelRevision;recordsSignature=JSON.stringify(records.map(r=>[r.key,r.date,r.endDate,r.isRange,r.title,r.nativeColor,r.deadline,r.priority,r.semantic,r.nativeDone]));}
    const signature = JSON.stringify([panelFilter,listLimit,projectFocus,categoryFocus,findQuery,currentDay,dirty,enabled,semanticEnabled,displayPrefs.contrast,displayPrefs.kind,cssApplied,cssVersion,lastError,stats.truncated,
      [...coverage].sort(),[...pins],recordsSignature]);
    if (signature === uiSignature) return; uiSignature = signature;
    const active = shadow.activeElement;
    const focusKind = active?.dataset?.pinKey ? 'pinKey' : active?.dataset?.openKey ? 'openKey' : null;
    const focusKey = focusKind ? active.dataset[focusKind] : null;
    const focusSection = active?.closest?.('#jaroo-cal-pinned') ? 'jaroo-cal-pinned' : 'jaroo-cal-list';
    shadow.getElementById('jaroo-cal-ui-date').textContent = uiDate(currentDay);
    shadow.getElementById('jaroo-cal-enabled').checked = enabled;
    shadow.getElementById('jaroo-cal-semantic-enabled').checked = semanticEnabled;
    shadow.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === panelFilter)));
    const list = shadow.getElementById('jaroo-cal-list'); list.setAttribute('aria-busy', String(dirty)); list.replaceChildren();
    const {todayItems,nextItems,todayKnown,coveredDays}=summarizeWindow(records,coverage,currentDay,CONFIG.futureDays);
    // The deduplicated records are already sorted by date and title.
    const baseItems=panelFilter==='today'?todayItems:panelFilter==='next'?nextItems:panelFilter==='due'?records.filter(r=>isOpenDeadline(r,currentDay)):records;
    const items=baseItems.filter(r=>matchesFocus(r)&&searchMatches(r,findQuery));
    const undated=stats.undatedRecords??records.filter(record=>!record.date).length;
    const status = shadow.getElementById('jaroo-cal-ui-status'), notes = [];
    status.className = 'status';
    if (!cssApplied) { notes.push('테마 CSS가 아직 적용되지 않았어. Stylus 적용 주소를 확인해줘.'); status.classList.add('warn'); }
    else if (enabled && cssVersion !== CSS_VERSION) { notes.push('E-Book v0.11.4 CSS가 필요해. 같은 채널의 Stylus 스타일을 확인해줘.'); status.classList.add('warn'); }
    if (dirty) notes.push('화면 확인 중… 이전에 읽은 항목이 잠시 표시될 수 있어.');
    else if (lastError) { notes.push('화면을 다시 읽지 못했어. 표시 설정에서 다시 읽기를 눌러줘.'); status.classList.add('warn'); }
    else if (panelFilter === 'today' && !todayKnown) notes.push('현재 화면에서 오늘 날짜를 확인하지 못했어. 기본 캘린더를 오늘로 이동한 뒤 다시 읽어줘.');
    else if (panelFilter === 'next' && coveredDays < CONFIG.futureDays) notes.push(`다음 7일 중 ${coveredDays}일의 날짜를 확인했어. 화면 밖 일정은 포함하지 않아.`);
    else if (!coverage.size && !records.some(record=>record.date)) notes.push('날짜 범위를 확인하지 못했어. 날짜 미확인 항목은 화면 전체에서 볼 수 있어.');
    if(panelFilter==='due')notes.push('현재 화면의 확인된 단일 날짜 [마감] 중 오늘 이후 · 완료/취소/중단 제외. 기간·날짜 미확인 일정 제외.');
    if(categoryFocus)notes.push(Model.CATEGORIES[categoryFocus].label+' 유형 집중 중 · 상단 범례 또는 유형 선택에서 해제.');
    if(projectFocus||categoryFocus||findQuery)notes.push('집중/검색 조건은 확인된 일정 목록에 적용돼.');
    if (undated && panelFilter !== 'all') notes.push(`날짜 미확인 ${undated}개는 이 필터에서 제외돼.`);
    if (stats.truncated) notes.push(`표시 요소가 많아 최대 ${CONFIG.maxEvents}개까지만 읽었어.`);
    status.textContent = notes.join(' '); status.hidden = !notes.length;
    const pinned = shadow.getElementById('jaroo-cal-pinned'), map = new Map(records.map(record=>[record.key,record]));
    const foundPins = [...pins].map(key=>map.get(key)).filter(Boolean), missing = pins.size-foundPins.length;
    pinned.replaceChildren(); pinned.hidden = !pins.size; shadow.getElementById('jaroo-cal-pin-separator').hidden = !pins.size;
    if (pins.size) {
      const heading = uiElement('div','section-heading','이 탭에 고정'); heading.append(uiElement('span','meta',`${foundPins.length}개 표시`)); pinned.append(heading);
      if (missing) pinned.append(uiElement('div','small',`고정한 ${missing}개는 현재 화면에서 읽히지 않아. 저장된 제목이나 상태를 대신 표시하지 않아.`));
      foundPins.forEach(record=>{pinned.append(uiElement('div','day-heading',uiDate(record.date)),uiEvent(record));});
    }
    const heading = uiElement('div','section-heading', panelFilter==='today' ? '오늘로 확인된 항목' : panelFilter==='next' ? '다음 7일로 확인된 항목' : panelFilter==='due' ? '다가오는 마감 · D-day' : '현재 읽은 항목');
    if (items.length) heading.append(uiElement('span','meta',`${items.length}개 표시`)); list.append(heading);
    if (!items.length) {
      const message = dirty ? '화면 확인 중…' : lastError ? '확인한 항목을 표시할 수 없어.' :
        panelFilter==='today' && !todayKnown ? '오늘 일정 유무를 아직 확인할 수 없어.' :
        panelFilter==='next' && coveredDays<CONFIG.futureDays ? '불러오지 않은 날짜의 일정 유무는 확인할 수 없어.' :
        '현재 읽은 항목 중 이 범위로 확인된 일정은 없어. 숨겨진 일정이나 화면 밖 일정은 확인하지 않았어.';
      list.append(uiElement('div','empty',message));
    }
    let previousDate;
    for (const record of items.slice(0,listLimit)) {
      if (panelFilter!=='today' && record.date!==previousDate) { list.append(uiElement('div','day-heading',uiDate(record.date))); previousDate=record.date; }
      list.append(uiEvent(record));
    }
    if(items.length>listLimit)list.append(uiButton('action',`더 표시 · ${listLimit}/${items.length}`,'more-items'));
    if (focusKind) {
      const selector = focusKind === 'pinKey' ? 'button[data-pin-key]' : 'button[data-open-key]';
      const preferred = [...shadow.getElementById(focusSection).querySelectorAll(selector)].find(button=>button.dataset[focusKind]===focusKey);
      const replacement = preferred || [...shadow.querySelectorAll(selector)].find(button=>button.dataset[focusKind]===focusKey) || shadow.querySelector(`button[data-filter="${panelFilter}"]`);
      replacement?.focus({ preventScroll: true });
    }
  }
  // END_JAROO_UI

  // BEGIN_JAROO_HEADER_LEGEND
  // HEADER_LEGEND_BEGIN -- independent native-header presentation only.
  // No calendar reads, native DOM relocation, network calls, or frame polling.
  // Accept a date range only in the main header, never when decoding a calendar cell.
  function hdrPeriod(value){
    const v=String(value||'').normalize('NFKC').replace(/[\u200e\u200f\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
    if(hdrIsMonthLabel(v))return true;
    if(!/\/week(?:\/|$)/.test(location.pathname)&&document.body?.getAttribute('data-viewkey')!=='WEEK')return false;
    return /^(?:19[7-9]\d|20\d{2}|21\d{2})년\s*(?:0?[1-9]|1[0-2])월\s*[-–—―~∼〜]\s*(?:(?:19[7-9]\d|20\d{2}|21\d{2})년\s*)?(?:0?[1-9]|1[0-2])월$/.test(v)||
      /^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?: \d{4})?\s*[-–—]\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}$/i.test(v)
  }
  function hdrIsMonthLabel(hdrValue) {
    const hdrText = String(hdrValue || '').replace(/\s+/g, ' ').trim();
    return /^(?:19[7-9]\d|20\d{2}|21\d{2})년\s*(?:[1-9]|1[0-2])월$/.test(hdrText) ||
      /^(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(?:19[7-9]\d|20\d{2}|21\d{2})$/i.test(hdrText);
  }
  function hdrComputeGap(hdrHeaderBox, hdrTitleBox, hdrBlockers, hdrViewportWidth, hdrViewportHeight,hdrTextBottomOffset=NaN) {
    if (!hdrHeaderBox || !hdrTitleBox || hdrHeaderBox.height < 34 || hdrTitleBox.width <= 0 || hdrTitleBox.height <= 0) return null;
    if (hdrHeaderBox.top < -2 || hdrHeaderBox.top > 160 || hdrHeaderBox.height > 180 || hdrHeaderBox.bottom > hdrViewportHeight) return null;
    if (hdrTitleBox.left < hdrHeaderBox.left - 1 || hdrTitleBox.right > hdrHeaderBox.right + 1 || hdrTitleBox.top < hdrHeaderBox.top - 1 || hdrTitleBox.bottom > hdrHeaderBox.bottom + 1) return null;
    const hdrHeight = 32;
    const hdrWantedTop=Number.isFinite(hdrTextBottomOffset)?hdrTitleBox.bottom-hdrTextBottomOffset:hdrTitleBox.top+(hdrTitleBox.height-hdrHeight)/2;
    const hdrTop=Math.max(hdrHeaderBox.top+1,Math.min(hdrWantedTop,hdrHeaderBox.bottom-hdrHeight-1));
    const hdrLeft = Math.max(8, hdrHeaderBox.left + 8, hdrTitleBox.right + 16);
    let hdrRight = Math.min(hdrViewportWidth - 12, hdrHeaderBox.right - 12);
    for (const hdrBox of hdrBlockers) {
      if (hdrBox.bottom <= hdrTop || hdrBox.top >= hdrTop + hdrHeight || hdrBox.right <= hdrLeft) continue;
      if (hdrBox.left < hdrRight) hdrRight = Math.min(hdrRight, hdrBox.left - 16);
    }
    return hdrRight > hdrLeft ? { left: hdrLeft, right: hdrRight, top: hdrTop, width: hdrRight - hdrLeft, height: hdrHeight, headerBottom: hdrHeaderBox.bottom } : null;
  }
  function hdrSelectMode(hdrAvailable, hdrWidths) {
    for (const hdrMode of ['full', 'short', 'compact']) {
      const hdrWidth = hdrWidths[hdrMode];
      const available=typeof hdrAvailable==='number'?hdrAvailable:hdrAvailable[hdrMode];
      if(Number.isFinite(hdrWidth)&&hdrWidth>0&&hdrWidth<=available)return hdrMode;
    }
    return 'hidden';
  }

  const CATEGORY_ICONS=Object.freeze({"meeting": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2213%22%20role%3D%22img%22%20aria-label%3D%22%ED%9A%8C%EC%9D%98%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6470)%20translate(-50.00%20-46.00)%22%20stroke-width%3D%223.864%22%3E%3Cg%20transform%3D%22rotate(0%2050%2045)%22%3E%3Cpath%20d%3D%22M6%2061Q6%2043%2021%2044Q35%2044%2037%2061Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M11%2034a10%2010%200%201%200%2020%200a10%2010%200%201%200%20-20%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M64%2061Q66%2044%2079%2044Q94%2045%2094%2061Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M70%2034a10%2010%200%201%200%2020%200a10%2010%200%201%200%20-20%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M6%2065a44%2012%200%201%200%2088%200a44%2012%200%201%200%20-88%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M31%2085Q34%2067%2050%2068Q66%2068%2069%2085Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M39%2058a11%2011%200%201%200%2022%200a11%2011%200%201%200%20-22%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M34%207H66V24H49L40%2031V24H34Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M42%2015H44M50%2015H52M58%2015H60%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "manage": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2278%22%20role%3D%22img%22%20aria-label%3D%22%EC%97%B0%ED%95%84%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6484)%20translate(-100.86%20-46.88)%22%20stroke-width%3D%223.856%22%3E%3Cpath%20d%3D%22M57%2084L68%2060L124%2013Q131%206%20139%2015Q150%2026%20140%2032L85%2079Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M57%2084L68%2060L85%2079Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M57%2084L63%2073L69%2082Z%22%20fill%3D%22currentColor%22%20%2F%3E%3Cpath%20d%3D%22M116%2020L125%2012Q132%206%20141%2016Q149%2025%20140%2032L133%2038Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M109%2026L116%2020L133%2038L126%2045Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M72%2065L113%2030M81%2074L122%2040M114%2026L126%2039%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "plan": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%222%22%20role%3D%22img%22%20aria-label%3D%22%EC%A0%84%EB%9E%B5%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.7561)%20translate(-53.35%20-42.64)%22%20stroke-width%3D%223.307%22%3E%3Cg%20transform%3D%22rotate(-6%2050%2045)%22%3E%3Cpath%20d%3D%22M17%2077L23%2065H76L83%2077Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M27%2065Q25%2045%2049%2034L35%2036L25%2026L49%2013L52%205Q81%2021%2072%2065Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M52%205Q88%2012%2082%2057L72%2059Q74%2028%2052%205Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M46%2023a2%202%200%201%200%204%200a2%202%200%201%200%20-4%200Z%22%20fill%3D%22currentColor%22%20%2F%3E%3Cpath%20d%3D%22M34%2058Q36%2048%2051%2042M24%2072H66%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "action": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%227%22%20role%3D%22img%22%20aria-label%3D%22%EC%B2%B4%ED%81%AC%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cpath%20d%3D%22M6%2034l9-10%2013%2011L50%207l10%208-30%2042Z%22%20class%3D%22%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M10%2020l37-4q-1%2017-15%2010l-3-5q-2%2011-13%209Z%22%20class%3D%22%22%20fill%3D%22currentColor%22%20%2F%3E%3Cpath%20d%3D%22M17%2022l3%203m15-5%203%203%22%20class%3D%22glare%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M24%2038q5%206%2012-2M53%2034v10m-5-5h10%22%20class%3D%22%22%20fill%3D%22none%22%20%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "travel": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2295%22%20role%3D%22img%22%20aria-label%3D%22%EC%97%AC%ED%96%89%EA%B0%80%EB%B0%A9%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6859)%20translate(-49.51%20-45.96)%22%20stroke-width%3D%223.645%22%3E%3Cg%20transform%3D%22rotate(7%2050%2045)%22%3E%3Cpath%20d%3D%22M35%2023V6H65V23M27%2078V85M73%2078V85%22%20%2F%3E%3Cpath%20d%3D%22M21%2019h58q9%200%209%209v42q0%209%20-9%209h-58q-9%200%20-9%20-9v-42q0%20-9%209%20-9Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M25%2019H33V79H25ZM67%2019H75V79H67Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M43%2042L59%2035L65%2049L49%2056Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M18%2029V46M49%2044L56%2041%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "personal": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2291%22%20role%3D%22img%22%20aria-label%3D%22%EC%A7%91%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6474)%20translate(-49.80%20-44.12)%22%20stroke-width%3D%223.862%22%3E%3Cg%20transform%3D%22rotate(-3%2050%2045)%22%3E%3Cpath%20d%3D%22M18%2042L50%2014L83%2042V81H18Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M6%2041L50%205L94%2041L86%2050L50%2020L14%2050Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M33%2081V54H52V81Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M60%2050H75V66H60Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M46%2067H47M7%2081H92%22%20%2F%3E%3Cpath%20d%3D%22M67%2051V64M61%2058H74%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "holiday": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%22136%22%20role%3D%22img%22%20aria-label%3D%22%EC%84%A0%EB%AC%BC%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6896)%20translate(-48.48%20-44.10)%22%20stroke-width%3D%223.625%22%3E%3Cg%20transform%3D%22rotate(-6%2050%2045)%22%3E%3Cpath%20d%3D%22M15%2035H85V81H15Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M12%2023h76q3%200%203%203v9q0%203%20-3%203h-76q-3%200%20-3%20-3v-9q0%20-3%203%20-3Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M43%2023C-7%2014%2034%20-12%2050%2020C70%20-11%20105%2018%2057%2023V81H43Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M43%2023H57M43%2038H57%22%20%2F%3E%3Cpath%20d%3D%22M21%2045V67M21%2074H35%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "other": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%22104%22%20role%3D%22img%22%20aria-label%3D%22%EC%B1%84%ED%8C%85%22%20fill%3D%22none%22%20color%3D%22%23181b20%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cpath%20class%3D%22%22%20d%3D%22M12%2012Q45%200%2055%2018t-5%2024q-6%204-13%204L20%2057l4-11Q6%2044%205%2029t7-17ZM19%2031q10%2014%2024-3%22%20fill%3D%22none%22%20%2F%3E%3Ccircle%20cx%3D%2222%22%20cy%3D%2224%22%20r%3D%223%22%20fill%3D%22currentColor%22%20stroke%3D%22none%22%20%2F%3E%3Ccircle%20cx%3D%2239%22%20cy%3D%2222%22%20r%3D%223%22%20fill%3D%22currentColor%22%20stroke%3D%22none%22%20%2F%3E%3Cpath%20class%3D%22popInk%22%20d%3D%22M11%2012%206%207m12%201-2-6m30%206%204-6m3%2011%207-4%22%20%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E\")"});
  function categoryIcon(key){
    const icon=uiElement('span','category-icon');icon.setAttribute('aria-hidden','true');icon.style.setProperty('--category-icon',CATEGORY_ICONS[key]);return icon;
  }
  const hdrLegendController = (() => {
    const hdrId = 'jaroo-calendar-header-legend-v1';
    const hdrControls = 'button,[role="button"],a[href],input,select,textarea,[role="combobox"],[role="searchbox"],[contenteditable="true"],[tabindex]';
    let hdrActive = false, hdrDisposed = false, hdrDirty = true, hdrPending = 0;
    let hdrHost = null, hdrShadow = null, hdrHeader = null, hdrAnchor = null, hdrGap = null;
    let hdrMutation = null, hdrResize = null, hdrObserved = [];
    let hdrMode = 'hidden', hdrReason = 'not-started', hdrPopupOpen = false;
    const hdrUnlisten = [];
    const hdrState = () => ({ mode: hdrMode, reason: hdrReason });

    function hdrRendered(hdrNode) {
      if (!(hdrNode instanceof Element) || !hdrNode.isConnected || hdrNode.closest('[hidden],[inert],[role="dialog"],[role="menu"],[role="listbox"]')) return false;
      const hdrRects = [...hdrNode.getClientRects()];
      if (!hdrRects.length || hdrRects.every(hdrRect => hdrRect.width <= 2 && hdrRect.height <= 2)) return false;
      const hdrStyle = getComputedStyle(hdrNode);
      const hdrClip = String(hdrStyle.clip || '').match(/^rect\(([^)]+)\)$/);
      const hdrEdges = hdrClip ? hdrClip[1].split(/[,\s]+/).filter(Boolean).map(parseFloat) : [];
      if (hdrEdges.length === 4 && hdrEdges.every(Number.isFinite) && (hdrEdges[2] <= hdrEdges[0] || hdrEdges[1] <= hdrEdges[3])) return false;
      if (/inset\(\s*50%/i.test(String(hdrStyle.clipPath || ''))) return false;
      if (typeof hdrNode.checkVisibility === 'function') return hdrNode.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      return hdrStyle.display !== 'none' && hdrStyle.visibility !== 'hidden' && hdrStyle.visibility !== 'collapse' && hdrStyle.opacity !== '0';
    }
    function hdrNativeLayer() {
      let hdrMax = 0, hdrDepth = 0;
      for (let hdrNodeValue = hdrHeader; hdrNodeValue && hdrDepth++ < 16; hdrNodeValue = hdrNodeValue.parentElement) {
        const hdrValue = Number.parseInt(getComputedStyle(hdrNodeValue).zIndex, 10);
        if (Number.isFinite(hdrValue)) hdrMax = Math.max(hdrMax, hdrValue);
      }
      return Math.min(10000, Math.max(30, hdrMax + 1));
    }
    function hdrListen(hdrTarget, hdrName, hdrHandler, hdrOptions) {
      hdrTarget.addEventListener(hdrName, hdrHandler, hdrOptions);
      hdrUnlisten.push(() => hdrTarget.removeEventListener(hdrName, hdrHandler, hdrOptions));
    }
    function hdrClosePopup(hdrReturnFocus = false) {
      hdrPopupOpen = false;
      const hdrButton = hdrShadow?.getElementById('hdr-trigger'), hdrPopup = hdrShadow?.getElementById('hdr-popup');
      if (hdrButton) hdrButton.setAttribute('aria-expanded', 'false');
      if (hdrPopup) hdrPopup.hidden = true;
      if (hdrReturnFocus && hdrButton && hdrHost && !hdrHost.hidden) hdrButton.focus({ preventScroll: true });
    }
    function hdrHide(hdrWhy) {
      hdrClosePopup();
      if (hdrHost) hdrHost.hidden = true;
      hdrMode = 'hidden'; hdrReason = hdrWhy;
    }
    function hdrStopObservers() {
      hdrMutation?.disconnect(); hdrResize?.disconnect(); hdrObserved = [];
    }
    function hdrQueue(hdrImmediateHide = false) {
      if (hdrDisposed || !hdrActive) return;
      hdrDirty = true;
      // Ordinary hover classes need no visible flash; moving/lost anchors do.
      if (document.hidden || hdrImmediateHide === true || !hdrHeader?.isConnected || !hdrAnchor?.isConnected)
        hdrHide(document.hidden ? 'document-hidden' : 'layout-pending');
      if (document.hidden || hdrPending) return;
      hdrPending = setTimeout(() => { hdrPending = 0; hdrUpdateSafe(); }, 60);
    }
    function hdrInstallListeners() {
      if (hdrUnlisten.length) return;
      hdrListen(window, 'resize', () => hdrQueue(true), { passive: true });
      hdrListen(window, 'scroll', () => hdrQueue(true), { passive: true });
      hdrListen(document, 'visibilitychange', () => {
        if (document.hidden) { clearTimeout(hdrPending); hdrPending = 0; hdrStopObservers(); hdrDirty = true; hdrHide('document-hidden'); }
        else hdrQueue();
      });
      hdrListen(document, 'keydown', hdrEvent => {
        if (hdrEvent.key === 'Escape' && hdrPopupOpen) { hdrEvent.preventDefault(); hdrClosePopup(true); }
      }, true);
      hdrListen(document, 'pointerdown', hdrEvent => {
        if (hdrPopupOpen && !(hdrEvent.composedPath?.() || []).includes(hdrHost)) hdrClosePopup(true);
      }, true);
      if (document.fonts?.addEventListener) hdrListen(document.fonts, 'loadingdone', hdrQueue);
    }
    function hdrNode(hdrTag, hdrClass, hdrText) {
      const hdrNodeValue = document.createElement(hdrTag);
      if (hdrClass) hdrNodeValue.className = hdrClass;
      if (hdrText !== undefined) hdrNodeValue.textContent = hdrText;
      return hdrNodeValue;
    }
    function hdrList(hdrShort = false) {
      const hdrListValue = hdrNode('ul', hdrShort ? 'row short' : 'row');
      hdrListValue.setAttribute('aria-label', '업무 색상 범례');
      for (const [hdrKey, hdrCategory] of Object.entries(Model.CATEGORIES)) {
        const hdrEntry = hdrNode('li');
        const hdrItem = hdrNode('button', 'item'); hdrItem.type='button';
        hdrItem.style.setProperty('--tone', hdrCategory.color);
        hdrItem.setAttribute('aria-label', hdrCategory.label);
        hdrItem.title = hdrCategory.label+' · 클릭하면 집중 / 다시 클릭하면 해제';
        hdrItem.setAttribute('aria-pressed',String(categoryFocus===hdrKey));
        hdrItem.addEventListener('click',()=>{setCategoryFocus(hdrKey,{toggle:true});if(hdrPopupOpen)hdrClosePopup(true);});
        const hdrSwatch = hdrNode('span', 'swatch'); hdrSwatch.setAttribute('aria-hidden', 'true');
        hdrItem.append(hdrSwatch, categoryIcon(hdrKey), hdrNode('span', '', hdrShort ? hdrCategory.label.split('·')[0] : hdrCategory.label));
        hdrItem.dataset.category = hdrKey; hdrEntry.append(hdrItem);hdrListValue.append(hdrEntry);
      }
      return hdrListValue;
    }
    function hdrEnsureHost() {
      if (hdrHost?.isConnected) return;
      hdrHost = hdrNode('div'); hdrHost.id = hdrId; hdrHost.hidden = true;hdrHost.dataset.kind=displayPrefs.kind;
      hdrShadow = hdrHost.attachShadow({ mode: 'open' });
      const hdrStyle = hdrNode('style');
      hdrStyle.textContent = `
        :host{all:initial;position:fixed;z-index:30;width:max-content;height:32px;
          font:500 13px/1.5 var(--jd-body,"Jaroo Cal Plex Latin",Pretendard,sans-serif);text-align:left;direction:ltr;
          color:#292D30;pointer-events:none;color-scheme:light}
        :host([hidden]),[hidden]{display:none!important}*{box-sizing:border-box}
        .row{display:flex;align-items:center;gap:12px;list-style:none;padding:0;margin:0;
          height:32px;white-space:nowrap;width:max-content}.row.short{gap:10px}
        .item{display:inline-flex;align-items:center;gap:6px;color:#292D30;border:0;background:transparent;padding:4px 0;border-radius:3px;white-space:nowrap}
        .item:hover{box-shadow:inset 0 -1px #737D83}
        .item[aria-pressed=true]{background:#1925460d;border-radius:4px;font-weight:700}
        .item[aria-pressed=true] .swatch{outline:1px solid #303438;outline-offset:2px}
        .category-icon{display:none;width:12px;height:12px;background:currentColor;mask:var(--category-icon) center / contain no-repeat;flex:none}
        :host([data-kind=icon]) .category-icon{display:inline-block}
        :host([data-kind=icon]) .swatch{display:none}
        .swatch{width:11px;height:8px;border-radius:2px;transform:rotate(-6deg);background:var(--tone);border:0;box-shadow:none;flex:none}
        button{font:inherit;color:inherit;cursor:pointer;pointer-events:auto}
        .trigger[aria-pressed=true]{box-shadow:inset 0 -2px #303438;font-weight:650}
        .trigger{height:32px;white-space:nowrap;padding:4px 10px;background:transparent;
          border:1px solid #303438;border-radius:5px}
        button:focus-visible{outline:2px solid #517E89;outline-offset:2px}
        .popup{position:fixed;pointer-events:auto;background:#F5F6F6;border:1px solid #B9C1C5;
          border-radius:5px;padding:12px;box-shadow:0 5px 16px #27303822;overflow:auto}
        .popup .row{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;height:auto}
        .popup-head{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid #C5CDD0}
        .popup-title{color:#535B60;font-size:12px;margin:0}
        .close{padding:3px 7px;background:transparent;border:1px solid #B9C1C5;border-radius:5px;font-size:12px}
        @media(forced-colors:active){.item{color:CanvasText}.swatch{background:CanvasText}
          .trigger,.popup{background:Canvas;color:CanvasText;border-color:ButtonText}}
      `;
      const hdrFull = hdrList(); hdrFull.id = 'hdr-full';
      const hdrShort = hdrList(true); hdrShort.id = 'hdr-short'; hdrShort.hidden = true;
      const hdrTrigger = hdrNode('button', 'trigger', '색상 범례'); hdrTrigger.id = 'hdr-trigger'; hdrTrigger.type = 'button';
      hdrTrigger.hidden = true; hdrTrigger.setAttribute('aria-expanded', 'false'); hdrTrigger.setAttribute('aria-controls', 'hdr-popup');
      hdrTrigger.setAttribute('aria-label', '업무 색상 범례 및 유형 집중 펼치기');
      const hdrPopup = hdrNode('section', 'popup'); hdrPopup.id = 'hdr-popup'; hdrPopup.hidden = true;
      hdrPopup.setAttribute('role', 'region'); hdrPopup.setAttribute('aria-label', '업무 색상 범례');
      const hdrPopupHead = hdrNode('div', 'popup-head'), hdrClose = hdrNode('button', 'close', '닫기'); hdrClose.type = 'button';
      hdrClose.setAttribute('aria-label', '업무 색상 범례 닫기'); hdrClose.addEventListener('click', () => hdrClosePopup(true));
      hdrPopupHead.append(hdrNode('div', 'popup-title', '유형 선택 · 다시 선택하면 해제'), hdrClose);
      hdrPopup.append(hdrPopupHead, hdrList());
      hdrShadow.append(hdrStyle, hdrFull, hdrShort, hdrTrigger, hdrPopup);
      (document.body || document.documentElement).append(hdrHost);hdrSelection();
      hdrTrigger.addEventListener('click', () => {
        if (hdrPopupOpen) { hdrClosePopup(); return; }
        if (!hdrGap || hdrMode !== 'compact') return;
        const hdrWidth = Math.min(310, window.innerWidth - 24), hdrTop = hdrGap.headerBottom + 8;
        if (hdrWidth < 200 || window.innerHeight - hdrTop < 96) return;
        hdrPopup.style.width = `${hdrWidth}px`;
        hdrPopup.style.left = `${Math.max(12, Math.min(hdrGap.left, window.innerWidth - hdrWidth - 12))}px`;
        hdrPopup.style.top = `${hdrTop}px`;
        hdrPopup.style.maxHeight = `${Math.max(80, window.innerHeight - hdrTop - 12)}px`;
        hdrPopup.hidden = false; hdrPopupOpen = true; hdrTrigger.setAttribute('aria-expanded', 'true');
      });
    }
    function hdrFindAnchor() {
      const hdrHeaders = [...document.querySelectorAll('[role="banner"],header')].slice(0, 12);
      for (const hdrCandidateHeader of hdrHeaders) {
        if (!hdrRendered(hdrCandidateHeader) || hdrCandidateHeader.closest('[aria-hidden="true"]')) continue;
        const hdrCheck = hdrNodeValue => !hdrNodeValue.closest('[role="grid"],[data-eventid]') &&
          hdrPeriod(hdrNodeValue.textContent) && hdrRendered(hdrNodeValue);
        let hdrCandidates = [...hdrCandidateHeader.querySelectorAll('h1,h2,[role="heading"]')].filter(hdrCheck);
        hdrCandidates = hdrCandidates.filter(hdrNodeValue => !hdrCandidates.some(hdrOther => hdrOther !== hdrNodeValue && hdrNodeValue.contains(hdrOther)));
        if (!hdrCandidates.length) hdrCandidates = [...hdrCandidateHeader.querySelectorAll('span,div')].slice(0, 240)
          .filter(hdrNodeValue => !hdrNodeValue.childElementCount && hdrCheck(hdrNodeValue));
        if (hdrCandidates.length === 1) return { header: hdrCandidateHeader, anchor: hdrCandidates[0] };
        if (hdrCandidates.length > 1) return { header: hdrCandidateHeader, anchor: null, reason: 'ambiguous-month-heading' };
      }
      return { header: hdrHeaders.find(hdrRendered) || null, anchor: null, reason: hdrHeaders.length ? 'no-month-heading' : 'no-semantic-header' };
    }
    function hdrBindObservers(hdrTargets) {
      const hdrUnique = [...new Set(hdrTargets.filter(Boolean))];
      if (hdrObserved.length === hdrUnique.length && hdrObserved.every((hdrNodeValue, hdrIndex) => hdrNodeValue === hdrUnique[hdrIndex])) return;
      hdrStopObservers(); hdrObserved = hdrUnique;
      if (hdrHeader && typeof MutationObserver === 'function') {
        hdrMutation ||= new MutationObserver(hdrChanges => {
          if (hdrChanges.some(hdrChange => !hdrHost?.contains(hdrChange.target))) hdrQueue();
        });
        hdrMutation.observe(hdrHeader, { subtree: true, childList: true, characterData: true, attributes: true,
          attributeFilter: ['class', 'style', 'hidden', 'inert', 'aria-hidden', 'aria-label', 'aria-expanded', 'aria-haspopup'] });
      }
      if (typeof ResizeObserver === 'function') {
        hdrResize ||= new ResizeObserver(() => hdrQueue(true));
        for (const hdrNodeValue of hdrUnique) hdrResize.observe(hdrNodeValue);
      }
    }
    function hdrSetMode(hdrValue) {
      hdrShadow.getElementById('hdr-full').hidden = hdrValue !== 'full';
      hdrShadow.getElementById('hdr-short').hidden = hdrValue !== 'short';
      hdrShadow.getElementById('hdr-trigger').hidden = hdrValue !== 'compact';
    }
    function hdrUpdate() {
      if (hdrDisposed || !hdrActive || document.hidden) { hdrHide(hdrDisposed ? 'disposed' : !hdrActive ? 'disabled' : 'document-hidden'); return; }
      hdrDirty = false;
      const hdrFound = hdrFindAnchor(); hdrHeader = hdrFound.header; hdrAnchor = hdrFound.anchor;
      if (!hdrHeader || !hdrAnchor) { hdrBindObservers([hdrHeader]); hdrHide(hdrFound.reason || 'no-month-heading'); return; }
      const hdrOpenControl = [...hdrHeader.querySelectorAll('[aria-expanded="true"]')].some(hdrNodeValue =>
        hdrRendered(hdrNodeValue) && (hdrNodeValue.hasAttribute('aria-haspopup') || hdrNodeValue.matches('[role="combobox"],[role="searchbox"]')));
      if (hdrOpenControl) { hdrBindObservers([hdrHeader, hdrAnchor]); hdrHide('native-header-popup-open'); return; }
      const hdrHeaderBox = hdrHeader.getBoundingClientRect();
      let hdrTitleBox = null;
      try { const hdrRange = document.createRange(); hdrRange.selectNodeContents(hdrAnchor); hdrTitleBox = hdrRange.getBoundingClientRect(); }
      catch (_) { /* Narrow, exact-label element bounds are the only fallback. */ }
      if (!hdrTitleBox?.width || !hdrTitleBox?.height) {
        const hdrFallback = hdrAnchor.getBoundingClientRect();
        if (hdrFallback.width > 400) { hdrBindObservers([hdrHeader, hdrAnchor]); hdrHide('unverified-title-bounds'); return; }
        hdrTitleBox = hdrFallback;
      }
      const hdrBox = { left: hdrTitleBox.left, top: hdrTitleBox.top, right: hdrTitleBox.right, bottom: hdrTitleBox.bottom, width: hdrTitleBox.width, height: hdrTitleBox.height };
      const hdrNativeControls = [...hdrHeader.querySelectorAll(hdrControls)].filter(hdrRendered);
      const hdrBlockerNodes = new Set(hdrNativeControls);
      for (const hdrNodeValue of [...hdrHeader.querySelectorAll('span,div,img,svg,[role="img"]')].slice(0, 240)) {
        if (!hdrNodeValue.childElementCount && (hdrNodeValue.textContent?.trim() || hdrNodeValue.matches('img,svg,[role="img"]')) && hdrRendered(hdrNodeValue)) hdrBlockerNodes.add(hdrNodeValue);
      }
      const hdrBlockers = [];
      for (const hdrNodeValue of hdrBlockerNodes) {
        if (hdrNodeValue === hdrAnchor || hdrAnchor.contains(hdrNodeValue)) continue;
        const hdrRect = hdrNodeValue.getBoundingClientRect();
        if(hdrRect.left>=hdrBox.right-1&&hdrRect.left<=hdrBox.right+52&&hdrRect.width<125&&
          /^(?:\d{1,2}\s*(?:번째\s*)?주(?:차)?|week\s*\d{1,2})$/i.test(text(hdrNodeValue.textContent))){
          hdrBox.right=hdrRect.right;continue;
        }
        if (hdrNodeValue.contains(hdrAnchor)) { hdrBox.right = Math.max(hdrBox.right, hdrRect.right); continue; }
        hdrBlockers.push(hdrRect);
      }
      const hdrPreviousGap=hdrGap;
      hdrBindObservers([hdrHeader,hdrAnchor,...hdrNativeControls]);
      hdrEnsureHost();
      hdrHost.style.visibility='hidden';hdrHost.hidden=false;
      hdrHost.style.zIndex=String(hdrNativeLayer());
      hdrHost.style.left=`${hdrHeaderBox.left}px`;hdrHost.style.top=`${hdrHeaderBox.top}px`;
      const hdrWidths={},hdrGaps={},hdrAvailable={};
      for(const hdrValue of ['full','short','compact']){
        hdrSetMode(hdrValue);
        const hostBox=hdrHost.getBoundingClientRect();
        hdrWidths[hdrValue]=hostBox.width;
        const label=hdrValue==='compact'?hdrShadow.getElementById('hdr-trigger'):
          hdrShadow.getElementById('hdr-'+hdrValue).querySelector('.item > span:last-child');
        let offset=NaN;
        try{
          const labelRange=document.createRange();labelRange.selectNodeContents(label);
          const r=labelRange.getBoundingClientRect();
          if(r.height>0)offset=r.bottom-hostBox.top;
        }catch(_){/* Safe centered fallback. */}
        const gap=hdrComputeGap(hdrHeaderBox,hdrBox,hdrBlockers,window.innerWidth,window.innerHeight,offset);
        hdrGaps[hdrValue]=gap;hdrAvailable[hdrValue]=gap?.width||0;
      }
      hdrMode=hdrSelectMode(hdrAvailable,hdrWidths);
      if(hdrMode==='hidden'){hdrGap=null;hdrHide('insufficient-horizontal-space');return;}
      hdrGap=hdrGaps[hdrMode];
      if(hdrPopupOpen&&(!hdrPreviousGap||hdrPreviousGap.left!==hdrGap.left||hdrPreviousGap.headerBottom!==hdrGap.headerBottom))hdrClosePopup();
      if(hdrMode!=='compact')hdrClosePopup();
      hdrHost.style.left=`${hdrGap.left}px`;hdrHost.style.top=`${hdrGap.top}px`;
      hdrSetMode(hdrMode);hdrHost.style.visibility='visible';hdrReason='ready';try{inkCalendar.header(hdrShadow,hdrGap,hdrWidths[hdrMode],hdrHeaderBox)}catch{}
    }
    function hdrUpdateSafe() {
      try { hdrUpdate(); }
      catch (_) { hdrDirty = true; hdrStopObservers(); hdrHide('layout-error'); }
    }
    function hdrSync(hdrEnabled) {
      try {
        if (hdrDisposed) return hdrState();
        const hdrChanged = hdrActive !== Boolean(hdrEnabled); hdrActive = Boolean(hdrEnabled);
        if (!hdrActive) { clearTimeout(hdrPending); hdrPending = 0; hdrStopObservers(); hdrDirty = true; hdrHide('disabled'); return hdrState(); }
        hdrInstallListeners();
        if (document.hidden) { hdrHide('document-hidden'); return hdrState(); }
        // The main scanner/recovery may call this repeatedly: unchanged header
        // identity performs no geometry reads. Header observers own layout work.
        if (!hdrChanged && !hdrDirty && (!hdrHost || hdrHost.isConnected) && hdrHeader?.isConnected && hdrAnchor?.isConnected && hdrHeader.contains(hdrAnchor)) return hdrState();
        clearTimeout(hdrPending); hdrPending = 0; hdrUpdateSafe(); return hdrState();
      } catch (_) { hdrHide('layout-error'); return hdrState(); }
    }
    function hdrSelection(){
      if(!hdrShadow)return;
      if(hdrHost.dataset.kind!==displayPrefs.kind){hdrHost.dataset.kind=displayPrefs.kind;hdrQueue();}
      for(const item of hdrShadow.querySelectorAll('[data-category]')){
        const pressed=String(item.dataset.category===categoryFocus);
        if(item.getAttribute('aria-pressed')!==pressed)item.setAttribute('aria-pressed',pressed);
      }
      const trigger=hdrShadow.getElementById('hdr-trigger');
      if(trigger){trigger.setAttribute('aria-pressed',String(Boolean(categoryFocus)));trigger.title=categoryFocus?Model.CATEGORIES[categoryFocus].label+' 집중 중':'업무 유형 집중';}
    }
    function hdrDispose() {
      if (hdrDisposed) return;
      hdrDisposed = true; hdrActive = false; clearTimeout(hdrPending); hdrPending = 0;
      hdrStopObservers();
      for (const hdrRemove of hdrUnlisten.splice(0)) { try { hdrRemove(); } catch (_) {} }
      hdrHost?.remove(); hdrHost = null; hdrShadow = null; hdrHeader = null; hdrAnchor = null;
      hdrMode = 'hidden'; hdrReason = 'disposed';
    }
    return { sync: hdrSync, dispose: hdrDispose, state: hdrState, selection: hdrSelection };
  })();
  function syncHeaderLegend(hdrEnabled = enabled && semanticEnabled) { return hdrLegendController.sync(hdrEnabled); }
  function disposeHeaderLegend() { hdrLegendController.dispose(); }
  function getHeaderLegendState() { return hdrLegendController.state(); }
  // HEADER_LEGEND_END
  // END_JAROO_HEADER_LEGEND

  // BEGIN_JAROO_LIFECYCLE
  // LIFECYCLE_BEGIN -- native events remain the only source of calendar data.
  const listeners = [];
  let queuedAt=null, delayedScan=0, lastScanEnd=-Infinity, lastScrollAt=-Infinity, lastEditAt=-Infinity, scanUrgent=false;
  const originalFastPaint=document.documentElement.getAttribute('data-jaroo-cal-fast-paint');
  function listen(target, name, handler, options) {
    target.addEventListener(name, handler, options);
    listeners.push(() => target.removeEventListener(name, handler, options));
  }
  function observeRoots() {
    if(disposed||document.hidden)return;
    observer.observe(document.documentElement,{subtree:true,childList:true});
    for(const root of roots)if(root.isConnected)observer.observe(root,{
      subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true,
      attributeFilter: ['data-datekey','data-eventid','aria-label','aria-labelledby','aria-selected','aria-current','aria-hidden','aria-checked','checked','hidden','inert','style','class']
    });
  }
  function withoutOwnStyle(value) {
    return String(value || '').replace(/(?:^|;)\s*--jaroo-cal-event-(?:color|brush(?:-hover)?)\s*:[^;]*(?=;|$)/gi, '').replace(/;+/g, ';').trim().replace(/^;|;$/g, '').trim();
  }

  const STRUCTURE='main,[role="main"],[role="dialog"],[role="listbox"]';
  const OWN_UI='#jaroo-cal-ink-rail,#jaroo-calendar-companion-v1,#jaroo-calendar-header-legend-v1';
  function mutationRelevant(change){
    const node=change.target instanceof Element?change.target:change.target.parentElement;
    if(!node||node===host||node.closest(OWN_UI))return false;
    if(!inRoots(node)){
      if(change.type!=='childList')return false;
      if(roots.some(root=>!root.isConnected))return true;
      // Pure native tooltips do not affect the calendar date/event layout.
      const transient='[role="tooltip"]';
      if(node.closest(transient))return false;
      const edited=[...change.addedNodes,...change.removedNodes];
      if(edited.length&&edited.every(v=>v instanceof Element&&v.matches(transient)))return false;
      if(node.closest('[role="banner"],header,[data-jaroo-cal-surface="sidebar"],[role="dialog"],[role="listbox"],[data-jaroo-cal-surface="more"]'))return true;
      const popupPending=moreOpenLastScan||performance.now()<moreRequestUntil;
      for(const list of [change.addedNodes,change.removedNodes])
        for(const child of list)
          if(child instanceof Element&&!child.matches(OWN_UI)&&
              (popupPending||child.matches(STRUCTURE)||child.querySelector(STRUCTURE)))return true;
      return false;
    }
    if(change.type==='characterData')return Boolean(node.closest('[data-eventid],[data-datekey],[role="gridcell"],[role="columnheader"]'));
    if(change.type==='attributes'){
      if(change.attributeName==='style'&&withoutOwnStyle(change.oldValue)===withoutOwnStyle(node.getAttribute('style')))return false;
      if(change.attributeName==='class'||change.attributeName==='style')return Boolean(node.closest('[data-eventid],[data-datekey],[role="gridcell"]')||node.querySelector('[data-eventid],[data-datekey],[role="grid"]'));
      return true;
    }
    if(change.type==='childList'){
      if(node.closest('[data-eventid],[data-datekey],[role="gridcell"]'))return true;
      for(const list of [change.addedNodes,change.removedNodes])
        for(const child of list)if(child instanceof Element&&
          (child.matches('[data-eventid],[data-datekey],[role="grid"],[role="gridcell"],[role="dialog"],[role="listbox"]')||child.querySelector('[data-eventid],[data-datekey],[role="grid"],[role="dialog"],[role="listbox"]')))return true;
      return false;
    }
    return false;
  }
  function eventTextOnly(change){
    const node=change.target instanceof Element?change.target:change.target.parentElement;
    return Boolean(node&&inRoots(node)&&node.closest(EVENT)&&!node.closest('[role="dialog"],[role="listbox"]')&&
      (change.type==='characterData'||change.type==='attributes'&&['aria-label','aria-labelledby'].includes(change.attributeName)));
  }
  // Only already verified native event controls in an established month
  // qualify. Structural, date, popup or unknown changes keep the full pass.
  function eventVisualOnly(change){
    const attrs=change.type==='attributes'&&['class','style','aria-checked','checked'].includes(change.attributeName);
    const children=change.type==='childList';
    if((!attrs&&!children)||!layoutSnapshot?.geometry||!isMonthCalendarView())return false;
    const n=change.target;
    if(!(n instanceof Element)||!inRoots(n)||n.closest('[role="dialog"],[role="listbox"],[role="menu"]'))return false;
    const owner=n.closest(EVENT);
    if(!owner||!(owner.hasAttribute('data-jaroo-cal-event-ready')||owner.hasAttribute('data-jaroo-cal-event')))return false;
    const structure='[data-datekey],[role="grid"],[role="gridcell"],[role="row"],[role="columnheader"],[role="dialog"],[role="listbox"]';
    if(n.matches(structure)||n.querySelector(structure))return false;
    // Text/icon changes inside an existing verified event keep the layout
    // candidate, but every reuse still checks date nodes and actual geometry.
    if(children&&[...change.addedNodes,...change.removedNodes].some(v=>v instanceof Element&&
      (v.matches(structure+','+EVENT)||v.querySelector(structure+','+EVENT))))return false;
    return true;
  }
  const observer=new MutationObserver(changes=>{
    if(disposed||document.hidden)return;
    try{inkCalendar.notice(changes)}catch{}
    let relevant=false,layout=false,geometry=false,portal=false;
    const hot=isMonthCalendarView()&&(moreOpenLastScan||performance.now()<moreRequestUntil);
    const dialog='[role="dialog"],[role="listbox"],[data-jaroo-cal-surface="more"]';
    for(const change of changes){
      if(hot){
        const n=change.target instanceof Element?change.target:change.target.parentElement;
        const layer=n?.closest(dialog);
        const isPortal=v=>v instanceof Element&&(v.matches(dialog)||v.querySelector(dialog))&&
          !v.matches('main,[role="main"],[data-datekey]')&&!v.querySelector('main,[role="main"],[data-datekey]')&&
          (popupMarks.has(v)||v.querySelector('[role="gridcell"],[data-eventid]')||v.matches('[role="listbox"]'));
        if((layer&&(popupMarks.has(layer)||isPortal(layer)))||
           (change.type==='childList'&&[...change.addedNodes,...change.removedNodes].every(isPortal))){
          portal=true;continue
        }
      }
      if(change.type==='childList'&&change.addedNodes.length+change.removedNodes.length&&
        [...change.addedNodes,...change.removedNodes].every(n=>n instanceof Element&&n.matches(OWN_UI)))continue;
      if(!mutationRelevant(change))continue;
      relevant=true;
      if(eventTextOnly(change))continue;
      if(eventVisualOnly(change)){geometry=true;continue;}
      layout=true;break;
    }
    if(portal&&!relevant)scheduleScan({layout:false,overlay:true});
    if(relevant)scheduleScan({layout,geometry,immediate:route!==location.pathname+location.search||roots.some(root=>!root.isConnected)});
  });
  function syncContext() {
    const nextScope = accountScope(), nextRoute = location.pathname + location.search;
    const nextDay = Model.today(CONFIG.timeZone);
    const changed = nextRoute !== route || nextScope !== scope || nextDay !== currentDay;
    if (nextScope !== scope) { if(searchTimer)clearTimeout(searchTimer);searchTimer=0;listLimit=80;pins.clear(); records = []; coverage.clear(); currentCounts.clear(); stats = {}; projectFocus='';categoryFocus='';findQuery='';searchComposing=false;applyPreferences();if(shadow){shadow.getElementById('jaroo-cal-search').value='';}projectOptionsSignature='';panelRevision++;syncCategoryUI(); }
    if (changed) {
      selectedDay=null;layoutDirty=true;layoutSnapshot=null;
      route=nextRoute;scope=nextScope;currentDay=nextDay;
    }
    return changed;
  }

  function syncFastPaint(active){
    const root=document.documentElement;
    if(active&&enabled&&semanticEnabled&&!document.hidden){
      if(root.getAttribute('data-jaroo-cal-fast-paint')!=='on')root.setAttribute('data-jaroo-cal-fast-paint','on');
    }else if(root.hasAttribute('data-jaroo-cal-fast-paint'))root.removeAttribute('data-jaroo-cal-fast-paint');
  }
  // Keep urgent navigation immediate. Nonurgent decoration is coalesced
  // around real input/scroll activity with a bounded interactive wait.
  function scanDelay(now,scrollAt,queued,lastEnd,urgent,editAt=-Infinity,lastCost=0){
    if(urgent)return 0;
    const age=queued===null?0:now-queued;
    const quiet=queued===null?0:Math.max(0,Math.min(150-(now-Math.max(scrollAt,editAt)),300-age));
    const gap=Math.min(180,Math.max(CONFIG.minScanGapMs,lastCost*1.25));
    return Math.max(0,Math.min(gap-(now-lastEnd),300-age),quiet);
  }
  function queueScanFrame(){
    if(pending||disposed||document.hidden)return;
    pending=requestAnimationFrame(()=>{
      pending=0;
      if(disposed||document.hidden)return;
      const wait=scanDelay(performance.now(),lastScrollAt,queuedAt,lastScanEnd,scanUrgent,lastEditAt,perfStats.lastMs);
      if(wait>0){perfStats.scrollDeferred++;delayedScan=setTimeout(()=>{delayedScan=0;queueScanFrame();},Math.ceil(wait));return;}
      runScan();
    });
  }
  function scheduleScan(options={}){
    if(disposed)return;
    const wasDirty=dirty;
    popupOnly=!!options.overlay&&(!wasDirty||popupOnly);
    dirty=true;
    if(options.layout!==false)layoutDirty=true;
    if(options.geometry)layoutProbeNeeded=true;
    if(document.hidden)return;
    if(!popupOnly&&layoutDirty)syncFastPaint(true);
    if(options.immediate)scanUrgent=true;
    if(queuedAt===null)queuedAt=performance.now();
    if(pending){perfStats.coalesced++;return;}
    if(delayedScan){
      perfStats.coalesced++;
      if(!scanUrgent)return;
      clearTimeout(delayedScan);delayedScan=0;
    }
    const wait=scanDelay(performance.now(),lastScrollAt,queuedAt,lastScanEnd,scanUrgent,lastEditAt,perfStats.lastMs);
    if(wait>0)delayedScan=setTimeout(()=>{delayedScan=0;queueScanFrame();},Math.ceil(wait));
    else queueScanFrame();
    if(panelOpen&&!wasDirty&&document.body)renderUI();
  }
  function noteNativeScroll(event){
    if(disposed||document.hidden)return;
    if(event.target instanceof Element&&event.target.closest(OWN_UI))return;
    lastScrollAt=performance.now();
  }
  function runScan(){
    if(pending)cancelAnimationFrame(pending);pending=0;
    if(delayedScan)clearTimeout(delayedScan);delayedScan=0;
    if(disposed||document.hidden)return;
    firstPaint.check();
    const start=performance.now();
    perfStats.lastQueueMs=queuedAt===null?0:Math.max(0,start-queuedAt);queuedAt=null;scanUrgent=false;
    observer.disconnect();
    try{
      syncContext();
      const next=mainRoots();
      if(!sameNodes(next,roots)){layoutDirty=true;layoutSnapshot=null;}
      roots=next;
      if(!document.body)return;
      const local=popupOnly&&!layoutDirty&&layoutSnapshot&&isMonthCalendarView()&&
        !layoutProbeNeeded&&grids.length&&grids.every(g=>g.isConnected)&&
        records.every(r=>r.node?.isConnected)&&!lastError;
      popupOnly=false;
      if(local){
        try{scanNumber++;stats.morePopupPainted=paintOverlay();perfStats.popupOnlyScans++}
        catch(_){collect()}
      }else collect();
      lastError='';dirty=false;perfStats.scans++;
      if(moreOpenLastScan&&moreAfterClick){clearTimeout(moreAfterClick);moreAfterClick=0;}
    }catch(_){
      records=[];coverage.clear();currentCounts.clear();stats={};panelRevision++;layoutSnapshot=null;layoutDirty=true;
      moreOpenLastScan=false;lastError='달력 화면 구조를 읽지 못했어. 기본 일정은 그대로 사용할 수 있어.';dirty=false;
      for(const root of [...kindFallbacks.keys()])removeKindFallback(root);
      for(const node of [...marked])cleanupNode(node);
    }finally{
      layoutProbeNeeded=false;
      lastScanEnd=performance.now();
      perfStats.lastMs=Math.round((lastScanEnd-start)*100)/100;
      perfStats.maxMs=Math.max(perfStats.maxMs,perfStats.lastMs);perfStats.totalScanMs+=perfStats.lastMs;
      syncFastPaint(false);observeRoots();
      if(!disposed&&document.body){syncHeaderLegend(enabled&&semanticEnabled&&!document.hidden);renderUI();inkCalendar.queue();}
    }
  }
  function syncRecoveryTimer(){
    if(disposed||document.hidden){clearTimeout(recoveryTimer);recoveryTimer=0;return;}
    if(!recoveryTimer)recoveryTimer=setTimeout(recoveryTick,CONFIG.recoveryMs);
  }
  function recoveryTick(){
    recoveryTimer=0;
    if(disposed||document.hidden)return;
    try{
      const contextChanged=syncContext(),rootsChanged=bindRoots();
      syncHeaderLegend(enabled&&semanticEnabled);
      if(contextChanged||rootsChanged||dirty)scheduleScan({layout:contextChanged||rootsChanged||layoutDirty});
    }finally{syncRecoveryTimer();}
  }
  function openRecord(key) {
    if (disposed) return;
    if (syncContext()) {
      runScan();
      announce('달력 범위가 바뀌었어. 새 목록에서 일정을 다시 눌러줘.');
      return;
    }
    if (dirty) runScan();
    const record = records.find(item => item.key === key);
    scanNumber++; // do not trust a date cell cached before native navigation
    const fresh = record && recordFor(record.node);
    if (!fresh || fresh.key !== key || fresh.title !== record.title) {
      announce('화면의 일정이 바뀌었어. 목록을 다시 읽은 뒤 눌러줘.');
      scheduleScan({ immediate: true, invalidateDates: true }); return;
    }
    setPanelOpen(false);
    // Click the verified live native element. Never derive a URL from an opaque ID.
    fresh.node.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    fresh.node.click();
  }
  function makeDiagnostics() {
    return {
      product: 'Jaroo Calendar Companion', version: VERSION, timezone: CONFIG.timeZone,
      themeEnabled: enabled, semanticColorsEnabled: semanticEnabled,
      headerLegend: getHeaderLegendState(),
      cssLoaded: Boolean(getComputedStyle(document.documentElement).getPropertyValue('--jaroo-cal-bg').trim()),
      cssVersion: getComputedStyle(document.documentElement).getPropertyValue('--jaroo-cal-style-version').trim() || null,
      documentVisible: !document.hidden, pendingScreenRead: dirty, mainRoots: roots.length,
      performance:{...perfStats,framePending:Boolean(pending||delayedScan),retainedMarkerNodes:marked.size,brushCacheEntries:brushCache.size,layoutCached:Boolean(layoutSnapshot),fastPaint:document.documentElement.hasAttribute('data-jaroo-cal-fast-paint')},
      calendarGrids: stats.grids || 0, identifiableDateCells: stats.dateCells || 0,
      ebookChrome:{headers:document.querySelectorAll('[data-jaroo-cal-surface="header"]').length,
        sidebars:document.querySelectorAll('[data-jaroo-cal-surface="sidebar"]').length,
        monthTitles:document.querySelectorAll('[data-jaroo-cal-month-title]').length,
        miniCalendars:document.querySelectorAll('[data-jaroo-cal-mini]').length,
        miniToday:document.querySelectorAll('[data-jaroo-cal-mini-day="today"]').length,
        controls:document.querySelectorAll('[data-jaroo-cal-control]').length,
        moreSurfaces:document.querySelectorAll('[data-jaroo-cal-surface="more"]').length,
        monthWeekendCells:document.querySelectorAll('[data-jaroo-cal-month-weekend]').length,
        outsideDateLabels:document.querySelectorAll('[data-jaroo-cal-date-tone="outside"]').length,
        eventTimeLabels:document.querySelectorAll('[data-jaroo-cal-event-time]').length,
        moreLabels:document.querySelectorAll('[data-jaroo-cal-more-label]').length},
      renderedEventElements: stats.eventElements || 0, datedItems: stats.datedRecords || 0,
      undatedItems: stats.undatedRecords || 0, nativeDescriptionDateItems: stats.nativeLabelDatedRecords || 0, dateRangeItems: stats.rangeRecords || 0, unknownTitleItems: stats.unknownTitles || 0, recoloredElements: stats.coloredElements || 0,
      semanticColorItems: stats.semanticItems || 0, titleKeywordCategoryItems: stats.inferredCategoryItems || 0, authoredStatusItems: stats.explicitStatusItems || 0,
      recognizedTypeBadges: enabled&&semanticEnabled?records.filter(r=>r.node?.hasAttribute('data-jaroo-cal-kind-ready')).length:0,
      neutralFallbackItems: enabled&&semanticEnabled?records.filter(r=>displayCategory(r)==='other').length:0,
      taskHoverControls:document.querySelectorAll('[data-jaroo-cal-task-control]').length,
      cappedAt1200: Boolean(stats.truncated), morePopupColoredElements: stats.morePopupPainted || 0,
      monthViewRecognized: isMonthCalendarView(),
      monthViewRecognition: /\/month(?:\/|$)/.test(location.pathname) ? 'explicit-month' : isMonthCalendarView() ? 'default-root-month-grid' : 'not-month',
      morePopupCandidates:moreProbe.textCandidates, morePopupGridAnchoredCandidates:moreProbe.gridAnchoredCandidates,
      morePopupVerifiedOverlays:moreProbe.verifiedOverlays, morePopupRowCandidates:moreProbe.rowCandidates,
      pinsInDocumentMemory: pins.size,
      lastReadAt: stats.scannedAt || null, screenReadError: Boolean(lastError),
      source: 'native rendered DOM only; no account-wide fetch',
      privacy: 'No event titles, event IDs, calendar names, email addresses or URLs included.'
    };
  }
  function dispose() {
    if (disposed) return;
    disposed = true; inkCalendar.dispose(); stopProfile();if(searchTimer)clearTimeout(searchTimer);searchTimer=0;firstPaint.dispose(); observer.disconnect(); disposeHeaderLegend();
    if(pending)cancelAnimationFrame(pending);pending=0;
    clearTimeout(delayedScan);delayedScan=0;
    clearTimeout(recoveryTimer);clearTimeout(moreAfterClick);layoutSnapshot=null;
    for (const remove of listeners.splice(0)) remove();
    for (const root of [...kindFallbacks.keys()]) removeKindFallback(root);
    for (const node of [...marked]) cleanupNode(node);
    for (const node of [...eventStyles.keys()]) restoreStyle(node);
    if (originalThemeAttribute === null) document.documentElement.removeAttribute('data-jaroo-calendar-theme');
    else document.documentElement.setAttribute('data-jaroo-calendar-theme', originalThemeAttribute);
    if(originalFastPaint===null)document.documentElement.removeAttribute('data-jaroo-cal-fast-paint');
    else document.documentElement.setAttribute('data-jaroo-cal-fast-paint',originalFastPaint);
    for(const [name,value] of prefOriginal){if(value===null)prefRoot.removeAttribute(name);else prefRoot.setAttribute(name,value);}
    host?.remove();pins.clear();records=[];roots=[];grids=[];coverage.clear();currentCounts.clear();brushCache.clear();projectFocus='';categoryFocus='';findQuery='';
    if (window[RUNTIME] === runtime) delete window[RUNTIME];
  }
  const runtime = Object.freeze({ version: VERSION, dispose, diagnostics: makeDiagnostics, refresh: () => scheduleScan({ immediate: true }) });

  // JAROO × AI. Use only records already reconciled by the companion.
  // No API, new observers, text replacements or writes to calendar events.
  const inkCalendar=(()=>{
const JAROO_ONE_INK=[[1,"전구",["아이디어","발상","영감"],"<g class=\"bang\"><path d=\"M10 14 3 8m17 0-3-7m14 4V-3m11 9 4-7m6 13 7-6M6 26l-8-1m59-2 8-2M10 39l-7 4m52-6 7 5\" class=\"\" fill=\"none\" /></g><path d=\"M23 47c-1-8-11-8-12-21C10 3 51 1 53 24c1 13-11 16-12 23Z\" class=\"\" fill=\"var(--y,var(--sheet))\" /><path d=\"M18 20l9 5-9 3m27-8-8 5 8 3\" class=\"\" fill=\"none\" /><g transform=\"translate(32 33) rotate(0) scale(0.79)\"><g class=\"laugh\"><path d=\"M-13 -2Q-2 1 13-3C12 16-10 17-13-2Z\" fill=\"currentColor\" stroke-width=\"1.43\" /><path d=\"M-8 0l1 4 5-.3L-2 0M-4 10Q0 5 7 7Q3 12-4 10\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g><path d=\"M22 46l20-1-1 11-16 2Z\" class=\"\" fill=\"var(--b,var(--sheet))\" /><path d=\"M24 52l17-2m-12 9q4 6 8-1\" class=\"\" fill=\"none\" />","기획·판단"],
[2,"전략",["수주전략","핵심 전략"],"<g transform=\"translate(32 32) scale(0.7561) translate(-53.35 -42.64)\" stroke-width=\"3.307\"><g transform=\"rotate(-6 50 45)\"><path d=\"M17 77L23 65H76L83 77Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M27 65Q25 45 49 34L35 36L25 26L49 13L52 5Q81 21 72 65Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M52 5Q88 12 82 57L72 59Q74 28 52 5Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M46 23a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"currentColor\" /><path d=\"M34 58Q36 48 51 42M24 72H66\" /></g></g>","기획·판단"],
[3,"과녁",["목표","달성"],"<g transform=\"translate(32 32) scale(0.6365) translate(-53.44 -43.61)\" stroke-width=\"3.928\"><g transform=\"rotate(6 50 45)\"><path d=\"M9 48a36 36 0 1 0 72 0a36 36 0 1 0 -72 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M20 48a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M32 48a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M45 48L86 5\" /><path d=\"M69 24L70 10L84 0L84 11L95 13L83 23Z\" fill=\"var(--sheet)\" /><path d=\"M16 46Q16 30 29 24\" /></g></g>","기획·판단"],
[4,"분기",["대안","갈림길","선택지"],"<g transform=\"translate(32 32) scale(0.5808) translate(-51.12 -43.34)\" stroke-width=\"4.304\"><g transform=\"rotate(3 50 45)\"><path d=\"M42 83V59Q42 49 26 47Q10 45 11 24H1L18 5L37 24H25Q25 32 37 34Q46 35 50 42Q57 33 67 32Q75 31 75 23H64L83 3L99 23H89Q90 43 71 46Q57 48 57 59V83Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M49 75V58M19 32Q21 39 30 40\" /></g></g>","기획·판단"],
[5,"저울",["비교","장단점","균형"],"<g transform=\"translate(32 32) scale(0.5984) translate(-50.42 -47.47)\" stroke-width=\"4.178\"><g transform=\"rotate(-4 50 45)\"><path d=\"M27 81Q32 70 47 71V20H54V71Q71 70 75 81Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M12 29L88 15M18 28L2 56H35L18 28M81 17L65 46H98L81 17\" /><path d=\"M2 56Q18 83 35 56Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M65 46Q81 74 98 46Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M43 21a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--sheet)\" /><path d=\"M10 60L17 64\" /></g></g>","기획·판단"],
[6,"놀람",["주의","위험","놀람"],"<path class=\"\" d=\"M11 30C8 4 52-1 52 27c3 28-40 30-41 3Z\" fill=\"var(--o,var(--sheet))\" /><g class=\"blinkInk\"><circle cx=\"24\" cy=\"25\" r=\"6\" fill=\"var(--sheet)\" /><circle cx=\"38\" cy=\"24\" r=\"6.5\" fill=\"var(--sheet)\" /><circle cx=\"26\" cy=\"24\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"40\" cy=\"23\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /></g><circle cx=\"32\" cy=\"37\" r=\"4\" /><path class=\"\" d=\"M24 49l-2 8-9 1m26-10 4 8h8\" /><path class=\"\" d=\"M11 32Q4 30 5 21m-3 1 3 3 4-4m43 10q7-2 7-11m-4 1 4 3 3-3\" /><path class=\"popInk\" d=\"M11 12 6 7m12 1-2-6m30 6 4-6m3 11 7-4\" />","기획·판단"],
[7,"체크",["완료","해결","성공"],"<path d=\"M6 34l9-10 13 11L50 7l10 8-30 42Z\" class=\"\" fill=\"var(--b,var(--sheet))\" /><path d=\"M10 20l37-4q-1 17-15 10l-3-5q-2 11-13 9Z\" class=\"\" fill=\"currentColor\" /><path d=\"M17 22l3 3m15-5 3 3\" class=\"glare\" fill=\"none\" /><path d=\"M24 38q5 6 12-2M53 34v10m-5-5h10\" class=\"\" fill=\"none\" />","기획·판단"],
[8,"체크목록",["체크리스트","할 일","준비사항"],"<g transform=\"translate(32 32) scale(0.6991) translate(-49.84 -45.74)\" stroke-width=\"3.576\"><g transform=\"rotate(6 50 45)\"><path d=\"M25 9h50q6 0 6 6v63q0 6 -6 6h-50q-6 0 -6 -6v-63q0 -6 6 -6Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M28 15h44q3 0 3 3v56q0 3 -3 3h-44q-3 0 -3 -3v-56q0 -3 3 -3Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M39 6h22q4 0 4 4v5q0 4 -4 4h-22q-4 0 -4 -4v-5q0 -4 4 -4Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M31 32L35 36L42 27M31 48L35 52L42 43M49 33H68M49 49H64M49 65H61\" /><path d=\"M33 60h5q2 0 2 2v5q0 2 -2 2h-5q-2 0 -2 -2v-5q0 -2 2 -2Z\" fill=\"var(--sheet)\" /><path d=\"M28 72H42\" /></g></g>","기획·판단"],
[9,"별",["즐겨찾기","핵심","중요"],"<path d=\"M31 1l10 19 22 1-16 15 6 24-21-11-22 11 5-22L1 22l21-2Z\" class=\"\" fill=\"var(--y,var(--sheet))\" /><path d=\"M20 29l7 3-6 2m21-6-6 4 7 2\" class=\"\" fill=\"none\" /><g transform=\"translate(32 38) rotate(0) scale(0.7)\"><g class=\"laugh\"><path d=\"M-13 -2Q-2 1 13-3C12 16-10 17-13-2Z\" fill=\"currentColor\" stroke-width=\"1.43\" /><path d=\"M-8 0l1 4 5-.3L-2 0M-4 10Q0 5 7 7Q3 12-4 10\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g>","기획·판단"],
[10,"질문",["궁금","질문","의문"],"<g transform=\"translate(32 32) scale(0.7133) translate(-53.24 -43.94)\" stroke-width=\"3.504\"><g transform=\"rotate(8 50 45)\"><path d=\"M20 27C20 -6 88 -3 81 34Q79 46 61 51L60 60H43Q39 42 57 36C72 25 46 12 39 31Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M42 75a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M28 23Q32 11 49 10M47 73L50 70\" /></g></g>","기획·판단"],
[11,"스톱워치",["발표시간","분 발표","타이머","발표 시간"],"<g transform=\"translate(32 32) scale(0.6800) translate(-51.34 -44.01)\" stroke-width=\"3.677\"><g transform=\"rotate(-11 50 45)\"><path d=\"M43 3h15q3 0 3 3v6q0 3 -3 3h-15q-3 0 -3 -3v-6q0 -3 3 -3Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M50 15V21M71 26L80 16\" /><path d=\"M76 13L81 8L91 18L86 23Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M16 52a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M23 52a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z\" fill=\"var(--sheet)\" /><path d=\"M50 52V26Q68 26 75 43Z\" fill=\"var(--sheet)\" /><path d=\"M50 52L66 35M29 52H32M50 72V75\" /><path d=\"M47 52a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" fill=\"currentColor\" /><path d=\"M23 69L31 77\" /></g></g>","업무·제안"],
[12,"달력",["마감","기한","제출일","월\\s*\\d+일"],"<g transform=\"translate(32 32) scale(0.6907) translate(-50.22 -44.57)\" stroke-width=\"3.619\"><g transform=\"rotate(-5 50 45)\"><path d=\"M18 14h64q7 0 7 7v53q0 7 -7 7h-64q-7 0 -7 -7v-53q0 -7 7 -7Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M11 33V22Q11 14 19 14H81Q89 14 89 22V33Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M29 7V22M70 7V22M24 46H30M45 46H51M24 63H30M45 63H51M66 46H72\" /><path d=\"M58 63a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M63 63L68 68L76 57\" /><path d=\"M15 75H39\" /></g></g>","업무·제안"],
[13,"회의",["회의","미팅","협의"],"<g transform=\"translate(32 32) scale(0.6470) translate(-50.00 -46.00)\" stroke-width=\"3.864\"><g transform=\"rotate(0 50 45)\"><path d=\"M6 61Q6 43 21 44Q35 44 37 61Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M11 34a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M64 61Q66 44 79 44Q94 45 94 61Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M70 34a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--sheet)\" /><path d=\"M6 65a44 12 0 1 0 88 0a44 12 0 1 0 -88 0Z\" fill=\"var(--sheet)\" /><path d=\"M31 85Q34 67 50 68Q66 68 69 85Z\" fill=\"var(--sheet)\" /><path d=\"M39 58a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z\" fill=\"var(--sheet)\" /><path d=\"M34 7H66V24H49L40 31V24H34Z\" fill=\"var(--sheet)\" /><path d=\"M42 15H44M50 15H52M58 15H60\" /></g></g>","업무·제안"],
[14,"발표",["발표","슬라이드","장표"],"<g transform=\"translate(32 32) scale(0.6613) translate(-52.37 -44.79)\" stroke-width=\"3.781\"><g transform=\"rotate(4 50 45)\"><path d=\"M50 57V80M31 85L50 66L70 85\" /><path d=\"M15 14h70q3 0 3 3v43q0 3 -3 3h-70q-3 0 -3 -3v-43q0 -3 3 -3Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M10 6h80q3 0 3 3v4q0 3 -3 3h-80q-3 0 -3 -3v-4q0 -3 3 -3Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M26 54V41H36V54Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M42 54V33H52V54Z\" fill=\"var(--sheet)\" /><path d=\"M58 54V27H68V54Z\" fill=\"var(--sheet)\" /><path d=\"M22 54H74M81 28V46\" /><path d=\"M16 19V42\" /></g></g>","업무·제안"],
[15,"마이크",["스크립트","발표자","대본"],"<g transform=\"translate(32 32) scale(0.6812) translate(-49.19 -48.39)\" stroke-width=\"3.67\"><g transform=\"rotate(27 50 45)\"><path d=\"M50 5h0q18 0 18 18v19q0 18 -18 18h-0q-18 0 -18 -18v-19q0 -18 18 -18Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M32 23H42M32 31H42M32 39H42M58 23H68M58 31H68M58 39H68\" /><path d=\"M20 37H26Q30 83 74 52Q77 47 77 37H83Q83 67 54 71V80H69V86H32V80H46V71Q20 68 20 37Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M41 17Q45 10 53 11\" /></g></g>","업무·제안"],
[16,"계약",["계약","서명","협약"],"<g transform=\"translate(32 32) scale(0.6696) translate(-56.48 -44.81)\" stroke-width=\"3.734\"><g transform=\"rotate(-5 50 45)\"><path d=\"M20 6h53q3 0 3 3v71q0 3 -3 3h-53q-3 0 -3 -3v-71q0 -3 3 -3Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 20H59M27 30H66M27 40H54\" /><path d=\"M25 67Q44 40 38 60T53 61L62 64\" /><path d=\"M57 58L85 22L96 31L67 66L53 73Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M85 22L90 15L101 24L96 31Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M61 57L85 28\" /></g></g>","업무·제안"],
[17,"제안서",["제안서","보고서","문서"],"<g transform=\"translate(32 32) scale(0.6894) translate(-49.40 -43.41)\" stroke-width=\"3.626\"><g transform=\"rotate(7 50 45)\"><path d=\"M22 12h52q4 0 4 4v62q0 4 -4 4h-52q-4 0 -4 -4v-62q0 -4 4 -4Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M24 5H65L82 22V76H24Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M65 5V22H82Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M32 18H56V30H32Z\" fill=\"var(--sheet)\" /><path d=\"M33 40H71M33 49H59M33 58H51\" /><g transform=\"translate(69 61) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--sheet)\" /></g></g></g>","업무·제안"],
[18,"트로피",["수주 성공","낙찰","우승","트로피"],"<g transform=\"translate(32 32) scale(0.6564) translate(-47.98 -46.74)\" stroke-width=\"3.808\"><g transform=\"rotate(-6 50 45)\"><path d=\"M26 20H7Q8 49 36 47M75 20H94Q94 45 63 47\" /><path d=\"M24 10H77Q78 50 55 56V68L70 74H30L46 68V56Q23 51 24 10Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M28 73h45q2 0 2 2v7q0 2 -2 2h-45q-2 0 -2 -2v-7q0 -2 2 -2Z\" fill=\"var(--y,var(--sheet))\" /><g transform=\"translate(51 32) scale(1.2)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--o,var(--sheet))\" /></g><path d=\"M31 16Q31 34 38 42M38 78H58\" /></g></g>","업무·제안"],
[19,"조직도",["조직","담당자","업무분장"],"<g transform=\"translate(32 32) scale(0.5906) translate(-50.79 -42.56)\" stroke-width=\"4.233\"><g transform=\"rotate(-2 50 45)\"><path d=\"M50 26V43M15 58V43H85V58M50 43V58\" /><path d=\"M39 5h22q6 0 6 6v11q0 6 -6 6h-22q-6 0 -6 -6v-11q0 -6 6 -6Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M7 56h16q5 0 5 5v13q0 5 -5 5h-16q-5 0 -5 -5v-13q0 -5 5 -5Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M42 56h16q5 0 5 5v13q0 5 -5 5h-16q-5 0 -5 -5v-13q0 -5 5 -5Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M77 56h16q5 0 5 5v13q0 5 -5 5h-16q-5 0 -5 -5v-13q0 -5 5 -5Z\" fill=\"var(--sheet)\" /><path d=\"M45 17H55M12 67H18M47 67H53M82 67H88\" /></g></g>","업무·제안"],
[20,"인수인계",["인수인계","위임","이관"],"<g transform=\"translate(32 32) scale(0.6602) translate(-49.12 -43.70)\" stroke-width=\"3.787\"><g transform=\"rotate(3 50 45)\"><path d=\"M6 32H61V18L92 40L61 60V46H6Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M91 56H39V44L8 65L39 84V71H91Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M16 38H41M80 65H60\" /><g transform=\"translate(27 15) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--m,var(--sheet))\" /></g></g></g>","업무·제안"],
[21,"돈주머니",["예산","억원","만원","사업비"],"<g transform=\"translate(32 32) scale(0.7010) translate(-50.87 -44.42)\" stroke-width=\"3.566\"><g transform=\"rotate(-7 50 45)\"><path d=\"M30 6L43 12L54 4L69 9L60 25C102 64 82 86 48 84C1 86 6 51 39 25Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M36 20h25q5 0 5 5v0q0 5 -5 5h-25q-5 0 -5 -5v-0q0 -5 5 -5Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M34 46L42 68L50 51L57 68L65 45M32 54H68\" /><path d=\"M29 42Q16 61 30 71M45 15L46 20\" /></g></g>","금융"],
[22,"계산기",["계산","산정","정산"],"<g transform=\"translate(32 32) scale(0.6650) translate(-50.00 -45.00)\" stroke-width=\"3.76\"><g transform=\"rotate(8 50 45)\"><path d=\"M28 5h44q8 0 8 8v64q0 8 -8 8h-44q-8 0 -8 -8v-64q0 -8 8 -8Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M30 12h40q3 0 3 3v13q0 3 -3 3h-40q-3 0 -3 -3v-13q0 -3 3 -3Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M63 17V25M31 44H39M35 40V48M50 44H56M31 57H38M31 68H38M49 57H55M49 68H55\" /><path d=\"M66 39h3q4 0 4 4v26q0 4 -4 4h-3q-4 0 -4 -4v-26q0 -4 4 -4Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M65 56H70M65 59H70\" /></g></g>","금융"],
[23,"매출",["매출","상승","성장률"],"<g transform=\"translate(32 32) scale(0.6454) translate(-51.11 -41.54)\" stroke-width=\"3.873\"><g transform=\"rotate(-4 50 45)\"><path d=\"M9 15V79H93\" /><path d=\"M19 71V55H34V71ZM42 71V44H57V71ZM65 71V32H80V71Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M9 40L34 24L46 30L69 12L63 6L90 4L84 28L78 21L47 42L33 36L14 49Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M24 61V67M70 41V56\" /></g></g>","금융"],
[24,"하락",["하락","손실","감소"],"<g transform=\"translate(32 32) scale(0.6700) translate(-48.21 -42.88)\" stroke-width=\"3.731\"><g transform=\"rotate(4 50 45)\"><path d=\"M8 8V79H93\" /><path d=\"M18 70V33H33V70ZM41 70V44H56V70ZM64 70V55H79V70Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M12 16L18 6L46 25L58 16L80 31L86 24L91 48L66 45L72 39L58 28L46 37Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M23 42V56M46 53V64\" /></g></g>","금융"],
[25,"카드",["카드","결제"],"<g transform=\"translate(32 32) scale(0.6331) translate(-49.79 -44.02)\" stroke-width=\"3.949\"><g transform=\"rotate(-12 50 45)\"><path d=\"M17 14h66q8 0 8 8v44q0 8 -8 8h-66q-8 0 -8 -8v-44q0 -8 8 -8Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M9 26H91V38H9Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M21 47h11q3 0 3 3v6q0 3 -3 3h-11q-3 0 -3 -3v-6q0 -3 3 -3Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M20 66H41M48 66H58\" /><path d=\"M60 54a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--sheet)\" /><path d=\"M70 54a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--sheet)\" /><path d=\"M13 19H48\" /></g></g>","금융"],
[26,"영수증",["영수증","경비","증빙"],"<g transform=\"translate(32 32) scale(0.6753) translate(-49.95 -45.50)\" stroke-width=\"3.702\"><g transform=\"rotate(6 50 45)\"><path d=\"M23 6L32 12L41 6L50 12L59 6L68 12L77 6V85L68 79L59 85L50 79L41 85L32 79L23 85Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M32 22H68V34H32Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M32 44H49M59 44H67M32 54H45M59 54H67M49 69H68\" /><path d=\"M31 61H67\" /></g></g>","금융"],
[27,"지갑",["지출","가계부","소비"],"<g transform=\"translate(32 32) scale(0.6469) translate(-51.46 -48.17)\" stroke-width=\"3.864\"><g transform=\"rotate(-9 50 45)\"><path d=\"M17 25h64q8 0 8 8v37q0 8 -8 8h-64q-8 0 -8 -8v-37q0 -8 8 -8Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M16 31L19 10L76 17L73 31Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M38 24a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M16 31h66q7 0 7 7v33q0 7 -7 7h-66q-7 0 -7 -7v-33q0 -7 7 -7Z\" fill=\"var(--sheet)\" /><path d=\"M69 44h19q6 0 6 6v7q0 6 -6 6h-19q-6 0 -6 -6v-7q0 -6 6 -6Z\" fill=\"var(--sheet)\" /><path d=\"M70 53a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"currentColor\" /><path d=\"M15 38H54M16 72H45\" /></g></g>","금융"],
[28,"동전",["수익","이익","원가"],"<g transform=\"translate(32 32) scale(0.7018) translate(-49.18 -47.15)\" stroke-width=\"3.562\"><g transform=\"rotate(5 50 45)\"><path d=\"M11 56H63V74C60 88 13 87 11 74Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M11 56a26 9 0 1 0 52 0a26 9 0 1 0 -52 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M12 65Q36 79 62 65\" /><path d=\"M37 36a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M43 36a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z\" fill=\"var(--sheet)\" /><path d=\"M49 28L56 45L63 31L70 45L77 28M48 35H78\" /><path d=\"M17 73L22 76\" /></g></g>","금융"],
[29,"은행",["은행","대출","금리"],"<g transform=\"translate(32 32) scale(0.6313) translate(-51.20 -44.78)\" stroke-width=\"3.96\"><g transform=\"rotate(-2 50 45)\"><path d=\"M7 32L50 5L93 32Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M44 21a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M16 33H28V69H16ZM44 33H56V69H44ZM72 33H84V69H72Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M11 69H89V76H95V83H5V76H11Z\" fill=\"var(--sheet)\" /><path d=\"M20 39V62M48 39V62M76 39V62M12 76H82\" /></g></g>","금융"],
[30,"포트폴리오",["포트폴리오","비중","배분"],"<g transform=\"translate(32 32) scale(0.6935) translate(-51.13 -43.55)\" stroke-width=\"3.604\"><g transform=\"rotate(-6 50 45)\"><path d=\"M48 9A37 37 0 1 0 85 46H48Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M55 3V39H92A37 37 0 0 0 55 3Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M48 46L22 72Q49 97 74 72Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M19 40Q21 26 35 21M63 11L68 13\" /></g></g>","금융"],
[31,"송전탑",["송전","전력계통","계통운영"],"<g transform=\"translate(32 32) scale(0.6856) translate(-52.56 -44.94)\" stroke-width=\"3.646\"><g transform=\"rotate(0 50 45)\"><path d=\"M25 84L50 5L75 84M34 56L70 76M66 56L30 76M43 33L62 53M57 33L38 53M16 48V57M84 48V57M28 27V35M72 27V35\" /><path d=\"M24 27L50 16L76 27ZM11 48L50 37L89 48Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M80 8L67 24H78L73 36L94 17H83L90 8Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M14 85H84\" /></g></g>","에너지"],
[32,"번개",["전기","전력","전압"],"<g transform=\"translate(32 32) scale(0.6320) translate(-41.37 -43.72)\" stroke-width=\"3.956\"><g transform=\"rotate(5 50 45)\"><path d=\"M51 5H83L58 36H82L29 87L42 50H18Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M29 44L53 12M45 63L62 45\" /><path d=\"M8 28L-6 21M12 17L7 6\" /></g></g>","에너지"],
[33,"발전소",["발전소","발전실적","화력"],"<g transform=\"translate(32 32) scale(0.6460) translate(-50.23 -43.81)\" stroke-width=\"3.87\"><g transform=\"rotate(-2 50 45)\"><path d=\"M16 59L20 12H34L37 59ZM44 55L47 23H59L63 55Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M19 23H35V32H18Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M6 83V49L33 38V51L62 38V52L93 39V83Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M44 83V63H61V83Z\" fill=\"var(--sheet)\" /><path d=\"M16 64H26M72 64H82\" /><path d=\"M14 77H36\" /><path d=\"M25 6Q39 -2 54 9T80 7\" /></g></g>","에너지"],
[34,"태양광",["태양광","태양전지"],"<g transform=\"translate(32 32) scale(0.6278) translate(-52.50 -41.20)\" stroke-width=\"3.982\"><g transform=\"rotate(-5 50 45)\"><path d=\"M48 65V80M36 82H68\" /><path d=\"M20 25H84L96 68H5Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M40 26L35 68M62 26L66 68M14 46H89\" /><path d=\"M25 31L18 40M32 31L25 40\" /><path d=\"M65 16a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M58 14L52 12M63 3L60 0M93 9L99 4\" /></g></g>","에너지"],
[35,"풍력",["풍력","터빈"],"<g transform=\"translate(32 32) scale(0.6892) translate(-53.04 -42.96)\" stroke-width=\"3.628\"><g transform=\"rotate(2 50 45)\"><path d=\"M44 79L48 37H54L59 79Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M49 39Q30 2 42 2Q48 0 52 36Q88 26 91 37Q92 44 53 42Q25 81 19 65Q19 61 49 39Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M43 40a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M24 34Q26 21 32 18M70 63Q81 56 81 50\" /><path d=\"M16 81Q48 75 87 83\" /></g></g>","에너지"],
[36,"배터리",["ESS","배터리","충전"],"<g transform=\"translate(32 32) scale(0.6083) translate(-49.53 -45.70)\" stroke-width=\"4.11\"><g transform=\"rotate(-9 50 45)\"><path d=\"M83 32H95V57H83Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M13 20h65q8 0 8 8v34q0 8 -8 8h-65q-8 0 -8 -8v-34q0 -8 8 -8Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M16 27h47q4 0 4 4v28q0 4 -4 4h-47q-4 0 -4 -4v-28q0 -4 4 -4Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M53 16L30 49H46L41 74L68 38H52Z\" fill=\"var(--sheet)\" /><path d=\"M18 34H29M18 40H23\" /></g></g>","에너지"],
[37,"수소",["수소","전해조"],"<g transform=\"translate(32 32) scale(0.7081) translate(-47.95 -42.15)\" stroke-width=\"3.531\"><g transform=\"rotate(-8 50 45)\"><path d=\"M32 41L67 21M32 41L68 68\" /><path d=\"M8 42a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M56 21a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M55 69a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M24 31V53M42 31V53M24 42H42\" /><path d=\"M65 17L70 13M63 66L68 62\" /></g></g>","에너지"],
[38,"파형",["주파수","파형","진동"],"<g transform=\"translate(32 32) scale(0.6251) translate(-50.00 -45.00)\" stroke-width=\"3.999\"><g transform=\"rotate(-4 50 45)\"><path d=\"M16 12h68q10 0 10 10v46q0 10 -10 10h-68q-10 0 -10 -10v-46q0 -10 10 -10Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M13 32H86M13 57H86M34 19V70M67 19V70\" /><path d=\"M13 47H25L35 22L48 67L60 34L69 50H86\" /><path d=\"M64 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M21 47a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--m,var(--sheet))\" /></g></g>","에너지"],
[39,"계량기",["계량","검침","전력량"],"<g transform=\"translate(32 32) scale(0.6934) translate(-49.50 -44.96)\" stroke-width=\"3.605\"><g transform=\"rotate(5 50 45)\"><path d=\"M25 6h49q9 0 9 9v60q0 9 -9 9h-49q-9 0 -9 -9v-60q0 -9 9 -9Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M25 36a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M30 36H34M49 17V22M66 36H69M36 23L39 26\" /><path d=\"M44 40L62 23L53 46Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M31 65h36q2 0 2 2v8q0 2 -2 2h-36q-2 0 -2 -2v-8q0 -2 2 -2Z\" fill=\"var(--sheet)\" /><path d=\"M39 65V77M49 65V77M59 65V77\" /></g></g>","에너지"],
[40,"변전기",["변전","변압","배전"],"<g transform=\"translate(32 32) scale(0.6692) translate(-50.35 -44.51)\" stroke-width=\"3.736\"><g transform=\"rotate(-2 50 45)\"><path d=\"M21 38V10M50 38V4M79 38V10M14 17H28M43 12H57M72 17H86M14 24H28M43 19H57M72 24H86\" /><path d=\"M13 34h74q5 0 5 5v32q0 5 -5 5h-74q-5 0 -5 -5v-32q0 -5 5 -5Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M17 44V66M24 44V66M76 44V66M83 44V66M21 76V84M79 76V84\" /><path d=\"M53 38L35 58H49L45 71L65 49H52Z\" fill=\"var(--m,var(--sheet))\" /></g></g>","에너지"],
[41,"서버",["서버","인프라"],"<g transform=\"translate(32 32) scale(0.7012) translate(-49.91 -44.00)\" stroke-width=\"3.565\"><g transform=\"rotate(-5 50 45)\"><path d=\"M19 6h62q5 0 5 5v14q0 5 -5 5h-62q-5 0 -5 -5v-14q0 -5 5 -5Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M19 32h62q5 0 5 5v14q0 5 -5 5h-62q-5 0 -5 -5v-14q0 -5 5 -5Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M19 58h62q5 0 5 5v14q0 5 -5 5h-62q-5 0 -5 -5v-14q0 -5 5 -5Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M24 18H46M24 44H46M24 70H46\" /><path d=\"M69 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /><path d=\"M69 44a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /><path d=\"M69 70a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /><path d=\"M55 18H58M55 44H58M55 70H58\" /></g></g>","IT·보안"],
[42,"데이터베이스",["데이터베이스","SQL","DB"],"<g transform=\"translate(32 32) scale(0.7143) translate(-50.17 -44.49)\" stroke-width=\"3.5\"><g transform=\"rotate(7 50 45)\"><path d=\"M16 18V69C16 89 84 89 84 69V18Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M16 34C16 54 84 54 84 34V51C84 71 16 71 16 51Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M16 18a34 13 0 1 0 68 0a34 13 0 1 0 -68 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 17Q35 10 51 12M24 30V37M24 49V54M24 66V72\" /></g></g>","IT·보안"],
[43,"구름저장",["클라우드","백업"],"<g transform=\"translate(32 32) scale(0.6160) translate(-50.35 -46.05)\" stroke-width=\"4.059\"><g transform=\"rotate(-3 50 45)\"><path d=\"M21 65C-4 62 0 30 23 32C31 2 70 2 75 34C100 29 104 63 82 65Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M43 82V52H29L50 29L72 52H58V82Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M16 39L11 46M34 26Q39 17 49 18\" /></g></g>","IT·보안"],
[44,"코드",["코드","함수","javascript","python"],"<g transform=\"translate(32 32) scale(0.6129) translate(-50.00 -45.00)\" stroke-width=\"4.079\"><g transform=\"rotate(-6 50 45)\"><path d=\"M14 12h72q8 0 8 8v50q0 8 -8 8h-72q-8 0 -8 -8v-50q0 -8 8 -8Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M15 26h70q3 0 3 3v40q0 3 -3 3h-70q-3 0 -3 -3v-40q0 -3 3 -3Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M15 19H16M24 19H25M33 19H34\" /><path d=\"M34 35L18 48L34 62L39 56L29 48L39 41ZM66 35L82 48L66 62L61 56L71 48L61 41Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M55 34L45 64\" /></g></g>","IT·보안"],
[45,"작업",["작업","노트북","개발","PC"],"<path class=\"\" d=\"M11 30C8 4 52-1 52 27c3 28-40 30-41 3Z\" fill=\"var(--m,var(--sheet))\" /><g class=\"blinkInk\"><circle cx=\"24\" cy=\"25\" r=\"6\" fill=\"var(--sheet)\" /><circle cx=\"38\" cy=\"24\" r=\"6.5\" fill=\"var(--sheet)\" /><circle cx=\"26\" cy=\"24\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"40\" cy=\"23\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /></g><path class=\"\" d=\"M26 37q5-6 12-1\" /><path class=\"dropInk\" d=\"M54 14q10 5 6 9-6 2-6-9M8 16q-7 4-4 7 5 2 4-7\" fill=\"var(--b,var(--sheet))\" /><path fill=\"#f9fafb\" d=\"M16 39l25-3 7 6 1 17-31 2Z M41 36v7l7-1M23 46l12-1m-11 6 18-1m-18 5 11-1\" /><path class=\"\" d=\"M12 33Q3 48 18 47\" /><g class=\"writeInk\"><path fill=\"var(--y,var(--sheet))\" d=\"M35 50l2-7 19-17 5 5-20 17Z M37 43l4 5m11-18 5 5\" /><path class=\"\" d=\"M53 37q6 10-6 7\" /></g>","IT·보안"],
[46,"네트워크",["네트워크","연동","인터페이스"],"<g transform=\"translate(32 32) scale(0.6386) translate(-49.10 -46.46)\" stroke-width=\"3.915\"><g transform=\"rotate(-8 50 45)\"><path d=\"M50 18L15 40L30 75L72 75L85 38L50 18V46L30 75M50 46L85 38M50 46L15 40M50 46L72 75\" /><path d=\"M36 46a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M40 15a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M5 39a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M77 38a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"var(--sheet)\" /><path d=\"M19 75a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--sheet)\" /><path d=\"M62 75a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--sheet)\" /></g></g>","IT·보안"],
[47,"자물쇠",["보안","비밀번호","암호"],"<g transform=\"translate(32 32) scale(0.7104) translate(-48.12 -44.94)\" stroke-width=\"3.519\"><g transform=\"rotate(8 50 45)\"><path d=\"M26 40V28C26 -3 74 -3 74 28V40H64V28C64 9 36 9 36 28V40Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M27 35h46q10 0 10 10v27q0 10 -10 10h-46q-10 0 -10 -10v-27q0 -10 10 -10Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M45 59A8 8 0 1 1 55 59L57 70H43Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M24 55V46H36M66 76H75\" /></g></g>","IT·보안"],
[48,"방패",["보호","안전","권한"],"<g transform=\"translate(32 32) scale(0.7080) translate(-47.11 -45.49)\" stroke-width=\"3.531\"><g transform=\"rotate(-7 50 45)\"><path d=\"M50 5Q66 16 86 15Q88 66 50 86Q12 66 14 15Q34 16 50 5Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M50 14L77 23Q77 60 50 76Q23 60 23 23Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M30 43L37 36L46 45L64 27L71 34L46 59Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M36 66L47 75\" /></g></g>","IT·보안"],
[49,"반도체",["AI","인공지능","모델"],"<g transform=\"translate(32 32) scale(0.6657) translate(-49.96 -45.04)\" stroke-width=\"3.755\"><g transform=\"rotate(5 50 45)\"><path d=\"M28 5V85M43 5V85M58 5V85M73 5V85M9 23H91M9 38H91M9 53H91M9 68H91\" /><path d=\"M24 13h52q7 0 7 7v51q0 7 -7 7h-52q-7 0 -7 -7v-51q0 -7 7 -7Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M29 22h42q3 0 3 3v41q0 3 -3 3h-42q-3 0 -3 -3v-41q0 -3 3 -3Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M34 58V34H58V42H67V58Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M40 41H50V51H61\" /></g></g>","IT·보안"],
[50,"당황",["에러","오류","버그","당황"],"<path class=\"\" d=\"M11 30C8 4 52-1 52 27c3 28-40 30-41 3Z\" fill=\"var(--y,var(--sheet))\" /><path class=\"\" d=\"M18 23l10 5-10 2m25-8-9 6 10 1\" /><path fill=\"currentColor\" d=\"M23 39q7-15 17 0l-5-1-3 2-4-2Z\" /><path class=\"\" d=\"M24 49l-2 8-9 1m26-10 4 8h8\" /><path class=\"\" d=\"M12 40Q-1 42 7 20l7-5m-6 7 8-2m36 18q14 3 4-19l-7-5m7 8-7-3M19 8l-6-5 11 2 4-4 5 5 8-4-1 5\" /><path class=\"dropInk\" d=\"M54 14q10 5 6 9-6 2-6-9M8 16q-7 4-4 7 5 2 4-7\" />","IT·보안"],
[51,"화면",["화면","레이아웃","UI"],"<g transform=\"translate(32 32) scale(0.6167) translate(-49.58 -44.65)\" stroke-width=\"4.054\"><g transform=\"rotate(-3 50 45)\"><path d=\"M39 61H61L65 77H75V83H25V77H35Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M12 7h76q7 0 7 7v46q0 7 -7 7h-76q-7 0 -7 -7v-46q0 -7 7 -7Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M15 14h70q3 0 3 3v36q0 3 -3 3h-70q-3 0 -3 -3v-36q0 -3 3 -3Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M44 25L70 37L58 40L65 50L58 54L51 43L44 50Z\" fill=\"var(--sheet)\" /><path d=\"M18 27L27 18M25 30L37 18\" /></g></g>","디지털도구"],
[52,"스마트폰",["스마트폰","휴대폰","갤럭시","모바일"],"<g transform=\"translate(32 32) scale(0.6636) translate(-53.65 -44.51)\" stroke-width=\"3.767\"><g transform=\"rotate(10 50 45)\"><path d=\"M34 4h32q9 0 9 9v63q0 9 -9 9h-32q-9 0 -9 -9v-63q0 -9 9 -9Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M34 11h32q4 0 4 4v56q0 4 -4 4h-32q-4 0 -4 -4v-56q0 -4 4 -4Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M43 15H57M47 80H53\" /><path d=\"M44 33H86V55H61L52 64V55H44Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M53 44H55M64 44H66M75 44H77\" /><path d=\"M35 29L43 21\" /></g></g>","디지털도구"],
[53,"브라우저",["크롬","브라우저","웹사이트"],"<g transform=\"translate(32 32) scale(0.6082) translate(-50.00 -45.00)\" stroke-width=\"4.11\"><g transform=\"rotate(-4 50 45)\"><path d=\"M13 10h74q8 0 8 8v54q0 8 -8 8h-74q-8 0 -8 -8v-54q0 -8 8 -8Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M5 31V18Q5 10 13 10H87Q95 10 95 18V31Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M15 21H16M24 21H25M33 21H34M53 21H84M53 45H82M53 55H73M53 65H80\" /><path d=\"M18 40h23q3 0 3 3v23q0 3 -3 3h-23q-3 0 -3 -3v-23q0 -3 3 -3Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M20 63L28 51L38 63\" /></g></g>","디지털도구"],
[54,"폴더",["폴더","디렉터리"],"<path d=\"M19 49l-5 10h-5m32-10 5 9h6\" class=\"\" fill=\"none\" /><path d=\"M4 15l18-2 8 5 24-5 3 36-49 4Z\" class=\"\" fill=\"var(--o,var(--sheet))\" /><path d=\"M13 32 16 7l32-4 5 31Z\" class=\"\" fill=\"var(--sheet)\" /><path d=\"M22 13l16-2\" class=\"\" fill=\"none\" /><path d=\"M10 26l51-5-5 29-48 3Z\" class=\"\" fill=\"var(--y,var(--sheet))\" /><g transform=\"translate(25 26)\"><g class=\"eyes\"><ellipse rx=\"8\" ry=\"9\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"4.32\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(42 24)\"><g class=\"eyes\"><ellipse rx=\"8\" ry=\"9\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"4.32\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(34 37) rotate(0) scale(0.87)\"><g class=\"laugh\"><path d=\"M-13 -2Q-2 1 13-3C12 16-10 17-13-2Z\" fill=\"currentColor\" stroke-width=\"1.43\" /><path d=\"M-8 0l1 4 5-.3L-2 0M-4 10Q0 5 7 7Q3 12-4 10\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g>","디지털도구"],
[55,"파일",["파일","첨부","다운로드"],"<g transform=\"translate(32 32) scale(0.6632) translate(-49.98 -44.11)\" stroke-width=\"3.769\"><g transform=\"rotate(6 50 45)\"><path d=\"M21 4H60L81 26V84H21Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M60 4V26H81Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M32 37H68M32 49H59M32 61H49\" /><path d=\"M61 56h7q2 0 2 2v17q0 2 -2 2h-7q-2 0 -2 -2v-17q0 -2 2 -2Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M27 13V27M27 72H43\" /></g></g>","디지털도구"],
[56,"기어",["설정","구성 변경","자동화"],"<g transform=\"translate(32 32) scale(0.6475) translate(-48.41 -45.67)\" stroke-width=\"3.861\"><g transform=\"rotate(9 50 45)\"><path d=\"M42 6H58L61 17L70 21L80 16L90 28L83 37L85 46L94 52L88 66L77 65L69 73L69 83L54 86L48 77L38 75L30 82L18 73L21 62L16 54L5 52L6 36L17 33L23 25L21 15L35 10L42 17Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M30 46a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M40 46a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M28 45Q28 30 42 25\" /></g></g>","디지털도구"],
[57,"연결",["API","MCP","플러그인"],"<g transform=\"translate(32 32) scale(0.6406) translate(-50.00 -45.00)\" stroke-width=\"3.903\"><g transform=\"rotate(-6 50 45)\"><path d=\"M7 29H27V20H43V70H27V61H7Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M93 29H73V20H57V70H73V61H93Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M44 35H57M44 55H57\" /><path d=\"M50 16V3M50 74V87\" /><path d=\"M11 36H22M79 55H88\" /></g></g>","디지털도구"],
[58,"검색",["검색","조회","확인해"],"<path d=\"M37 42l7-7 17 17q2 7-6 8Z\" class=\"\" fill=\"var(--l,var(--sheet))\" /><path d=\"M4 26C1-4 49-4 50 24 51 53 5 58 4 26Z\" class=\"\" fill=\"var(--b,var(--sheet))\" /><g transform=\"translate(27 25)\"><g class=\"eyes\"><ellipse rx=\"14\" ry=\"15\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"7.5600000000000005\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><path d=\"M14 13l-4-5m16 1V3m13 10 4-5\" class=\"\" fill=\"none\" />","디지털도구"],
[59,"터미널",["터미널","명령어","shell"],"<g transform=\"translate(32 32) scale(0.6220) translate(-49.97 -44.50)\" stroke-width=\"4.019\"><g transform=\"rotate(-4 50 45)\"><path d=\"M13 11h74q7 0 7 7v53q0 7 -7 7h-74q-7 0 -7 -7v-53q0 -7 7 -7Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M15 26h70q3 0 3 3v40q0 3 -3 3h-70q-3 0 -3 -3v-40q0 -3 3 -3Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M16 19H17M25 19H26M34 19H35\" /><path d=\"M22 40L29 34L45 48L29 63L22 57L34 48Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M51 56h21q2 0 2 2v2q0 2 -2 2h-21q-2 0 -2 -2v-2q0 -2 2 -2Z\" fill=\"var(--sheet)\" /><path d=\"M50 20H83\" /></g></g>","디지털도구"],
[60,"버전",["버전","깃허브","github"],"<g transform=\"translate(32 32) scale(0.6946) translate(-52.88 -44.23)\" stroke-width=\"3.599\"><g transform=\"rotate(2 50 45)\"><path d=\"M28 12V78M28 57Q73 57 73 22\" /><path d=\"M18 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M18 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M18 76a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M58 21a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z\" fill=\"var(--sheet)\" /><path d=\"M66 21L71 26L81 16\" /><path d=\"M40 61Q58 59 64 51\" /></g></g>","디지털도구"],
[61,"자동차",["자동차","차량","M340i","BMW","G21"],"<g transform=\"translate(32 32) scale(0.4626) translate(-90.79 -55.00)\" stroke-width=\"5.404\"><g transform=\"rotate(-4 90 58)\"><path d=\"M34 68L36 45L31 31L43 32Q61 21 99 27Q108 30 122 46Q151 48 152 65L149 73L33 74Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M45 47L49 35Q67 28 96 33L112 47Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M77 32L79 47M82 54H89M41 66H139M51 27L95 23\" /><path d=\"M36 51H46L45 59H35Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M135 54L149 56L151 62L138 61Z\" fill=\"var(--sheet)\" /><path d=\"M74 50L74 66M108 51L110 59M57 44L65 35M64 44L70 37\" /><path d=\"M45 73a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"currentColor\" /><path d=\"M51 73a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"var(--sheet)\" /><path d=\"M112 73a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"currentColor\" /><path d=\"M118 73a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"var(--sheet)\" /></g></g>","자동차"],
[62,"속도계",["가속","제로백","속도","스프린트"],"<g transform=\"translate(32 32) scale(0.6616) translate(-51.04 -46.20)\" stroke-width=\"3.779\"><g transform=\"rotate(-5 50 45)\"><path d=\"M9 70A43 43 0 1 1 91 70Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M18 63A33 33 0 1 1 82 63Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M24 45H31M50 23V29M31 30L35 34M70 30L66 34M76 45H70\" /><path d=\"M43 54L75 32L55 62Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M42 58a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--sheet)\" /><path d=\"M21 76H76\" /></g></g>","자동차"],
[63,"타이어",["타이어","휠"],"<g transform=\"translate(32 32) scale(0.7297) translate(-50.00 -45.00)\" stroke-width=\"3.426\"><g transform=\"rotate(9 50 45)\"><path d=\"M11 45a39 39 0 1 0 78 0a39 39 0 1 0 -78 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M23 45a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M38 45a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M50 33V19M40 51L27 57M60 51L73 57M40 39L29 30M60 39L71 30M50 58V71\" /><path d=\"M33 16L39 10M17 40L23 34M19 63L24 57M63 78L69 72M78 43L85 37\" /></g></g>","자동차"],
[64,"주유기",["주유","고급유","연비","휘발유"],"<g transform=\"translate(32 32) scale(0.6810) translate(-53.13 -47.03)\" stroke-width=\"3.671\"><g transform=\"rotate(-4 50 45)\"><path d=\"M66 41C89 40 64 81 87 73Q95 69 88 31L77 17\" /><path d=\"M78 18L85 14L96 31L88 36Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M22 8h39q6 0 6 6v58q0 6 -6 6h-39q-6 0 -6 -6v-58q0 -6 6 -6Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M26 16h31q3 0 3 3v17q0 3 -3 3h-31q-3 0 -3 -3v-17q0 -3 3 -3Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M9 77H74V84H9Z\" fill=\"var(--sheet)\" /><path d=\"M42 44Q23 68 42 70Q60 67 42 44Z\" fill=\"var(--sheet)\" /><path d=\"M28 23H42M37 62L40 65\" /></g></g>","자동차"],
[65,"정비",["정비","수리","교체","렌치"],"<g transform=\"translate(32 32) scale(0.6532) translate(-52.06 -46.27)\" stroke-width=\"3.828\"><g transform=\"rotate(-3 50 45)\"><path d=\"M61 43C49 22 71 3 84 9L70 24L80 34L96 21C100 40 84 51 70 51L34 83Q23 89 18 77Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M10 15L19 6L34 17L33 26L49 41L42 48L26 32L19 33Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M61 60L69 52L91 73L82 83Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M26 73a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /><path d=\"M67 62L82 76\" /></g></g>","자동차"],
[66,"엔진",["엔진","마력","토크"],"<g transform=\"translate(32 32) scale(0.6248) translate(-50.90 -43.26)\" stroke-width=\"4.001\"><g transform=\"rotate(2 50 45)\"><path d=\"M34 10H64M49 10V24M6 37V65M6 51H19\" /><path d=\"M18 29H29L34 21H66L72 33H81V44H88V31H96V70H87V59H81V76H36L26 65H18Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M51 31L36 53H49L45 68L65 44H52Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M25 37V53M67 69H75\" /></g></g>","자동차"],
[67,"오일",["오일","윤활"],"<g transform=\"translate(32 32) scale(0.6499) translate(-53.64 -47.08)\" stroke-width=\"3.846\"><g transform=\"rotate(-8 50 45)\"><path d=\"M11 34H59L80 21L91 28L66 54V73H11Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M24 34V21H51V34M31 15H45\" /><path d=\"M87 43Q69 67 87 69Q104 67 87 43Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M18 42H45M18 49V65\" /></g></g>","자동차"],
[68,"주차",["주차","차고"],"<g transform=\"translate(32 32) scale(0.7017) translate(-49.69 -45.87)\" stroke-width=\"3.563\"><g transform=\"rotate(-4 50 45)\"><path d=\"M25 7h50q10 0 10 10v47q0 10 -10 10h-50q-10 0 -10 -10v-47q0 -10 10 -10Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M34 63V18H54C83 18 79 51 55 51H46V63ZM46 29V41H54Q69 35 54 29Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M44 75V84M56 75V84M28 85H72\" /><path d=\"M22 34V17H29\" /></g></g>","자동차"],
[69,"도로",["고속도로","경로","주행"],"<g transform=\"translate(32 32) scale(0.6548) translate(-51.94 -45.72)\" stroke-width=\"3.818\"><g transform=\"rotate(3 50 45)\"><path d=\"M11 84Q68 53 36 13H60Q100 51 89 84Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M49 19L53 26M58 35L61 45M62 58L58 75\" /><path d=\"M67 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M8 38H39M73 35H95M17 46H32\" /></g></g>","자동차"],
[70,"레이스",["서킷","랩타임","레이스"],"<g transform=\"translate(32 32) scale(0.6952) translate(-57.35 -46.94)\" stroke-width=\"3.596\"><g transform=\"rotate(-8 50 45)\"><path d=\"M19 84L31 8\" /><path d=\"M30 13Q47 4 64 13T95 12L88 55Q73 63 58 55T24 55Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M30 13L46 9L43 31L27 34ZM61 12L77 16L74 38L58 34ZM43 31L58 34L55 54L40 52ZM74 38L91 34L88 55L71 59Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M24 63L21 81\" /></g></g>","자동차"],
[71,"커피",["커피","카페"],"<g transform=\"translate(32 32) scale(0.5226) translate(-83.44 -53.36)\" stroke-width=\"4.784\"><path d=\"M29 87Q81 80 137 85Q129 99 79 99Q40 99 29 87Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M111 45C151 25 144 80 106 75L106 66C130 69 138 44 111 54Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M42 40Q46 94 86 90Q115 90 116 37Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M42 40C42 26 117 24 116 37C116 50 43 54 42 40Z\" fill=\"var(--sheet)\" /><path d=\"M49 43Q72 29 110 41Q78 52 49 43Z\" fill=\"var(--sheet)\" /><path d=\"M50 53Q54 69 64 75M54 52L56 58M104 93L117 91\" /><path d=\"M69 32C49 16 67 5 76 16C88 -4 108 17 80 29\" /></g>","음악·창작"],
[72,"음표",["음악","노래","곡 추천"],"<g transform=\"translate(32 32) scale(0.6346) translate(-45.66 -42.49)\" stroke-width=\"3.94\"><g transform=\"rotate(8 50 45)\"><path d=\"M29 61V17L85 3V63H75V25L39 34V66Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M8 68a16 11 0 1 0 32 0a16 11 0 1 0 -32 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M55 63a15 11 0 1 0 30 0a15 11 0 1 0 -30 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M35 22L76 12\" /><path d=\"M5 28L4 41M4 29L16 24M4 41L0 43\" /></g></g>","음악·창작"],
[73,"헤드폰",["재생목록","플레이리스트","헤드폰"],"<g transform=\"translate(32 32) scale(0.6802) translate(-51.52 -43.16)\" stroke-width=\"3.675\"><g transform=\"rotate(-6 50 45)\"><path d=\"M12 57C-1 -11 101 -11 88 57H80C88 4 13 4 20 57Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M17 42h6q8 0 8 8v19q0 8 -8 8h-6q-8 0 -8 -8v-19q0 -8 8 -8Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M77 42h6q8 0 8 8v19q0 8 -8 8h-6q-8 0 -8 -8v-19q0 -8 8 -8Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M24 46V73M76 46V73\" /><path d=\"M32 12L43 9\" /><path d=\"M45 50V32L58 28\" /><path d=\"M37 51a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /></g></g>","음악·창작"],
[74,"레코드",["앨범","음반","LP"],"<g transform=\"translate(32 32) scale(0.6625) translate(-49.98 -45.35)\" stroke-width=\"3.773\"><g transform=\"rotate(-4 50 45)\"><path d=\"M7 45a38 38 0 1 0 76 0a38 38 0 1 0 -76 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M27 45a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M34 45a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M43 45a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"currentColor\" /><path d=\"M14 46Q14 19 43 14M20 46Q20 25 41 20M72 48Q71 67 54 71\" /><path d=\"M85 14L95 17L88 47L72 63L65 57L80 41Z\" fill=\"var(--sheet)\" /></g></g>","음악·창작"],
[75,"카메라",["사진","카메라","촬영"],"<g transform=\"translate(32 32) scale(0.6413) translate(-49.27 -46.86)\" stroke-width=\"3.898\"><g transform=\"rotate(6 50 45)\"><path d=\"M8 28H28L34 14H64L71 27H92V77H8Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M27 51a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M34 51a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M40 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--sheet)\" /><path d=\"M74 34h8q2 0 2 2v3q0 2 -2 2h-8q-2 0 -2 -2v-3q0 -2 2 -2Z\" fill=\"var(--sheet)\" /><path d=\"M14 21H22\" /><path d=\"M14 64V71H26M55 62L60 58\" /></g></g>","음악·창작"],
[76,"영상",["영상","유튜브","동영상"],"<g transform=\"translate(32 32) scale(0.6263) translate(-50.00 -45.00)\" stroke-width=\"3.992\"><g transform=\"rotate(-6 50 45)\"><path d=\"M15 12h70q8 0 8 8v50q0 8 -8 8h-70q-8 0 -8 -8v-50q0 -8 8 -8Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M16 25h68q3 0 3 3v34q0 3 -3 3h-68q-3 0 -3 -3v-34q0 -3 3 -3Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M40 32V58L65 44Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M19 18H22M38 18H41M57 18H60M76 18H79M19 71H22M38 71H41M57 71H60M76 71H79\" /></g></g>","음악·창작"],
[77,"책",["학습","공부","독서","책을"],"<g transform=\"translate(32 32) scale(0.5999) translate(-49.69 -45.82)\" stroke-width=\"4.167\"><g transform=\"rotate(3 50 45)\"><path d=\"M4 22H96V80Q72 73 50 82Q23 73 4 80Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M10 13Q34 6 50 19Q69 6 90 13V70Q71 65 50 77Q27 65 10 70Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M50 19V77\" /><path d=\"M66 13L77 11V45L71 40L66 45Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M17 27Q30 24 41 30M17 37Q30 34 41 40M17 47L35 48M59 56L81 51\" /></g></g>","음악·창작"],
[78,"연필",["작성","글쓰기","연필"],"<g transform=\"translate(32 32) scale(0.6484) translate(-100.86 -46.88)\" stroke-width=\"3.856\"><path d=\"M57 84L68 60L124 13Q131 6 139 15Q150 26 140 32L85 79Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M57 84L68 60L85 79Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M57 84L63 73L69 82Z\" fill=\"currentColor\" /><path d=\"M116 20L125 12Q132 6 141 16Q149 25 140 32L133 38Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M109 26L116 20L133 38L126 45Z\" fill=\"var(--sheet)\" /><path d=\"M72 65L113 30M81 74L122 40M114 26L126 39\" /></g>","음악·창작"],
[79,"팔레트",["색상","색감","팔레트","컬러"],"<g transform=\"translate(32 32) scale(0.6554) translate(-50.51 -45.58)\" stroke-width=\"3.814\"><g transform=\"rotate(-8 50 45)\"><path d=\"M50 8C-13 8 -2 90 53 82C79 78 49 57 77 57C109 57 96 9 50 8Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M23 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M46 21a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M68 33a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--sheet)\" /><path d=\"M14 51a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"var(--sheet)\" /><path d=\"M32 65a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--sheet)\" /><path d=\"M69 49Q79 46 84 50\" /></g></g>","음악·창작"],
[80,"붓",["디자인","두들","스케치"],"<g transform=\"translate(32 32) scale(0.6900) translate(-48.81 -42.21)\" stroke-width=\"3.623\"><g transform=\"rotate(-5 50 45)\"><path d=\"M39 49Q83 -5 92 6Q100 14 52 60Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M36 42L56 60L43 70L26 53Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M30 51C4 48 21 73 5 76Q41 91 45 65Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M40 50L49 59M22 74Q30 72 31 62M53 42L84 12\" /></g></g>","음악·창작"],
[81,"해",["맑음","햇빛","햇살"],"<g transform=\"translate(32 32) scale(0.6836) translate(-50.00 -45.12)\" stroke-width=\"3.657\"><g transform=\"rotate(-7 50 45)\"><path d=\"M20 45a29 29 0 1 0 58 0a29 29 0 1 0 -58 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M49 3V9M49 81V87M8 45H14M84 45H92M18 14L23 20M76 71L81 76M19 76L24 70M74 20L80 14\" /><path d=\"M27 43Q28 27 43 23\" /><path d=\"M31 51a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M64 51a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M39 43V45M60 43V45M45 51Q49 56 54 51\" /></g></g>","날씨"],
[82,"달",["야간","심야","밤에"],"<g transform=\"translate(32 32) scale(0.7334) translate(-54.36 -45.10)\" stroke-width=\"3.409\"><g transform=\"rotate(9 50 45)\"><path d=\"M59 5C-3 6 6 93 65 82Q87 78 94 53C55 76 30 27 59 5Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 44Q25 26 42 16M28 51L30 55\" /><g transform=\"translate(76 21) scale(1.3)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--m,var(--sheet))\" /></g><g transform=\"translate(60 41) scale(0.6)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--y,var(--sheet))\" /></g></g></g>","날씨"],
[83,"구름",["흐림","구름","흐린"],"<g transform=\"translate(32 32) scale(0.5943) translate(-51.04 -49.10)\" stroke-width=\"4.207\"><g transform=\"rotate(-3 50 45)\"><path d=\"M17 68C-5 64 0 35 21 35Q29 7 56 23Q82 9 84 43C106 45 101 68 82 68Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M17 68Q7 50 32 52Q45 27 62 54Q87 47 82 68Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M28 35Q36 20 49 29\" /><path d=\"M22 79H57M65 79H74\" /></g></g>","날씨"],
[84,"소나기",["비가","강수","소나기","장마"],"<g transform=\"translate(32 32) scale(0.4783) translate(-81.54 -51.25)\" stroke-width=\"5.227\"><path d=\"M39 59C12 57 26 24 47 33C56 1 101 4 105 28C123 15 138 34 131 42C153 50 135 66 115 61Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M45 60C35 49 54 37 63 45C72 24 103 32 102 49C116 40 129 54 118 61Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M55 32Q61 18 77 18M31 47Q31 39 40 39\" /><path d=\"M46 68q-15 14 -4 16q8 0 4 -16Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M80 77q-15 14 -4 16q8 0 4 -16Z\" fill=\"var(--sheet)\" /><path d=\"M116 69q-15 14 -4 16q8 0 4 -16Z\" fill=\"var(--sheet)\" /><path d=\"M64 66L56 81M97 71L88 92M133 72L128 81M26 69L22 77\" /></g>","날씨"],
[85,"눈송이",["눈이","적설","강설","폭설"],"<g transform=\"translate(32 32) scale(0.7425) translate(-49.50 -45.00)\" stroke-width=\"3.367\"><g transform=\"rotate(8 50 45)\"><path d=\"M45 7H55V35L79 20L85 30L61 45L85 60L79 70L55 55V83H45V55L20 70L14 60L39 45L14 30L20 20L45 35Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M37 11L50 22L63 11M37 79L50 68L63 79M15 39L29 33V18M71 18V33L85 39M15 51L29 57V72M71 72V57L85 51\" /><path d=\"M43 45a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--p,var(--sheet))\" /></g></g>","날씨"],
[86,"바람",["풍속","강풍","바람"],"<g transform=\"translate(32 32) scale(0.5863) translate(-50.88 -44.78)\" stroke-width=\"4.264\"><g transform=\"rotate(-5 50 45)\"><path d=\"M5 31H55C88 30 61 -5 48 14Q45 18 49 21M2 46H83C107 46 97 22 82 30M15 61H54C85 61 66 93 49 79\" /><path d=\"M75 64Q96 59 97 75Q82 90 75 64Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M74 62L91 73M18 38H34\" /></g></g>","날씨"],
[87,"온도계",["기온","온도","영하"],"<g transform=\"translate(32 32) scale(0.6823) translate(-47.35 -46.17)\" stroke-width=\"3.664\"><g transform=\"rotate(10 50 45)\"><path d=\"M39 56V16C39 0 61 0 61 16V56A18 18 0 1 1 39 56Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M46 60V32H54V60A11 11 0 1 1 46 60Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M68 17H80M68 29H75M68 41H80\" /><path d=\"M43 66L45 64\" /><path d=\"M9 40a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--b,var(--sheet))\" /></g></g>","날씨"],
[88,"우산",["우산","우천"],"<g transform=\"translate(32 32) scale(0.6402) translate(-49.05 -44.16)\" stroke-width=\"3.905\"><g transform=\"rotate(9 50 45)\"><path d=\"M50 6V72C50 89 29 86 30 72\" /><path d=\"M5 51Q8 16 50 13Q90 14 95 51Q79 39 66 51Q50 39 34 51Q17 39 5 51Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M34 51Q35 19 50 13Q65 23 66 51Q50 39 34 51Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M15 37L25 26\" /><path d=\"M15 17L11 24M77 5L73 12\" /></g></g>","날씨"],
[89,"안개",["안개","미세먼지"],"<g transform=\"translate(32 32) scale(0.6097) translate(-49.00 -44.50)\" stroke-width=\"4.1\"><g transform=\"rotate(-2 50 45)\"><path d=\"M41 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M14 54C0 39 14 25 28 30Q40 5 59 35Q76 35 75 54Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M7 48H87Q97 53 87 58H7Q-3 53 7 48Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M15 67H56M66 67H95M32 77H80\" /><path d=\"M8 77H23\" /></g></g>","날씨"],
[90,"뇌우",["뇌우","천둥","낙뢰"],"<g transform=\"translate(32 32) scale(0.6286) translate(-50.85 -46.88)\" stroke-width=\"3.978\"><g transform=\"rotate(3 50 45)\"><path d=\"M20 51C-5 49 5 19 25 25Q37 -5 64 17Q84 13 85 29C103 31 97 53 79 51Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M47 35L31 62H47L39 87L74 51H57L66 35Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M22 59L15 73M78 61L71 78\" /><path d=\"M34 24L42 17\" /></g></g>","날씨"],
[91,"집",["자택","집에서","주택"],"<g transform=\"translate(32 32) scale(0.6474) translate(-49.80 -44.12)\" stroke-width=\"3.862\"><g transform=\"rotate(-3 50 45)\"><path d=\"M18 42L50 14L83 42V81H18Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M6 41L50 5L94 41L86 50L50 20L14 50Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M33 81V54H52V81Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M60 50H75V66H60Z\" fill=\"var(--sheet)\" /><path d=\"M46 67H47M7 81H92\" /><path d=\"M67 51V64M61 58H74\" /></g></g>","여행·시간"],
[92,"사무실",["사무실","출근","본사","지사"],"<g transform=\"translate(32 32) scale(0.6486) translate(-49.11 -44.88)\" stroke-width=\"3.854\"><g transform=\"rotate(3 50 45)\"><path d=\"M15 80V15L58 6V80Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M58 32H87V80H58Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 80V62H46V80Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M7 81H95M25 26H30M42 26H47M25 39H30M42 39H47M25 52H30M42 52H47M67 44H77M67 56H77M67 68H77\" /><path d=\"M36 66V78\" /></g></g>","여행·시간"],
[93,"열차",["KTX","기차","열차"],"<g transform=\"translate(32 32) scale(0.6729) translate(-52.02 -47.02)\" stroke-width=\"3.716\"><g transform=\"rotate(-4 50 45)\"><path d=\"M34 67L15 87M66 67L85 87M26 80H74\" /><path d=\"M31 6h38q13 0 13 13v39q0 13 -13 13h-38q-13 0 -13 -13v-39q0 -13 13 -13Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M29 17h42q4 0 4 4v19q0 4 -4 4h-42q-4 0 -4 -4v-19q0 -4 4 -4Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M50 17V44M39 12H61M42 60H58\" /><path d=\"M26 56a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M64 56a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--sheet)\" /><path d=\"M30 28L37 21M34 32L44 22\" /></g></g>","여행·시간"],
[94,"비행기",["항공","비행기","공항"],"<g transform=\"translate(32 32) scale(0.5559) translate(-51.18 -45.44)\" stroke-width=\"4.497\"><g transform=\"rotate(12 50 45)\"><path d=\"M8 64L22 59L53 31L17 21L27 13L70 17Q96 -5 96 11Q95 18 80 28L74 72L63 80L62 43L30 68L26 83L18 85L16 71L4 69Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 13L18 21L32 25L41 14ZM63 66L63 80L74 72L76 58Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M76 15L85 23L90 18L82 10Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M37 57L65 34\" /></g></g>","여행·시간"],
[95,"여행가방",["출장","여행","휴가"],"<g transform=\"translate(32 32) scale(0.6859) translate(-49.51 -45.96)\" stroke-width=\"3.645\"><g transform=\"rotate(7 50 45)\"><path d=\"M35 23V6H65V23M27 78V85M73 78V85\" /><path d=\"M21 19h58q9 0 9 9v42q0 9 -9 9h-58q-9 0 -9 -9v-42q0 -9 9 -9Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M25 19H33V79H25ZM67 19H75V79H67Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M43 42L59 35L65 49L49 56Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M18 29V46M49 44L56 41\" /></g></g>","여행·시간"],
[96,"지도",["지도","위치","거리"],"<g transform=\"translate(32 32) scale(0.6039) translate(-50.00 -45.00)\" stroke-width=\"4.14\"><g transform=\"rotate(-3 50 45)\"><path d=\"M4 22L34 10L65 20L96 8V68L65 80L34 70L4 82Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M34 10L65 20V80L34 70Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M12 65Q27 38 40 54T76 42\" /><path d=\"M76 47Q51 15 76 14Q99 14 76 47Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M71 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--sheet)\" /><path d=\"M12 32L25 25\" /></g></g>","여행·시간"],
[97,"핀",["도착","주소","목적지"],"<g transform=\"translate(32 32) scale(0.7080) translate(-51.82 -44.11)\" stroke-width=\"3.531\"><g transform=\"rotate(-5 50 45)\"><path d=\"M21 78a30 6 0 1 0 60 0a30 6 0 1 0 -60 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M51 77C48 69 19 51 21 31C23 -5 80 -5 81 31Q83 50 51 77Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M37 33a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M28 33Q29 22 38 16\" /></g></g>","여행·시간"],
[98,"시계",["시간","시각","몇 시"],"<g class=\"bells\"><path d=\"M2 15Q4 1 19 4L6 18ZM43 5Q56-2 62 13l-4 3Z\" class=\"\" fill=\"currentColor\" /><path d=\"M25 4l10-1m-4 2 1 6\" class=\"\" fill=\"none\" /></g><path d=\"M21 50l-7 9-8-4m34-4 11 6 6-7M2 30h6M0 37l6-1\" class=\"\" fill=\"none\" /><path d=\"M10 33C8 5 54-1 56 31 58 61 11 65 10 33Z\" class=\"\" fill=\"var(--p,var(--sheet))\" /><path d=\"M31 14l2 8 9-6\" class=\"\" fill=\"none\" /><g transform=\"translate(24 30)\"><g class=\"eyes\"><ellipse rx=\"7\" ry=\"8\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"3.7800000000000002\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(40 29)\"><g class=\"eyes\"><ellipse rx=\"7\" ry=\"8\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"3.7800000000000002\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(33 40) rotate(0) scale(0.82)\"><g class=\"laugh\"><path d=\"M-13 -2Q-2 1 13-3C12 16-10 17-13-2Z\" fill=\"currentColor\" stroke-width=\"1.43\" /><path d=\"M-8 0l1 4 5-.3L-2 0M-4 10Q0 5 7 7Q3 12-4 10\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g>","여행·시간"],
[99,"모래시계",["대기","남은 기간","남은 시간"],"<path d=\"M14 8Q13 23 28 32Q11 43 14 56L51 55Q49 41 36 32Q53 21 50 7Z\" fill=\"var(--sheet)\"/><path d=\"M19 19L44 18 32 30ZM17 54L31 40 47 53Z\" fill=\"var(--y,var(--sheet))\"/><path d=\"M9 8L55 6M10 57L55 55M32 34v2\"/>","여행·시간"],
[100,"알람",["알림","리마인드","예약"],"<g transform=\"translate(32 32) scale(0.4511) translate(-87.88 -49.24)\" stroke-width=\"5.542\"><g transform=\"rotate(14 85 55)\"><path d=\"M78 20C75 3 96 3 92 21Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M73 77Q83 105 97 77Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M45 77C69 57 42 22 84 18C122 16 106 57 126 72Q96 88 45 77Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M54 67Q85 72 118 63L126 72Q101 88 45 77Z\" fill=\"var(--sheet)\" /><path d=\"M66 48Q64 32 80 26M66 54L66 58M77 77L106 73\" /></g><path d=\"M48 20Q33 31 37 50M36 16Q21 29 26 45M134 40Q145 57 134 74M146 39Q156 57 146 68\" /></g>","여행·시간"],
[101,"메일",["메일","이메일","발송"],"<g class=\"bang\"><path d=\"M5 17l-6-4m10-1L4 4m13 4-1-6m32 5 2-7m5 11 7-6m-3 12 6-1\" class=\"\" fill=\"none\" /></g><path d=\"M15 49q3 11-8 11m39-10 7 9 7-2\" class=\"\" fill=\"none\" /><path d=\"M3 23Q31 21 60 18L62 50Q31 54 5 52Z\" class=\"\" fill=\"var(--b,var(--sheet))\" /><path d=\"M4 24l14 11L6 49m54-29L47 33l14 14\" class=\"\" fill=\"none\" /><g transform=\"translate(22 22)\"><g class=\"eyes\"><ellipse rx=\"10\" ry=\"11\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"5.4\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(42 20)\"><g class=\"eyes\"><ellipse rx=\"10\" ry=\"11\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"5.4\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(33 36) rotate(-5) scale(1.07)\"><g class=\"laugh\"><path d=\"M-13 -2Q-2 1 13-3C12 16-10 17-13-2Z\" fill=\"currentColor\" stroke-width=\"1.43\" /><path d=\"M-8 0l1 4 5-.3L-2 0M-4 10Q0 5 7 7Q3 12-4 10\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g><path d=\"M13 38l-2 3m41-6 3 3\" class=\"\" fill=\"none\" />","소통·파일"],
[102,"종이비행기",["전송","보내기","전달"],"<path d=\"M5 27L59 6 42 55 27 40 15 51 17 33Z\" stroke=\"none\" fill=\"var(--b,var(--sheet))\"/><path class=\"\" d=\"M5 27 59 6 42 55 27 40 15 51l2-18L58 7 24 37l-8 14M5 27l12 6m7 4 4 4M1 44l8-5M4 57l5-4m17 4 5-6M33 36q2 5 7 1\" /><circle cx=\"34\" cy=\"32\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"42\" cy=\"29\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" />","소통·파일"],
[103,"전화",["전화","통화","연락"],"<g transform=\"translate(32 32) scale(0.6950) translate(-50.07 -41.15)\" stroke-width=\"3.597\"><g transform=\"rotate(-7 50 45)\"><path d=\"M18 9Q8 15 14 37Q26 72 68 81Q86 83 89 64L68 51L56 62Q36 54 31 34L43 23L30 5Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M19 17L24 14M67 58L80 67\" /><path d=\"M58 27Q69 28 69 40M58 16Q81 16 81 39M59 5Q92 5 92 38\" /></g></g>","소통·파일"],
[104,"채팅",["채팅","대화","메시지"],"<path class=\"\" d=\"M12 12Q45 0 55 18t-5 24q-6 4-13 4L20 57l4-11Q6 44 5 29t7-17ZM19 31q10 14 24-3\" fill=\"var(--m,var(--sheet))\" /><circle cx=\"22\" cy=\"24\" r=\"3\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"39\" cy=\"22\" r=\"3\" fill=\"currentColor\" stroke=\"none\" /><path class=\"popInk\" d=\"M11 12 6 7m12 1-2-6m30 6 4-6m3 11 7-4\" />","소통·파일"],
[105,"클립",["클립","붙이기","첨부물"],"<path d=\"M9 36L31 7 38 9 15 42 16 44 25 47 48 16 54 23 31 55Q3 70 9 36Z\" fill=\"var(--p,var(--sheet))\" stroke=\"none\"/><path class=\"\" d=\"M15 42 38 9C50-5 65 9 54 23L31 55C18 72-5 53 9 36L31 7M20 36l19-25q10-6 9 5L25 47q-8 6-9-3\" />","소통·파일"],
[106,"링크",["링크","URL","바로가기"],"<g transform=\"translate(32 32) scale(0.6906) translate(-50.20 -45.30)\" stroke-width=\"3.62\"><g transform=\"rotate(-8 50 45)\"><path d=\"M44 56C30 48 35 37 43 29L60 13C80 -5 106 23 85 42L69 56L62 49L79 32C87 23 76 13 67 21L51 37Q44 44 51 49Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M56 35C72 44 64 55 57 62L40 78C19 95 -5 68 15 49L31 35L38 42L21 59C13 68 24 78 33 70L49 54Q56 47 49 42Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M62 16L73 11\" /></g></g>","소통·파일"],
[107,"삭제",["삭제","제거","비우기"],"<g transform=\"translate(32 32) scale(0.7113) translate(-53.03 -44.08)\" stroke-width=\"3.515\"><g transform=\"rotate(6 50 45)\"><path d=\"M22 28H78L72 82H28Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M13 15L40 12V5L58 3L59 10L86 7L87 17L14 25Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M36 41L39 69M50 41V69M64 41L61 69\" /><path d=\"M33 76H48\" /></g></g>","소통·파일"],
[108,"복사",["복사","복제"],"<g transform=\"translate(32 32) scale(0.7094) translate(-49.97 -44.50)\" stroke-width=\"3.525\"><g transform=\"rotate(-4 50 45)\"><path d=\"M17 8h44q5 0 5 5v50q0 5 -5 5h-44q-5 0 -5 -5v-50q0 -5 5 -5Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M39 21h44q5 0 5 5v50q0 5 -5 5h-44q-5 0 -5 -5v-50q0 -5 5 -5Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M44 33H77V45H44Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M44 55H75M44 65H63\" /><path d=\"M19 16H42M19 23H28\" /></g></g>","소통·파일"],
[109,"편집",["수정","편집","교정"],"<g transform=\"translate(32 32) scale(0.6631) translate(-52.45 -44.26)\" stroke-width=\"3.77\"><g transform=\"rotate(3 50 45)\"><path d=\"M18 16h51q7 0 7 7v51q0 7 -7 7h-51q-7 0 -7 -7v-51q0 -7 7 -7Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M22 30H49M22 42H39M22 69H60\" /><path d=\"M40 48L78 6L93 19L53 61L34 67Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M71 14L79 5L94 18L86 27Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M40 48L53 61L34 67Z\" fill=\"var(--sheet)\" /><path d=\"M49 48L73 22\" /></g></g>","소통·파일"],
[110,"업로드",["업로드","등록","올리기"],"<g transform=\"translate(32 32) scale(0.6825) translate(-51.13 -43.57)\" stroke-width=\"3.663\"><g transform=\"rotate(-3 50 45)\"><path d=\"M9 52H22V69H78V52H91V81H9Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M40 59V32H21L50 4L79 32H60V59Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M46 51V27M19 75H43\" /></g></g>","소통·파일"],
[111,"재생",["재생","시연","실행"],"<g transform=\"translate(32 32) scale(0.7297) translate(-50.00 -45.00)\" stroke-width=\"3.426\"><g transform=\"rotate(8 50 45)\"><path d=\"M11 45a39 39 0 1 0 78 0a39 39 0 1 0 -78 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M19 45a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M39 23L73 45L39 67Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M23 27Q30 17 41 14M45 34V51\" /></g></g>","실행·단계"],
[112,"일시정지",["중단","멈춤","일시정지"],"<g transform=\"translate(32 32) scale(0.7489) translate(-50.00 -45.00)\" stroke-width=\"3.338\"><g transform=\"rotate(-7 50 45)\"><path d=\"M12 45a38 38 0 1 0 76 0a38 38 0 1 0 -76 0Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M19 45a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M37 26h4q4 0 4 4v30q0 4 -4 4h-4q-4 0 -4 -4v-30q0 -4 4 -4Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M59 26h4q4 0 4 4v30q0 4 -4 4h-4q-4 0 -4 -4v-30q0 -4 4 -4Z\" fill=\"var(--sheet)\" /><path d=\"M62 12Q74 16 80 27\" /></g></g>","실행·단계"],
[113,"새로고침",["새로고침","다시 시도","동기화"],"<g transform=\"translate(32 32) scale(0.6801) translate(-49.50 -45.35)\" stroke-width=\"3.676\"><g transform=\"rotate(7 50 45)\"><path d=\"M13 44Q22 -12 78 16L87 7L90 37L59 34L68 25Q36 6 25 44Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M87 49Q74 103 22 74L12 83L10 53L40 56L31 65Q63 83 75 49Z\" fill=\"var(--b,var(--sheet))\" /><g transform=\"translate(50 45) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--p,var(--sheet))\" /></g></g></g>","실행·단계"],
[114,"압정",["고정","핀 고정"],"<g transform=\"translate(32 32) scale(0.6932) translate(-50.42 -42.28)\" stroke-width=\"3.607\"><g transform=\"rotate(24 50 45)\"><path d=\"M45 52L50 87L56 52Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M30 6H70V17H63L66 42Q82 44 82 55H18Q18 44 34 42L37 17H30Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M37 17H63\" /><path d=\"M43 24L41 39M29 49H51\" /></g></g>","실행·단계"],
[115,"깃발",["착수","시작점","출발"],"<path d=\"M9 60Q12 28 7 6M2 61l16-1\" class=\"\" fill=\"none\" /><path d=\"M4 6q1-6 6-3t-2 7Z\" class=\"\" fill=\"currentColor\" /><g class=\"flap\"><path d=\"M9 13Q23 5 37 13T62 11L55 30 63 45Q52 53 37 46T11 47Z\" class=\"\" fill=\"var(--o,var(--sheet))\" /><g transform=\"translate(24 21)\"><g class=\"eyes\"><ellipse rx=\"8\" ry=\"9\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"4.32\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><path d=\"M37 19l9 5-10 3\" class=\"\" fill=\"none\" /><path d=\"M21 33q12 3 24-1-11 13-24 1Z\" class=\"\" fill=\"currentColor\" /><path d=\"M33 37q9-4 12 2c12 17-8 19-9 5Z\" class=\"\" fill=\"var(--sheet)\" /><path d=\"M39 39l3 6\" class=\"thin\" fill=\"none\" /></g><g class=\"bang\"><path d=\"M34 6l1-6m7 8 5-6m-36 50 5 3\" class=\"\" fill=\"none\" /></g>","실행·단계"],
[116,"로켓",["런칭","출시","배포"],"<g class=\"fire\"><path d=\"M13 42Q5 43 3 54l7-3-6 12 12-7-2 6q13-6 10-15Z\" class=\"\" fill=\"var(--y,var(--sheet))\" /><path d=\"M11 54l6-6\" class=\"thin\" fill=\"none\" /></g><path d=\"M17 34Q3 29 2 45l14-3m12 7-3 13Q42 58 38 45Z\" class=\"\" fill=\"var(--p,var(--sheet))\" /><path d=\"M12 35Q24 6 61 3 59 40 29 51Z\" class=\"\" fill=\"var(--m,var(--sheet))\" /><path d=\"M42 7Q52 4 60 4q-1 9-5 18Z\" class=\"\" fill=\"currentColor\" /><g transform=\"translate(26 21)\"><g class=\"eyes\"><ellipse rx=\"8\" ry=\"9\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"4.32\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(41 25)\"><g class=\"eyes\"><ellipse rx=\"8\" ry=\"9\" stroke-width=\"1.79\" fill=\"var(--sheet)\" /><g class=\"look\"><circle cx=\"1\" cy=\"1\" r=\"4.32\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"0\" cy=\"-.4\" r=\"1.42\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g></g><g transform=\"translate(29 33) rotate(22) scale(0.74)\"><g class=\"laugh\"><path d=\"M-13 -2Q-2 1 13-3C12 16-10 17-13-2Z\" fill=\"currentColor\" stroke-width=\"1.43\" /><path d=\"M-8 0l1 4 5-.3L-2 0M-4 10Q0 5 7 7Q3 12-4 10\" fill=\"var(--sheet)\" stroke=\"none\" /></g></g><path d=\"M12 43l11 10\" class=\"\" fill=\"none\" /><g class=\"bang\"><path d=\"M4 27l7-7M9 13l9-8m29 48 8-9m-1 13 6-6\" class=\"\" fill=\"none\" /></g>","실행·단계"],
[117,"계단",["단계","순서","절차"],"<g transform=\"translate(32 32) scale(0.6097) translate(-48.57 -42.55)\" stroke-width=\"4.101\"><g transform=\"rotate(-2 50 45)\"><path d=\"M6 82V65H28V46H50V28H72V10H94V82Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M7 48L2 41L42 10L30 9L34 1L59 3L55 28L46 29L48 17Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M14 74H84M80 18V30\" /></g></g>","실행·단계"],
[118,"흐름도",["프로세스","흐름도","워크플로"],"<g transform=\"translate(32 32) scale(0.6057) translate(-50.00 -45.01)\" stroke-width=\"4.127\"><g transform=\"rotate(0 50 45)\"><path d=\"M9 8h25q6 0 6 6v10q0 6 -6 6h-25q-6 0 -6 -6v-10q0 -6 6 -6Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M66 8h25q6 0 6 6v10q0 6 -6 6h-25q-6 0 -6 -6v-10q0 -6 6 -6Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M50 41L73 61L50 82L27 61Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M40 19H60M53 13L60 19L53 25M79 30V61H73M27 61H20V30M14 37L20 30L26 37\" /><path d=\"M42 61L48 66L58 55\" /></g></g>","실행·단계"],
[119,"퍼즐",["통합","호환","결합"],"<g transform=\"translate(32 32) scale(0.6475) translate(-54.98 -41.69)\" stroke-width=\"3.861\"><g transform=\"rotate(-8 50 45)\"><path d=\"M15 14H40C29 -4 70 -4 59 14H83V36C105 21 105 65 83 53V78H60C74 54 29 54 40 78H15V54C36 66 36 22 15 36Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M22 23H34M72 59V71H65\" /><g transform=\"translate(54 38) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--b,var(--sheet))\" /></g></g></g>","실행·단계"],
[120,"망원경",["전망","장기","비전"],"<g transform=\"translate(32 32) scale(0.6326) translate(-48.16 -46.26)\" stroke-width=\"3.952\"><g transform=\"rotate(3 50 45)\"><path d=\"M51 47L27 84M51 47L74 84M51 47V79\" /><path d=\"M8 45L69 13L84 40L17 62Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M3 43L13 38L24 61L13 66Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M62 12L75 6L93 41L79 48Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M44 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--sheet)\" /><path d=\"M26 41L55 26\" /></g></g>","실행·단계"],
[121,"나침반",["방향","나침반"],"<g transform=\"translate(32 32) scale(0.6884) translate(-50.61 -43.61)\" stroke-width=\"3.632\"><g transform=\"rotate(-7 50 45)\"><path d=\"M42 10a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M15 50a35 35 0 1 0 70 0a35 35 0 1 0 -70 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M22 50a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M30 69L44 43L70 31L57 57Z\" fill=\"var(--sheet)\" /><path d=\"M30 69L44 43L57 57Z\" fill=\"var(--sheet)\" /><path d=\"M50 25V29M50 71V75M25 50H29M71 50H75\" /></g></g>","분석·성과"],
[122,"표",["엑셀","스프레드시트","표로"],"<g transform=\"translate(32 32) scale(0.6268) translate(-50.00 -45.00)\" stroke-width=\"3.989\"><g transform=\"rotate(3 50 45)\"><path d=\"M12 11h76q6 0 6 6v56q0 6 -6 6h-76q-6 0 -6 -6v-56q0 -6 6 -6Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M6 31V17Q6 11 12 11H88Q94 11 94 17V31Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M6 31H30V79H12Q6 79 6 73Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M6 47H94M6 63H94M30 31V79M62 31V79\" /><path d=\"M15 21H45M69 39H83M37 56H51\" /></g></g>","분석·성과"],
[123,"통계",["통계","평균","분포"],"<g transform=\"translate(32 32) scale(0.6210) translate(-52.16 -46.70)\" stroke-width=\"4.025\"><g transform=\"rotate(-4 50 45)\"><path d=\"M12 75V40H30V75Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M41 75V15H59V75Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M70 75V28H88V75Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M4 76H96\" /><path d=\"M17 47V62M46 23V45M75 36V54\" /><g transform=\"translate(22 21) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--sheet)\" /></g></g></g>","분석·성과"],
[124,"검증",["검증","테스트","시험"],"<g transform=\"translate(32 32) scale(0.7041) translate(-49.86 -43.71)\" stroke-width=\"3.551\"><g transform=\"rotate(7 50 45)\"><path d=\"M18 7h47q5 0 5 5v64q0 5 -5 5h-47q-5 0 -5 -5v-64q0 -5 5 -5Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M22 18H55M22 28H43M22 39H52M22 50H39\" /><path d=\"M44 58a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M51 58L57 52L65 60L79 44L86 50L65 72Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M20 67V74H31\" /></g></g>","분석·성과"],
[125,"필터",["필터","걸러","선별"],"<g transform=\"translate(32 32) scale(0.6646) translate(-47.07 -44.11)\" stroke-width=\"3.761\"><g transform=\"rotate(-6 50 45)\"><path d=\"M7 17H93L59 53V75L41 85V53Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M7 17a43 10 0 1 0 86 0a43 10 0 1 0 -86 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M22 27L44 50M47 58V73\" /><path d=\"M27 16a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M50 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"var(--sheet)\" /><path d=\"M72 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /></g></g>","분석·성과"],
[126,"분석",["분석","진단"],"<g transform=\"translate(32 32) scale(0.6234) translate(-49.22 -44.47)\" stroke-width=\"4.01\"><g transform=\"rotate(4 50 45)\"><path d=\"M10 7h58q5 0 5 5v55q0 5 -5 5h-58q-5 0 -5 -5v-55q0 -5 5 -5Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M15 18H45M15 28H34\" /><path d=\"M17 61V48H26V61ZM33 61V38H42V61Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M68 58L77 51L97 74L89 82Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M40 44a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z\" fill=\"var(--sheet)\" /><path d=\"M46 44a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"var(--sheet)\" /><path d=\"M51 49L59 40L65 46L73 36\" /></g></g>","분석·성과"],
[127,"순위",["순위","랭킹","등수"],"<g transform=\"translate(32 32) scale(0.6273) translate(-51.34 -41.11)\" stroke-width=\"3.985\"><g transform=\"rotate(-3 50 45)\"><path d=\"M6 79V43H35V79Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M35 79V29H66V79Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M66 79V55H95V79Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M45 46L52 41V66M45 66H59M15 56Q17 48 24 54Q28 57 16 67H26M76 62Q87 59 81 66Q88 73 76 72\" /><path d=\"M36 21L30 5L44 12L51 1L58 12L72 5L66 21Z\" fill=\"var(--sheet)\" /></g></g>","분석·성과"],
[128,"메달",["성과","실적","평가점수"],"<g transform=\"translate(32 32) scale(0.6740) translate(-56.11 -42.60)\" stroke-width=\"3.709\"><g transform=\"rotate(9 50 45)\"><path d=\"M11 6H34L61 46L42 58Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M89 6H66L39 46L58 58Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M24 59a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z\" fill=\"var(--m,var(--sheet))\" /><g transform=\"translate(50 59) scale(1.5)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"var(--sheet)\" /></g><path d=\"M21 11L35 31M66 74L71 67\" /></g></g>","분석·성과"],
[129,"체스",["경쟁","경쟁사","전략적"],"<g transform=\"translate(32 32) scale(0.7038) translate(-48.96 -46.68)\" stroke-width=\"3.552\"><g transform=\"rotate(-7 50 45)\"><path d=\"M22 78L30 67H70L78 78V84H22Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M31 67Q47 53 34 36H66Q53 53 69 67Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M30 36L19 14L40 25L50 6L60 25L81 14L70 36Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M30 41H70M32 62H68\" /><path d=\"M32 77H58\" /></g></g>","분석·성과"],
[130,"확성기",["공지","안내문","홍보"],"<g transform=\"translate(32 32) scale(0.4219) translate(-89.62 -55.62)\" stroke-width=\"5.925\"><g transform=\"rotate(-13 80 54)\"><path d=\"M50 60L56 92Q60 97 76 91L66 59Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 42H57V68H26Q15 54 27 42Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M44 41Q79 40 106 19L106 83Q76 65 44 68Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M106 19C125 17 124 84 106 83C87 84 87 19 106 19Z\" fill=\"var(--sheet)\" /><path d=\"M92 42Q119 47 93 61Z\" fill=\"var(--sheet)\" /><path d=\"M51 47Q72 44 84 39M31 46V62M36 46V62M60 76L64 87\" /></g><path d=\"M130 29L148 16L141 31L157 29L133 48L139 34Z\" fill=\"var(--sheet)\" /><path d=\"M130 57L148 61M123 68L134 78\" /></g>","분석·성과"],
[131,"가방",["사업","업무","비즈니스"],"<g transform=\"translate(32 32) scale(0.6365) translate(-49.48 -45.36)\" stroke-width=\"3.928\"><g transform=\"rotate(5 50 45)\"><path d=\"M34 23V9H66V23\" /><path d=\"M15 22h70q8 0 8 8v42q0 8 -8 8h-70q-8 0 -8 -8v-42q0 -8 8 -8Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M7 30Q7 22 15 22H85Q93 22 93 30V49Q52 59 7 49Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M45 45h10q4 0 4 4v9q0 4 -4 4h-10q-4 0 -4 -4v-9q0 -4 4 -4Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M15 31H35M15 70H42\" /></g></g>","사람·생활"],
[132,"인물",["담당","사람","인력"],"<g transform=\"translate(32 32) scale(0.7052) translate(-53.32 -45.81)\" stroke-width=\"3.546\"><g transform=\"rotate(-5 50 45)\"><path d=\"M12 83Q16 52 49 52Q83 51 88 83Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M25 33a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M25 35Q18 5 51 6Q80 4 75 32L64 21Q47 31 25 27Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M41 36V38M59 36V38M45 45Q50 49 55 45\" /><path d=\"M30 27L25 22M22 76L28 67\" /></g></g>","사람·생활"],
[133,"팀",["팀원","협업","팀장"],"<g transform=\"translate(32 32) scale(0.5931) translate(-50.00 -52.00)\" stroke-width=\"4.215\"><g transform=\"rotate(0 50 45)\"><path d=\"M2 72Q3 45 21 45Q40 45 42 72Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M58 72Q63 44 80 45Q97 45 98 72Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M7 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M66 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"var(--sheet)\" /><path d=\"M22 84Q24 56 50 56Q77 56 78 84Z\" fill=\"var(--sheet)\" /><path d=\"M31 41a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z\" fill=\"var(--sheet)\" /><path d=\"M44 39V41M56 39V41M47 48Q50 51 53 48\" /><path d=\"M33 74L37 69\" /></g></g>","사람·생활"],
[134,"급여",["연봉","월급","급여"],"<g transform=\"translate(32 32) scale(0.6159) translate(-51.20 -45.63)\" stroke-width=\"4.059\"><g transform=\"rotate(-6 50 45)\"><path d=\"M6 33H94V80H6Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M17 10H82V65H17Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M31 34a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M36 27L43 42L49 30L55 42L62 27M35 33H63\" /><path d=\"M6 33L50 61L94 33V80H6Z\" fill=\"var(--sheet)\" /><path d=\"M7 79L39 55M93 79L61 55\" /><path d=\"M14 70L28 60\" /></g></g>","사람·생활"],
[135,"서랍",["보관","아카이브","정리"],"<g transform=\"translate(32 32) scale(0.6696) translate(-48.63 -44.31)\" stroke-width=\"3.734\"><g transform=\"rotate(3 50 45)\"><path d=\"M20 6h60q6 0 6 6v62q0 6 -6 6h-60q-6 0 -6 -6v-62q0 -6 6 -6Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M23 12h54q3 0 3 3v19q0 3 -3 3h-54q-3 0 -3 -3v-19q0 -3 3 -3Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M20 44H80L92 61V82H8V61Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M20 44L8 61H92L80 44Z\" fill=\"var(--sheet)\" /><path d=\"M35 23H65M40 70H60\" /><path d=\"M25 51H69\" /></g></g>","사람·생활"],
[136,"선물",["선물","생일","기념일"],"<g transform=\"translate(32 32) scale(0.6896) translate(-48.48 -44.10)\" stroke-width=\"3.625\"><g transform=\"rotate(-6 50 45)\"><path d=\"M15 35H85V81H15Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M12 23h76q3 0 3 3v9q0 3 -3 3h-76q-3 0 -3 -3v-9q0 -3 3 -3Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M43 23C-7 14 34 -12 50 20C70 -11 105 18 57 23V81H43Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M43 23H57M43 38H57\" /><path d=\"M21 45V67M21 74H35\" /></g></g>","사람·생활"],
[137,"달리기",["달리기","운동","러닝"],"<path class=\"\" d=\"M11 30C8 4 52-1 52 27c3 28-40 30-41 3Z\" fill=\"var(--l,var(--sheet))\" /><path class=\"kickInk\" d=\"M25 47Q17 59 9 48l-4 4m31-6q14-6 14 10l7-2\" /><path class=\"\" d=\"M30 15v14l11-5M14 10q-5-9-11 3l7 4Zm29-2q4-9 13 0l-6 6ZM7 23H1m7 6H4m3 7H1m24 2q6 6 13-1m14-6q8 0 8-7\" /><circle cx=\"22\" cy=\"28\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /><circle cx=\"41\" cy=\"28\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\" /><path class=\"dropInk\" d=\"M54 14q10 5 6 9-6 2-6-9M8 16q-7 4-4 7 5 2 4-7\" />","사람·생활"],
[138,"심장",["건강","심박","병원"],"<g transform=\"translate(32 32) scale(0.6565) translate(-50.07 -44.02)\" stroke-width=\"3.808\"><g transform=\"rotate(6 50 45)\"><path d=\"M50 82C-26 34 19 -16 50 22C84 -18 124 38 50 82Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M7 42H32L41 29L51 53L60 39H93V47H65L50 68L40 44L36 50H7Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M18 30Q19 18 31 18\" /></g></g>","사람·생활"],
[139,"식사",["식사","식대","점심","저녁"],"<g transform=\"translate(32 32) scale(0.6107) translate(-49.05 -44.55)\" stroke-width=\"4.093\"><g transform=\"rotate(-3 50 45)\"><path d=\"M19 47a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M28 47a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M4 14V38L10 45V77H16V45L21 38V14L16 29L13 14L9 29Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M88 12Q74 40 86 45V78H94V13Z\" fill=\"var(--sheet)\" /><path d=\"M39 44Q36 31 49 34C62 26 72 49 59 52C55 68 28 57 39 44Z\" fill=\"var(--sheet)\" /><path d=\"M43 46a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"var(--sheet)\" /></g></g>","사람·생활"],
[140,"물컵",["수분","물 마","물컵"],"<g transform=\"translate(32 32) scale(0.7412) translate(-52.53 -45.12)\" stroke-width=\"3.373\"><g transform=\"rotate(5 50 45)\"><path d=\"M18 16L28 78Q50 89 72 78L82 16Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M18 16H82L78 40Q65 34 50 41Q35 48 22 40Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M18 16a32 9 0 1 0 64 0a32 9 0 1 0 -64 0Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M36 57a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--sheet)\" /><path d=\"M56 67a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"var(--sheet)\" /><path d=\"M29 25L34 48M35 64L37 73\" /></g></g>","사람·생활"],
[141,"침대",["수면","잠을","숙면"],"<g transform=\"translate(32 32) scale(0.6244) translate(-50.64 -44.23)\" stroke-width=\"4.004\"><g transform=\"rotate(-2 50 45)\"><path d=\"M6 17H16V48H87V38H95V81H86V69H16V81H6Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M23 30h15q7 0 7 7v4q0 7 -7 7h-15q-7 0 -7 -7v-4q0 -7 7 -7Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M42 26H77Q89 26 89 38V59H42Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M52 27V58\" /><path d=\"M60 34H75\" /><path d=\"M23 14H34L23 23H34M41 6H52L41 16H52\" /></g></g>","일상·기기"],
[142,"산",["등산","산행","산악"],"<g transform=\"translate(32 32) scale(0.6053) translate(-51.00 -41.00)\" stroke-width=\"4.13\"><g transform=\"rotate(0 50 45)\"><path d=\"M4 78L42 9L82 78Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M27 36L42 9L57 36L45 30L37 40Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M46 78L74 30L98 78Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M64 47L74 30L84 49L72 45Z\" fill=\"var(--sheet)\" /><path d=\"M73 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"var(--sheet)\" /><path d=\"M17 70L29 49M59 69L69 55\" /></g></g>","일상·기기"],
[143,"나무",["환경","나무","탄소"],"<g transform=\"translate(32 32) scale(0.6894) translate(-51.76 -44.31)\" stroke-width=\"3.626\"><g transform=\"rotate(-3 50 45)\"><path d=\"M23 60C-1 49 15 25 26 27C31 -2 68 -3 72 23C97 22 102 62 75 62Q46 75 23 60Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M43 82L46 53L31 39L48 48L50 26L54 51L71 39L56 58L57 82Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M24 83H79\" /><path d=\"M34 26Q38 14 49 14\" /></g></g>","일상·기기"],
[144,"새싹",["시작","성장","새싹"],"<g transform=\"translate(32 32) scale(0.6986) translate(-48.58 -45.13)\" stroke-width=\"3.579\"><g transform=\"rotate(-7 50 45)\"><path d=\"M50 50Q13 51 11 17Q51 13 50 50ZM51 43Q47 3 90 9Q90 43 51 43Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M50 74V44L72 23M50 50L26 29\" /><path d=\"M16 82Q24 67 49 69Q76 65 85 82Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M36 75H52\" /></g></g>","일상·기기"],
[145,"키보드",["키보드","스위치","타이핑"],"<g transform=\"translate(32 32) scale(0.5889) translate(-50.38 -41.39)\" stroke-width=\"4.245\"><g transform=\"rotate(-4 50 45)\"><path d=\"M9 24h82q6 0 6 6v41q0 6 -6 6h-82q-6 0 -6 -6v-41q0 -6 6 -6Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M13 31h74q3 0 3 3v31q0 3 -3 3h-74q-3 0 -3 -3v-31q0 -3 3 -3Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M11 43H89M11 55H89M24 32V55M41 32V55M59 32V55M76 32V55\" /><path d=\"M27 55H73V68H27Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M49 23C75 8 32 17 52 3\" /></g></g>","일상·기기"],
[146,"마우스",["마우스","클릭","커서"],"<g transform=\"translate(32 32) scale(0.7242) translate(-52.26 -43.77)\" stroke-width=\"3.452\"><g transform=\"rotate(10 50 45)\"><path d=\"M25 36Q25 13 50 13Q75 13 75 36V58Q75 83 50 83Q25 83 25 58Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M25 43V36C25 5 75 5 75 36V43Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M50 14V43\" /><path d=\"M50 24h0q5 0 5 5v4q0 5 -5 5h-0q-5 0 -5 -5v-4q0 -5 5 -5Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M32 57Q32 72 47 76\" /><path d=\"M50 13Q50 -1 75 2\" /></g></g>","일상·기기"],
[147,"와이파이",["와이파이","wifi","무선"],"<g transform=\"translate(32 32) scale(0.6201) translate(-51.05 -47.68)\" stroke-width=\"4.031\"><g transform=\"rotate(4 50 45)\"><path d=\"M4 30Q50 -9 96 30L87 40Q50 10 13 40Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M19 48Q50 21 81 48L72 58Q50 39 28 58Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M34 65Q50 50 66 65L58 73Q50 66 42 73Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M45 80a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--sheet)\" /></g></g>","일상·기기"],
[148,"저장장치",["NAS","저장장치","디스크"],"<g transform=\"translate(32 32) scale(0.6229) translate(-51.83 -45.90)\" stroke-width=\"4.013\"><g transform=\"rotate(-5 50 45)\"><path d=\"M5 56L18 13H82L95 56V76H5Z\" fill=\"var(--o,var(--sheet))\" /><path d=\"M9 53h82q4 0 4 4v17q0 4 -4 4h-82q-4 0 -4 -4v-17q0 -4 4 -4Z\" fill=\"var(--m,var(--sheet))\" /><path d=\"M15 65H46M25 23H75M22 32H78M20 41H80\" /><path d=\"M75 65a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--y,var(--sheet))\" /><path d=\"M55 65H60\" /></g></g>","일상·기기"],
[149,"가위",["잘라","분리","가위"],"<g transform=\"translate(32 32) scale(0.6527) translate(-48.09 -44.35)\" stroke-width=\"3.831\"><g transform=\"rotate(8 50 45)\"><path d=\"M27 64L83 5Q88 28 39 69Z\" fill=\"var(--l,var(--sheet))\" /><path d=\"M72 65L17 5Q12 27 61 69Z\" fill=\"var(--b,var(--sheet))\" /><path d=\"M11 69a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"var(--p,var(--sheet))\" /><path d=\"M57 69a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"var(--sheet)\" /><path d=\"M19 69a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--sheet)\" /><path d=\"M65 69a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"var(--sheet)\" /><path d=\"M45 42a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"var(--sheet)\" /><path d=\"M24 18L38 34\" /></g></g>","일상·기기"],
[150,"축하",["축하","기쁨","성공"],"<path class=\"\" d=\"M11 30C8 4 52-1 52 27c3 28-40 30-41 3Z\" fill=\"var(--p,var(--sheet))\" /><path fill=\"currentColor\" d=\"M13 22l36-3q-3 18-16 5h-3Q20 39 13 22Z\" /><path class=\"\" d=\"M23 34q10 11 18-3\" /><path d=\"M19 24l3-1m15 0 3-1\" stroke=\"white\" /><path class=\"\" d=\"M11 32Q4 30 5 21m-3 1 3 3 4-4m43 10q7-2 7-11m-4 1 4 3 3-3\" /><path class=\"kickInk\" d=\"M25 47Q17 59 9 48l-4 4m31-6q14-6 14 10l7-2\" /><path class=\"popInk\" d=\"M11 12 6 7m12 1-2-6m30 6 4-6m3 11 7-4\" /><path class=\"popInk\" d=\"M5 36v-7l5-1M59 40v-8l-4 1\" />","일상·기기"],
[151,"토스트",["아침","루틴"],"<path d=\"M23 49l-3 9-8 1m27-10 5 8 8-2\"/><path d=\"M12 49L10 23C-4 16 11 4 28 6Q49 2 56 13Q60 19 51 22L52 48Q35 53 12 49Z\" fill=\"var(--o,var(--sheet))\"/><path d=\"M16 42L15 19Q6 12 27 11Q50 8 46 18L46 42Q36 46 16 42Z\" fill=\"var(--y,var(--sheet))\"/><g class=\"eyes\"><ellipse cx=\"24\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><ellipse cx=\"38\" cy=\"27\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"26\" cy=\"29\" r=\"3.5\"/><circle cx=\"40\" cy=\"28\" r=\"3.5\"/></g></g><path d=\"M24 38Q32 47 41 36\"/><path d=\"M11 29Q5 32 3 24m49 6q5 4 9-5M4 5l4 3m44-4-3 3\"/>","하루와 일"],
[152,"테이크아웃",["커피","한","잔"],"<path d=\"M45 25Q65 16 58 34L45 41\" fill=\"var(--p,var(--sheet))\"/><path d=\"M9 20L51 17Q55 52 38 53L24 54Q10 53 9 20Z\" fill=\"var(--m,var(--sheet))\"/><path d=\"M8 20Q20 12 51 17M5 58Q27 61 58 55\"/><g class=\"eyes\"><ellipse cx=\"24\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><ellipse cx=\"38\" cy=\"27\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"26\" cy=\"29\" r=\"3.5\"/><circle cx=\"40\" cy=\"28\" r=\"3.5\"/></g></g><path d=\"M24 38Q32 47 41 36\"/><g class=\"bang\"><path d=\"M21 12Q14 6 22 2M33 10Q39 7 33 2\"/></g>","하루와 일"],
[153,"모니터",["화면","설계"],"<path d=\"M24 46L21 57L44 56L39 44Z\" fill=\"var(--p,var(--sheet))\"/><path d=\"M5 10L59 8L60 46L4 49Z\" fill=\"var(--b,var(--sheet))\"/><path d=\"M11 16L53 14L54 40L10 43Z\" fill=\"var(--m,var(--sheet))\"/><g class=\"eyes\"><ellipse cx=\"24\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><ellipse cx=\"38\" cy=\"27\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"26\" cy=\"29\" r=\"3.5\"/><circle cx=\"40\" cy=\"28\" r=\"3.5\"/></g></g><path d=\"M27 37l7-1M14 58l37-2M5 2l3 3m44-1 3-3\"/>","하루와 일"],
[154,"충전 중",["배터리","관리"],"<path d=\"M23 49l-3 9-8 1m27-10 5 8 8-2\"/><path d=\"M54 23L61 22L61 37L53 37Z\" fill=\"var(--y,var(--sheet))\"/><path d=\"M4 16L54 13L55 48L5 50Z\" fill=\"var(--m,var(--sheet))\"/><path d=\"M10 21L13 21L14 43L11 43Z\" fill=\"var(--y,var(--sheet))\"/><g class=\"eyes\"><ellipse cx=\"24\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><ellipse cx=\"38\" cy=\"27\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"26\" cy=\"29\" r=\"3.5\"/><circle cx=\"40\" cy=\"28\" r=\"3.5\"/></g></g><path d=\"M24 38Q32 47 41 36\"/><path d=\"M24 2l3 6m8-7-1 6m11-4-5 5\"/>","하루와 일"],
[155,"비구름",["오늘","날씨"],"<path d=\"M12 44C-3 42 1 23 12 23C10 5 32 1 38 13Q53 9 53 24C66 26 62 44 49 44Z\" fill=\"var(--b,var(--sheet))\"/><g class=\"eyes\"><ellipse cx=\"24\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><ellipse cx=\"38\" cy=\"27\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"26\" cy=\"29\" r=\"3.5\"/><circle cx=\"40\" cy=\"28\" r=\"3.5\"/></g></g><path d=\"M26 39Q31 34 38 38M15 50l-4 7m17-6-5 10m18-11-3 6m14-6-4 9\"/>","하루와 일"],
[156,"궤도",["장기","계획"],"<path d=\"M10 32C8 2 49 0 54 27C59 57 14 65 10 32Z\" fill=\"var(--l,var(--sheet))\"/><g class=\"eyes\"><ellipse cx=\"24\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><ellipse cx=\"38\" cy=\"27\" rx=\"6\" ry=\"7\" fill=\"var(--sheet)\"/><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"26\" cy=\"29\" r=\"3.5\"/><circle cx=\"40\" cy=\"28\" r=\"3.5\"/></g></g><path d=\"M26 37q6 4 11-1\"/><path d=\"M11 34C-23 66 79 39 53 24L54 30Q59 35 28 41Q5 45 12 38Z\" fill=\"var(--y,var(--sheet))\"/><path d=\"M4 10l7-1m-4-4 1 8m46 36 7-1m-4-3 1 8\"/>","하루와 일"],
[157,"지우개",["삭제"],"<path fill=\"var(--m,var(--sheet))\" d=\"M14 44L36 8 59 23 38 57 27 57Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M14 44L23 31 45 46 38 57 27 57Z\"/><path fill=\"none\" d=\"M6 57H58M5 46l3 1m-6 4 5 1\"/><g transform=\"translate(31 31)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[158,"자",["길이","측정"],"<path fill=\"var(--y,var(--sheet))\" d=\"M4 43L49 5 61 21 16 59Z\"/><path fill=\"none\" d=\"M11 38l6 7m0-12 4 4m3-10 6 7m0-12 4 5m3-11 6 7m1-13 4 5\"/>","문구와 책상"],
[159,"스테이플러",["제본"],"<path fill=\"var(--b,var(--sheet))\" d=\"M6 24Q5 13 12 12L54 6 58 23 8 35Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M8 32L16 30 17 44 58 42 59 51 7 53Z\"/><path fill=\"none\" d=\"M22 32l31-6M3 11l4 2m-1-9 5 4\"/><g transform=\"translate(33 20)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[160,"테이프",["포장"],"<path fill=\"var(--p,var(--sheet))\" d=\"M6 32A22 22 0 1 1 28 54L6 54Z\"/><path fill=\"var(--sheet)\" d=\"M17 31a11 11 0 1 0 22 0a11 11 0 1 0-22 0\"/><path fill=\"var(--y,var(--sheet))\" d=\"M28 54L51 37 60 44 55 47 55 51 50 50 49 54Z\"/>","문구와 책상"],
[161,"메모지",["기록"],"<path fill=\"var(--y,var(--sheet))\" d=\"M8 12L56 9 54 43 42 55 10 58Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M21 4L43 3 41 15 19 16Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M42 55L41 43 54 43Z\"/><path fill=\"none\" d=\"M18 45l17-1\"/><g transform=\"translate(29 28)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[162,"만년필",["서명"],"<path fill=\"var(--l,var(--sheet))\" d=\"M9 55L15 30 34 17 47 30 33 50Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M32 17L47 3 60 16 46 32Z\"/><path fill=\"none\" d=\"M9 55L25 39m0 0a3 3 0 1 1 5-4a3 3 0 1 1-5 4M6 60h50\"/>","문구와 책상"],
[163,"잉크병",["필기"],"<path fill=\"var(--b,var(--sheet))\" d=\"M19 19L18 28Q6 31 8 55Q29 60 55 55Q59 30 45 27L44 19Z\"/><path fill=\"var(--l,var(--sheet))\" d=\"M16 8L46 6 47 19 16 21Z\"/><path fill=\"none\" d=\"M22 13v4m7-5v4m7-5v4\"/><g transform=\"translate(32 37)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[164,"서류함",["접수"],"<path fill=\"var(--m,var(--sheet))\" d=\"M4 33L15 12 49 10 60 31 58 56 6 57Z\"/><path fill=\"var(--sheet)\" d=\"M13 30L15 6 47 5 50 30Z\"/><path fill=\"none\" d=\"M5 32h16l4 6h14l5-7h16M21 13l18-1m-18 8h12\"/><g transform=\"translate(32 44)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[165,"책갈피",["읽기"],"<path fill=\"var(--p,var(--sheet))\" d=\"M16 6L48 4 51 58 33 45 15 60Z\"/><path fill=\"none\" d=\"M22 11l18-1M6 30l4 2m43-9 6-4\"/><g transform=\"translate(31 24)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[166,"책상등",["야근"],"<path fill=\"var(--y,var(--sheet))\" d=\"M14 26Q12 5 32 9L44 20Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M27 52L53 51 57 58H20Z\"/><path fill=\"none\" d=\"M34 11L51 27 40 51M17 32l-6 6m15-7-1 10m9-13 3 7\"/>","문구와 책상"],
[167,"화이트보드",["강의"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 8L58 7 59 44 6 46Z\"/><path fill=\"none\" d=\"M31 45v12m-14 2 30-2M12 38h39\"/><path fill=\"var(--y,var(--sheet))\" d=\"M40 35h10v4H40Z\"/><g transform=\"translate(32 24)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[168,"도장",["승인"],"<path fill=\"var(--o,var(--sheet))\" d=\"M23 35C28 29 8 5 31 5Q53 4 40 34Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M11 36L51 33 56 49 8 51Z\"/><path fill=\"none\" d=\"M12 55l41-2m-34 6 21-1\"/><g transform=\"translate(32 20)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","문구와 책상"],
[169,"노트북",["코딩"],"<path fill=\"var(--b,var(--sheet))\" d=\"M10 10L54 8 56 43 9 44Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M9 44L56 43 62 54 3 56Z\"/><path fill=\"none\" d=\"M26 50l13-1\"/><g transform=\"translate(32 25)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[170,"버그",["오류"],"<path fill=\"var(--p,var(--sheet))\" d=\"M15 30Q14 13 31 14Q49 13 49 31Q50 56 33 57Q16 58 15 30Z\"/><path fill=\"none\" d=\"M20 16L14 7m28 10 9-11M16 25 6 19m9 15H4m14 10-9 7m39-27 9-5m-8 14h11m-13 11 9 7M32 46v10\"/><g transform=\"translate(32 31)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[171,"로봇",["인공지능"],"<path fill=\"var(--m,var(--sheet))\" d=\"M9 17L53 15 55 49 10 51Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M26 7a5 5 0 1 0 10 0a5 5 0 1 0-10 0\"/><path fill=\"none\" d=\"M31 12v4M9 27H4v12h5m45-14h6v12h-6M20 51v7m24-8v7\"/><g transform=\"translate(32 30)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[172,"프린터",["인쇄"],"<path fill=\"var(--l,var(--sheet))\" d=\"M5 20L58 18 60 47 5 48Z\"/><path fill=\"var(--sheet)\" d=\"M16 19L15 5 48 4 48 18Z\"/><path fill=\"var(--sheet)\" d=\"M14 42L51 41 48 59 16 60Z\"/><path fill=\"none\" d=\"M23 49h18m-18 5h12\"/><g transform=\"translate(32 29)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[173,"라우터",["인터넷"],"<path fill=\"var(--b,var(--sheet))\" d=\"M6 29L57 27 59 53 6 55Z\"/><path fill=\"none\" d=\"M11 28L8 5m43 23 4-23M20 13q12-12 24 0m-19 5q7-7 14 0m-8 4h2\"/><g transform=\"translate(32 40)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[174,"USB",["메모리"],"<path fill=\"var(--m,var(--sheet))\" d=\"M15 22L49 20 50 54Q34 63 16 56Z\"/><path fill=\"var(--sheet)\" d=\"M21 21L20 6 42 4 43 20Z\"/><path fill=\"none\" d=\"M26 11v4m10-5v4\"/><g transform=\"translate(32 39)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[175,"디스켓",["저장"],"<path fill=\"var(--l,var(--sheet))\" d=\"M7 7L48 5 57 14 58 57 7 59Z\"/><path fill=\"var(--sheet)\" d=\"M17 7L18 19 41 18 42 6Z\"/><path fill=\"var(--sheet)\" d=\"M16 58L16 44 49 43 49 57Z\"/><path fill=\"none\" d=\"M35 10v5M22 50h19\"/><g transform=\"translate(32 29)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[176,"게임패드",["게임"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 46Q10 7 23 16L41 15Q55 6 60 47Q57 60 44 42L21 43Q3 61 5 46Z\"/><path fill=\"none\" d=\"M11 31h8m-4-4v8m32-5h1m4-4h1\"/><g transform=\"translate(32 27)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[177,"스피커",["음향"],"<path fill=\"var(--o,var(--sheet))\" d=\"M13 6L51 5 53 58 12 59Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M20 43a12 12 0 1 0 24 0a12 12 0 1 0-24 0\"/><path fill=\"none\" d=\"M28 43a4 4 0 1 0 8 0a4 4 0 1 0-8 0M6 28l-4 5m55-5 5 4\"/><g transform=\"translate(32 19)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[178,"안테나",["위성","통신"],"<path fill=\"var(--m,var(--sheet))\" d=\"M8 15Q0 52 43 45Z\"/><path fill=\"none\" d=\"M27 29L50 8m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M21 46L15 57h28l-9-11M38 3q-6 2-7 9m20 13q8-2 9-9\"/>","기술과 개발"],
[179,"스마트워치",["웨어러블"],"<path fill=\"var(--p,var(--sheet))\" d=\"M21 4L42 3 45 59 20 61Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M13 14Q32 10 50 14L51 48Q32 52 13 49Z\"/><path fill=\"none\" d=\"M52 24h4v9h-4\"/><g transform=\"translate(32 30)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[180,"콘센트",["전원"],"<path fill=\"var(--y,var(--sheet))\" d=\"M8 9L55 7 57 56 9 58Z\"/><path fill=\"var(--sheet)\" d=\"M13 32a19 19 0 1 0 38 0a19 19 0 1 0-38 0\"/><g transform=\"translate(32 30)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기술과 개발"],
[181,"명찰",["신분증"],"<path fill=\"var(--b,var(--sheet))\" d=\"M10 19L54 17 55 56 11 58Z\"/><path fill=\"none\" d=\"M16 4L28 18M48 4L34 17M24 23h15\"/><g transform=\"translate(32 35)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","일과 협업"],
[182,"넥타이",["출근"],"<path fill=\"var(--l,var(--sheet))\" d=\"M20 7L44 5 39 18 26 20Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M26 20L39 18 45 48 33 60 20 50Z\"/><path fill=\"none\" d=\"M25 31l15-6M23 42l19-8M23 51l21-9\"/>","일과 협업"],
[183,"악수",["협상"],"<path fill=\"var(--m,var(--sheet))\" d=\"M2 23L11 13 24 22 13 39Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M61 23L53 12 41 21 51 39Z\"/><path fill=\"none\" d=\"M22 25L31 20 42 22M48 35L35 49 29 50 14 37M38 32L29 27 23 33 28 36 34 33 44 41m-13-2 7 6m-13-2 7 6M30 5v7m-12-5 4 6m20-7-4 6\"/>","일과 협업"],
[184,"칸반",["트렐로"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 9L58 7 59 55 6 56Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M11 16L29 15 29 45 12 46Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M35 15L52 14 52 33 35 34Z\"/><path fill=\"none\" d=\"M16 22h7m17-1h7\"/>","일과 협업"],
[185,"명함",["영업"],"<path fill=\"var(--sheet)\" d=\"M6 15L55 10 60 46 10 53Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M12 20L25 18 27 35 14 36Z\"/><path fill=\"none\" d=\"M17 43l31-4\"/><g transform=\"translate(41 26)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","일과 협업"],
[186,"공장",["생산"],"<path fill=\"var(--m,var(--sheet))\" d=\"M5 55L5 28 21 17 22 29 37 18 39 29 59 18 59 55Z\"/><path fill=\"none\" d=\"M45 25L44 6 53 5 54 20M42 3l-8 1\"/><g transform=\"translate(32 41)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","일과 협업"],
[187,"안전모",["현장"],"<path fill=\"var(--y,var(--sheet))\" d=\"M8 41Q7 10 30 10Q54 6 55 40Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M4 43L60 40 59 49 6 52Z\"/><path fill=\"none\" d=\"M25 21L25 7 37 6 38 20\"/><g transform=\"translate(32 33)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","일과 협업"],
[188,"운반차",["물류"],"<path fill=\"var(--b,var(--sheet))\" d=\"M6 7H15L25 47 59 44\"/><path fill=\"var(--o,var(--sheet))\" d=\"M20 24L46 15 54 38 27 44Z\"/><path fill=\"none\" d=\"M30 21l5 13 6-2-4-13M22 54a5 5 0 1 0 10 0a5 5 0 1 0-10 0m22-1a5 5 0 1 0 10 0a5 5 0 1 0-10 0\"/>","일과 협업"],
[189,"택배",["배송"],"<path fill=\"var(--o,var(--sheet))\" d=\"M6 20L55 18 57 55 8 57Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M6 20L17 8 47 7 55 18Z\"/><path fill=\"none\" d=\"M29 9L26 20v7l5-3 6 2v-7l-2-11\"/><g transform=\"translate(31 37)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","일과 협업"],
[190,"달성률",["진척도"],"<path fill=\"var(--m,var(--sheet))\" d=\"M5 30L57 28 58 45 6 47Z\"/><path fill=\"var(--sheet)\" d=\"M39 29L57 28 58 45 40 46Z\"/><path fill=\"none\" d=\"M13 35v6m8-7v6m9-6v6M36 19l5 5 12-16\"/>","일과 협업"],
[191,"토의",["토론"],"<path fill=\"var(--b,var(--sheet))\" d=\"M4 10L42 7 43 30 19 32 9 40 10 32 5 32Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M25 24L59 22 60 48 54 48 55 57 44 49 26 50Z\"/><path fill=\"none\" d=\"M12 20h14m8 15h17m-17 6h9\"/>","일과 협업"],
[192,"신문",["뉴스"],"<path fill=\"var(--sheet)\" d=\"M13 10L57 8 58 53 14 56Q5 57 5 48V20H13Z\"/><path fill=\"none\" d=\"M13 20v29M20 17l30-2M20 23l19-1\"/><path fill=\"var(--y,var(--sheet))\" d=\"M19 30h8v16h-8Z\"/><g transform=\"translate(39 35)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","일과 협업"],
[193,"버스",["대중교통"],"<path fill=\"var(--y,var(--sheet))\" d=\"M9 13Q9 3 52 8L55 50 9 52Z\"/><path fill=\"var(--sheet)\" d=\"M15 15L48 13 49 34 15 36Z\"/><path fill=\"none\" d=\"M16 43h5m20-1h6M15 52v6h7v-6m20-1v6h7v-6\"/><g transform=\"translate(32 24)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","여행과 이동"],
[194,"자전거",["라이딩"],"<path fill=\"var(--m,var(--sheet))\" d=\"M3 45a12 12 0 1 0 24 0a12 12 0 1 0-24 0\"/><path fill=\"var(--b,var(--sheet))\" d=\"M37 44a12 12 0 1 0 24 0a12 12 0 1 0-24 0\"/><path fill=\"none\" d=\"M15 45L25 25 43 24 31 45 15 45M31 45L22 17H16h12M49 44L41 12h10\"/>","여행과 이동"],
[195,"배",["항해"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 31L59 29 50 50 15 52Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M30 6L11 27 31 26Z\"/><path fill=\"none\" d=\"M32 4v26m5-20 14 14H37ZM6 57q7-5 14 0t14 0t14 0t12 0\"/><g transform=\"translate(31 40)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","여행과 이동"],
[196,"열기구",["하늘"],"<path fill=\"var(--p,var(--sheet))\" d=\"M10 20Q11 3 32 3Q56 3 54 22Q51 34 41 40L23 41Q10 33 10 20Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M23 49L41 48 39 60 25 60Z\"/><path fill=\"none\" d=\"M23 41l4 8m14-9-4 9M30 4l-6 8m9-8 6 7\"/><g transform=\"translate(32 22)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","여행과 이동"],
[197,"여권",["해외"],"<path fill=\"var(--l,var(--sheet))\" d=\"M11 7L50 4 54 55 14 60Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M19 30a14 14 0 1 0 28 0a14 14 0 1 0-28 0\"/><path fill=\"none\" d=\"M24 50l19-2\"/><g transform=\"translate(33 29)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","여행과 이동"],
[198,"텐트",["캠핑"],"<path fill=\"var(--y,var(--sheet))\" d=\"M3 51L29 9 61 49Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M18 50L30 27 44 50Z\"/><path fill=\"none\" d=\"M24 5l7 6 6-8M4 56l55-2M6 42l-3-9m55 5 3-9\"/>","여행과 이동"],
[199,"등대",["바다"],"<path fill=\"var(--sheet)\" d=\"M17 55L24 22 41 21 49 55Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M21 32L43 26 45 36 19 43Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M21 22V12L32 3 44 12 44 21Z\"/><path fill=\"none\" d=\"M7 56l50-2M31 13v7M15 14L3 9m12 10L3 22m46-8 11-5M49 19l12 3\"/>","여행과 이동"],
[200,"카약",["레저"],"<path fill=\"var(--m,var(--sheet))\" d=\"M3 33Q31 19 61 29Q33 53 3 33Z\"/><path fill=\"none\" d=\"M17 10l29 43\"/><path fill=\"var(--y,var(--sheet))\" d=\"M12 5l10 2 2 10-9-3Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M40 45l9 3 4 11-10-4Z\"/>","여행과 이동"],
[201,"케이블카",["관광"],"<path fill=\"var(--o,var(--sheet))\" d=\"M11 29L52 27 56 51Q33 58 10 53Z\"/><path fill=\"none\" d=\"M3 17L61 5M27 13l3 7 6 1 1 7M23 24h20\"/><g transform=\"translate(32 39)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","여행과 이동"],
[202,"신호등",["교통"],"<path fill=\"var(--sheet)\" d=\"M18 4L45 3 46 60 18 61Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M25 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0\"/><path fill=\"var(--y,var(--sheet))\" d=\"M25 32a7 7 0 1 0 14 0a7 7 0 1 0-14 0\"/><path fill=\"var(--m,var(--sheet))\" d=\"M25 50a7 7 0 1 0 14 0a7 7 0 1 0-14 0\"/>","여행과 이동"],
[203,"차키",["자동차","열쇠"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 25Q5 5 22 5Q40 5 38 26L30 34 20 39Q6 36 5 25Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M37 26L60 49 52 59 46 53 46 48 40 48 27 36Z\"/><path fill=\"none\" d=\"M13 18a6 6 0 1 0 12 0a6 6 0 1 0-12 0\"/>","여행과 이동"],
[204,"표지판",["길찾기"],"<path fill=\"var(--m,var(--sheet))\" d=\"M5 10H48L58 19 49 28H5Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M7 41L17 32H57V49H17Z\"/><path fill=\"none\" d=\"M32 4v6m0 18v4m0 17v11M14 19h27m-16 21h24\"/>","여행과 이동"],
[205,"도넛",["간식"],"<path fill=\"var(--o,var(--sheet))\" d=\"M5 32a27 26 0 1 0 54 0a27 26 0 1 0-54 0\"/><path fill=\"var(--p,var(--sheet))\" d=\"M6 29Q13 0 39 7Q58 12 58 34Q53 44 48 32Q39 25 33 36Q27 46 19 32Q10 41 6 29Z\"/><path fill=\"var(--sheet)\" d=\"M22 32a10 9 0 1 0 20 0a10 9 0 1 0-20 0\"/><path fill=\"none\" d=\"M15 20l4 2m6-10 3 4m10 0 4-2m5 9 4 3\"/>","간식과 음료"],
[206,"피자",["배달"],"<path fill=\"var(--y,var(--sheet))\" d=\"M8 18Q33 2 57 20L30 59Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M6 20Q33 6 57 22L61 14Q36-4 3 13Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M18 25a5 5 0 1 0 10 0a5 5 0 1 0-10 0M35 30a4 4 0 1 0 8 0a4 4 0 1 0-8 0\"/><path fill=\"none\" d=\"M26 39l6 4\"/>","간식과 음료"],
[207,"햄버거",["점심"],"<path fill=\"var(--y,var(--sheet))\" d=\"M5 31Q6 5 31 7Q56 4 59 30Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M5 32L17 39 28 32 42 39 59 30 59 42 6 43Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M7 44L57 42Q61 59 9 56Z\"/><g transform=\"translate(32 21)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[208,"우유",["아침"],"<path fill=\"var(--b,var(--sheet))\" d=\"M13 19L22 7 44 6 51 18 52 57 12 58Z\"/><path fill=\"var(--sheet)\" d=\"M13 19L51 18 44 6 22 7Z\"/><path fill=\"none\" d=\"M22 7V3h22v4M19 51l24-1\"/><g transform=\"translate(32 38)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[209,"와인",["건배"],"<path fill=\"var(--sheet)\" d=\"M15 6L48 4 51 25Q51 39 32 40Q12 39 13 25Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M13 23Q21 18 32 23T51 22Q52 39 32 40Q12 39 13 23Z\"/><path fill=\"none\" d=\"M32 40v17m-14 1 29-2\"/>","간식과 음료"],
[210,"아이스크림",["여름"],"<path fill=\"var(--o,var(--sheet))\" d=\"M15 33L33 61 49 32Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M12 27Q13 4 32 4Q52 4 52 26Q58 38 42 36Q40 47 34 36Q2 42 12 27Z\"/><path fill=\"none\" d=\"M25 42l11 10m-8-1 10-10\"/><g transform=\"translate(32 22)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[211,"케이크",["생일"],"<path fill=\"var(--p,var(--sheet))\" d=\"M7 24L55 22 58 55 7 57Z\"/><path fill=\"var(--sheet)\" d=\"M7 24Q32 14 55 22V29Q47 35 41 28Q32 33 24 28Q13 36 7 28Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M29 12Q24 7 32 1Q39 10 33 12Z\"/><path fill=\"none\" d=\"M31 13v8M10 51l45-2\"/><g transform=\"translate(32 39)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[212,"팝콘",["영화"],"<path fill=\"var(--p,var(--sheet))\" d=\"M11 22L53 20 47 59 17 60Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M10 26Q0 14 15 13Q16 1 27 9Q37-4 42 10Q59 5 54 18Q64 24 51 27Z\"/><path fill=\"none\" d=\"M18 31l3 24m24-25-3 24\"/><g transform=\"translate(32 42)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[213,"초콜릿",["디저트"],"<path fill=\"var(--o,var(--sheet))\" d=\"M10 8L47 3 54 54 17 60Z\"/><path fill=\"none\" d=\"M22 7l6 37M35 5l6 39M13 20l35-5M15 32l34-6\"/><path fill=\"var(--l,var(--sheet))\" d=\"M12 28L36 35 53 24 57 56 16 61Z\"/>","간식과 음료"],
[214,"찻주전자",["차"],"<path fill=\"var(--m,var(--sheet))\" d=\"M13 28L10 16 2 15 14 44Q23 60 46 48Q61 27 42 22H21Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M17 22Q30 3 46 22Z\"/><path fill=\"none\" d=\"M29 12V8h6v5m13 13q22-9 8 13l-6 3\"/><g transform=\"translate(33 36)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[215,"라면",["야식"],"<path fill=\"var(--o,var(--sheet))\" d=\"M5 30L59 29Q54 57 31 56Q11 57 5 30Z\"/><path fill=\"none\" d=\"M23 57h17M20 13L56 3M20 16L58 9M22 16q-6 6 0 13m6-15q-6 8 0 15m6-16q-6 7 0 15\"/><g transform=\"translate(32 42)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[216,"달걀",["요리"],"<path fill=\"var(--sheet)\" d=\"M5 27Q5 15 19 15Q29-5 42 13Q65 12 56 34Q69 53 40 52Q29 65 16 49Q-4 46 5 27Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M16 32a16 15 0 1 0 32 0a16 15 0 1 0-32 0\"/><g transform=\"translate(32 31)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","간식과 음료"],
[217,"사과",["과일"],"<path fill=\"var(--p,var(--sheet))\" d=\"M31 17C-9-2 4 66 30 55C58 69 73 1 31 17Z\"/><path fill=\"none\" d=\"M31 18L27 4\"/><path fill=\"var(--m,var(--sheet))\" d=\"M31 13Q34 2 49 5Q43 16 31 13Z\"/><g transform=\"translate(32 34)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과일과 식물"],
[218,"바나나",["과일"],"<path fill=\"var(--y,var(--sheet))\" d=\"M7 42Q46 41 45 6L54 5Q66 53 15 56L6 50Z\"/><path fill=\"none\" d=\"M17 49Q46 44 51 21M44 12l10-1\"/>","과일과 식물"],
[219,"수박",["여름"],"<path fill=\"var(--m,var(--sheet))\" d=\"M4 25Q30 78 60 25Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M9 25Q31 65 55 25Z\"/><path fill=\"none\" d=\"M19 29l2 4m10 0v5m11-8-2 4\"/>","과일과 식물"],
[220,"체리",["과일"],"<path fill=\"var(--p,var(--sheet))\" d=\"M4 44a12 13 0 1 0 24 0a12 13 0 1 0-24 0M33 44a13 12 0 1 0 26 0a13 12 0 1 0-26 0\"/><path fill=\"none\" d=\"M15 36Q33 24 32 6Q43 20 46 37\"/><path fill=\"var(--m,var(--sheet))\" d=\"M33 9Q53 1 58 16Q39 18 33 9Z\"/>","과일과 식물"],
[221,"딸기",["과일"],"<path fill=\"var(--p,var(--sheet))\" d=\"M7 23Q8 8 32 14Q65 10 54 36L35 59Q30 64 12 39Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M32 15L18 4 20 12 9 13 25 20 31 15 42 19 54 11 38 12 43 4Z\"/><path fill=\"none\" d=\"M21 42l2 2m9 5v3m9-10-2 2\"/><g transform=\"translate(32 30)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과일과 식물"],
[222,"당근",["채소"],"<path fill=\"var(--o,var(--sheet))\" d=\"M6 57Q16 4 38 18Q66 38 6 57Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M35 17Q26 0 41 7L45 15Q56-3 58 9L50 20Q68 20 54 29L45 28Z\"/><path fill=\"none\" d=\"M20 24l9 7m-14 4 6 4m8 5 3 3\"/>","과일과 식물"],
[223,"선인장",["화분"],"<path fill=\"var(--m,var(--sheet))\" d=\"M21 40Q2 40 5 20Q13 13 14 29L20 30V15Q30-5 42 12V29Q51 30 50 17Q60 12 58 31Q56 39 42 39Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M15 39L49 38 44 59 20 60Z\"/><path fill=\"none\" d=\"M19 46h27\"/><g transform=\"translate(32 21)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과일과 식물"],
[224,"튤립",["꽃"],"<path fill=\"var(--p,var(--sheet))\" d=\"M14 8L25 17 32 5 39 17 50 8Q53 39 32 37Q13 39 14 8Z\"/><path fill=\"none\" d=\"M32 37V60\"/><path fill=\"var(--m,var(--sheet))\" d=\"M32 55Q34 41 53 40Q45 56 32 55ZM32 58Q14 58 10 42Q26 43 32 58Z\"/>","과일과 식물"],
[225,"버섯",["숲"],"<path fill=\"var(--o,var(--sheet))\" d=\"M21 32L18 56Q32 62 46 55L42 31Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M4 31Q14-4 39 7Q55 12 60 31Q31 37 4 31Z\"/><path fill=\"none\" d=\"M16 24l4-5m10 0 3-5m9 6 4 4\"/><g transform=\"translate(32 43)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과일과 식물"],
[226,"야자수",["휴양"],"<path fill=\"var(--o,var(--sheet))\" d=\"M24 57L32 17 39 17 35 57Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M34 16Q15-5 5 17L24 17Q6 18 9 33L33 19 55 33Q58 20 43 17L60 15Q51-2 34 16Z\"/><path fill=\"none\" d=\"M10 59l44-3M29 34l8 4m-10 5 8 4\"/>","과일과 식물"],
[227,"단풍",["가을"],"<path fill=\"var(--o,var(--sheet))\" d=\"M32 50L11 53 16 44 3 27 18 31 16 14 26 20 32 3 39 21 51 12 47 30 61 26 48 43 53 51Z\"/><path fill=\"none\" d=\"M32 60V24M31 46L18 36M33 44l12-10\"/>","과일과 식물"],
[228,"화분",["반려식물"],"<path fill=\"var(--o,var(--sheet))\" d=\"M12 32L52 31 47 59 18 60Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M31 25Q8 29 7 9Q29 8 31 25ZM32 20Q36 1 56 4Q52 24 32 20Z\"/><path fill=\"none\" d=\"M32 15v17\"/><g transform=\"translate(32 44)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과일과 식물"],
[229,"고양이",["반려동물"],"<path fill=\"var(--y,var(--sheet))\" d=\"M9 23L8 5 23 16Q32 13 41 16L55 4 54 24Q69 57 32 56Q-4 57 9 23Z\"/><path fill=\"none\" d=\"M3 35l14 2M2 44l14-2m32-6 13-3m-13 9 14 1\"/><g transform=\"translate(32 33)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[230,"강아지",["반려견"],"<path fill=\"var(--o,var(--sheet))\" d=\"M10 21Q32-2 54 21L52 45Q32 63 12 46Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M18 15Q1 7 3 34Q14 44 18 15ZM46 15Q64 9 60 36Q49 43 46 15Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M28 41Q32 55 37 40Z\"/><g transform=\"translate(32 30)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[231,"곰",["동물"],"<path fill=\"var(--o,var(--sheet))\" d=\"M9 27Q-4 7 17 5L24 13Q32 10 40 13Q53-4 60 14L54 26Q61 55 32 56Q4 58 9 27Z\"/><path fill=\"none\" d=\"M18 43l3 2m22-2 3-2\"/><g transform=\"translate(32 31)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[232,"토끼",["동물"],"<path fill=\"var(--p,var(--sheet))\" d=\"M15 29Q1 0 18 4Q26 5 29 25H36Q39-4 51 4Q59 13 48 27Q68 59 32 58Q-1 59 15 29Z\"/><path fill=\"none\" d=\"M17 11l5 11m25-11-4 11\"/><g transform=\"translate(32 40)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[233,"물고기",["바다"],"<path fill=\"var(--b,var(--sheet))\" d=\"M4 31Q13 2 45 23L60 12 56 45 44 37Q17 60 4 31Z\"/><path fill=\"none\" d=\"M40 21q-7 10 0 19M9 13l-4-5\"/><g transform=\"translate(25 30)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[234,"고래",["바다"],"<path fill=\"var(--b,var(--sheet))\" d=\"M4 34Q6 16 34 24L48 31Q46 16 54 13L56 22 62 21Q61 35 51 37Q40 59 17 53Q4 49 4 34Z\"/><path fill=\"none\" d=\"M23 17Q19 4 10 9m14 7Q28 1 36 9\"/><g transform=\"translate(25 37)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[235,"문어",["해양"],"<path fill=\"var(--l,var(--sheet))\" d=\"M12 36Q6 7 32 7Q59 7 52 37Q66 48 56 53L46 47Q45 64 32 50Q19 64 17 47Q0 63 6 43Z\"/><g transform=\"translate(32 27)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[236,"거북이",["동물"],"<path fill=\"var(--m,var(--sheet))\" d=\"M6 43Q9 5 39 18Q49 23 49 44Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M48 35Q48 17 60 25Q66 36 48 39Z\"/><path fill=\"none\" d=\"M56 28v2M17 44l-5 10h9l3-10m10 0 4 9h9l-6-9\"/><g transform=\"translate(28 33)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[237,"나비",["봄"],"<path fill=\"var(--p,var(--sheet))\" d=\"M30 28Q0-8 5 25Q7 35 17 35Q-3 61 28 50ZM34 28Q65-6 59 25Q57 35 47 35Q68 60 36 50Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M28 22L36 21 34 54 30 54Z\"/><path fill=\"none\" d=\"M31 22L23 8m10 14 8-15\"/>","동물"],
[238,"벌",["꿀벌"],"<path fill=\"var(--y,var(--sheet))\" d=\"M5 34Q8 9 45 23L61 34 45 46Q7 59 5 34Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M29 18Q20-4 10 8Q8 17 29 18Q39-3 50 9Q52 19 29 18Z\"/><path fill=\"none\" d=\"M36 21v27m8-25v23\"/><g transform=\"translate(24 33)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[239,"펭귄",["겨울"],"<path fill=\"var(--b,var(--sheet))\" d=\"M11 40Q10 4 31 5Q54 3 54 42Q54 57 31 57Q10 57 11 40Z\"/><path fill=\"var(--sheet)\" d=\"M18 44Q17 12 32 17Q47 14 46 44Q34 57 18 44Z\"/><path fill=\"none\" d=\"M24 56l-8 5m24-5 8 4\"/><g transform=\"translate(32 26)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[240,"부엉이",["야간"],"<path fill=\"var(--l,var(--sheet))\" d=\"M12 20L9 5 24 14H39L55 4 52 21Q62 55 31 55Q1 55 12 20Z\"/><path fill=\"none\" d=\"M5 58l54-3M18 39l7 7m21-8-6 8\"/><g transform=\"translate(32 25)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","동물"],
[241,"약",["응급"],"<path fill=\"var(--p,var(--sheet))\" d=\"M10 33L33 9Q51-5 58 16Q62 25 52 32L29 54Q7 65 4 44Z\"/><path fill=\"var(--sheet)\" d=\"M10 33L21 22 42 42 29 54Q7 65 4 44Z\"/><path fill=\"none\" d=\"M32 19l8-7\"/>","건강과 운동"],
[242,"구급함",["응급"],"<path fill=\"var(--m,var(--sheet))\" d=\"M5 17L58 15 59 56 6 57Z\"/><path fill=\"none\" d=\"M22 16V7H42v8\"/><path fill=\"var(--p,var(--sheet))\" d=\"M28 20h8v5h6v6h-6v5h-8v-5h-6v-6h6Z\"/><g transform=\"translate(32 42)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","건강과 운동"],
[243,"치아",["치과"],"<path fill=\"var(--sheet)\" d=\"M9 27Q1 0 31 10Q61 0 55 28L47 55Q40 64 37 44Q31 32 27 46Q21 67 16 52Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M8 14L3 9 8 7 10 2 13 8 18 10 12 13 11 19Z\"/><g transform=\"translate(32 24)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","건강과 운동"],
[244,"안경",["시력"],"<path fill=\"var(--b,var(--sheet))\" d=\"M4 22L27 23Q29 50 10 42Q5 40 4 22Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M37 22L60 20Q60 48 42 42Q35 40 37 22Z\"/><path fill=\"none\" d=\"M27 27q5-5 10 0M5 21l9-11m45 9-8-10M11 33l6-6m27 5 5-5\"/>","건강과 운동"],
[245,"덤벨",["근력"],"<path fill=\"var(--l,var(--sheet))\" d=\"M5 23h54v16H5Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M10 13h9v37h-9ZM45 12h9v38h-9Z\"/><path fill=\"none\" d=\"M3 19v24m58-24v24\"/>","건강과 운동"],
[246,"농구",["농구공"],"<path fill=\"var(--o,var(--sheet))\" d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0-54 0\"/><path fill=\"none\" d=\"M6 32h52M32 5v54M13 13q23 18 0 38M51 13q-23 18 0 38\"/>","건강과 운동"],
[247,"축구",["축구공"],"<path fill=\"var(--sheet)\" d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0-54 0\"/><path fill=\"var(--m,var(--sheet))\" d=\"M20 28L32 19 44 28 40 42 24 42Z\"/><path fill=\"none\" d=\"M32 6v13M7 23l13 5m24 0 13-5M24 42l-8 11m24-11 8 11\"/>","건강과 운동"],
[248,"야구",["야구공"],"<path fill=\"var(--sheet)\" d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0-54 0\"/><path fill=\"var(--p,var(--sheet))\" d=\"M10 18Q37 31 12 49L17 54Q45 31 15 11ZM51 13Q27 31 51 51L55 45Q37 31 55 19Z\"/>","건강과 운동"],
[249,"탁구",["라켓"],"<path fill=\"var(--p,var(--sheet))\" d=\"M17 8Q40-3 47 24Q51 43 27 48Q7 47 5 26Q5 14 17 8Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M28 42L40 35 57 54 46 61Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M47 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0\"/>","건강과 운동"],
[250,"운동화",["산책"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 45L11 16Q21 28 30 18L44 34Q62 35 60 49Z\"/><path fill=\"var(--sheet)\" d=\"M5 45L60 49V55L4 52Z\"/><path fill=\"none\" d=\"M31 24l-7 6m12-1-7 6m12-2-6 7\"/>","건강과 운동"],
[251,"요가매트",["스트레칭"],"<path fill=\"var(--l,var(--sheet))\" d=\"M5 20Q16 4 25 20L58 45 47 57 7 34Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M36 48a12 12 0 1 0 24 0a12 12 0 1 0-24 0\"/><path fill=\"none\" d=\"M50 54q-13-6-1-11l4 6-5 1\"/>","건강과 운동"],
[252,"줄넘기",["유산소"],"<path fill=\"var(--m,var(--sheet))\" d=\"M5 8L12 6 19 27 12 29Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M59 8L52 6 45 27 52 29Z\"/><path fill=\"none\" d=\"M16 29Q14 60 32 58Q51 59 49 29\"/>","건강과 운동"],
[253,"소파",["휴식"],"<path fill=\"var(--m,var(--sheet))\" d=\"M10 37V17Q32 7 54 15V40L49 48H15Z\"/><path fill=\"var(--o,var(--sheet))\" d=\"M5 33H15V41L49 40V31H59V52L5 54Z\"/><path fill=\"none\" d=\"M12 54v5m39-6v5\"/><g transform=\"translate(32 26)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[254,"의자",["가구"],"<path fill=\"var(--b,var(--sheet))\" d=\"M13 9L49 6 47 32 15 33Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M9 37L53 35 56 43 7 45Z\"/><path fill=\"none\" d=\"M15 44l-3 14m35-14 4 13\"/><g transform=\"translate(31 20)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[255,"냉장고",["가전"],"<path fill=\"var(--b,var(--sheet))\" d=\"M12 5L51 4 52 58 13 60Z\"/><path fill=\"none\" d=\"M13 23l37-1M19 12v6m1 12v9m18-29 6 4\"/><g transform=\"translate(32 38)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[256,"세탁기",["가전"],"<path fill=\"var(--sheet)\" d=\"M10 5L53 4 54 59 10 60Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M15 37a17 17 0 1 0 34 0a17 17 0 1 0-34 0\"/><path fill=\"none\" d=\"M10 15h42M16 10h11m14 0h1m4 0h1\"/><g transform=\"translate(32 36)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[257,"비누",["세면"],"<path fill=\"var(--p,var(--sheet))\" d=\"M8 29Q9 22 43 19Q60 19 57 44Q56 56 15 55Q4 54 8 29Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M10 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0M29 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0\"/><g transform=\"translate(31 36)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[258,"청소기",["청소"],"<path fill=\"var(--l,var(--sheet))\" d=\"M21 45Q23 24 42 26Q61 25 59 48L21 51Z\"/><path fill=\"none\" d=\"M23 37Q15 0 8 14L10 51M18 56H3L6 51H15ZM27 55h5m16 0h5\"/><g transform=\"translate(38 42)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[259,"세제",["세탁"],"<path fill=\"var(--m,var(--sheet))\" d=\"M15 57L13 27 26 16H39L52 27 50 58Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M24 6L41 5 41 16H24Z\"/><path fill=\"none\" d=\"M22 29l20-1\"/><g transform=\"translate(32 42)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[260,"프라이팬",["요리"],"<path fill=\"var(--o,var(--sheet))\" d=\"M4 36a20 20 0 1 0 40 0a20 20 0 1 0-40 0\"/><path fill=\"var(--m,var(--sheet))\" d=\"M37 21L54 4 61 10 43 28Z\"/><g transform=\"translate(24 36)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[261,"국자",["주방"],"<path fill=\"var(--b,var(--sheet))\" d=\"M4 38Q12 28 34 36Q39 57 18 57Q6 56 4 38Z\"/><path fill=\"none\" d=\"M5 39q16 8 29-3\"/><path fill=\"var(--o,var(--sheet))\" d=\"M29 35L51 4 59 10 35 39Z\"/>","집과 생활"],
[262,"옷걸이",["옷장"],"<path fill=\"var(--l,var(--sheet))\" d=\"M4 46L31 24 60 44 59 49 4 51Z\"/><path fill=\"none\" d=\"M24 15Q21 4 32 5Q47 8 32 20L31 24M15 44l33-2\"/>","집과 생활"],
[263,"티셔츠",["의류"],"<path fill=\"var(--m,var(--sheet))\" d=\"M3 21L21 6Q32 20 43 6L61 19 53 30 47 27 49 57 15 59 16 28 9 32Z\"/><path fill=\"none\" d=\"M22 51l20-1\"/><g transform=\"translate(32 31)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","집과 생활"],
[264,"양말",["의류"],"<path fill=\"var(--p,var(--sheet))\" d=\"M18 7L44 5 46 34Q68 44 53 55Q38 63 16 44Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M18 7L44 5 44 15 17 17Z\"/><path fill=\"none\" d=\"M46 37q-13 4-9 19M18 32q11 2 9 17\"/>","집과 생활"],
[265,"기타",["악기"],"<path fill=\"var(--o,var(--sheet))\" d=\"M11 32Q8 21 24 19L42 40Q41 51 33 49Q27 64 10 57Q-3 41 11 32Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M22 35L49 4 59 13 30 41Z\"/><path fill=\"none\" d=\"M13 42l10 9M41 11l4-4m8 13 6-5\"/>","예술과 공연"],
[266,"피아노",["건반"],"<path fill=\"var(--sheet)\" d=\"M5 14L59 12 60 50 5 52Z\"/><path fill=\"none\" d=\"M15 15v36m11-36v36m11-37v36m11-36v36\"/><path fill=\"var(--l,var(--sheet))\" d=\"M12 14h6v19h-6ZM23 14h6v19h-6ZM45 14h6v19h-6Z\"/>","예술과 공연"],
[267,"드럼",["리듬"],"<path fill=\"var(--p,var(--sheet))\" d=\"M8 22L56 20 54 50Q30 61 9 51Z\"/><path fill=\"var(--sheet)\" d=\"M8 22Q24 7 56 20Q36 33 8 22Z\"/><path fill=\"none\" d=\"M15 5l20 16M51 4L31 19M15 30l1 18m33-19-1 18\"/><g transform=\"translate(32 39)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","예술과 공연"],
[268,"카세트",["녹음"],"<path fill=\"var(--l,var(--sheet))\" d=\"M5 12L58 10 60 51 4 53Z\"/><path fill=\"var(--sheet)\" d=\"M11 18L52 17 51 35 12 36Z\"/><path fill=\"none\" d=\"M17 27a5 5 0 1 0 10 0a5 5 0 1 0-10 0M37 26a5 5 0 1 0 10 0a5 5 0 1 0-10 0\"/><path fill=\"var(--m,var(--sheet))\" d=\"M16 52L20 42 44 41 48 51Z\"/>","예술과 공연"],
[269,"영화판",["촬영"],"<path fill=\"var(--m,var(--sheet))\" d=\"M7 24L57 23 58 56 8 58Z\"/><path fill=\"var(--sheet)\" d=\"M7 24L4 14 54 4 57 14Z\"/><path fill=\"none\" d=\"M15 13l6 7m7-10 6 8m7-11 6 7M14 50l37-1\"/><g transform=\"translate(32 37)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","예술과 공연"],
[270,"영사기",["영화"],"<path fill=\"var(--y,var(--sheet))\" d=\"M4 27L43 26 44 55 5 56Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M6 16a10 10 0 1 0 20 0a10 10 0 1 0-20 0M27 15a10 10 0 1 0 20 0a10 10 0 1 0-20 0\"/><path fill=\"var(--b,var(--sheet))\" d=\"M44 36L59 28 60 52 44 46Z\"/><g transform=\"translate(24 40)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","예술과 공연"],
[271,"사진액자",["사진"],"<path fill=\"var(--o,var(--sheet))\" d=\"M7 8L55 5 58 55 5 58Z\"/><path fill=\"var(--sheet)\" d=\"M14 15L48 12 51 49 12 51Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M13 43L25 27 33 39 44 31 50 48 13 50Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M34 22a5 5 0 1 0 10 0a5 5 0 1 0-10 0\"/>","예술과 공연"],
[272,"크레용",["그림"],"<path fill=\"var(--p,var(--sheet))\" d=\"M5 57L12 36 43 5 58 19 26 52Z\"/><path fill=\"var(--l,var(--sheet))\" d=\"M17 31L36 12 51 26 32 45Z\"/><path fill=\"none\" d=\"M12 36l14 16m9-17-7-7M35 57l24-3\"/>","예술과 공연"],
[273,"풍선",["파티"],"<path fill=\"var(--p,var(--sheet))\" d=\"M11 21Q10 4 31 4Q54 3 52 22Q51 39 32 44Q12 38 11 21Z\"/><path fill=\"none\" d=\"M31 44l-4 5h9l-4-5m0 6q8 6-1 11\"/><g transform=\"translate(31 23)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","예술과 공연"],
[274,"폭죽",["축제"],"<path fill=\"var(--y,var(--sheet))\" d=\"M6 58L16 18 46 46Z\"/><path fill=\"var(--p,var(--sheet))\" d=\"M13 32L32 51 24 54 11 41Z\"/><path fill=\"none\" d=\"M27 23Q25 5 39 4M36 30Q47 13 59 21M42 38l16-4m-11-27 3 5m5 33 4 5M9 9l5 4\"/>","예술과 공연"],
[275,"왕관",["우승"],"<path fill=\"var(--y,var(--sheet))\" d=\"M6 15L21 26 32 6 43 26 59 12 53 52 11 54Z\"/><path fill=\"none\" d=\"M12 47l41-2\"/><g transform=\"translate(32 36)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","예술과 공연"],
[276,"입장권",["공연"],"<path fill=\"var(--p,var(--sheet))\" d=\"M4 17L55 9 57 20Q46 27 59 33L61 44 10 54 8 43Q19 35 6 29Z\"/><path fill=\"none\" d=\"M40 14l1 5m1 6 1 6m1 6 1 6M16 25l17-3m-15 12 11-2\"/>","예술과 공연"],
[277,"지구",["세계"],"<path fill=\"var(--b,var(--sheet))\" d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0-54 0\"/><path fill=\"var(--m,var(--sheet))\" d=\"M9 20L20 9 35 6 28 17 34 22 21 29 23 38 12 31ZM26 35L40 39 31 53 27 43 20 39ZM43 16L49 12 57 24 44 30 39 23Z\"/>","과학과 우주"],
[278,"별똥별",["유성"],"<path fill=\"var(--y,var(--sheet))\" d=\"M6 38L18 36 23 24 29 36 43 38 32 46 35 59 23 52 11 59 14 46Z\"/><path fill=\"none\" d=\"M7 30L34 5M34 29L59 5M45 32L59 18\"/>","과학과 우주"],
[279,"외계인",["우주"],"<path fill=\"var(--m,var(--sheet))\" d=\"M6 25C3-4 60-3 58 25Q57 43 32 58Q8 46 6 25Z\"/><path fill=\"none\" d=\"M32 45l3 2m-17-4 6 4\"/><g transform=\"translate(32 27)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과학과 우주"],
[280,"우주선",["비행"],"<path fill=\"var(--b,var(--sheet))\" d=\"M13 35Q13 7 32 8Q51 8 51 34Z\"/><path fill=\"var(--l,var(--sheet))\" d=\"M4 36Q32 29 60 36Q52 51 13 45Z\"/><path fill=\"none\" d=\"M18 40h1m12 0h1m13-1h1M21 50l-6 7m17-7v10m10-10 6 7\"/><g transform=\"translate(32 24)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과학과 우주"],
[281,"현미경",["연구"],"<path fill=\"var(--b,var(--sheet))\" d=\"M16 5L39 14 29 36 7 26Z\"/><path fill=\"none\" d=\"M36 21Q66 38 38 53M9 42h24M21 33l-3 6\"/><path fill=\"var(--m,var(--sheet))\" d=\"M13 52L48 51 55 59H9Z\"/>","과학과 우주"],
[282,"시험관",["실험"],"<path fill=\"var(--sheet)\" d=\"M23 5L48 13 31 52Q26 63 15 56Q6 51 12 40Z\"/><path fill=\"var(--m,var(--sheet))\" d=\"M16 29Q25 35 39 31L30 52Q24 62 15 55Q8 50 12 41Z\"/><path fill=\"none\" d=\"M20 4L51 14M22 43h1m5-5h1\"/>","과학과 우주"],
[283,"플라스크",["화학"],"<path fill=\"var(--sheet)\" d=\"M24 5H40L39 23 58 52Q59 59 51 59L11 60Q4 60 6 51L25 23Z\"/><path fill=\"var(--l,var(--sheet))\" d=\"M18 35Q32 30 46 35L58 53Q59 59 51 59L11 60Q4 60 6 51Z\"/><path fill=\"none\" d=\"M20 5h24M30 15v4\"/><g transform=\"translate(32 43)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과학과 우주"],
[284,"자석",["자기장"],"<path fill=\"var(--p,var(--sheet))\" d=\"M7 9L22 8 23 35Q32 51 42 35V8L57 7V36Q33 78 8 39Z\"/><path fill=\"none\" d=\"M8 20h14m21 0h14M29 4l4 8 4-6\"/>","과학과 우주"],
[285,"원자",["물리"],"<path fill=\"var(--b,var(--sheet))\" d=\"M7 30a25 10 0 1 0 50 0a25 10 0 1 0-50 0\"/><path fill=\"none\" d=\"M15 10C28-7 64 50 49 54C34 61 4 17 15 10ZM49 10C34-6 1 53 15 54C35 60 62 15 49 10Z\"/><path fill=\"var(--y,var(--sheet))\" d=\"M27 30a5 5 0 1 0 10 0a5 5 0 1 0-10 0\"/>","과학과 우주"],
[286,"인공위성",["GPS"],"<path fill=\"var(--m,var(--sheet))\" d=\"M20 22L38 16 45 39 27 46Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M2 26L16 21 22 42 8 46ZM42 16L56 11 62 30 48 35Z\"/><path fill=\"none\" d=\"M25 14l-4-9m7 26 7-2m1 14 4 10M26 52q11 17 24-5\"/>","과학과 우주"],
[287,"망치",["도구"],"<path fill=\"var(--o,var(--sheet))\" d=\"M7 53L32 20 43 28 17 60Z\"/><path fill=\"var(--b,var(--sheet))\" d=\"M14 17L25 4 55 22 59 38 43 34Z\"/><path fill=\"none\" d=\"M12 8L6 3m1 14H2\"/>","과학과 우주"],
[288,"플러그",["전기"],"<path fill=\"var(--y,var(--sheet))\" d=\"M12 19L52 18 51 39Q32 58 13 40Z\"/><path fill=\"none\" d=\"M21 19L20 4m22 14V4M32 49v10h19\"/><g transform=\"translate(32 36)\"><g class=\"look\" fill=\"currentColor\" stroke=\"none\"><circle cx=\"-7\" cy=\"0\" r=\"2.3\"/><circle cx=\"7\" cy=\"-1\" r=\"2.3\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","과학과 우주"],
[289,"기쁨",["신남"],"<path fill=\"var(--y,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"none\" d=\"M8 13L3 7m53 5 5-6M14 36l2 2m30-2 3-3\"/><g transform=\"translate(31 29)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기분과 하루"],
[290,"졸림",["피곤"],"<path fill=\"var(--l,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"none\" d=\"M15 27q6 7 12 0m10 0q6 6 12-1M26 42q6-7 12 0\"/><path fill=\"var(--b,var(--sheet))\" d=\"M43 31q9 14 0 14q-7 0 0-14Z\"/><path fill=\"none\" d=\"M46 4h12l-9 11h12\"/>","기분과 하루"],
[291,"분노",["화남"],"<path fill=\"var(--p,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"none\" d=\"M14 21l13 7m10 0 12-8M21 32h2m17 0h2M21 45q11-13 22 0M46 9l4 4 4-5m-8 11 5-3 4 4\"/>","기분과 하루"],
[292,"눈물",["슬픔"],"<path fill=\"var(--b,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"none\" d=\"M15 23l10-5m14 0 10 5M16 29h10m12 0h10M26 45q6-8 12 0\"/><path fill=\"var(--sheet)\" d=\"M20 30Q7 46 20 45Q29 44 20 30ZM44 30Q31 46 44 45Q53 44 44 30Z\"/>","기분과 하루"],
[293,"사랑",["호감"],"<path fill=\"var(--p,var(--sheet))\" d=\"M7 32a25 25 0 1 0 50 0a25 25 0 1 0-50 0\"/><path fill=\"var(--sheet)\" d=\"M21 36Q5 18 21 23Q37 17 21 36ZM43 36Q27 18 43 23Q59 17 43 36Z\"/><path fill=\"none\" d=\"M24 41q9 8 16-1\"/>","기분과 하루"],
[294,"고민",["생각"],"<path fill=\"var(--y,var(--sheet))\" d=\"M5 35a24 24 0 1 0 48 0a24 24 0 1 0-48 0\"/><path fill=\"none\" d=\"M16 29h2m14-2h2m-16 15 12-4M35 17Q28 6 42 4Q59 4 50 14L44 19v4m0 5v1\"/>","기분과 하루"],
[295,"비밀",["조용"],"<path fill=\"var(--m,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"var(--sheet)\" d=\"M28 59L27 35Q31 27 35 34L36 47Q54 46 45 60Z\"/><g transform=\"translate(31 27)\"><path d=\"M-10 1l6-2-6-3M10 0L4-2l6-3\"/><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기분과 하루"],
[296,"여유",["선글라스"],"<path fill=\"var(--y,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"var(--b,var(--sheet))\" d=\"M8 23L28 24Q30 42 12 36ZM36 24L56 22 52 36Q35 41 36 24Z\"/><path fill=\"none\" d=\"M28 26h8m-10 18q9 4 16-3M13 31l4-5m24 5 4-5\"/>","기분과 하루"],
[297,"집중",["몰입"],"<path fill=\"var(--m,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"var(--sheet)\" d=\"M10 28a10 10 0 1 0 20 0a10 10 0 1 0-20 0M34 28a10 10 0 1 0 20 0a10 10 0 1 0-20 0\"/><path fill=\"none\" d=\"M18 28h3m21 0h3M26 45h12M3 9l7 5m44 0 7-5\"/>","기분과 하루"],
[298,"아픔",["감기"],"<path fill=\"var(--o,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"none\" d=\"M16 21l9 8m-9 0 9-8m13 0 9 8m-9 0 9-8M19 43q11-9 22 0\"/><path fill=\"var(--sheet)\" d=\"M35 43L56 53 60 47 39 39Z\"/>","기분과 하루"],
[299,"응원",["파이팅"],"<path fill=\"var(--p,var(--sheet))\" d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0-52 0\"/><path fill=\"var(--sheet)\" d=\"M6 20L55 15 58 23 6 28Z\"/><path fill=\"none\" d=\"M53 16L61 6M55 19l8-2M3 42l7 5m46 0 6-7\"/><g transform=\"translate(31 33)\"><g class=\"eyes\" fill=\"var(--sheet)\" stroke-width=\"1.79\"><circle cx=\"-5\" cy=\"-1\" r=\"5\"/><circle cx=\"5\" cy=\"-2\" r=\"5\"/><path class=\"look\" d=\"M-4-2v2M6-3v2\"/></g><path d=\"M-5 5Q0 10 6 4\" stroke-width=\"2.1\"/></g>","기분과 하루"],
[300,"휴식",["해먹"],"<path fill=\"var(--b,var(--sheet))\" d=\"M3 19Q33 47 61 14Q37 76 3 19Z\"/><path fill=\"none\" d=\"M5 10l4 47M59 6l-2 49M19 9h11l-9 12h11M37 4h9l-7 9h8\"/>","기분과 하루"]];

// Load after one-ink.js. No storage, network, timers or DOM dependencies.
const JDInk=(()=>{
 const palette={m:'#65f5c4',y:'#ffe080',o:'#ffaa87',p:'#ff9fcc',b:'#83caff',l:'#b8a3ff'};
 const memo=new Map();
 function body(id,paint=true){
   const k=paint?id:-id;
   if(!memo.has(k))memo.set(k,JAROO_ONE_INK[id-1][3].replace(/var\(--([myopbl]),var\(--sheet\)\)/g,(_,c)=>paint?palette[c]:'#eff1f3').replaceAll('var(--sheet)','#eff1f3'));
   return memo.get(k)
 }
 function svg(id,paint=true){
  const box=[1,15,128].includes(id)?'-6 -6 76 76':id===114?'-6 -4 76 76':'-3 -3 70 70';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" data-art="'+id+'" role="img" aria-label="'+JAROO_ONE_INK[id-1][1]+'" fill="none" color="#181b20" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><g>'+body(id,paint)+'</g></svg>'
 }
 function prop(id,paint=true){
  return '<g transform="scale(1.42) translate(-32 -32)" stroke="#181b20" color="#181b20" stroke-width="2.5" fill="none">'+body(({45:169,50:170,150:274})[id]||id,paint)+'</g>'
 }
 return Object.freeze({body,svg,prop})
})();


    const JarooDuo=(()=>{
const names=Object.freeze(["커피", "타이핑", "요약", "업데이트", "자동차", "회의", "파일", "휴식", "고민", "안경 고쳐 쓰기", "기지개", "담배 한 대", "아이의 설명", "콧수염 장난", "음악 감상", "스케치", "돋보기 검토", "버그 추적", "로켓 발사", "트로피", "종이비행기", "파일 업로드", "독서", "여행 계획", "계산기", "심야 작업", "손 인사", "운전", "모래시계", "아이디어"])
const ink='#141e36',paper='#ffffff',gold='#d9ff83',mint='#65f5c4',pink='#ff9fcc',blue='#83caff',pi=Math.PI,si=Math.sin,co=Math.cos
const R=n=>Math.round(n*10)/10
function g(content,x=0,y=0,a=0,k=1){return '<g transform="translate('+R(x)+' '+R(y)+') rotate('+R(a)+') scale('+k+')">'+content+'</g>'}
function p(d,fill='none',w=4,color=ink){return '<path d="'+d+'" stroke-width="'+w+'" fill="'+fill+'" stroke="'+color+'"/>'}
function e(x,y,r,f=paper,w=4,b=r){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+b+'" stroke-width="'+w+'" fill="'+f+'"/>'}
function txt(x,y,s,size=29,c=ink,font="JDH, Rock Salt, Nanum BiSangCe"){return '<text x="'+x+'" y="'+y+'" stroke="none" fill="'+c+'" text-anchor="middle" font-family="'+font+'" font-size="'+size+'" font-weight="600">'+s+'</text>'}
const spark=(x,y,k=1)=>g(p('M0 -17L5 -4L17 0L5 4L0 18L-5 4L-16 0L-5 -4Z',gold,3),x,y,5,k)
function rays(x,y,a,z=1,c=mint){return g(p('M-11 -20L-25 -38M-2 -25L-3 -51M9 -20L23 -39','none',6,c),x,y,a,z)}
function bolt(x,y,k,a){return g(p('M2 -35L24 -41L9 -10L29 -11L-13 37L-1 4L-24 9Z',gold,3.5)+p('M-18 6L3 -31M26 -10L-12 33','none',1.4),x,y,a,k)}
function face(t,angle,look,shock,blink){
const hair=p('M-84 0C-83 -19 -103 -23 -95 -48C-88 -73 -39 -96 2 -78C31 -81 47 -56 54 -32Q47 -35 44 -25L43 -12C34 -31 27 -59 6 -59C-10 -58 -19 -15 -68 -34Q-80 -31 -80 0Z',ink,3)
+p('M-88 -44C-75 -69 -32 -81 -9 -74M-67 -42Q-38 -33 -12 -59M13 -70Q35 -60 40 -43','none',2.3,'#354669')
const rim='M-61 -4C-60 -18 -4 -18 -3 -3C-2 18 -12 28 -31 28C-51 28 -60 18 -61 -4ZM6 -3C7 -17 46 -18 47 -5C48 14 41 27 26 27C11 27 5 16 6 -3Z'
const metal='M-92 -12L-61 -6M-3 -3Q1 -6 6 -3M47 -6L50 -7'
const glasses='<g class="spectacles">'+p(metal,'none',4.5)+p(metal,'none',1.6,'#c3c7cc')+p(rim,'none',3.4)+p(rim,'none',1.55,'#b9bdc2')+p('M-54 6l5 -6M-52 11l4 -5M12 9l4 -5','none',2,'#b8a3ff')+'</g>'
let eyes=''
for(let i of [0,1]){let w=i?34:51
let eye=shock>.48?e(w/2,2,12,paper,3,14)+e(w/2+3,3,3,ink,1):p('M0 0Q'+(w*.53)+' 3 '+w+' 0Q'+(w-6)+' 23 2 5',paper,2.8)+p('M-1 0L'+w+' 0','none',4)+e(w*(.71+.15*look),3,3.5,ink,2)
eyes+=g(p(i?'M1 -21Q14 -34 34 -23Q16 -25 1 -16Z':'M2 -24Q28 -35 49 -21L47 -17Q26 -25 2 -24Z',ink,2)+ (blink?p('M2 2L'+w+' 1','none',3):eye),i?6:-56,3-shock)}
return g(p('M-76 11C-112 15 -111 -37 -82 -23Q-81 -56 -34 -69Q15 -91 39 -46C51 8 46 41 24 58Q10 71 -14 70C-54 70 -68 43 -76 11Z',paper)+p('M-94 -11q7 -5 11 8M0 20q-4 9 4 8','none',2.6)+hair+eyes+glasses+(shock>.48?e(7,41,7,ink,2,6):p('M-2 47q7 -4 12 -2','none',3.2)),0,0,angle)}
function ai(t,x,y,a,k,idea,excited){
let jump=si(t*6),b=''
for(let i=0;i<5;i++)b+=p('M'+(-37+17*i)+' -34v-10h8v11M'+(-37+17*i)+' 35v10h8v-10',paper,3)
for(let i=0;i<3;i++)b+=p('M-48 '+(-23+i*19)+'h-10v9h10M48 '+(-23+i*19)+'h10v9h-10',paper,3)
let h=idea?-54:-30+jump*11,l=idea?43:-45-jump*10
for(let [s,j] of [[-1,l],[1,h]]){
let xx=s*83,yy=j
b+=p('M'+(s*48)+' 7Q'+(s*74)+' '+(j/2+15)+' '+xx+' '+yy,'none',5)+g(e(0,0,11,paper,4,10)+p('M-8 3Q-6 -7 0 -2L4 1L-1 7M2 -8L5 -5','none',3)+(idea&&s===1?p('M-3 -8q-4 -26 2 -27t3 25',paper,4):''),xx,yy,s*11)
let fx=idea?24*s:s*30+11*jump,fy=idea?67:65+s*jump*11
b+=p('M'+(s*23)+' 40L'+fx+' '+fy,'none',5)+g(e(0,0,10,ink,2,3),fx,fy,idea?0:s*27)}
let ax=19+si(t*8)*7
b+=p('M0 -35Q0 -68 '+ax+' -76','none',4)+e(ax,-76,9,gold,3.5,8)+p('M-50 -35L48 -36L50 36L-49 35Z',paper,4.4)+p('M-51 -30L-48 36L33 38M-42 -33L46 -37L48 31','none',1.5)+p('M-34 -17L-11 -5M34 -16L11 -5','none',5)+e(-19,-6,3,ink,1)+e(19,-6,3,ink,1)+p('M-26 6Q0 12 25 5Q3 '+(excited?46:37)+' -26 6Z',ink,2)+p('M-16 10Q1 14 16 9M-8 19l9 1','none',1.7,paper)
return g(b,x,y,a,k)}
const desk=p('M40 407L121 397L78 409L205 397L129 413L275 400L235 410L407 401L374 409L552 399L501 411L653 399L610 409L687 404','none',3.5)+p('M55 411L211 399M307 412L431 405M564 412L650 402','none',1.8)
function laptop(t,r){return g(p('M-162 -5L-5 -25L104 -12L96 5L-153 9Q-166 9 -162 -5Z',paper)+p('M-155 -3L-2 -6M-138 -13L-28 -21M-104 -9L-88 -17M-81 -11L-67 -16M-41 -13L-30 -20M-162 4L-74 6','none',2.7)+p('M-4 3L93 -146L183 -167L91 -7Z',paper,4.4)+p('M-11 -1L88 -151L177 -173M104 -143L177 -163M4 1L88 -11L176 -159M-6 7L98 -5','none',2.3)+p('M77 -67L91 -92L134 -102L121 -77Z',gold,3)+p('M81 -70L122 -81M91 -91L133 -101','none',1.6),463+r*si(62*t)*4,391,r*si(47*t)*3)}
function typing(t,r,look,blink){
let b=p('M54 399Q23 392 39 328L22 331Q54 205 175 182Q247 175 338 202Q417 218 437 310L469 357L258 395Z',paper)+p('M27 326Q32 274 87 222M47 292L31 368L51 359L33 385Q28 393 56 388M164 201Q195 226 209 293M172 207Q208 252 209 285M362 229Q386 244 393 272M410 257L427 277','none',3)
b+=p('M223 173Q224 260 315 252L340 228L300 186Z',paper)+p('M230 203l9 -6M241 224l8 -10M256 240l8 -10M274 247l7 -10M295 250l7 -12M310 250l5 -11','none',2.5)
b+=g(face(t,-6+si(5*t)*3-13*r,look,r,blink),298,172-13*r+si(5*t)*2,7)
b+=p('M63 300Q145 238 177 273Q160 238 105 238M65 300Q124 257 143 265M303 277Q349 246 368 272M59 395Q121 407 270 376','none',3.7)
for(let i of [1,0]){let move=(7+10*r)*si(16*t+i*3)
b+=g(p('M-90 52Q-23 -78 16 -14Q37 -11 27 47L-89 64',paper,0)+p('M-90 44Q-51 -27 -10 -24M-74 52Q-52 4 1 -24M-57 58Q-21 -17 6 -12M-15 49Q-12 9 10 -6M20 55Q12 26 29 0M22 52L-66 68','none',4)+p('M22 3Q63 -37 84 -20Q116 -5 123 23Q125 41 113 38Q103 51 96 40Q90 54 78 43Q59 24 53 34Q37 48 18 38Q10 21 22 3Z',paper)+p('M81 -9Q112 7 112 34M74 8Q94 24 96 40M53 30Q66 18 80 41M27 7L60 -18Q84 -35 115 10M30 40Q48 45 58 33','none',3.6),i?387:234,i?317:332+move,i?move*.65:-3+move*.34,i?.82:1)}
return b}
function cup(t,level=0){return p('M-42 -56L42 -54L31 35L-31 37Z',paper)+p('M-46 -49L-45 -63L-36 -66L-30 -75Q2 -81 34 -74L36 -65L44 -64L47 -51Z',ink)+p('M-40 -56L41 -58M-33 -68Q-4 -75 31 -70','none',2.5,paper)+p('M-46 3Q-45 -25 -10 -38Q8 -43 10 -33L4 -26Q29 -29 22 -11Q35 1 14 10Q30 16 8 29L-12 49Q-47 69 -46 3Z',paper)+p('M-19 -21Q-2 -29 9 -26M-9 -2Q6 -12 19 -10M-2 14L15 9M-9 31L10 23','none',4)+p('M-9 -92C'+(41+si(t*4)*14)+' -140 -66 -106 -15 -155','none',3.2)}
function coffee(t,r,look,blink,free=false,angle=0,sleep=false){let a=p('M66 398Q41 393 87 302Q124 228 243 193L344 180Q505 198 538 315Q557 345 524 401L365 406L234 401Z',paper)+p('M184 395L206 327M236 383L377 269L319 387M347 381L493 246Q557 307 525 391M360 367L434 322M494 300L397 392M86 384Q109 332 149 330M74 394Q51 383 100 294','none',3.5)
a+=p('M246 188Q219 243 278 239Q341 234 349 188L324 158Z',paper)+p('M244 211L256 207M256 230L263 217M273 237L278 222M292 232L295 217M311 225L315 205M324 212L332 196','none',3)
a+=g(face(t,0,look,r,blink||sleep),302,146+si(3*t)*2,free?angle:-14+si(t*3)*2-12*r)
if(free)return a
return a+g(cup(t),167+15*si(t*2),324-10*si(t*2)-25*r,-4+si(t*3)*3+18*r)}
function chin(t,r,look,blink){return p('M44 401Q2 349 46 269Q62 221 140 195L254 185Q389 186 418 345L407 396Z',paper)+p('M210 200Q221 270 279 226L292 178Z',paper)+g(face(t,0,look,r,blink),235,154+2*si(t*2),-15+si(t*3)*2-7*r)+p('M166 265Q77 235 102 183Q113 155 126 178Q140 143 149 173Q162 152 167 192Q179 210 196 209Q224 218 201 271Z',paper)+p('M121 210Q113 190 128 171M146 172L145 207M165 177L165 202M100 185Q78 227 119 243','none',4)+p('M56 398Q16 370 45 321L135 253L210 271Q226 296 178 398',paper)+p('M67 361Q80 326 142 255M47 327L115 280M194 353Q254 340 285 356L361 339M215 394L228 351M285 350Q298 312 363 276M268 339L308 258M374 253Q425 321 410 378','none',3.6)}
function pageSheet(j){return p('M-80 -4L53 -17L81 0L-42 17Z',j%5===1?'#d9ff83':paper,3)+p('M-78 -2L-40 20L67 5M-41 -4L22 -11M-15 2L36 -5','none',1.7)}
function car(){return p('M-123 4L-86 -11L-45 -42L69 -43L104 -14L116 -9L119 26L-120 27Z',blue,4.5)+p('M-74 -10L-40 -34L-11 -33L-14 -11ZM-1 -33L40 -34L44 -12L-5 -12ZM51 -33L67 -35L89 -11L56 -11Z',ink,2)+p('M-110 11L104 6M-68 -43L65 -47M-8 5L-7 24M54 -4L54 25','none',2)+e(-72,27,22,ink)+e(-72,27,10,paper,2)+e(73,26,22,ink)+e(73,26,10,paper,2)+e(-110,5,7,gold,2)+p('M111 -5l-12 2l2 12l12 -1Z',pink,2)}
function cal(n){return p('M-57 -40L55 -41L59 41L-57 43Z',paper)+p('M-56 -37L55 -38L56 -17L-56 -15Z',pink,3)+p('M-32 -49v18M27 -51v19','none',5)+txt(0,25,n+':00',24,ink,'M')}
function folder(n){return p('M-68 -39L-22 -41L-16 -29L61 -32L66 40L-64 39Z',gold,3.2)+p('M-65 40L-74 -18L75 -22L65 40Z',n%2?blue:paper,3.5)+txt(0,21,'최종_'+n,28)}
function sofa(){return p('M-68 -19Q-60 -66 0 -56Q74 -65 65 -9L73 26L-72 27Z',mint)+p('M-91 -17q-5 -31 28 -17l13 39h103l8 -33q33 -25 34 7L80 31H-78Z',mint)+p('M-56 32v12M60 32v12','none',7)}
// Reuse the original portrait, clothes, AI rig and 150 library props.
function extra(i,t,r,blink){
 const z=si(3*t),u=si(2*t),v=co(2*t),look=si(3.4*t),loop=t*.48%1
 let b='',f='',bg='',x=510,y=195+z*9,a=8*u,k=.95,pc=false,idea=false
 const prop=(id,x,y,s=1,rot=0)=>g(JDInk.prop(id),x,y,rot,s)
 const base=(angle=-9,sleep=false)=>coffee(t,0,look,blink,true,angle,sleep)
 const bob=(id,dx,dy,sc=1)=>prop(id,dx+10*u,dy+8*z,sc,u*9)
 const hand=p('M-22 20Q-30 1 -22 -10L-25 -31Q-23 -43 -14 -37L-7 -15L-8 -48Q-3 -57 3 -48L6 -17L12 -44Q18 -51 23 -40L21 -12L29 -26Q39 -33 39 -18L31 9L14 30Z',paper)+p('M-22 -10Q-3 -8 1 6M-6 -16L8 -11','none',3)
 const arm=(dx,dy,angle,len)=>g(p('M-51 5Q-44 -52 -30 -'+len+'L28 -'+len+'Q52 -42 48 2Q-10 39 -51 5',paper)+p('M-32 -'+(len-13)+'h62M-29 -6l16 -65M39 -8l-6 -48','none',3)+g(hand,0,-len-15,8),dx,dy,angle)
 const board=p('M365 382L359 203L652 200L657 383Z',paper)+p('M380 357H626M388 357V231M406 341L449 294L495 310L583 241L615 259','none',6)+p('M424 329V350M482 337V350M544 299V350M601 284V350','none',19,mint)
 b=chin(t,0,look,blink)
 switch(i){
 case 8:
  x=525;y=283+z*8;a=-16+u*8
  f=e(319,99,6)+e(345,85,10)+p('M386 125C339 99 375 47 403 55C412 13 484 22 488 44C530 21 573 68 552 95Q568 143 506 141Q475 169 432 142Q393 154 386 125Z',paper)+prop(10,459,90,.94,12*u)
  break
 case 9:{
  const lift=(1+z)*5
  b=base(0).replace('class="spectacles"','class="spectacles" transform="translate(0 -'+lift+')"')
  f=g(p('M90 385Q61 340 150 265L206 196L255 229Q218 342 179 389',paper)+p('M206 198Q201 175 222 159L244 142Q259 138 253 153L237 171Q259 172 257 192L249 225Z',paper)+p('M215 186L237 171M224 194L250 182M199 207L248 240M112 352L174 271','none',3),0,-lift)+spark(347,124-lift,.9+.3*z)
  x=540;y=145+lift;a=-u*15;break}
 case 10:
  b=base(-12,true);bg=arm(150,289,-22-4*z,197)+arm(424,275,24+5*z,187)
  x=611;y=257+22*z;k=.7;f=rays(172,125,-52,.85)+rays(423,95,40,.9,blue);break
 case 11:{
  b=base(0);x=572;y=205+z*12;k=.8
  const dy=si(3*t)*2
  f=g(p('M312 191L388 199L387 208L311 198Z',paper,3)+p('M378 198L389 200L387 208L377 206Z',pink,2),0,dy)
  for(let j=0;j<3;j++){const m=(loop+j/3)%1;f+='<g opacity="'+(1-m)+'">'+g(p('M-12 6Q-27 -6 -11 -15Q-1 -38 14 -18Q33 -11 19 5Q9 24 -12 6Z',paper,3,ink),392+33*m+8*si(9*m),183-149*m,45*m,.32+1.05*m)+'</g>'}
  break}
 case 12:
  x=548;y=113+5*z;k=.8;idea=true;f=board+p('M'+(x-66)+' '+(y+34)+'L'+(465+60*u)+' '+(315-27*u),'none',5)+spark(465+60*u,315-27*u,.7);break
 case 13:
  b=base(-8);x=108;y=137+17*z;a=16+10*u;k=.78
  f=g(p('M-57 7Q-27 -24 0 0Q27 -24 58 6Q26 27 0 12Q-29 28 -57 7Z',ink),311,177+z*4,4*u,.9)+rays(139,63,10,.65,pink);break
 case 14:
  b=base(-7+z*6,true);x=558;y=212+z*22;a=z*23
  f=g(p('M-85 3Q-94 -101 -20 -100Q37 -99 47 -34','none',11)+e(-84,0,21,blue,4,33)+e(-85,0,11,paper,3,21),302,146,-7+z*6)+bob(72,112,155,1.07)+prop(72,444,81,.75,19*z);break
 case 15:
  x=548;y=170+u*11;k=.85;f=p('M237 396L359 309L634 322L509 397Z',paper)+p('M321 373Q373 320 442 354T530 346','none',9,mint)+prop(78,423+65*u,308+v*15,1.3,8*z)+bob(79,138,334,1.32);break
 case 16:
  x=578;y=188+z*13;k=.8;f=prop(17,449,310,1.68,-8)+g(e(0,0,52,'none',9)+p('M38 37l47 47','none',17)+p('M-32 0q6 -29 33 -31','none',5,blue),443+40*u,284+22*v);break
 case 17:
  b=typing(t,.7,look,blink);pc=true;x=548;y=133+z*15;a=18*z
  f=prop(50,130+50*u,119+46*v,1.2,35*z)+rays(365,91,25,.9,pink);break
 case 18:
  b=typing(t,r,look,blink);pc=true;x=121;y=120+z*18;k=.8
  f=prop(116,425+179*loop,255-191*loop,1.32,6*z)+p('M395 245l-41 33M427 251l-34 35','none',6,mint);break
 case 19:
  b=base(-8);x=540;y=123+z*16;f=prop(18,534,306+8*u,1.82,-8*z)
  for(let j=0;j<8;j++)f+=spark(65+83*j,55+170*((t*.55+j*.38)%1),.42+.22*si(6*t+j))
  break
 case 20:
  b=base(-14);x=571;y=279+u*15;k=.85
  f=p('M80 284Q101 45 182 70Q234 2 318 40T413 89','none',3,blue)+prop(102,413+193*loop,116-54*loop,1.32,12*z);break
 case 21:
  x=509;y=121+z*15;f=g(folder(1),501,330,0,1.57)+prop(110,501,220-22*u,1.04)+rays(650,296,85,.68);break
 case 22:
  x=509;y=153+z*12;a=10-10*u
  f=p('M351 378L175 328L147 230Q262 224 350 281Q427 212 570 232L541 339Z',paper)+p('M350 281V378M174 256L318 296M187 281L307 318M386 290L514 254M386 316L504 282','none',4)+g(p('M0 0Q68 -78 148 -58L136 36Q68 21 0 96Z',paper,3),350,281,0,.6+.35*z)+prop(114,229,247,.65);break
 case 23:
  x=523;y=155+u*12;f=prop(96,495,313,2.08)+prop(97,457+55*u,273-12*v,.88,7*z)+bob(94,105,101,1.2);break
 case 24:
  b=typing(t,0,look,blink);pc=true;x=491;y=145+z*12
  f=prop(22,107,146,1.35,-8)+prop(28,625,285-115*Math.abs(z),1.2,20*u)+spark(613,110,.8);break
 case 25:
  b=typing(t*.52,0,look,true);pc=true;x=499;y=153+12*u;a=-18+7*z
  f=bob(82,106,119,1.4)+spark(622,132,.9+.4*z)+spark(171,55,.6)+txt(379,96+10*z,'z',35);break
 case 26:
  b=base(-10+u*4);f=arm(137,344,-14+13*z,139)+rays(123,113,-12,.7);x=537;y=162+23*z;a=z*16;break
 case 27:
  b=base(0);x=575;y=160+z*9;k=.8
  f=g(e(0,0,99,'none',15)+p('M-94 -18L-18 9L0 98L18 9L95 -18Z',ink)+e(0,0,23,paper,5)+e(-93,-16,20,paper,4,29)+e(93,-16,20,paper,4,29),313,330,15*u,.75)+prop(62,550,328,1.42,5*z);break
 case 28:
  x=524;y=133+16*z;f=prop(99,507,302,1.8,180*Math.floor(t/3)+180*Math.pow(t%3/3,9))+rays(638,282,70,.8,pink);break
 case 29:
  b=base(-17);x=548;y=271+12*z;idea=true
  f=prop(1,463,111+8*u,1.42+.08*z,-6)+spark(541,53,.75+.25*z)+rays(383,91,-68,.85);break
 }
 return bg+b+ai(t,x,y,a,k,idea,r>.2)+(pc?laptop(t,r):'')+desk+f
}
function draw(i,t,burst=0,still=false){
if(i>=8)return '<svg viewBox="0 -10 720 447" fill="none" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+extra(i,t,burst,t%3.6<.11)+'</svg>'
let z=si(3*t),r=burst,w=t+burst,look=si(t*3.4),blink=t%3.6<.11,body='',things='',back='',front='',x=490,y=152,a=10+6*z,k=1,idea=false,deskPC=[1,2,3,5,6].includes(i),ang=14*t
if([0,4].includes(i))body=coffee(t,r,look,blink)
else if([2,7].includes(i))body=chin(t,r,look,blink)
else body=typing(t,r,look,blink)
if(i===0){
x=460;y=149+4*z-38*r;idea=true
front+=bolt(536,48+4*z+5*r,1+.28*r,-3)+rays(566,81,75,.85)+rays(362,53,20,.57,ink)
if(r>.1)for(let j=0;j<5;j++)front+=spark(461+126*co(j*1.25+t),128+95*si(j*1.25+t),r*(1+j%2*.5))
}
if(i===1){
x=483+24*si(t*5);y=220-95*Math.abs(si(t*4))-33*r;a=16*co(t*4)
front+=rays(580,138,43,.85)+p('M155 143q-55 -41 -20 -38q23 9 20 38ZM147 163q-63 -4 -34 -14q20 0 34 14Z',paper,3)+g(p('M-18 0q22 -56 30 -22M-37 -2l-6 -29M10 0q28 -41 33 -14','none',3.4),479,295,0,.75+.25*si(8*t))
if(r>.05)for(let j=0;j<7;j++){let u=(t*1.7+j/7)%1;front+=g(p('M-14 -12h28v25h-28Z',j%2?paper:gold,3)+txt(0,6,['Z','↵','!','A','X','?','+'][j],15,ink,'M'),455+(j-3)*u*73,326-285*si(u*pi*.75),j*63+t*270,r)}
}
if(i===2){
let n=still?18:7+Math.floor(t*5)%10+Math.floor(7*r)
for(let j=0;j<n;j++)things+=g(pageSheet(j),492+15*si(j*8+t)+j*1.4,374-9.9*j,si(j*2+t)*7,1.12)
x=486+n*1.4+12*si(t);y=308-n*9.9-6*Math.abs(z);k=.87;a=si(t*3)*11
front+=rays(x+87,y,-295,.8)+rays(326,173,53,.58,ink)
for(let j=0;j<3;j++){let u=(t*.43+j/3)%1;back+=g(pageSheet(0),365+j*125+25*si(9*u),25+u*310,50*si(6*u),.43)}
}
if(i===3){
x=512;y=149+11*z;idea=true
back+=g(e(0,0,62,paper,4)+e(0,0,57,paper,1.4)+p('M0 -50v6M50 0h-6M0 49v-5M-50 0h6M0 0L-30 12')+g(p('M0 7V-45','none',4),0,0,(r?ang*23:si(t*2)*6-6))+e(0,0,4,ink),128,104,-10)
let num=r>.05?Math.floor(97*(1-r)):99
front+=g(p('M-97 -29L95 -27L97 30L-99 28Z',paper)+p('M-85 -15H19V15H-85Z',paper,2)+p('M-81 -11h'+(num*.96)+'v22h-'+(num*.96)+'Z',r>.1?pink:mint,0)+txt(55,9,num+'%',21,ink,'M'),446,317,-4)
front+=g(txt(0,0,r>.1?'다시 시작!':'17:59',29),615,65,8)+rays(596,150,77,.8,blue)}
if(i===4){
x=458;y=104+z*8;a=-6+z*5;k=.78
let u=(t*.44)%1
things+=p('M308 375Q477 380 585 351T669 304','none',3)
front+=g(car(),490+58*si(t*3)+(r?108*si(t*13)*r:0),307-14*si(t*3)-70*r,-5+6*z+15*r,.92)+g(p('M0 0l84 -12M-15 21l58 -9M14 38l34 -8','none',4),581,267)
front+=g(txt(0,0,r>.2?'+ 18 km':'– 2,000원',31),594,138,7)+spark(607,189+15*si(t*6),.8)+g(e(0,0,16,gold,3)+txt(0,6,'₩',17,ink,'M'),383+u*226,190-66*si(u*pi),t*40)}
if(i===5){
x=474;y=133+15*si(t*4);a=z*14
for(let j=0;j<5;j++){let u=(t*.48+j*.2)%1;back+=g(cal(9+j),615-160*u,48+280*u,18*si(6*u),.85)}
front+=g(cal(14+Math.floor(t)%4),117,151+10*z,-10,.84)
if(r>.05)for(let j=0;j<4;j++)front+=g(cal(18+j),175+122*j,345-146*si(pi*r)+12*si(t*9+j),15*si(j*8),r*.9)
}
if(i===6){
x=489;y=145+10*z;a=10*z
for(let j=0;j<6;j++){let u=(t*.25+j/6)%1;let f=g(folder(1+Math.floor(t*.25+j/6)*6+5-j),360+262*co(u*2*pi),185+114*si(u*2*pi),16*si(u*12),.72+r*.3);if(u>.04&&u<.47)front+=f;else back+=f}
front+=rays(545,76,45,.65,blue)}
if(i===7){
x=508;y=234+4*z-80*r;k=.96;a=12*si(t*2)-20;body=chin(t,r,look,!r)
things+=g(sofa(),503,299+3*z,-5,1.33)
front+=g(txt(0,0,'Z',50)+txt(33,-28,'z',38)+txt(59,-60,'z',25),294,121+10*z,6*z)
front+=g(p('M-63 -17L61 -18L64 19H-63Z',r>.1?gold:mint,3)+txt(0,9,r>.1?'자동화 중':'휴식 중',29),492,359,4)
if(r>.1)front+=bolt(607,109,r*1.4,17)+rays(615,164,63,r)
}
if(r>.4)front+=rays(230,77,-33,.78,ink)
let cy=ai(t,x,y,a,k,idea,r>.2)
return '<svg viewBox="0 -10 720 447" fill="none" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g>'+back+body+things+cy+(deskPC?laptop(t,r):'')+desk+front+'</g></svg>'}
return Object.freeze({names,draw,face,ai,coffee,typing,chin,desk,g})})();

    const art=Object.create(null),keywords=new Map();
    for(const [id,name,tags] of JAROO_ONE_INK){
      for(const v of [name,...tags]){
        const w=v.toLowerCase();
        if(w.length>=2&&!/[^가-힣a-z0-9]/.test(w)&&!['기타','업무','작업','사과','확인','완료','일정','개인','관리','수정','시간','준비','오늘','일반','미팅'].includes(w)&&!keywords.has(w))keywords.set(w,id)
      }
    }
    function lookup(title){
      for(const w of title.toLowerCase().match(/[가-힣a-z0-9]+/g)||[]){
        const id=keywords.get(w)||keywords.get(w.replace(/(에서|으로|이랑|하고|을|를|과|와|에|가|이)$/,''));
        if(id)return id
      }
    }
    let painted=true,rules;
    try{painted=localStorage.getItem('jaroo.calendar.oneInk')!=='line'}catch{}
    function ensure(id){
      if(!id||art[id])return id;
      const value=art[id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(JDInk.svg(id,painted));
      if(!rules?.isConnected&&document.head){
        rules=el('style');rules.id='jaroo-cal-ink-v21';document.head.append(rules)
      }
      if(rules?.sheet)rules.sheet.insertRule('[data-jdcal-art="'+id+'"]{--jdcal-glyph:url("'+value+'")}');
      return id
    }
    function weekend(){
      if(!document.head||rules?.dataset?.weekend)return;
      for(const [day,id] of [[6,198],[0,228]]){
        ensure(id);if(rules?.sheet)rules.sheet.insertRule('[data-jd-rest="'+day+'"]{--jd-rest:url("'+art[id]+'")}')
      }
      if(rules)rules.dataset.weekend="1";
    }
        const pref='jaroo.calendar.ink.v1';
    let active=true;
    try{active=localStorage.getItem(pref)!=='off'}catch{}
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const scenes=[[0,'아침 커피 한 잔',71],[28,'회의가 곧 시작돼',98],[1,'일정 작성 중',145],[20,'일정 옮기는 중',102],[6,'일정이 빼곡한 날',54],[17,'시간이 겹쳐!',6],[7,'점심 먹고 하자',139],[26,'퇴근 준비',131],[7,'잠깐 쉬어 가자',82],[27,'주말 드라이브',61],[16,'일정 확인 중',12],[5,'회의 중',13],[3,'저장 완료',7]];
    const image=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
    const icon=i=>art[ensure(i)];
    const hints=[[/발표|리허설/,14],[/제출|마감/,115],[/여행/,95],[/출장|KTX/i,93],[/차량|자동차|드라이브/,61],[/회식|점심|식사/,139],[/디자인/,79],[/메일|발송/,101],[/계약/,16],[/제안서/,17],[/검토|검수/,58],[/회의|협의|미팅/,13]];
    function motif(r){
      if(r.semantic.status||/취소|중단|불참|보류/.test(r.title))return 0;
      return ensure(hints.find(([re])=>re.test(r.title))?.[1]||lookup(r.title)||({meeting:13,manage:78,plan:2,action:7,personal:91,holiday:136,travel:93})[r.semantic.category]||0);
    }
    // Calendar renders the date background and its accessible event cell in parallel rows.
    // Inspect just the weekend cells, using the native count even for events not in our filters.
    // Week-only read pass. Never resize a native chip, add a hit target, or run a second clock.
    function weekPlan(views,items){
      const plan=[];
      if(!enabled||isMonthCalendarView()||!(/\/week(?:\/|$)/.test(location.pathname)||document.body?.getAttribute?.('data-viewkey')==='WEEK'))return plan;
      for(const grid of views){
        const headers=[...grid.querySelectorAll('[role="columnheader"] h2')].filter(h=>h.querySelector('button'));
        if(headers.length!==7)continue;
        plan.push([grid,'data-jw-paper']);
        for(const h of headers){
          const short=h.querySelector(':scope > [aria-hidden="true"]'),label=text(short?.textContent);
          const i='일월화수목금토'.indexOf(label);
          if(label.length===1&&i>=0)plan.push([short,'data-jd-day',['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]]);
          if(/(?:오늘|\btoday\b)/i.test(h.getAttribute('aria-label')||'')||h.querySelector('[aria-current="date"]'))
            plan.push([h.querySelector('button'),'data-jw-today']);
        }
        // Only tag a time ruler with an actual series of hour labels.
        for(const axis of grid.querySelectorAll('.R6TFwe')){
          if(axis.children.length>=24&&/(?:오전|오후|\bAM\b|\bPM\b|\d:\d\d)/i.test(axis.textContent))plan.push([axis,'data-jw-hours']);
        }
        for(const line of grid.querySelectorAll('[role="gridcell"] > [aria-hidden="true"][style*="top"]')){
          const dot=line.nextElementSibling;
          if(!dot||!line.style.top||dot.style.top!==line.style.top||dot.getAttribute('aria-hidden')!=='true'||line.childElementCount||dot.childElementCount)continue;
          if(line.offsetHeight>0&&line.offsetHeight<=4&&line.offsetWidth>52&&dot.offsetWidth>=6&&dot.offsetWidth<=18)
            plan.push([line,'data-jw-now'],[dot,'data-jw-pointer']);
        }
        if(!active||!semanticEnabled||innerWidth<1050)continue;
        const days=new Map();
        for(const r of items){
          const n=r.node;
          if(!grid.contains(n)||!n.style.height||!n.style.top)continue;
          const cell=n.closest('[role="gridcell"]');
          if(!cell)continue;
          if(!days.has(cell))days.set(cell,[]);
          days.get(cell).push({n,r,t:range(r.inkTime)||range(n.firstElementChild?.textContent)});
        }
        for(const day of days.values()){
          if(day.length>=5)continue;
          for(const entry of day){
            const {n,r,t}=entry;
            if(!t?.end||t.end-t.start<60||!r.titleConfidence||r.isRange)continue;
            if(day.some(b=>b!==entry&&(!b.t?.end||b.t.start<t.end&&t.start<b.t.end)))continue;
            const id=motif(r);
            if(!id||n.offsetWidth<115||n.offsetHeight<62||n.offsetWidth<n.parentElement.clientWidth*.94)continue;
            const box=n.getBoundingClientRect();
            let bottom=box.top;
            for(const child of n.children){
              if(child.offsetWidth<4||child.offsetHeight<2||child.offsetHeight<=8&&!child.textContent.trim())continue;
              bottom=Math.max(bottom,child.getBoundingClientRect().bottom);
            }
            if(bottom>box.top&&box.bottom-bottom>=34)plan.push([n,'data-jdcal-art',String(id)]);
          }
        }
      }
      return plan;
    }
    function weekendArt(dates,byDay){
      const rows=new Map();
      for(const d of dates){
        if(byDay.has(d.date)||!d.cell?.closest)continue;
        const day=new Date(d.date+'T00:00:00Z').getUTCDay();
        if(day!==0&&day!==6)continue;
        const row=d.cell.closest('[role="row"]');
        if(!row?.querySelectorAll)continue;
        if(!rows.has(row)){
          const labels=[...row.querySelectorAll('h2[data-datekey]')],cells=[...row.querySelectorAll('[role="gridcell"]')];
          rows.set(row,labels.length===7&&cells.length===7?{labels,cells}:null);
        }
        const pair=rows.get(row);if(!pair)continue;
        const i=pair.labels.findIndex(h=>Model.decodeDateKey(h.getAttribute('data-datekey'))===d.date);
        if(i<0)continue;
        const cell=pair.cells[i],layer=pair.labels[i].parentElement;
        const description=text(cell.querySelector('h2')?.textContent||cell.getAttribute('aria-label'));
        if(!/^(?:일정\s*(?:없음|0개)|(?:no|0)\s+events?)\s*[,，]/i.test(description))continue;
        if(cell.querySelector('[data-eventid],[data-eventchip],button,[role="button"],[data-jaroo-cal-more-label]'))continue;
        if(layer?.hasAttribute('data-jaroo-cal-month-column-layer'))mark(layer,'data-jd-rest',String(day));
      }
    }
    function decorate(dates){
      if(!active||!enabled||!semanticEnabled||innerWidth<920||!isMonthCalendarView())return;
      const byDay=new Map();
      for(const r of records)if(r.date&&!r.isRange)byDay.set(r.date,byDay.has(r.date)?null:r);
      if(innerWidth>=1050&&innerHeight>=650)weekendArt(dates,byDay);
      for(const d of dates){
        const r=byDay.get(d.date);
        if(!r){
          // An empty detail area must have an explicit zero count. Hidden events and More take precedence.
          if(!byDay.has(d.date)&&d.cell?.matches('[role="gridcell"]')&&d.cell.hasAttribute('data-jaroo-cal-month-weekend')&&
             /^(?:일정\s*(?:없음|0개)|(?:no|0)\s+events?)\s*[,，]/i.test(text(d.cell.getAttribute('aria-label')||d.cell.textContent))&&
             !d.cell.querySelector('[data-eventid],[role="button"],button,[data-jaroo-cal-more-label]')){
            const day=new Date(d.date+'T00:00:00Z').getUTCDay();
            if(day===0||day===6)mark(d.cell,'data-jd-rest',String(day))
          }
          continue;
        }
        const direct=d.cell?.matches('[data-datekey][data-jaroo-cal-date-label]')&&Model.decodeDateKey(d.cell.getAttribute('data-datekey'))===d.date;
        const leaf=direct?d.cell:d.labels[0];
        if(!r||!leaf||leaf.childElementCount||!leaf.isConnected||leaf.closest(EVENT)||!leaf.closest('[data-jaroo-cal-month-grid]'))continue;
        const id=motif(r);
        if(id){mark(leaf,'data-jdcal-art',String(id));byDay.delete(d.date);}
      }
    }
    // Parse only a leading native description, never a number inside an authored title.
    function range(raw){
      const prefix=String(raw||'').split(/[,，]/)[0].trim();
      const m=prefix.match(/^(오전|오후)?\s*(\d{1,2})(?::(\d\d)|시(?:\s*(\d{1,2})분)?)\s*(?:[~～–—-]\s*(오전|오후)?\s*(\d{1,2})(?::(\d\d)|시(?:\s*(\d{1,2})분)?))?$/);
      if(!m)return null;
      function mins(ap,h,n){h=Number(h);n=Number(n||0);if(n>59||h>23||ap&&(h<1||h>12))return NaN;return 60*(ap?h%12+(ap==='오후'?12:0):h)+n}
      const start=mins(m[1],m[2],m[3]||m[4]),end=mins(m[5]||m[1],m[6],m[7]||m[8]);
      return Number.isFinite(start)?{start,end:end>start?end:null}:null;
    }
    function choose(rows,minute,weekend){
      const pending=rows.filter(a=>a.start>minute),next=pending[0];
      const current=rows.filter(a=>a.start<=minute&&a.end>minute);
      let lastEnd=-1,collision=false;
      for(const a of rows)if(a.end>minute){if(a.start<lastEnd)collision=true;lastEnd=Math.max(lastEnd,a.end)}
      const soon=pending.find(a=>a.meeting&&a.start-minute<=10);
      const mode=collision?5:soon?1:current.some(a=>a.meeting)?11:weekend?9:minute<540?0:minute>=720&&minute<780?6:minute>=1050&&minute<1200?7:rows.length>=5?4:!next&&!current.length?8:10;
      return {mode,next,remaining:pending.length};
    }
    let strip,stripPose,stripClock,stripFill,stripNote,stripWalker,room=0;
    function header(root,gap,width,rect){
      room=gap.width-width-32;
      if(!strip){
        strip=el('div');strip.style.cssText='position:fixed;pointer-events:none;align-items:center;gap:8px;overflow:hidden;color:#192546;font-size:11px;line-height:15px';
        strip.setAttribute('aria-hidden','true');
        stripPose=el('img');stripPose.style.cssText='height:100%;width:80px;object-fit:contain';
        const body=el('div');body.style.cssText='flex:1;min-width:0;padding:0 8px 0 0';
        stripClock=el('b');stripClock.style.cssText='display:block;white-space:nowrap;font-size:10px';
        stripNote=el('div');stripNote.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600';
        const track=el('div');track.style.cssText='position:relative;margin:3px 0;height:7px;border-radius:3px;background:#d4dcdf;box-shadow:inset 0 1px 2px #19254640';
        stripFill=el('div');stripFill.style.cssText='height:100%;border-radius:3px;background:linear-gradient(#bcffef,#68efd1 42%,#25b89d 95%)';
        stripWalker=el('img');stripWalker.style.cssText='position:absolute;width:16px;bottom:6px;transform:translateX(-50%)';
        track.append(stripFill,stripWalker);body.append(stripClock,track,stripNote);strip.append(stripPose,body);
      }
      if(strip.parentNode!==root)root.append(strip);
      const w=Math.min(330,room),h=Math.min(55,rect.height-4);
      room=h<46?0:w;
      strip.style.width=Math.max(0,w)+'px';strip.style.height=h+'px';
      strip.style.left=(gap.right-w)+'px';strip.style.top=(rect.top+(rect.height-h)/2)+'px';
      refreshStrip();
    }
    function refreshStrip(){
      if(!strip)return;
      const visible=playing&&active&&room>=220&&!railHost?.isConnected&&!!pose;
      strip.style.display=visible?'flex':'none';
      if(!visible)return;
      if(pose.src&&stripPose.src!==pose.src)stripPose.src=pose.src;
      const walker=bar.firstChild;
      if(stripWalker.src!==walker.src)stripWalker.src=walker.src;
      stripFill.style.width=bar.style.width;
      stripWalker.style.left=walker.style.left;
      set(stripClock,'TODAY  '+clock.textContent);
      set(stripNote,note.textContent+(room>=280?'  ·  '+line.textContent.replace('화면 기준 · ','').split(' · ')[0]:''));
    }
    let card,railHost,wrap,mini,pose,prop,clock,bar,line,note,check,ghost,summary,legend;
    let shown=-1,lastIcon=0,burstTimer,minuteTimer,actionTimer,hoverTimer,dragFrame,px,py,press,dragging=false,over=null,action=-1,mode=10,nextIcon=0,playing=false,queued=0;
    const styleText=`
      .jdcard{display:block;font:12px/1.4 var(--jd-body,"IBM Plex Mono","Pretendard Variable",Pretendard,sans-serif);color:#192546;background:linear-gradient(135deg,transparent 46%,#b6ada324 48% 52%,transparent 54%) 0 0/14px 14px,#eff1f3;border-block:1px solid #596371;padding:9px 12px;box-sizing:border-box;pointer-events:auto;max-width:100%;text-align:left}
      .jdcard[hidden]{display:none!important}.jdtop{display:flex;justify-content:space-between;align-items:center;gap:4px}.jdlabel{background:#30383f;color:white;font-size:11px;font-weight:700;padding:1px 5px;transform:rotate(-1deg)}
      .jdscene{display:flex;position:relative;justify-content:center;align-items:center;height:clamp(94px,13vh,158px)}.jdpose{height:100%;max-width:85%;object-fit:contain}.jdprop{position:absolute;width:18%;right:0;top:9px;animation:jdFloat 3s ease-in-out infinite alternate}
      .jdbar{height:8px;background:#d5dde0;box-shadow:inset 0 2px 3px #16253330;border-radius:3px;position:relative;margin:25px 0 7px}.jdbar:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),#36456638 calc(10% - 1px) 10%)}.jdfill{height:100%;background:linear-gradient(#caffee,#67efd1 44%,#37c5af 82%,#1f897a);border-radius:3px}.jdwalk{position:absolute;bottom:6px;width:22px;transform:translateX(-50%);animation:jdStep .5s infinite alternate}
      .jdnote,.jdline{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.jdnote{text-align:center;font-weight:650;font-size:14px;line-height:24px;color:#505357}.jdline{font-size:11px}.jdcheck{display:flex;align-items:center;gap:5px;cursor:pointer;margin:6px 0}.jdmini{width:51px;height:32px;object-fit:contain}.launch:has(.jdmini:not([hidden])){padding-block:2px;gap:5px;border:1px solid #303438}.jdghost{position:fixed;left:0;top:0;width:46px;pointer-events:none}
      @keyframes jdFloat{to{transform:translateY(-3px) rotate(5deg)}}@keyframes jdStep{to{translate:0 -2px}}
      @media(prefers-reduced-motion:reduce){.jdwalk,.jdprop{animation:none}}
      @media(max-width:560px){.jdmini{display:none}}
      @media print{.jdcard,.jdghost{display:none}}
    `;
    function el(tag,cls='',str=''){const e=document.createElement(tag);e.className=cls;if(str)e.textContent=str;if(tag==='img'){e.draggable=false;e.alt=''}return e}
    function set(e,t){if(e.textContent!==t)e.textContent=t}
    function init(){
      if(wrap===shadow)return;
      railHost?.remove();wrap=shadow;shown=-1;lastIcon=0;
      const panel=shadow.getElementById('jaroo-cal-panel'),launch=shadow.getElementById('jaroo-cal-launch');
      shadow.append(el('style','',styleText));
      mini=el('img','jdmini');launch.prepend(mini);
      ghost=el('img','jdghost');ghost.hidden=true;ghost.src=image('<svg viewBox="0 0 240 220" fill="none" stroke="#192546" stroke-width="4">'+JarooDuo.ai(1,120,110,0,1,false,true)+'</svg>');shadow.append(ghost);
      legend=el('label','jdcheck');check=el('input');check.type='checkbox';check.checked=active;legend.append(check,'자루와 아이 · 두들');
      weekend();
      const opt=el('input');opt.type='checkbox';opt.checked=painted;
      const fill=el('label');fill.style.cssText='display:flex;align-items:center;gap:4px;margin-left:12px';fill.append(opt,'채색');
      const toggles=el('div');toggles.style.cssText='display:flex;align-items:center;flex-wrap:wrap';toggles.append(legend,fill);panel.firstElementChild.after(toggles);
      opt.addEventListener('change',()=>{
        painted=opt.checked;try{localStorage.setItem('jaroo.calendar.oneInk',painted?'color':'line')}catch{}
        const ids=Object.keys(art);rules?.remove();rules=null;for(const id of ids){delete art[id];ensure(+id)}weekend();lastIcon=0;paint()
      });
      check.addEventListener('change',()=>{active=check.checked;try{localStorage.setItem(pref,active?'on':'off')}catch{};if(!active){finish();over=null;action=-1;}sync();scheduleScan({immediate:true,layout:false})});
      card=el('div','jdcard');card.title='서울 시간 · 현재 화면에서 확인된 일정만 집계';
      const head=el('div','jdtop'),scene=el('div','jdscene'),track=el('div','jdbar'),walker=el('img','jdwalk');
      clock=el('b');head.append(el('span','jdlabel','TODAY PROGRESS'),clock);
      pose=el('img','jdpose');prop=el('img','jdprop');scene.append(pose,prop);
      bar=el('div','jdfill');bar.append(walker);
      walker.src=image('<svg viewBox="-100 -100 200 305" fill="white" stroke="#192546" stroke-width="12" stroke-linecap="round">'+JarooDuo.face(0,0,0,0,false)+'<path d="M-23 76L-38 146H33L20 76Z"/><path d="M-13 146l-25 45M13 146l25 45">'+(reduce.matches?'':'<animate attributeName="d" values="M-13 146l-25 45M13 146l25 45;M-13 146l26 45M13 146l-26 45;M-13 146l-25 45M13 146l25 45" dur=".65s" repeatCount="indefinite"/>')+'</path></svg>');
      track.append(bar);note=el('div','jdnote');line=el('div','jdline');summary=el('div','jdline');
      card.append(head,scene,note,track,line,summary);legend.parentNode.after(card);
      railHost=el('div');railHost.id='jaroo-cal-ink-rail';railHost.style.cssText='display:block;width:100%;flex:none;box-sizing:border-box;padding:4px 9px';
      railHost.attachShadow({mode:'open'}).append(el('style','',styleText));
    }
    // Only add a normal-flow sibling inside a verified scrollable side rail.
    // On unknown layouts the full card lives in the existing agenda panel.
    let lastPlacement=null;
    function place(){
      const grid=innerWidth>=980&&innerHeight>=690&&active&&enabled&&document.querySelector('[data-jaroo-cal-surface="sidebar"] [data-jaroo-cal-mini="true"]');
      const prior=lastPlacement;
      if(prior&&prior.grid===grid&&prior.card===card&&prior.w===innerWidth&&prior.h===innerHeight&&
         prior.anchor&&prior.revision===layoutSnapshot&&prior.active===active&&prior.enabled===enabled&&
         (prior.anchor?railHost.isConnected&&railHost.previousElementSibling===prior.anchor:!railHost.isConnected))return;
      let parent=null,anchor=null;
      if(grid&&grid.isConnected&&grid.getClientRects().length){
        const rail=grid.closest('[data-jaroo-cal-surface="sidebar"]');
        for(let n=grid;n&&n!==rail;n=n.parentElement){
          const p=n.parentElement;
          if(!p||!p.matches('div,aside,nav,section')||p.clientWidth<195||p.clientWidth>390||p.clientHeight<330)continue;
          const st=getComputedStyle(p);
          if(!/^(auto|scroll)$/.test(st.overflowY)||!(st.display==='block'||st.display==='flex'&&st.flexDirection==='column')||getComputedStyle(n).position==='absolute')continue;
          if(n.offsetHeight>415||n.matches('button,[role=button]'))continue;
          parent=p;anchor=n;break;
        }
      }
      if(parent){
        if(railHost.previousElementSibling!==anchor)anchor.after(railHost);
        if(card.parentNode!==railHost.shadowRoot)railHost.shadowRoot.append(card);
      }else{if(card.parentNode!==shadow.getElementById('jaroo-cal-panel'))legend.parentNode.after(card);railHost.remove()}
      lastPlacement={grid,card,w:innerWidth,h:innerHeight,revision:layoutSnapshot,active,enabled,anchor};
      mini.hidden=!active||!enabled||!!parent;
      if(!mini.hidden&&pose.src&&mini.src!==pose.src)mini.src=pose.src;
    }
    function paint(){
      if(!playing||!pose)return;
      const i=action>=0?action:mode,scene=scenes[i],id=over||((action<0&&[8,10,11].includes(i))?nextIcon:0)||scene[2];
      if(lastIcon!==id){prop.src=icon(id);lastIcon=id}
      if(shown===i)return;
      shown=i;set(note,scene[1]);refreshStrip();clearTimeout(burstTimer);
      let k=0;
      function frame(){
        if(!playing||document.hidden||disposed||i!==shown)return;
        const src=image(JarooDuo.draw(scene[0],.67+k*.16,k===1?.4:0,reduce.matches));
        if(!mini.hidden)mini.src=src;
        pose.src=src;
        if(strip&&strip.style.display==='flex')stripPose.src=src;
        if(!reduce.matches&&++k<7)burstTimer=setTimeout(frame,155);
      }
      frame();
    }
    let minutePaint="";function tick(){
      clearTimeout(minuteTimer);if(!playing)return;
      const now=new Date(),kst=new Date(now.getTime()+32400000),minute=kst.getUTCHours()*60+kst.getUTCMinutes();
      const day=kst.toISOString().slice(0,10),today=records.filter(r=>r.date===day&&!r.semantic.status);
      const rows=[];
      for(const r of today){if(r.isRange)continue;const t=range(r.inkTime);if(t)rows.push({...t,meeting:r.semantic.category==='meeting',art:motif(r)})}
      rows.sort((a,b)=>a.start-b.start);
      const result=choose(rows,minute,[0,6].includes(kst.getUTCDay())),next=result.next,known=coverage.has(day)||today.length>0;
      mode=!known?10:result.mode===8&&today.length>=5?4:result.mode;nextIcon=next?.art||0;
      set(clock,kst.toISOString().slice(11,16));
      const pct=minute/14.4+'%';if(minutePaint!==pct){bar.style.width=pct;
      bar.firstChild.style.left='clamp(10px,'+pct+',calc(100% - 10px))';minutePaint=pct;}
      set(line,known?'화면 기준 · 오늘 '+today.length+'건 · 시작 전 '+result.remaining+'건':'오늘 일정이 화면에 없어');
      set(summary,next?'다음 일정까지 '+(next.start-minute)+'분':'서울 시간 · 확인된 시작 시각 기준');
      const miniTitle=[line.textContent,summary.textContent,'클릭해서 오늘·다음 열기'].join(' / ');if(mini.title!==miniTitle)mini.title=miniTitle;
      paint();refreshStrip();minuteTimer=setTimeout(tick,60100-now.getTime()%60000);
    }
    function sync(){
      if(disposed||!shadow||!document.body)return;
      init();playing=enabled&&active&&!document.hidden;
      if(card.hidden!==!playing)card.hidden=!playing;
      if(!playing){lastPlacement=null;refreshStrip();mini.hidden=true;railHost.remove();clearTimeout(minuteTimer);clearTimeout(burstTimer);shown=-1;return}
      place();tick();
    }
    function queue(){if(!queued&&!disposed&&!document.hidden)queued=requestAnimationFrame(()=>{queued=0;try{sync()}catch{railHost?.remove()}})}
    function react(n,ms){
      if(!playing)return;clearTimeout(actionTimer);action=n;paint();
      if(ms)actionTimer=setTimeout(()=>{action=-1;paint()},ms);
    }
    function finish(){press=null;dragging=false;if(ghost)ghost.hidden=true;cancelAnimationFrame(dragFrame);dragFrame=0;if(action===3)react(-1)}
    listen(document,'pointerover',e=>{
      if(!playing||dragging||action===2||!e.target.closest)return;
      const owner=e.target.closest?.(EVENT);
      if(!owner||owner.contains(e.relatedTarget instanceof Node?e.relatedTarget:null))return;
      clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{const r=records.find(a=>a.owner===owner);if(r&&playing){over=motif(r);if(over&&!dragging)react(({meeting:5,travel:9,manage:2,plan:10,personal:8})[r.semantic.category]??10,1250)}},160);
    },true);
    listen(document,'pointerout',e=>{if(!playing||(!hoverTimer&&!over))return;const o=e.target.closest?.(EVENT);if(o&&!o.contains(e.relatedTarget instanceof Node?e.relatedTarget:null)){clearTimeout(hoverTimer);hoverTimer=0;over=null;paint()}},true);
    listen(document,'input',e=>{
      const t=e.target;if(!playing||!t.matches?.('input:not([type=search]),textarea,[contenteditable=true]')||t.closest(OWN_UI)||!(t.closest('[role=dialog]')||/eventedit/.test(location.pathname)))return;
      react(2,450)
    },true);
    listen(document,'pointerdown',e=>{if(playing&&e.button===0&&e.pointerType!=='touch'&&e.target.closest?.(EVENT))press=[e.clientX,e.clientY]},true);
    listen(document,'pointermove',e=>{
      if(!press||!playing)return;
      if(!(e.buttons&1)){finish();return}
      px=e.clientX;py=e.clientY;
      if(!dragging){
        if(Math.hypot(px-press[0],py-press[1])<9)return;
        dragging=true;clearTimeout(hoverTimer);over=null;react(3);
      }
      if(!reduce.matches&&!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;if(!dragging)return;ghost.hidden=false;ghost.style.transform='translate('+Math.max(0,Math.min(innerWidth-49,px+15))+'px,'+Math.max(0,py-52)+'px)'});
    },{passive:true,capture:true});
    for(const n of ['pointerup','pointercancel','drop','dragend','blur'])listen(window,n,finish,n!=='blur');
    listen(document,'visibilitychange',()=>{if(document.hidden){playing=false;finish();clearTimeout(minuteTimer);clearTimeout(burstTimer);clearTimeout(hoverTimer);shown=-1;over=null;action=-1}else queue()});
    function notice(changes){
      if(!playing||!armed||performance.now()>armed)return;
      for(const c of changes){
        const n=c.target.nodeType===1?c.target:c.target.parentElement;
        const status=n?.closest('[role="status"],[role="alert"]')||c.addedNodes[0]?.closest?.('[role="status"],[role="alert"]');
        if(status&&/^(?:일정(?:이|을)?\s*저장(?:됨|했습니다|되었습니다|됐습니다)|Event saved)/i.test(status.textContent.trim())){
          armed=0;react(12,2200);return;
        }
      }
    }
    let armed=0;
    listen(document,'click',e=>{
      const b=e.target.closest?.('button,[role=button]');
      if(playing&&b&&/^(저장|Save)$/i.test((b.getAttribute('aria-label')||b.textContent).trim()))armed=performance.now()+8000;
    },true);
    return {weekPlan,header,notice,decorate,queue,dispose(){rules?.remove();playing=false;finish();railHost?.remove();cancelAnimationFrame(queued);[minuteTimer,hoverTimer,actionTimer,burstTimer].forEach(clearTimeout)}};
  })();

  window[RUNTIME]=runtime;
  let moreAfterClick=0;
  function isMoreTrigger(node){
    for(let p=node,d=0;p&&d<5;p=p.parentElement,d++){
      if(!inRoots(p)||p.closest(EVENT)||p.matches('main,[role="main"],[role="grid"],[role="row"],[role="gridcell"]'))break;
      if(p.hasAttribute('data-jaroo-cal-more-label'))return true;
      if([p.getAttribute('aria-label'),p.getAttribute('title'),p.textContent].some(value=>
        isMoreLabel(value)||/^(?:\+?\d{1,3}\s+more(?:\s+events?)?|\d{1,3}\s*(?:개\s*)?일정\s*더\s*보기)$/iu.test(text(value))))return true;
    }
    return false;
  }
  function nativeInputSignal(event){
    if(disposed||document.hidden)return;
    const node=event.target instanceof Element?event.target:null;
    if(!node||node.closest(OWN_UI))return;
    const more=isMonthCalendarView()&&isMoreTrigger(node);
    if(more||moreOpenLastScan||node.closest('[data-jaroo-cal-surface="more"]')){
      moreRequestUntil=more?performance.now()+1500:0;
      scheduleScan({layout:false,overlay:true});
      // Only a genuine More activation retains the late portal fallback.
      if(more){
        clearTimeout(moreAfterClick);
        moreAfterClick=setTimeout(()=>{moreAfterClick=0;if(!moreOpenLastScan){wideProbe=true;scheduleScan({layout:false,overlay:true});}},550);
      }
    }else if(node.closest('[role="banner"],header,[data-jaroo-cal-surface="sidebar"],[role="complementary"]')||
        (inRoots(node)&&!node.closest(EVENT))){
      // Actual navigation/root/structural changes promote to a full pass via
      // the observers. A generic click is only a geometry recheck.
      scheduleScan({layout:false,geometry:true});
    }
  }
  listen(document,'visibilitychange',()=>{
    if(document.hidden){
      stopProfile();if(searchTimer)clearTimeout(searchTimer);searchTimer=0;
      observer.disconnect();if(pending)cancelAnimationFrame(pending);pending=0;queuedAt=null;scanUrgent=false;lastScrollAt=-Infinity;lastEditAt=-Infinity;layoutProbeNeeded=false;
      clearTimeout(delayedScan);delayedScan=0;
      clearTimeout(moreAfterClick);moreAfterClick=0;moreRequestUntil=0;
      dirty=true;layoutDirty=true;layoutSnapshot=null;syncFastPaint(false);
    }else{
      observeRoots();scheduleScan({immediate:true});
      if(panelOpen&&shadow){const value=shadow.getElementById('jaroo-cal-search')?.value;
        if(normalizeSearch(value)!==findQuery)queueSearch(value);}
    }
    syncRecoveryTimer();syncHeaderLegend(enabled&&semanticEnabled&&!document.hidden);
  });
  listen(window,'storage',event=>{
    if(event.key!==PREF_KEY)return;
    const old=displayPrefs;displayPrefs=loadPreferences();applyPreferences();syncPreferenceUI();syncCategoryUI();
    if(old.font!==displayPrefs.font||old.kind!==displayPrefs.kind){uiSignature='';scheduleScan({immediate:true});renderUI();}
    else if(old.contrast!==displayPrefs.contrast){uiSignature='';scheduleScan({immediate:true,layout:false});}
  });
  listen(window,'focus',()=>scheduleScan({layout:false,geometry:true}));
  listen(window,'pageshow',()=>scheduleScan({immediate:true}));
  listen(window,'popstate',()=>scheduleScan({immediate:true}));
  if(window.navigation)listen(window.navigation,'currententrychange',()=>{
    if(route!==location.pathname+location.search)scheduleScan({immediate:true});
  });
  listen(window,'resize',()=>scheduleScan());
  // Timestamp only: no new scan on scroll, no wheel interception.
  listen(document,'scroll',noteNativeScroll,{capture:true,passive:true});
  listen(document,'click',nativeInputSignal,true);
  // The shadow editor's retargeted keyboard events otherwise look like
  // page shortcuts to Google Calendar. Capture at window before document.
  function panelKeyboard(event){
    if(!panelOpen||!host?.isConnected||!shadow)return;
    const path=event.composedPath(),target=path[0];
    if(!path.includes(host)||!(target instanceof Element)||
       !target.closest('input,textarea,select,[contenteditable="true"],[role="textbox"]'))return;
    if(event.type==='keydown')lastEditAt=performance.now();
    // Preserve browser default editing, native keyboard traversal, selection,
    // and IME. Escape closes the panel only outside composition.
    event.stopImmediatePropagation();
    if(event.type==='keydown'&&event.key==='Escape'&&!event.isComposing&&!searchComposing&&event.keyCode!==229&&target.tagName!=='SELECT'){
      event.preventDefault();setPanelOpen(false);
    }
  }
  for(const type of ['keydown','keypress','keyup'])listen(window,type,panelKeyboard,true);
  listen(document,'beforeinput',event=>{
    const target=event.composedPath()[0];
    if(target instanceof Element&&target.closest('input,textarea,[contenteditable="true"],[role="textbox"]'))lastEditAt=performance.now();
  },true);
  listen(document,'keydown',event=>{
    if(event.altKey&&event.shiftKey&&!event.ctrlKey&&!event.metaKey&&event.code==='KeyF'&&!event.isComposing&&!event.repeat&&event.keyCode!==229&&!event.defaultPrevented){
      const target=event.composedPath()[0];if(target instanceof Element&&(target.closest('input,textarea,select,[contenteditable=true],[role=textbox]')||target.isContentEditable))return;
      if(document.querySelector('[role="dialog"][aria-modal="true"]'))return;
      event.preventDefault();setupUI();setPanelOpen(true);panelFilter='all';uiSignature='';renderUI();shadow.getElementById('jaroo-cal-search').focus();return;
    }
    if(event.key==='Enter'||event.key===' '||event.key==='Escape')nativeInputSignal(event);
  },true);
  listen(document,'click',event=>{
    const node=event.target instanceof Element?event.target:null;
    if(!node||!inRoots(node)||node.closest(EVENT)||node.closest('[role="dialog"],[role="menu"]'))return;
    scanNumber++;
    const info=dateInfo(node);
    if(info){selectedDay=info.date;if(!isMoreTrigger(node))scheduleScan({immediate:true});}
  },true);
  // Start observing immediately, including late/replaced main roots. The
  // first scan waits for a rendering frame instead of document-idle.
  listen(document,'DOMContentLoaded',()=>scheduleScan({immediate:true}),{once:true});
  observeRoots();scheduleScan({immediate:true});syncRecoveryTimer();
  // LIFECYCLE_END
  // END_JAROO_LIFECYCLE
})();
