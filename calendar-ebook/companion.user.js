// ==UserScript==
// @name         Jaroo · Google Calendar E-Book Companion
// @namespace    jaroo.calendar.ebook
// @version      0.11.7
// @description  Cool E-Ink Graph Paper · native Calendar event labels, More popup and local agenda.
// @match        https://calendar.google.com/calendar/*
// @run-at       document-start
// @noframes
// @grant        none
// @updateURL    https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/calendar-ebook-v0.1/calendar-ebook/companion.user.js
// @downloadURL  https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/calendar-ebook-v0.1/calendar-ebook/companion.user.js
// ==/UserScript==
/* JAROO DOODLE 2.6.0 | Guide 1.33 */

/*
 * Jaroo Calendar E-Book v0.11.7 · 2027-01-02
 * Retain paired CSS 0.11.7; isolate panel keyboard and coalesce interaction scans.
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
  if(window[RUNTIME]?.version==='0.11.7')return;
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
  const firstPaint=installFirstPaint("@font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono Regular\"),local(\"IBMPlexMono-Regular\"),local(\"IBM Plex Mono\");\n    font-weight:400;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono Medium\"),local(\"IBMPlexMono-Medium\"),local(\"IBM Plex Mono\");\n    font-weight:500;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono SemiBold\"),local(\"IBMPlexMono-SemiBold\"),local(\"IBM Plex Mono\");\n    font-weight:600;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Cal Plex Latin\";\n    src:local(\"IBM Plex Mono Bold\"),local(\"IBMPlexMono-Bold\"),local(\"IBM Plex Mono\");\n    font-weight:700;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n@media(forced-colors:none){\n:where(html[data-jaroo-calendar-theme=\"ebook\"]){color-scheme:light!important;--jaroo-cal-boot-font:\"Jaroo Cal Plex Latin\",\"Pretendard Variable\",\"Pretendard\",\"Noto Sans KR\",sans-serif;background-color:#EFF1F3!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] body){background-color:#EFF1F3!important;color:#141E36!important;font-family:var(--jaroo-cal-boot-font)!important;--gm3-sys-color-background:#EFF1F3!important;--gm3-sys-color-surface:#F2F4F6!important;--gm3-sys-color-surface-container-low:#EFF1F3!important;--gm3-sys-color-surface-container:#E6EAEF!important;--gm3-sys-color-surface-container-high:#E6EAEF!important;--gm3-sys-color-on-surface:#141E36!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] :is(main,[role=\"main\"])){background-color:#EFF1F3!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] :is([role=\"banner\"],[role=\"complementary\"])){background-color:#E6EAEF!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] body[data-viewfamily=\"EVENT\"][data-viewkey=\"MONTH\"] div.SGWAac){background-color:#EFF1F3!important}\n:where(html[data-jaroo-calendar-theme=\"ebook\"] body[data-viewfamily=\"EVENT\"][data-viewkey=\"MONTH\"] :is(main,[role=\"main\"]) [role=\"grid\"]:has([data-datekey]):not(:is([role=\"dialog\"] *,[role=\"menu\"] *,[role=\"listbox\"] *,[role=\"complementary\"] *,[role=\"grid\"] [role=\"grid\"]))){background-color:#EFF1F3!important;background-image:linear-gradient(to right,rgba(85,97,105,.055) 1px,transparent 1px),linear-gradient(to bottom,rgba(85,97,105,.055) 1px,transparent 1px)!important;background-size:22px 22px!important}\n}",'--jaroo-cal-style-version','jaroo-calendar-first-paint');
  // BEGIN_JAROO_MODEL
  // MODEL_BEGIN -- date-only values never acquire an invented time/duration.
  const Model = (() => {
    const PALETTE = Object.freeze({
      meeting: '#BCEBE9', manage: '#ACF0DC', plan: '#DCD2FB', action: '#F3BFE1',
      travel: '#98DFED', personal: '#C8E4FA', holiday:'#D4D9DB', other:'#C6CED3', important: '#BBCDF9', archived: '#A2A8AC', stopped: '#C83B42'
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
  const VERSION = '0.11.7';
  const CSS_VERSION = '0.11.7';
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
      color-scheme:light;color:#141E36;font:13px/1.55 var(--jd-body,"Jaroo Cal Plex Latin",Pretendard,sans-serif);
      pointer-events:none;text-align:left;direction:ltr}
    *{box-sizing:border-box}
    [hidden]{display:none!important}
    button,input,textarea{font:inherit}
    button{color:inherit;cursor:pointer}
    button:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{
      outline:2px solid #517E89;outline-offset:2px}
    .wrap{display:flex;flex-direction:column;align-items:flex-end;gap:10px}
    .launch{pointer-events:auto;display:flex;align-items:center;gap:9px;min-height:38px;
      padding:8px 14px;background:#EFF1F3;border:1px solid transparent;border-radius:999px;
      box-shadow:0 4px 12px #27303826,0 1px 3px #27303812;color:#303438;font-weight:600}
    .launch:hover{background:#E6EAEF}
    .launch-dot{width:6px;height:6px;background:#F3BFE1;border-radius:50%;flex:none}
    .panel{background:linear-gradient(90deg,var(--jd-grid) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(var(--jd-grid) 1px,transparent 1px) 0 0/22px 22px,var(--jd-sheet,#eff1f3);pointer-events:auto;width:390px;max-width:calc(100vw - 32px);
      max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);overflow:auto;
      background-color:#eff1f3;border:1px solid #303438;border-radius:12px;
      box-shadow:0 5px 16px #27303822;overscroll-behavior:contain;scrollbar-width:thin}
    .head{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:16px 16px 12px;border-bottom:1px solid #C5CDD0;margin-bottom:10px}
    .brand{font-family:var(--jd-heading,"IBM Plex Mono","Pretendard Variable",Pretendard,sans-serif);font-size:17px;font-weight:700;letter-spacing:-.3px;background:linear-gradient(transparent 54%,#F3BFE1 54% 93%,transparent 93%);width:max-content;max-width:100%}
    .date{font-size:13px;color:#535B60;margin-top:4px;font-variant-numeric:tabular-nums}
    .close{min-width:32px;min-height:32px;padding:0;border:1px solid #C5CDD0;
      border-radius:8px;background:transparent;font-size:21px;line-height:1}
    .close:hover{background:#DCE2E4}
    .filters{display:flex;gap:4px;background:#E6EAEF;border:1px solid #C5CDD0;border-radius:5px;padding:4px;margin:0 16px 12px}
    .filters button{flex:1;min-width:0;padding:7px 4px;border:0;border-radius:6px;
      background:transparent;color:#535B60;white-space:nowrap}
    .filters button[aria-pressed=true]{background:#DCE3EB;color:#141e36;box-shadow:none;font-weight:600}
    .control-stack{display:grid;gap:7px;padding:0 16px 10px}
    .control-stack label,.pref-field{display:grid;gap:4px;font-size:12px;font-weight:600;color:#41494D}
    .control-stack input,.control-stack select,.pref-field select{width:100%;min-height:32px;padding:5px 8px;border:1px solid #B9C1C5;border-radius:4px;background:#EFF1F3;color:#141E36;font:inherit}
    .find-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:end}
    .pref-field input[type=range]{width:100%;accent-color:#303438}
    .pref-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .summary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
    .summary-item{font-size:12px;display:flex;justify-content:space-between;gap:6px;padding:5px 7px;background:#E6EAEF;border-radius:4px}
    .summary-item b{font-variant-numeric:tabular-nums}
    .event-title-ink mark{background:linear-gradient(transparent 57%,#F3BFE1 57% 91%,transparent 91%);color:#141E36}
    .density-list{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:8px 0}
    .density-day{display:flex;flex-direction:column;text-align:center;padding:3px 0;font-size:11px;border:1px solid #C5CDD0}
    .density-day[data-level="0"]{background:#F2F4F6}
    .density-day[data-level="1"]{background:#DBE1E4}
    .density-day[data-level="2"]{background:#B8CCD1}
    .density-day[data-level="3"]{background:#8CAEB8}
    .density-day[data-level="4"]{background:#517E89;color:white}
    .scope{font-size:13px;color:#5C676D;margin:0 16px 13px;overflow-wrap:anywhere}
    .status{font-size:13px;color:#535B60;padding:9px 11px;margin:0 16px 12px;
      background:#E6EAEF;border-radius:7px;overflow-wrap:anywhere}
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
    .tag.priority{color:#303438;background:#E6EAEF}
    .tag.category{color:#535B60;background:transparent;font-weight:500;padding-inline:0}
    .tag.category[data-kind=label]{padding:0 4px;background:color-mix(in srgb,var(--category-tone) 38%,#F2F4F6);border:1px solid #30343820;border-radius:3px}
    .category-icon{width:12px;height:12px;display:inline-block;vertical-align:-1px;margin-inline-end:4px;background:currentColor;mask:var(--category-icon) center / contain no-repeat}
    .event[data-status] .tag.category{background:transparent}
    .tag.state{color:var(--ink,#535B60);background:#F2F4F6}
    .pin{width:30px;min-height:30px;background:transparent;border:1px solid #C5CDD0;
      border-radius:6px;padding:0;font-size:17px;line-height:1.2;color:#737D83}
    .pin[aria-pressed=true]{color:#303438;border-color:#51606E}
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
    .action{font-size:13px;min-height:33px;padding:5px 9px;background:#E6EAEF;
      border:1px solid #B9C1C5;border-radius:6px}
    .action:hover{background:#DCE2E4}
    textarea{width:100%;min-height:145px;resize:vertical;background:#E6EAEF;color:#141E36;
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
  @media screen and (forced-colors:none){:is(.actions .action,.find-line button,button.close){box-sizing:border-box;min-height:44px;padding:9px 14px;border:1px solid #b9c0c5;border-radius:7px;background:#eceff1;color:#252b30;box-shadow:2px 3px 0 #51606e33;max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.35}:is(.actions .action,.find-line button,button.close):is(.active,[aria-pressed=true],:active){background:#DCE3EB;box-shadow:none;transform:none}:is(.actions .action,.find-line button,button.close):focus-visible{outline:2px solid #283846;outline-offset:2px}@media(hover:hover) and (prefers-reduced-motion:no-preference){:is(.actions .action,.find-line button,button.close):hover:not(:active,.active,[aria-pressed=true],:disabled){transform:translateY(-1px);box-shadow:3px 4px 0 #51606e42}}@media(max-width:1100px){:is(.actions .action,.find-line button,button.close){padding-inline:11px}}@media(max-width:520px){:is(.actions .action,.find-line button,button.close){padding-inline:9px}}.panel,.popup{border:2px solid #141E36;border-radius:12px;box-shadow:none;}.head,.popup-head{align-items:flex-start;gap:12px}.brand{background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20180%2018%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20fill%3D%22%23F3BFE1%22%20d%3D%22M1%203Q16%200%2036%202T76%202Q93%200%20114%202T153%202Q171%201%20180%202L178%2014Q160%2013%20142%2015T101%2015Q82%2013%2065%2015T27%2014L0%2016Z%22/%3E%3C/svg%3E") left 95%/100% 43% no-repeat}.filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:9px;padding:0;background:none;border:none}.filters button{border:1px solid #b9c0c5;padding:9px;min-height:44px;background:#eceff1;border-radius:7px;box-shadow:2px 3px 0 #51606e33}.filters button[aria-pressed=true]{background:linear-gradient(#ACF0DC,#ACF0DC) center 82%/56% 4px no-repeat #DCE3EB;box-shadow:none;border-color:#141E36;font-weight:700}.actions{gap:12px}.event{border-radius:0;box-shadow:none;border:0;border-bottom:1px solid #c8cfd4;padding:12px 14px 15px;min-width:0;align-items:start}.event[data-semantic=true]:not([data-status]) .event-title-ink{background-size:100% .67em;background-position:left 94%;box-decoration-break:clone;-webkit-box-decoration-break:clone}.find-line input{min-width:0;flex:1}.find-line{gap:9px}.control-stack{min-width:0}.pref-grid{align-items:start}}`;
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
    else if (enabled && cssVersion !== CSS_VERSION) { notes.push('E-Book v0.11.7 CSS가 필요해. 같은 채널의 Stylus 스타일을 확인해줘.'); status.classList.add('warn'); }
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

  const CATEGORY_ICONS=Object.freeze({"meeting": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2213%22%20role%3D%22img%22%20aria-label%3D%22%ED%9A%8C%EC%9D%98%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6470)%20translate(-50.00%20-46.00)%22%20stroke-width%3D%223.864%22%3E%3Cg%20transform%3D%22rotate(0%2050%2045)%22%3E%3Cpath%20d%3D%22M6%2061Q6%2043%2021%2044Q35%2044%2037%2061Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M11%2034a10%2010%200%201%200%2020%200a10%2010%200%201%200%20-20%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M64%2061Q66%2044%2079%2044Q94%2045%2094%2061Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M70%2034a10%2010%200%201%200%2020%200a10%2010%200%201%200%20-20%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M6%2065a44%2012%200%201%200%2088%200a44%2012%200%201%200%20-88%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M31%2085Q34%2067%2050%2068Q66%2068%2069%2085Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M39%2058a11%2011%200%201%200%2022%200a11%2011%200%201%200%20-22%200Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M34%207H66V24H49L40%2031V24H34Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M42%2015H44M50%2015H52M58%2015H60%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "manage": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2278%22%20role%3D%22img%22%20aria-label%3D%22%EC%97%B0%ED%95%84%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6484)%20translate(-100.86%20-46.88)%22%20stroke-width%3D%223.856%22%3E%3Cpath%20d%3D%22M57%2084L68%2060L124%2013Q131%206%20139%2015Q150%2026%20140%2032L85%2079Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M57%2084L68%2060L85%2079Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M57%2084L63%2073L69%2082Z%22%20fill%3D%22currentColor%22%20%2F%3E%3Cpath%20d%3D%22M116%2020L125%2012Q132%206%20141%2016Q149%2025%20140%2032L133%2038Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M109%2026L116%2020L133%2038L126%2045Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M72%2065L113%2030M81%2074L122%2040M114%2026L126%2039%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "plan": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%222%22%20role%3D%22img%22%20aria-label%3D%22%EC%A0%84%EB%9E%B5%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.7561)%20translate(-53.35%20-42.64)%22%20stroke-width%3D%223.307%22%3E%3Cg%20transform%3D%22rotate(-6%2050%2045)%22%3E%3Cpath%20d%3D%22M17%2077L23%2065H76L83%2077Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M27%2065Q25%2045%2049%2034L35%2036L25%2026L49%2013L52%205Q81%2021%2072%2065Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M52%205Q88%2012%2082%2057L72%2059Q74%2028%2052%205Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M46%2023a2%202%200%201%200%204%200a2%202%200%201%200%20-4%200Z%22%20fill%3D%22currentColor%22%20%2F%3E%3Cpath%20d%3D%22M34%2058Q36%2048%2051%2042M24%2072H66%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "action": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%227%22%20role%3D%22img%22%20aria-label%3D%22%EC%B2%B4%ED%81%AC%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cpath%20d%3D%22M6%2034l9-10%2013%2011L50%207l10%208-30%2042Z%22%20class%3D%22%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M10%2020l37-4q-1%2017-15%2010l-3-5q-2%2011-13%209Z%22%20class%3D%22%22%20fill%3D%22currentColor%22%20%2F%3E%3Cpath%20d%3D%22M17%2022l3%203m15-5%203%203%22%20class%3D%22glare%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M24%2038q5%206%2012-2M53%2034v10m-5-5h10%22%20class%3D%22%22%20fill%3D%22none%22%20%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "travel": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2295%22%20role%3D%22img%22%20aria-label%3D%22%EC%97%AC%ED%96%89%EA%B0%80%EB%B0%A9%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6859)%20translate(-49.51%20-45.96)%22%20stroke-width%3D%223.645%22%3E%3Cg%20transform%3D%22rotate(7%2050%2045)%22%3E%3Cpath%20d%3D%22M35%2023V6H65V23M27%2078V85M73%2078V85%22%20%2F%3E%3Cpath%20d%3D%22M21%2019h58q9%200%209%209v42q0%209%20-9%209h-58q-9%200%20-9%20-9v-42q0%20-9%209%20-9Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M25%2019H33V79H25ZM67%2019H75V79H67Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M43%2042L59%2035L65%2049L49%2056Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M18%2029V46M49%2044L56%2041%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "personal": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%2291%22%20role%3D%22img%22%20aria-label%3D%22%EC%A7%91%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6474)%20translate(-49.80%20-44.12)%22%20stroke-width%3D%223.862%22%3E%3Cg%20transform%3D%22rotate(-3%2050%2045)%22%3E%3Cpath%20d%3D%22M18%2042L50%2014L83%2042V81H18Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M6%2041L50%205L94%2041L86%2050L50%2020L14%2050Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M33%2081V54H52V81Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M60%2050H75V66H60Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M46%2067H47M7%2081H92%22%20%2F%3E%3Cpath%20d%3D%22M67%2051V64M61%2058H74%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "holiday": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%22136%22%20role%3D%22img%22%20aria-label%3D%22%EC%84%A0%EB%AC%BC%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cg%20transform%3D%22translate(32%2032)%20scale(0.6896)%20translate(-48.48%20-44.10)%22%20stroke-width%3D%223.625%22%3E%3Cg%20transform%3D%22rotate(-6%2050%2045)%22%3E%3Cpath%20d%3D%22M15%2035H85V81H15Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M12%2023h76q3%200%203%203v9q0%203%20-3%203h-76q-3%200%20-3%20-3v-9q0%20-3%203%20-3Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M43%2023C-7%2014%2034%20-12%2050%2020C70%20-11%20105%2018%2057%2023V81H43Z%22%20fill%3D%22none%22%20%2F%3E%3Cpath%20d%3D%22M43%2023H57M43%2038H57%22%20%2F%3E%3Cpath%20d%3D%22M21%2045V67M21%2074H35%22%20%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")", "other": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22-3%20-3%2070%2070%22%20data-art%3D%22104%22%20role%3D%22img%22%20aria-label%3D%22%EC%B1%84%ED%8C%85%22%20fill%3D%22none%22%20color%3D%22%23141E36%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%3E%3Cpath%20class%3D%22%22%20d%3D%22M12%2012Q45%200%2055%2018t-5%2024q-6%204-13%204L20%2057l4-11Q6%2044%205%2029t7-17ZM19%2031q10%2014%2024-3%22%20fill%3D%22none%22%20%2F%3E%3Ccircle%20cx%3D%2222%22%20cy%3D%2224%22%20r%3D%223%22%20fill%3D%22currentColor%22%20stroke%3D%22none%22%20%2F%3E%3Ccircle%20cx%3D%2239%22%20cy%3D%2222%22%20r%3D%223%22%20fill%3D%22currentColor%22%20stroke%3D%22none%22%20%2F%3E%3Cpath%20class%3D%22popInk%22%20d%3D%22M11%2012%206%207m12%201-2-6m30%206%204-6m3%2011%207-4%22%20%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E\")"});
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
          color:#141E36;pointer-events:none;color-scheme:light}
        :host([hidden]),[hidden]{display:none!important}*{box-sizing:border-box}
        .row{display:flex;align-items:center;gap:12px;list-style:none;padding:0;margin:0;
          height:32px;white-space:nowrap;width:max-content}.row.short{gap:10px}
        .item{display:inline-flex;align-items:center;gap:6px;color:#141E36;border:0;background:transparent;padding:4px 0;border-radius:3px;white-space:nowrap}
        .item:hover{box-shadow:inset 0 -1px #737D83}
        .item[aria-pressed=true]{background:#141E360d;border-radius:4px;font-weight:700}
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
        .popup{position:fixed;pointer-events:auto;background:#F2F4F6;border:1px solid #B9C1C5;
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
const JAROO_ONE_INK=[[1,"전구",["아이디어","발상","영감"],"<g transform=\"rotate(-1.3 32 32)\"><path d=\"M26 49C25 41 8 37 10 21C12 2 39 -2 50 11C61 26 46 38 41 45L39 51Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M17 23Q17 14 27 10M55 32l3 -6M58 36l4 -6M6 22l-6 -1M12 8L5 2M36 1l1 -5M52 7l6 -6\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.15\"/><path d=\"M26 30Q34 18 43 26L39 42L28 44Z\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"0\"/><path d=\"M31 48C30 34 19 30 24 26C30 23 37 39 37 25C37 17 28 19 32 27S45 30 43 23C41 15 35 31 36 46M24 48L41 44Q45 46 41 49L26 53Z M26 53Q26 60 39 55L41 49M31 57Q37 66 39 55\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/></g><path d=\"M5 66L29 64L18 68L53 65L43 69L64 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","기획·판단"],[2,"전략",["수주전략","핵심 전략"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M11 55Q10 33 31 30L13 33L7 23L28 10L31 2L39 11Q59 17 53 54ZM9 55Q30.12 53.21 55 53L58 60H6Z\" stroke-width=\"1.6\"/><path d=\"M35 16Q46 25 39 45M14 24l3 1M23 19l4 -1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기획·판단"],[3,"과녁",["목표","달성"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 35a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z M11 35a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M21 35a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M28 35Q39.38 23.83 52 10L59 9L63 2L54 5L53 0L46 9L46 16\" stroke-width=\"1.6\"/><path d=\"M8 36Q9 26 14 22\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기획·판단"],[4,"분기",["대안","갈림길","선택지"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M26 58V39Q26 31 17 24L9 32Q7.60 20.43 5 7L28 12L21 18L32 29Q37.79 22.39 45 15L38 9Q48.06 6.83 60 5L55 28L50 21L36 38Q36.28 47.21 37 58Z\" stroke-width=\"1.6\"/><path d=\"M30 53V39M12 14l6 6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기획·판단"],[5,"저울",["비교","장단점","균형"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M32 6Q30.97 27.61 31 53M16 59L19 53H44L48 59ZM4 20Q28.45 16.81 57 12M13 19Q8.80 28.85 3 40H24L13 19M3 40Q13 57 24 40M50 14Q45.49 23.24 40 34H61L50 14M40 34Q51 52 61 34\" stroke-width=\"1.6\"/><path d=\"M28 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M8 23l47 -7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기획·판단"],[6,"놀람",["주의","위험","놀람"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M8 20Q5.02 12.99 1 5M30 13Q31.13 7.05 32 0M51 19Q55.85 13.29 62 7M17 23Q32 15 46 22L40 39Q33 48 23 40ZM25 54a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M23 26L26 34M53 31l9 -1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기획·판단"],[7,"체크",["완료","해결","성공"],"<g transform=\"rotate(0 32 32)\"><path d=\"M10 16Q23 0 44 9C68 18 60 57 32 58C6 59 -1 32 10 16ZM12 26Q13 19 21 15\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M16 32L28 43L54 12\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"2.8\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M5 66L29 64L18 68L53 65L43 69L64 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","기획·판단"],[8,"체크목록",["체크리스트","할 일","준비사항"],"<g transform=\"rotate(1.3 32 32)\"><path d=\"M14 9L55 12L46 60L4 56Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M16 14L9 51L31 54M37 14L50 16L45 35M24 7L25 3L37 4L37 8L42 9L41 15L19 13L20 7Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.25\"/><path d=\"M16 22l3 4 6 -8M14 34l3 3 6 -7M12 45l3 3 6 -7\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"2\"/><path d=\"M30 24l12 1M27 35l11 1M25 46l8 1M36 55L53 22Q59 18 60 25L42 57L35 61ZM51 27l6 3M37 53l6 3\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 67L23 65L17 68L49 65M38 69L61 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","기획·판단"],[9,"별",["즐겨찾기","핵심","중요"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M32 3Q35.98 11.82 41 22L62 25Q54.37 31.14 46 39L50 60Q41.24 55.44 31 50L11 59Q13.22 49.32 16 38L1 22Q11.11 21.21 23 21Z\" stroke-width=\"1.6\"/><path d=\"M27 23l5 -12M13 30l8 8 -3 12M50 6l-4 8M58 14l-6 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기획·판단"],[10,"질문",["궁금","질문","의문"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 21C5 2 47 -6 53 14Q60 33 36 39L34 44H23Q20 33 33 28C49 20 26 9 21 23ZM22 55a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M12 17Q16 7 28 7M54 36l7 4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기획·판단"],[11,"스톱워치",["발표시간","분 발표","타이머","발표 시간"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 35a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z M24 10L23 3L38 2L39 9ZM48 17l6 -7 5 5 -6 6M31 35Q37.23 28.79 44 21\" stroke-width=\"1.6\"/><path d=\"M28 35a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M13 35h4M31 16v4M31 51v4M46 35h4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","업무·제안"],[12,"달력",["마감","기한","제출일","월\\s*\\d+일"],"<g transform=\"rotate(0 32 32)\"><path d=\"M4 56L14 12L52 8L62 55L17 60Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M14 12L52 8L55 19L16 23Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M14 12L17 60M8 52L13 32M20 14Q15 1 22 3Q25 3 24 9M33 12Q28 0 35 1Q38 2 37 7M45 11Q41 0 46 0Q50 1 49 7M22 32l5 -1M33 31l5 -1M44 30l4 -1M23 43l4 -1M33 42l4 -1M41 44a7 7 0 1 1 14 -1a7 7 0 1 1 -14 1M44 43l3 3 5 -7\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 68Q19 65 33 66L21 69L54 65M43 68L63 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","업무·제안"],[13,"회의",["회의","미팅","협의"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M41 18a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M23 35a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M2 48V32Q11 24 20 32L22 39M41 35Q50 22 58 32L62 47M2 46Q10.77 43.83 21 41M41 40Q50.27 42.04 61 45M16 60Q17 40 32 44Q46 43 47 60\" stroke-width=\"1.6\"/><path d=\"M24 8l4 6M35 11l3 -7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","업무·제안"],[14,"발표",["발표","슬라이드","장표"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 6Q29.75 4.84 60 4L58 43Q33.58 42.98 5 45ZM29 46Q24.21 52.65 18 60M35 45Q40.46 51.95 47 60M32 45V58M12 34Q17.67 29.10 24 23L34 29Q41.96 21.79 51 13M43 13H51V20\" stroke-width=\"1.6\"/><path d=\"M10 11l43 -2M14 38h36\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","업무·제안"],[15,"마이크",["스크립트","발표자","대본"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M31 3h1q10 0 10 10v17q0 10 -10 10h-1q-10 0 -10 -10v-17q0 -10 10 -10Z M14 26Q13 48 32 47Q51 46 49 24M32 48V58M20 59H45\" stroke-width=\"1.6\"/><path d=\"M22 17h7M22 23h6M36 16h6M37 22h5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","업무·제안"],[16,"계약",["계약","서명","협약"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M11 6Q27.55 4.83 47 4L49 19M11 6Q10.04 29.94 8 58L50 60Q49.53 50.34 49 39M26 46L30 36L54 11L61 17L36 42ZM49 17l6 6\" stroke-width=\"1.6\"/><path d=\"M17 15h19M16 22h12M14 49q6 -11 7 1l14 -2\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","업무·제안"],[17,"제안서",["제안서","보고서","문서"],"<g transform=\"rotate(0 32 32)\"><path d=\"M12 9L46 13L41 62L3 55Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M19 3L49 7L58 21L50 58L10 51Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M49 7L46 19L58 21M23 13L40 15L38 23L21 21ZM17 30L46 34M14 47L23 48M39 44l3 -5 1 5 5 2 -5 1 -3 5 -1 -5 -4 -2Z\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M18 37L36 39\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5\"/><path d=\"M17 36l18 3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 67L23 65L17 68L49 65M38 69L61 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","업무·제안"],[18,"트로피",["수주 성공","낙찰","우승","트로피"],"<g transform=\"rotate(1.3 32 32)\"><path d=\"M15 14Q-2 8 4 24Q8 34 24 35M51 12Q67 5 61 22Q57 32 44 34M15 9L51 6Q54 33 36 39L36 47L46 49L46 53L52 53L54 59L14 61L16 54L21 54L21 50L30 48L30 39Q15 37 15 9Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M19 13L20 22M20 54L46 53\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M32 16L35 22L41 24L35 27L33 33L30 27L24 25L30 22Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 68Q19 65 33 66L21 69L54 65M43 68L63 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","업무·제안"],[19,"조직도",["조직","담당자","업무분장"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M23 4h18q2 0 2 2v10q0 2 -2 2h-18q-2 0 -2 -2v-10q0 -2 2 -2Z M32 18V30M10 41V31L54 29V41M32 30V42M4 42h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z M26 42h12q2 0 2 2v10q0 2 -2 2h-12q-2 0 -2 -2v-10q0 -2 2 -2Z M48 41h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M26 11h12M6 49h6M29 49h5M51 48h6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","업무·제안"],[20,"인수인계",["인수인계","위임","이관"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M3 14Q9.37 16.93 17 20L26 17L34 26L28 30L21 26L14 33L3 30M62 48Q56.41 45.88 50 43L41 47L32 39L37 34L44 38L51 32L62 35M25 6Q45 0 52 19L44 16M52 19L55 10M39 57Q16 62 11 43L8 51M11 43l9 4\" stroke-width=\"1.6\"/><path d=\"M10 17l-4 13M57 35l-4 10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","업무·제안"],[21,"돈주머니",["예산","억원","만원","사업비"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M24 17Q20.47 10.93 16 4L28 7L36 2L48 5Q44.24 10.47 40 17C67 41 62 63 33 59C1 65 -2 39 24 17ZM21 17Q31.11 16.29 43 16L44 20Q32.97 20.67 20 21Z\" stroke-width=\"1.6\"/><path d=\"M12 40q0 -6 7 -13M21 32l6 14 5 -12 6 12 5 -15M20 38h25\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","금융"],[22,"계산기",["계산","산정","정산"],"<g transform=\"rotate(0 32 32)\"><path d=\"M18 3L59 11L60 16L47 60L4 54L3 50Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M58 12L44 56L4 50M17 33l9 1M22 29l-2 9M31 35l6 1M14 43l5 1M25 45l5 1M41 33l5 1 -5 15 -5 -1Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M17 22L21 10L52 15L48 27Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M45 17l-1 5\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.2\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M5 66L29 64L18 68L53 65L43 69L64 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","금융"],[23,"매출",["매출","상승","성장률"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M5 5Q5.33 28.92 6 57L60 56M13 49V38H21V49ZM29 49V30H37V49ZM45 49V21H54V49ZM12 30Q18.38 23.50 26 16L36 20Q44.97 11.91 56 3M45 4L56 3V13\" stroke-width=\"1.6\"/><path d=\"M8 61h36\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","금융"],[24,"하락",["하락","손실","감소"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 7Q4.86 29.07 5 55L60 58M13 49V21H22V49ZM29 49V31H38V49ZM45 49V41H54V49ZM13 10Q20.75 15.16 30 21L39 17Q48.27 25.20 59 35L58 25M59 35L49 34\" stroke-width=\"1.6\"/><path d=\"M10 59l24 2\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","금융"],[25,"카드",["카드","결제"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 19Q1 13 7 13L55 8Q60 8 61 14L63 45Q62 50 56 50L9 55Q4 55 4 51ZM4 24Q30.13 20.37 61 18M4 31Q30.14 27.48 61 25M13 36h8q2 0 2 2v5q0 2 -2 2h-8q-2 0 -2 -2v-5q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M29 44l15 -1M48 42h7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","금융"],[26,"영수증",["영수증","경비","증빙"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M14 4L20 9L26 4L32 8L39 3L44 7L51 3Q52.71 29.19 53 60L46 55L39 60L32 56L24 61L19 56L12 60Z\" stroke-width=\"1.6\"/><path d=\"M20 17h21M19 24h13M40 24h5M20 31h14M40 31h5M19 39h26\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","금융"],[27,"지갑",["지출","가계부","소비"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M54 20L51 8L10 14Q2 16 5 27L7 52Q9 57 17 56L56 53L55 42M8 22Q30.05 20.19 56 19L57 30M60 29Q51.28 29.78 41 30Q30 36 41 43L61 42Z\" stroke-width=\"1.6\"/><path d=\"M42 36a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M11 27l17 -1M13 49h16\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","금융"],[28,"동전",["수익","이익","원가"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M13 29a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z M18 29a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M15 20Q-7 53 25 57Q41 59 51 45M24 22l6 14 5 -11 5 11 6 -14M23 28h24\" stroke-width=\"1.6\"/><path d=\"M8 39l6 6M12 47l5 5M48 5l3 -5\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","금융"],[29,"은행",["은행","대출","금리"],"<g transform=\"rotate(0 32 32)\"><path d=\"M2 21Q15.91 12.91 32 3L62 19ZM7 25H57M10 50V26H17V50M28 49V26H35V49M46 50V26H53V50M5 51Q29.36 49.72 58 50L62 58Q34.42 59.53 2 59Z\" stroke-width=\"1.6\"/><path d=\"M14 30v16M31 30v16M49 30v16M29 14a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","금융"],[30,"포트폴리오",["포트폴리오","비중","배분"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M4 16Q29.27 14.16 59 14L61 53Q35.67 53.00 6 55ZM23 15L24 7H40L42 15M4 24Q14.52 28.31 27 33M37 33Q47.67 28.62 60 23M28 28h8q1 0 1 1v8q0 1 -1 1h-8q-1 0 -1 -1v-8q0 -1 1 -1Z\" stroke-width=\"1.6\"/><path d=\"M10 49l40 -1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","금융"],[31,"송전탑",["송전","전력계통","계통운영"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M14 61Q23.38 34.20 32 2L50 60M24 28Q32.54 34.27 43 41L18 52M40 28Q31.41 34.20 21 41L47 51M9 18Q30.14 16.77 55 17L39 11H24ZM4 32Q29.80 32.14 60 30L46 25H17Z\" stroke-width=\"1.6\"/><path d=\"M9 18v6M54 18v5M5 33v6M59 31v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","에너지"],[32,"번개",["전기","전력","전압"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M37 2Q24.21 17.71 9 36L27 35Q24.70 47.52 21 62L56 23Q47.30 24.26 37 25Z\" stroke-width=\"1.6\"/><path d=\"M29 21l-9 11M48 44l8 5M13 17l-8 -6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","에너지"],[33,"발전소",["발전소","발전실적","화력"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 57Q4.51 45.47 6 32L22 24V33L37 23V32L57 24Q58.60 39.16 60 57ZM11 28Q11.60 19.23 13 9L21 8V24M43 29Q43.02 18.40 44 6H51L54 25M30 36Q26.30 41.05 22 47H30L28 54Q32.41 48.33 38 42H30Z\" stroke-width=\"1.6\"/><path d=\"M10 40h7M11 46h6M44 40h8M44 46h8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","에너지"],[34,"태양광",["태양광","태양전지"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M3 44Q8.29 32.14 14 18L59 21Q56.66 33.35 55 48ZM31 48L30 56M16 58Q29.80 58.49 46 59M10 31Q31.58 33.01 57 34M28 20Q24.42 31.86 21 46M44 21Q41.81 32.98 39 47\" stroke-width=\"1.6\"/><path d=\"M35 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z M28 8h3M49 8h5M47 2l3 -3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","에너지"],[35,"풍력",["풍력","터빈"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M28 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M30 21Q25 3 32 1L35 21M36 24Q60 23 61 32L35 28M30 29Q14 53 5 44L28 25M31 31Q29.30 44.31 28 60L37 59Q35.96 45.62 34 30\" stroke-width=\"1.6\"/><path d=\"M12 26l7 -3M42 11l5 6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","에너지"],[36,"배터리",["ESS","배터리","충전"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 15Q26.98 13.61 54 13L55 48Q31.96 48.03 5 50ZM55 24L62 25V37L55 38M11 23V43H19V23ZM26 23V42H34V22ZM41 22V42H48V22Z\" stroke-width=\"1.6\"/><path d=\"M9 18l20 -1\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","에너지"],[37,"수소",["수소","전해조"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M18 31a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M5 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M46 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M8 53a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M42 50a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 17l4 4M47 19l-5 4M21 47l4 -5M42 40l3 3\" stroke-width=\"1.6\"/><path d=\"M26 25v12M36 25v12M26 31h10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","에너지"],[38,"파형",["주파수","파형","진동"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M2 34L12 33L18 17Q20.64 34.13 25 54L34 6Q37.19 24.40 41 46L48 23L53 33L62 32\" stroke-width=\"1.6\"/><path d=\"M5 12h7M52 53h8M11 49h4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","에너지"],[39,"계량기",["계량","검침","전력량"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M14 4h36q6 0 6 6v44q0 6 -6 6h-36q-6 0 -6 -6v-44q0 -6 6 -6Z M17 24a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z M19 44h26q2 0 2 2v6q0 2 -2 2h-26q-2 0 -2 -2v-6q0 -2 2 -2Z M31 25l9 -8\" stroke-width=\"1.6\"/><path d=\"M21 24h3M32 12v4M39 49h4M23 48v3M28 48v3\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","에너지"],[40,"변전기",["변전","변압","배전"],"<g transform=\"rotate(0 32 32)\"><path d=\"M13 21h38q4 0 4 4v25q0 4 -4 4h-38q-4 0 -4 -4v-25q0 -4 4 -4Z M16 20V6H22V20M30 21V4H36V21M44 20V7H50V20M5 55H59M19 32v13M25 32v13M31 32v13M37 32v13M43 32v13\" stroke-width=\"1.6\"/><path d=\"M13 10h12M27 9h12M41 11h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","에너지"],[41,"서버",["서버","인프라"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M10 5h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z M9 23h45q3 0 3 3v10q0 3 -3 3h-45q-3 0 -3 -3v-10q0 -3 3 -3Z M10 41h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z\" stroke-width=\"1.6\"/><path d=\"M13 13h17M12 31h17M13 49h17M46 13a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M46 31a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","IT·보안"],[42,"데이터베이스",["데이터베이스","SQL","DB"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 12a23 9 0 1 0 46 0a23 9 0 1 0 -46 0Z M9 12V51C9 63 55 63 55 50V12M9 25C10 37 55 36 55 25M9 38C10 51 55 50 55 38\" stroke-width=\"1.6\"/><path d=\"M14 20v6M14 34v5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","IT·보안"],[43,"구름저장",["클라우드","백업"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M32 60V26L21 37M32 26Q36.86 31.26 43 37\" stroke-width=\"1.6\"/><path d=\"M12 33q-5 -8 5 -10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","IT·보안"],[44,"코드",["코드","함수","javascript","python"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M21 29L12 37L21 45M43 29L52 37L43 45M36 26Q32.11 36.04 28 48\" stroke-width=\"1.6\"/><path d=\"M10 15h2M17 15h2\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","IT·보안"],[45,"작업",["작업","노트북","개발","PC"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M12 9Q31.36 8.86 54 7L56 44Q34.39 45.09 9 45ZM9 45L1 55L62 54L56 44M23 53l3 -5h12l3 5M22 26l7 7 14 -16\" stroke-width=\"1.6\"/><path d=\"M17 13l31 -1M13 41h36\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","IT·보안"],[46,"네트워크",["네트워크","연동","인터페이스"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M23 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M7 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M46 11a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M47 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M3 49a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M19 17l7 8M48 16l-10 9M15 45l10 -8M39 37l10 9M20 12h25M54 18v24\" stroke-width=\"1.6\"/><path d=\"M8 20Q7.14 28.75 6 39\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","IT·보안"],[47,"자물쇠",["보안","비밀번호","암호"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M16 26h33q4 0 4 4v25q0 4 -4 4h-33q-4 0 -4 -4v-25q0 -4 4 -4Z M20 26V16C20 -1 45 -1 45 16V26M26 26V16Q32 5 39 16V26M28 39a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M32 43v7\" stroke-width=\"1.6\"/><path d=\"M17 32l1 18\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","IT·보안"],[48,"방패",["보호","안전","권한"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M32 2Q43 11 57 11Q58 50 32 61Q5 49 7 12Q22 10 32 2ZM20 31L29 40L45 21\" stroke-width=\"1.6\"/><path d=\"M13 17q1 21 14 33M38 11l10 4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","IT·보안"],[49,"반도체",["AI","인공지능","모델"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M17 13h30q4 0 4 4v30q0 4 -4 4h-30q-4 0 -4 -4v-30q0 -4 4 -4Z M23 21h18q2 0 2 2v18q0 2 -2 2h-18q-2 0 -2 -2v-18q0 -2 2 -2Z M20 3v10M31 2v11M43 4v9M20 51v9M32 51v10M44 51v8M3 21h10M3 32h10M3 43h10M51 20h10M51 31h9M51 43h10\" stroke-width=\"1.6\"/><path d=\"M24 26a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","IT·보안"],[50,"당황",["에러","오류","버그","당황"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M16 21l8 -4M38 17l8 4M17 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M37 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M26 44a5 7 0 1 0 10 0a5 7 0 1 0 -10 0Z M54 6Q43 22 54 22Q64 22 54 6Z\" stroke-width=\"1.6\"/><path d=\"M6 15l-5 -5M11 10L9 3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","IT·보안"],[51,"화면",["화면","레이아웃","UI"],"<g transform=\"rotate(0 32 32)\"><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L23 55M38 44L42 55M16 56H49M5 37H59\" stroke-width=\"1.6\"/><path d=\"M12 30l11 -13M19 30l6 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","디지털도구"],[52,"스마트폰",["스마트폰","휴대폰","갤럭시","모바일"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M21 2h22q6 0 6 6v48q0 6 -6 6h-22q-6 0 -6 -6v-48q0 -6 6 -6Z M16 11H48M16 51H47M30 56a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M23 31l11 -12M26 37l15 -16\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","디지털도구"],[53,"브라우저",["크롬","브라우저","웹사이트"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 7h46q5 0 5 5v40q0 5 -5 5h-46q-5 0 -5 -5v-40q0 -5 5 -5Z M4 19H60M12 26h14q1 0 1 1v20q0 1 -1 1h-14q-1 0 -1 -1v-20q0 -1 1 -1Z M33 28H54M33 36H49M33 44H46\" stroke-width=\"1.6\"/><path d=\"M11 13h1M18 13h1\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","디지털도구"],[54,"폴더",["폴더","디렉터리"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M6 52Q4.56 33.14 3 11L23 10L30 17L54 15L55 25M6 52Q9.97 40.13 14 26L63 24Q58.58 37.72 54 54Z\" stroke-width=\"1.6\"/><path d=\"M16 30l40 -2M9 16h10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","디지털도구"],[55,"파일",["파일","첨부","다운로드"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M12 4H36L53 20V59H10Z M36 4V20L53 19M19 30h23M19 40h21M19 49h11\" stroke-width=\"1.6\"/><path d=\"M15 10l-2 41\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","디지털도구"],[56,"기어",["설정","구성 변경","자동화"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M24 10L26 3H38L40 11L48 15L56 12L61 22L55 28V36L61 44L54 53L46 49L38 54L37 61H25L23 53L16 49L8 52L3 42L9 35V27L3 21L10 11L17 15ZM20 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" stroke-width=\"1.6\"/><path d=\"M16 28q3 -11 14 -13\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","디지털도구"],[57,"연결",["API","MCP","플러그인"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 27H17V18H29V45H17V37H5M59 26H47V17H36V44H47V36H59M29 24h6M29 37h6\" stroke-width=\"1.6\"/><path d=\"M32 3v7M24 5l3 6M41 5l-4 6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","디지털도구"],[58,"검색",["검색","조회","확인해"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M5 26a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z M10 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z M38 43Q45.04 51.12 54 60L61 53Q53.40 45.40 44 37Z\" stroke-width=\"1.6\"/><path d=\"M15 24Q16 16 25 14M45 47l4 -4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","디지털도구"],[59,"터미널",["터미널","명령어","shell"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M14 28l9 8 -9 8M30 45h16\" stroke-width=\"1.6\"/><path d=\"M10 15h2M17 15h2M25 15h2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","디지털도구"],[60,"버전",["버전","깃허브","github"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M11 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M11 53a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M40 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M17 16V47M47 20Q48 35 31 34Q17 34 17 45\" stroke-width=\"1.6\"/><path d=\"M21 40Q24 37 32 38\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","디지털도구"],[61,"자동차",["자동차","차량","M340i","BMW","G21"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M5 46Q4.44 39.57 4 32L13 26Q16.06 20.39 20 14L43 12Q46.94 18.12 52 25L60 32Q60.34 37.99 61 45H54M38 46H25M9 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M38 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M15 26Q31.08 24.88 50 25M31 14v11\" stroke-width=\"1.6\"/><path d=\"M14 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M43 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M28 32h6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","자동차"],[62,"속도계",["가속","제로백","속도","스프린트"],"<g transform=\"rotate(0 32 32)\"><path d=\"M5 33a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M12 39A21 21 0 0 1 52 39M29 37Q37.62 29.06 47 19L35 40ZM29 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M15 31l5 1M22 18l3 6M32 13v6M26 49h12\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","자동차"],[63,"타이어",["타이어","휠"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 32a20 27 0 1 0 40 0a20 27 0 1 0 -40 0Z M14 32a12 18 0 1 0 24 0a12 18 0 1 0 -24 0Z M26 5C68 -1 69 63 26 59M24 14V50M14 29Q24.47 32.19 37 35M17 43Q25.37 32.96 35 21\" stroke-width=\"1.6\"/><path d=\"M40 9l8 1M45 17l8 2M47 28l9 2M46 39l9 2M42 50l8 1\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","자동차"],[64,"주유기",["주유","고급유","연비","휘발유"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M11 6h27q3 0 3 3v44q0 3 -3 3h-27q-3 0 -3 -3v-44q0 -3 3 -3Z M15 13h19q1 0 1 1v12q0 1 -1 1h-19q-1 0 -1 -1v-12q0 -1 1 -1Z M3 58H47M41 30Q49 28 48 43C48 59 63 56 58 36L56 19Q51.84 14.41 47 9M51 15l-1 10 7 4\" stroke-width=\"1.6\"/><path d=\"M13 52h23\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","자동차"],[65,"정비",["정비","수리","교체","렌치"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M6 51Q18.00 39.05 33 26Q29 5 50 5L41 15L48 23L60 12Q62 34 41 33L15 60Q3 62 6 51ZM11 53a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M16 47Q23.50 40.25 32 32\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","자동차"],[66,"엔진",["엔진","마력","토크"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M12 21H24L29 15H43L47 21L54 22V46H46L41 52H20L15 45H9V25ZM3 27V43M4 35H9M57 26h5v17h-5M27 7h18M36 8v7\" stroke-width=\"1.6\"/><path d=\"M17 29v9M22 29v9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","자동차"],[67,"오일",["오일","윤활"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M7 22Q20.32 20.74 36 20L44 30Q52.22 26.19 62 22L60 28Q52.06 37.06 42 47L10 51ZM12 20V11H30V20M58 38Q48 53 57 54Q67 54 58 38Z\" stroke-width=\"1.6\"/><path d=\"M15 45l19 -2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","자동차"],[68,"주차",["주차","차고"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M14 4h36q5 0 5 5v37q0 5 -5 5h-36q-5 0 -5 -5v-37q0 -5 5 -5Z M30 51V62M35 51V62M25 42V14C52 9 49 36 25 31\" stroke-width=\"1.6\"/><path d=\"M13 10v32\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","자동차"],[69,"도로",["고속도로","경로","주행"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 59Q53 29 21 4H39Q67 31 56 60ZM32 9l4 6M39 23l2 7M40 42l-3 12\" stroke-width=\"1.6\"/><path d=\"M6 39l9 -8M17 24l3 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","자동차"],[70,"레이스",["서킷","랩타임","레이스"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M10 61Q14.92 34.90 19 4M19 8Q30 1 42 9Q51 14 61 7L56 37Q46 43 35 36Q25 31 14 38M18 22Q28 16 39 23Q49 28 58 22M31 5l-5 28M46 11l-5 27\" stroke-width=\"1.6\"/><path d=\"M7 54h9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","자동차"],[71,"커피",["커피","카페"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M6 22Q24.90 21.86 47 20Q48 50 28 52Q8 53 6 22ZM47 25C65 17 65 43 43 42M4 54Q30 62 55 53M18 16Q12 10 19 4M32 15Q25 10 34 1\" stroke-width=\"1.6\"/><path d=\"M12 29q0 8 5 12\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","음악·창작"],[72,"음표",["음악","노래","곡 추천"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M20 45V14L53 5V43M20 22Q35.19 17.90 53 13M3 49a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z M36 46a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z\" stroke-width=\"1.6\"/><path d=\"M25 28v11\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","음악·창작"],[73,"헤드폰",["재생목록","플레이리스트","헤드폰"],"<g transform=\"rotate(0 32 32)\"><path d=\"M6 35C4 -3 60 -5 58 35M11 31C12 7 52 6 53 31M10 30h3q5 0 5 5v14q0 5 -5 5h-3q-5 0 -5 -5v-14q0 -5 5 -5Z M51 29h3q5 0 5 5v15q0 5 -5 5h-3q-5 0 -5 -5v-15q0 -5 5 -5Z\" stroke-width=\"1.6\"/><path d=\"M15 36v13M49 36v12\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","음악·창작"],[74,"레코드",["앨범","음반","LP"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M22 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M29 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M11 34Q10 17 26 12M38 53Q52 47 54 33\" stroke-width=\"1.6\"/><path d=\"M16 31q2 -11 12 -14M40 47q8 -3 9 -11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","음악·창작"],[75,"카메라",["사진","카메라","촬영"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 15h46q5 0 5 5v28q0 5 -5 5h-46q-5 0 -5 -5v-28q0 -5 5 -5Z M20 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M25 34a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 14L23 7H41L45 15M9 11h7\" stroke-width=\"1.6\"/><path d=\"M8 25h9M28 33l4 -4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","음악·창작"],[76,"영상",["영상","유튜브","동영상"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 15h31q4 0 4 4v27q0 4 -4 4h-31q-4 0 -4 -4v-27q0 -4 4 -4Z M43 26Q50.68 21.60 60 17V49L43 39ZM19 24Q25.05 27.57 32 32L19 40Z\" stroke-width=\"1.6\"/><path d=\"M9 44h28\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","음악·창작"],[77,"책",["학습","공부","독서","책을"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M32 15Q20 5 3 9L5 51Q22 48 32 56Q42 48 60 51L62 8Q44 5 32 15V56\" stroke-width=\"1.6\"/><path d=\"M9 18l15 3M9 26l14 3M39 23l15 -4M39 31l15 -4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","음악·창작"],[78,"연필",["작성","글쓰기","연필"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M5 59Q7.44 51.07 11 42L47 4Q52.72 8.84 59 15L22 53ZM11 42Q15.91 47.21 22 53M39 13Q44.70 17.86 51 24M17 47Q29.80 34.49 44 19\" stroke-width=\"1.6\"/><path d=\"M7 52l5 4M42 10l11 11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","음악·창작"],[79,"팔레트",["색상","색감","팔레트","컬러"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M33 5C-1 5 -7 58 25 58C44 58 23 39 42 40C73 46 62 7 33 5ZM12 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M24 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M38 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M16 42a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M52 25l2 6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","음악·창작"],[80,"붓",["디자인","두들","스케치"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M8 56Q16 54 14 43Q15 28 28 32L53 4Q62 0 59 10L36 40Q36 59 8 56ZM28 32L36 40M32 27L41 34\" stroke-width=\"1.6\"/><path d=\"M18 50q6 -4 5 -12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","음악·창작"],[81,"해",["맑음","햇빛","햇살"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M14 32a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z M32 1v9M32 54v9M1 32h9M54 32h9M9 9l7 7M48 48l7 7M9 55l7 -7M48 16l7 -7\" stroke-width=\"1.6\"/><path d=\"M19 31q2 -10 11 -12\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","날씨"],[82,"달",["야간","심야","밤에"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M42 4C8 -3 -8 51 29 59Q52 63 61 39Q29 49 42 4ZM50 12l3 6 6 2 -6 3 -3 6 -2 -6 -6 -3 6 -2Z\" stroke-width=\"1.6\"/><path d=\"M13 37q2 11 12 15\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","날씨"],[83,"구름",["흐림","구름","흐린"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z\" stroke-width=\"1.6\"/><path d=\"M13 35q-6 -7 4 -11M42 16q5 1 6 6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","날씨"],[84,"소나기",["비가","강수","소나기","장마"],"<g transform=\"rotate(0 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 11M30 49l-4 12M45 48l-5 10M55 48l-3 6\" stroke-width=\"1.6\"/><path d=\"M22 48l-2 5M37 53l-3 7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","날씨"],[85,"눈송이",["눈이","적설","강설","폭설"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M32 2V62M6 17Q29.73 31.13 58 47M6 47Q30.39 34.01 58 17M23 9l9 9 9 -9M23 55l9 -9 9 9M7 27l13 -2 -3 -13M47 52l-3 -13 13 -2M7 37l13 2 -3 13M47 12l-3 13 13 2\" stroke-width=\"1.6\"/><path d=\"M27 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","날씨"],[86,"바람",["풍속","강풍","바람"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 21H37C55 21 46 -3 34 9Q31 12 34 15M7 31H52Q67 31 58 21M12 41H37C54 41 47 63 35 56\" stroke-width=\"1.6\"/><path d=\"M2 36h15M20 26h8\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","날씨"],[87,"온도계",["기온","온도","영하"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M23 38V13C23 0 40 0 40 13V38A14 14 0 1 1 23 38ZM25 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M32 41V18\" stroke-width=\"1.6\"/><path d=\"M45 12h8M45 20h5M45 28h8\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","날씨"],[88,"우산",["우산","우천"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M3 33Q5 12 32 9Q59 10 62 33Q52 26 43 33Q32 26 21 33Q12 26 3 33ZM21 32Q21 15 32 9Q43 15 43 33M32 30V51Q30 64 22 53M32 4v5\" stroke-width=\"1.6\"/><path d=\"M9 10l-4 6M53 4l-3 6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","날씨"],[89,"안개",["안개","미세먼지"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M3 27Q4 18 15 18Q28 -4 44 16Q57 14 61 26M5 31H44M15 39H60M2 47H37M30 55H55\" stroke-width=\"1.6\"/><path d=\"M51 31h8M5 39h4M44 47h6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","날씨"],[90,"뇌우",["뇌우","천둥","낙뢰"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M31 33Q26.54 40.45 21 49L32 48Q30.07 54.41 28 62L45 42L35 43L40 33Z\" stroke-width=\"1.6\"/><path d=\"M13 47l-5 8M53 47l-4 8\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","날씨"],[91,"집",["자택","집에서","주택"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M3 30Q14.94 17.54 30 4L62 29L56 34L31 13Q20.14 22.83 8 35ZM11 34V57H52V32M25 57V39H38V57M44 15V7H51V22\" stroke-width=\"1.6\"/><path d=\"M33 48a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","여행·시간"],[92,"사무실",["사무실","출근","본사","지사"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M9 59Q11.16 35.59 12 8L40 4V59M40 21Q46.87 22.52 55 24L57 59M3 60H62M23 58V47H32V58\" stroke-width=\"1.6\"/><path d=\"M17 17h5M29 16h5M17 26h5M29 25h5M17 35h5M29 34h5M45 34h6M45 43h6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","여행·시간"],[93,"열차",["KTX","기차","열차"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M19 3h26q8 0 8 8v30q0 8 -8 8h-26q-8 0 -8 -8v-30q0 -8 8 -8Z M19 13h26q3 0 3 3v11q0 3 -3 3h-26q-3 0 -3 -3v-11q0 -3 3 -3Z M32 13V30M20 49Q15.55 55.10 10 62M44 49Q48.84 54.79 54 62M16 55H48M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M25 8h14\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","여행·시간"],[94,"비행기",["항공","비행기","공항"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 40Q12.61 33.38 23 26L20 5L26 2L37 20Q45.26 14.91 55 9Q65 5 60 16L43 31Q44.47 41.19 47 53L41 58Q36.15 49.39 31 39L17 48L10 58L5 56L9 46Z\" stroke-width=\"1.6\"/><path d=\"M41 25l13 -10M19 47l-5 10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","여행·시간"],[95,"여행가방",["출장","여행","휴가"],"<g transform=\"rotate(0 32 32)\"><path d=\"M16 15h32q6 0 6 6v29q0 6 -6 6h-32q-6 0 -6 -6v-29q0 -6 6 -6Z M23 15V5H40V15M20 16V55M44 16V55M15 57v4M48 57v4M27 24h9q2 0 2 2v4q0 2 -2 2h-9q-2 0 -2 -2v-4q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M14 21v25\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","여행·시간"],[96,"지도",["지도","위치","거리"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M4 13Q12.85 9.58 23 5L41 12Q49.59 7.97 60 4L59 51Q50.63 54.48 41 59L22 51Q14.13 54.57 5 59ZM23 5Q22.89 26.17 22 51M41 12V59\" stroke-width=\"1.6\"/><path d=\"M10 40l5 -7 7 3 7 -8 10 4 11 -12M48 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","여행·시간"],[97,"핀",["도착","주소","목적지"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M32 61C25 52 9 37 10 23C11 -5 54 -4 54 23Q54 39 32 61ZM23 23a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" stroke-width=\"1.6\"/><path d=\"M16 22q0 -10 11 -14\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","여행·시간"],[98,"시계",["시간","시각","몇 시"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M31 13Q31.29 22.21 32 33L46 40M30 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M9 32h5M50 32h5M32 51v4M16 16l3 3M48 16l-3 3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","여행·시간"],[99,"모래시계",["대기","남은 기간","남은 시간"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M12 5H52V10H12ZM12 54H52V60H12ZM17 11Q15 26 30 32Q16 40 17 54M47 11Q50 26 35 32Q48 39 47 54M21 51Q26.09 47.37 32 43L44 51Z\" stroke-width=\"1.6\"/><path d=\"M21 19h22M32 35v4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","여행·시간"],[100,"알람",["알림","리마인드","예약"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M9 34a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z M18 53L13 61M46 53L51 61M5 21Q0 2 21 5ZM43 5Q64 1 59 21ZM32 11V4M27 4h10M32 20V34L22 40\" stroke-width=\"1.6\"/><path d=\"M15 34h4M45 34h4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","여행·시간"],[101,"메일",["메일","이메일","발송"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M3 14Q28.81 13.61 59 11L62 50Q35.81 52.03 5 53ZM4 15Q17.52 24.42 33 36L59 12M6 51Q15.07 42.12 25 31M41 30Q49.45 39.03 60 49\" stroke-width=\"1.6\"/><path d=\"M9 16l22 16\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","소통·파일"],[102,"종이비행기",["전송","보내기","전달"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 25Q29.92 16.25 62 4L43 58Q36.46 48.98 28 39L17 51Q16.24 43.16 15 34ZM15 34Q36.71 21.53 61 5L24 35Q21.05 42.48 17 51M24 35Q32.77 45.55 43 58\" stroke-width=\"1.6\"/><path d=\"M2 42l7 -4M4 53l6 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","소통·파일"],[103,"전화",["전화","통화","연락"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M5 13Q11.08 9.00 18 4L28 19L20 27Q25 38 37 44L45 35Q52.07 39.83 60 46L51 59C29 61 4 35 5 13Z\" stroke-width=\"1.6\"/><path d=\"M12 14l8 9M42 45l9 7M37 6q17 3 20 19M37 14q11 2 12 11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","소통·파일"],[104,"채팅",["채팅","대화","메시지"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M14 50Q2 44 3 28Q4 6 34 6C69 5 72 52 37 51L27 50Q20.03 54.50 12 60ZM17 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M30 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M43 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M9 25q2 -8 12 -11\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","소통·파일"],[105,"클립",["클립","붙이기","첨부물"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M45 23Q35.31 35.32 23 49C12 60 0 45 10 34L35 7C49 -7 69 12 54 28L29 57Q15 68 6 53M41 28Q33.08 37.08 23 47Q15 51 16 42L40 14Q47 8 50 18\" stroke-width=\"1.6\"/><path d=\"M26 28l10 -11\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","소통·파일"],[106,"링크",["링크","URL","바로가기"],"<g transform=\"rotate(0 32 32)\"><path d=\"M26 42Q17 55 10 49Q-1 40 10 29L21 18Q31 12 39 23M23 41Q34 52 44 43L57 28C67 14 50 4 39 14L35 18M20 42Q31.19 32.05 44 20\" stroke-width=\"1.6\"/><path d=\"M12 34l10 -10M45 38l9 -11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","소통·파일"],[107,"삭제",["삭제","제거","비우기"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M10 18Q12.63 36.82 15 59H50L55 18ZM6 11H58V18H6ZM23 10V4H40V10\" stroke-width=\"1.6\"/><path d=\"M21 26l2 25M32 26v26M44 26l-2 25\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","소통·파일"],[108,"복사",["복사","복제"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M21 12h31q3 0 3 3v41q0 3 -3 3h-31q-3 0 -3 -3v-41q0 -3 3 -3Z M44 12V4H8V50H18M25 25H47M25 34H41M25 43H44\" stroke-width=\"1.6\"/><path d=\"M12 9v34\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","소통·파일"],[109,"편집",["수정","편집","교정"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M31 11H7V58H52V33M20 43L24 31L51 3L60 11L32 39ZM24 31L32 39M44 10l9 9\" stroke-width=\"1.6\"/><path d=\"M17 49h26\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","소통·파일"],[110,"업로드",["업로드","등록","올리기"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 42V56H60V41M27 46V23H14L32 4Q40.91 12.57 51 23H38V46Z\" stroke-width=\"1.6\"/><path d=\"M10 51h10M49 51h5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","소통·파일"],[111,"재생",["재생","시연","실행"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M24 15Q34.76 23.22 48 32L24 49Z\" stroke-width=\"1.6\"/><path d=\"M10 34q0 -13 11 -20\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","실행·단계"],[112,"일시정지",["중단","멈춤","일시정지"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M22 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z M38 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M44 12l7 7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","실행·단계"],[113,"새로고침",["새로고침","다시 시도","동기화"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M7 30A25 25 0 0 1 52 17L53 5M52 17H38M57 34A25 25 0 0 1 12 47L11 59M12 47H26\" stroke-width=\"1.6\"/><path d=\"M11 28l2 -6M53 35l-2 6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","실행·단계"],[114,"압정",["고정","핀 고정"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M29 4Q41.89 14.99 56 29L48 35Q37.68 24.16 25 12ZM27 14Q19.02 18.33 10 24L35 49Q39.40 41.97 45 34M20 34Q11.83 44.79 3 58L26 40Z\" stroke-width=\"1.6\"/><path d=\"M18 27l15 15\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","실행·단계"],[115,"깃발",["착수","시작점","출발"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M10 61Q11.59 34.76 14 4M14 8C29 -4 42 21 59 8L55 38C38 50 27 25 11 38\" stroke-width=\"1.6\"/><path d=\"M19 12l-2 19M4 60h18\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","실행·단계"],[116,"로켓",["런칭","출시","배포"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M14 34Q26 6 60 3Q60 36 32 49ZM16 30L6 31L3 45Q10.28 42.46 19 40M36 47L34 58L20 61Q22.49 53.70 25 45M34 22a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M10 44Q7.05 51.93 3 61L20 52\" stroke-width=\"1.6\"/><path d=\"M36 10l16 17M23 32l7 -8\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","실행·단계"],[117,"계단",["단계","순서","절차"],"<g transform=\"rotate(0 32 32)\"><path d=\"M3 56V45H16V34H30V23H44V12H60V57ZM6 31Q18.53 19.15 33 5L23 6M33 5V15\" stroke-width=\"1.6\"/><path d=\"M8 52h44\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","실행·단계"],[118,"흐름도",["프로세스","흐름도","워크플로"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 5h18q2 0 2 2v9q0 2 -2 2h-18q-2 0 -2 -2v-9q0 -2 2 -2Z M39 44h19q2 0 2 2v10q0 2 -2 2h-19q-2 0 -2 -2v-10q0 -2 2 -2Z M26 11H48V36L42 30M48 36L54 30M37 51H15V26L9 32M15 26l6 6\" stroke-width=\"1.6\"/><path d=\"M10 11h9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","실행·단계"],[119,"퍼즐",["통합","호환","결합"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M6 7H24C15 26 44 26 37 7H56V26C37 17 37 48 56 39V57H38C46 39 17 39 24 57H6V38C24 46 24 18 6 25Z\" stroke-width=\"1.6\"/><path d=\"M11 12h8M50 44v8\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","실행·단계"],[120,"망원경",["전망","장기","비전"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M5 31Q24.75 21.20 47 8L57 27Q36.13 33.40 12 42ZM43 11Q47.07 19.31 52 29M30 36Q23.17 47.28 16 61M33 36Q40.91 46.51 50 59M32 37V57M8 35L2 39L6 46L13 42\" stroke-width=\"1.6\"/><path d=\"M17 29l18 -10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","실행·단계"],[121,"나침반",["방향","나침반"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 46Q23.35 37.31 27 27L45 15Q40.91 24.97 37 37Z M27 27Q31.51 31.69 37 37\" stroke-width=\"1.6\"/><path d=\"M31 6v5M31 53v5M5 32h6M51 32h6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","분석·성과"],[122,"표",["엑셀","스프레드시트","표로"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M8 21H56M8 32H56M7 42H57M23 10V52M41 21V51\" stroke-width=\"1.6\"/><path d=\"M13 16h17M29 27h6M46 37h6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","분석·성과"],[123,"통계",["통계","평균","분포"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M4 54H60M9 54V30H20V54M26 54V9H37V54M44 54V21H55V54\" stroke-width=\"1.6\"/><path d=\"M12 35v14M29 13v36M47 25v24\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","분석·성과"],[124,"검증",["검증","테스트","시험"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M12 4H36L53 20V59H10Z M36 4V20H53M16 37a15 15 0 1 0 30 0a15 15 0 1 0 -30 0ZM22 37l6 6 11 -13\" stroke-width=\"1.6\"/><path d=\"M16 10h11M16 15h8\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","분석·성과"],[125,"필터",["필터","걸러","선별"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 11a28 7 0 1 0 56 0a28 7 0 1 0 -56 0ZM4 11Q14.26 23.77 26 39V60L38 53V39L60 11\" stroke-width=\"1.6\"/><path d=\"M15 21Q19.97 26.60 26 33M31 41V53\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","분석·성과"],[126,"분석",["분석","진단"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M5 24a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM39 39Q45.82 48.72 54 60L62 53Q53.37 44.15 43 34M11 30l9 -12 8 9 11 -12\" stroke-width=\"1.6\"/><path d=\"M16 34h18M44 42l9 11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","분석·성과"],[127,"순위",["순위","랭킹","등수"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 56V30H22V15H41V38H60V56ZM22 30V56M41 38V56M28 26l5 -4v16\" stroke-width=\"1.6\"/><path d=\"M10 39q8 -6 5 1l-5 7h7M48 43q8 0 2 4q7 4 -2 5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","분석·성과"],[128,"메달",["성과","실적","평가점수"],"<g transform=\"rotate(0 32 32)\"><path d=\"M12 40a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM22 22Q15.72 13.14 8 3H23L34 20M33 17Q36.59 10.51 41 3H56L42 23M26 35L33 30V49\" stroke-width=\"1.6\"/><path d=\"M16 40a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM27 49h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","분석·성과"],[129,"체스",["경쟁","경쟁사","전략적"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M11 59L15 50Q31 36 26 29L14 34L6 27L24 10L23 2L35 8Q57 11 51 50L56 59ZM15 50H51\" stroke-width=\"1.6\"/><path d=\"M24 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM36 12Q49 22 45 41M11 26l6 -4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","분석·성과"],[130,"확성기",["공지","안내문","홍보"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M5 24H19L49 8V49L19 35H5ZM19 24V35L27 55L17 58L10 35M55 28h7M54 18l6 -5M54 38l6 5\" stroke-width=\"1.6\"/><path d=\"M42 16v25\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","분석·성과"],[131,"가방",["사업","업무","비즈니스"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M22 11h20q12 0 12 12v24q0 12 -12 12h-20q-12 0 -12 -12v-24q0 -12 12 -12ZM24 11Q31 -4 40 11M22 32h20q5 0 5 5v10q0 5 -5 5h-20q-5 0 -5 -5v-10q0 -5 5 -5ZM17 38H47\" stroke-width=\"1.6\"/><path d=\"M23 20h16M40 38v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","사람·생활"],[132,"인물",["담당","사람","인력"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M17 18a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM5 58Q6 35 25 34L31 41L38 34Q57 36 59 58ZM16 57v-9M48 57v-9\" stroke-width=\"1.6\"/><path d=\"M19 16q10 0 14 -8q3 8 11 7M28 25q4 3 7 0\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","사람·생활"],[133,"팀",["팀원","협업","팀장"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M22 27a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM4 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM44 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM14 56Q15 38 32 38Q49 38 50 56ZM19 29Q1 23 2 45H14M45 29Q63 22 62 45H50\" stroke-width=\"1.6\"/><path d=\"M27 41l5 6 5 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","사람·생활"],[134,"급여",["연봉","월급","급여"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 15h51q3 0 3 3v29q0 3 -3 3h-51q-3 0 -3 -3v-29q0 -3 3 -3ZM19 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM23 29l4 8 4 -8 4 8 4 -8M23 33h16\" stroke-width=\"1.6\"/><path d=\"M9 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM50 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM8 21h9M44 44h11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","사람·생활"],[135,"서랍",["보관","아카이브","정리"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M11 4h42q3 0 3 3v49q0 3 -3 3h-42q-3 0 -3 -3v-49q0 -3 3 -3ZM8 22H56M8 40H56M26 12h12M26 30h12M26 48h12\" stroke-width=\"1.6\"/><path d=\"M13 8v10M13 26v10M13 44v10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","사람·생활"],[136,"선물",["선물","생일","기념일"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M6 18h52q2 0 2 2v8q0 2 -2 2h-52q-2 0 -2 -2v-8q0 -2 2 -2ZM9 30V58H55V30M27 18V58M37 18V58M32 18C-8 12 21 -11 32 18C46 -10 70 13 32 18\" stroke-width=\"1.6\"/><path d=\"M14 52h9M41 52h10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","사람·생활"],[137,"달리기",["달리기","운동","러닝"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M34 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM36 20Q30.62 28.09 25 38L39 45Q36.88 51.83 35 60M25 38Q20.28 42.95 15 49L4 43M41 21Q44.61 26.11 49 32L60 24M33 22L21 19L12 30\" stroke-width=\"1.6\"/><path d=\"M4 14h13M2 21h7M29 38l5 -8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","사람·생활"],[138,"심장",["건강","심박","병원"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M32 56C-26 14 15 -9 32 16C52 -8 85 17 32 56Z M6 33H20L26 22Q28.89 32.22 33 44L39 30L43 33H58\" stroke-width=\"1.6\"/><path d=\"M12 20q2 -7 9 -6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","사람·생활"],[139,"식사",["식사","식대","점심","저녁"],"<g transform=\"rotate(0 32 32)\"><path d=\"M12 33a19 19 0 1 0 38 0a19 19 0 1 0 -38 0ZM6 7V58M2 7V20Q6 28 10 20V7M58 58V6Q50 12 53 32H58\" stroke-width=\"1.6\"/><path d=\"M17 33a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","사람·생활"],[140,"물컵",["수분","물 마","물컵"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M10 10Q12.18 31.69 16 57Q32 62 48 57L54 10M10 10a22 6 0 1 0 44 0a22 6 0 1 0 -44 0ZM13 28Q23 24 32 28T51 27\" stroke-width=\"1.6\"/><path d=\"M21 38a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM31 45a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM43 34l-2 17\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","사람·생활"],[141,"침대",["수면","잠을","숙면"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 13V55M60 23V55M4 46H60V35H4M9 35V24Q24 20 24 35M25 35V21Q54 16 60 31\" stroke-width=\"1.6\"/><path d=\"M8 41h47M32 24v8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","일상·기기"],[142,"산",["등산","산행","산악"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M2 54Q11.73 32.41 25 8L39 32Q42.89 25.85 48 19L62 54ZM15 28l8 -4 5 6 6 -6M39 32l10 18\" stroke-width=\"1.6\"/><path d=\"M12 44l6 -11M48 26l7 17\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","일상·기기"],[143,"나무",["환경","나무","탄소"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M26 40Q1 46 10 24Q5 12 22 13Q33 -6 45 12Q61 13 54 29Q60 47 36 40M31 23V58M18 32Q24.10 35.48 31 40L45 24M20 59h23\" stroke-width=\"1.6\"/><path d=\"M16 20q3 -5 10 -4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","일상·기기"],[144,"새싹",["시작","성장","새싹"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M33 56Q33 29 10 21M32 41Q27 15 3 15Q4 42 31 39M32 36Q29 5 60 6Q61 34 32 36L53 14M14 58Q31 45 51 58Z\" stroke-width=\"1.6\"/><path d=\"M39 24l1 -9\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","일상·기기"],[145,"키보드",["키보드","스위치","타이핑"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M7 17H57L62 48H2ZM17 39H47M12 24h4m5 0h4m5 0h4m5 0h4m5 0h4M11 31h5m5 0h4m5 0h4m5 0h4m5 0h5\" stroke-width=\"1.6\"/><path d=\"M3 52h57\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","일상·기기"],[146,"마우스",["마우스","클릭","커서"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M32 4h0q18 0 18 18v20q0 18 -18 18h-0q-18 0 -18 -18v-20q0 -18 18 -18ZM14 27H50M32 4V14M32 14h0q3 0 3 3v4q0 3 -3 3h-0q-3 0 -3 -3v-4q0 -3 3 -3Z\" stroke-width=\"1.6\"/><path d=\"M20 35q0 15 11 18\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","일상·기기"],[147,"와이파이",["와이파이","wifi","무선"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M3 21Q32 -5 61 21M11 31Q32 11 53 31M19 41Q32 29 45 41M27 51a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M9 21q18 -14 32 -8\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","일상·기기"],[148,"저장장치",["NAS","저장장치","디스크"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M17 3h30q6 0 6 6v46q0 6 -6 6h-30q-6 0 -6 -6v-46q0 -6 6 -6ZM16 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM25 34Q33.85 29.61 44 24L31 39ZM12 48H52\" stroke-width=\"1.6\"/><path d=\"M28 26a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM19 55h7M41 55h4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","일상·기기"],[149,"가위",["잘라","분리","가위"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M5 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM31 50a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM21 37Q36.77 23.37 54 6Q55 16 44 23L23 40M37 40Q30.64 23.21 22 4Q17 14 31 42\" stroke-width=\"1.6\"/><path d=\"M31 28a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","일상·기기"],[150,"축하",["축하","기쁨","성공"],"<g transform=\"rotate(0 32 32)\"><path d=\"M7 59Q12.60 42.61 18 23Q44 30 44 49ZM18 23Q19 39 44 49M30 21Q43 14 35 6M44 30Q62 19 61 34M39 24Q46.48 16.29 55 7\" stroke-width=\"1.6\"/><path d=\"M13 41l12 12M17 35l16 16M14 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM51 47a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","일상·기기"],[151,"토스트",["아침","루틴"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M13 27C-14 0 76 -4 51 27V57H13ZM20 26Q9 11 32 13Q55 12 44 26V49H20Z\" stroke-width=\"1.6\"/><path d=\"M25 32l10 -6M28 38l11 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","하루와 일"],[152,"테이크아웃",["커피","한","잔"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M11 15Q14.10 35.19 17 59H47L53 15M6 15H58L54 6H10ZM13 25H51L49 46H15Z\" stroke-width=\"1.6\"/><path d=\"M26 35a6 8 0 1 0 12 0a6 8 0 1 0 -12 0ZM34 28l-4 14\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","하루와 일"],[153,"모니터",["화면","설계"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L22 55H42L38 44M15 56H49M4 36H60\" stroke-width=\"1.6\"/><path d=\"M11 23Q15.76 18.56 21 13M17 25Q22.31 19.27 29 13M30 40h4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","하루와 일"],[154,"충전 중",["배터리","관리"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 18h45q4 0 4 4v22q0 4 -4 4h-45q-4 0 -4 -4v-22q0 -4 4 -4ZM56 27H62V39H56M35 7Q27.30 19.69 19 35H31L27 57Q35.66 43.89 45 28H33Z\" stroke-width=\"1.6\"/><path d=\"M9 24v17M13 24v17\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","하루와 일"],[155,"비구름",["오늘","날씨"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 10M30 48l-5 12M45 48l-5 10M57 48l-3 7\" stroke-width=\"1.6\"/><path d=\"M18 20q6 -12 17 -9\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","하루와 일"],[156,"궤도",["장기","계획"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M14 31a18 18 0 1 0 36 0a18 18 0 1 0 -36 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM49 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M20 24q3 -7 10 -7M6 48l4 -1\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","하루와 일"],[157,"지우개",["삭제"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 40Q18.58 24.18 35 5L59 25Q46.23 40.24 30 57H23ZM17 25Q28.11 34.11 41 45M30 57H61\" stroke-width=\"1.6\"/><path d=\"M36 11l15 13M46 51h7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","문구와 책상"],[158,"자",["길이","측정"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 44Q22.47 25.67 44 4L60 20Q41.98 38.78 20 60ZM12 36l7 7M20 28l4 4M28 20l7 7M36 12l4 4\" stroke-width=\"1.6\"/><path d=\"M18 51a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM27 48l27 -27\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","문구와 책상"],[159,"스테이플러",["제본"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 45Q6.24 37.16 9 28L51 9Q61 8 60 24L16 42V47H59V55H4ZM16 42Q12.79 35.55 9 28\" stroke-width=\"1.6\"/><path d=\"M21 37l32 -14M24 48h26\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","문구와 책상"],[160,"테이프",["포장"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 31a23 23 0 1 0 46 0a23 23 0 1 0 -46 0ZM16 31a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM27 54H61V35H50M54 36v7m4 -7v7\" stroke-width=\"1.6\"/><path d=\"M9 33q2 16 17 16\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","문구와 책상"],[161,"메모지",["기록"],"<g transform=\"rotate(-1.3 32 32)\"><path d=\"M11 5L56 9L52 48L40 59L7 54ZM52 48L40 45L40 59M16 17l29 3M15 27l27 3M14 37l14 2\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M14 37l14 2\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"2\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 67L23 65L17 68L49 65M38 69L61 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","문구와 책상"],[162,"만년필",["서명"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M5 59Q9.15 46.25 13 31L31 23Q36.21 27.91 42 34L33 52ZM31 23Q39.03 14.02 49 4L61 16Q51.94 23.94 42 34M5 59Q12.08 51.36 21 43M20 40a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M36 19l10 10M19 33l10 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","문구와 책상"],[163,"잉크병",["필기"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M19 6h26q2 0 2 2v8q0 2 -2 2h-26q-2 0 -2 -2v-8q0 -2 2 -2ZM21 18V25L8 32V56Q31 61 56 56V32L43 25V18M8 36H56\" stroke-width=\"1.6\"/><path d=\"M23 10v5m5 -5v5m5 -5v5M32 39q-11 14 0 14q11 0 0 -14\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","문구와 책상"],[164,"서류함",["접수"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M3 33H21L26 41H39L44 33H61V56H3ZM3 33Q7.43 21.89 13 9H51L61 33M13 33V19H51V33\" stroke-width=\"1.6\"/><path d=\"M18 24h26M18 29h18\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","문구와 책상"],[165,"책갈피",["읽기"],"<g transform=\"rotate(-2.6 32 32)\"><path d=\"M14 6L49 4L51 58L33 45L16 60ZM19 11L20 49\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M24 25l6 6 11 -13\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"2.4\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 68Q19 65 33 66L21 69L54 65M43 68L63 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","문구와 책상"],[166,"책상등",["야근"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M9 58Q15 46 32 53L37 58ZM20 51Q13.67 38.98 6 25L34 7L40 13M28 26Q37.56 17.16 48 6L61 34ZM38 29Q42 44 53 32\" stroke-width=\"1.6\"/><path d=\"M4 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM31 38l-4 5M51 43l2 6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","문구와 책상"],[167,"화이트보드",["강의"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M17 52L12 60M47 51L52 60M15 20H37M15 28H30M34 40l5 4 11 -14\" stroke-width=\"1.6\"/><path d=\"M13 47h16M38 14h11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","문구와 책상"],[168,"도장",["승인"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M23 39C28 26 9 5 32 4C55 4 36 26 41 39M10 51Q9 38 22 39H42Q55 38 54 51ZM14 51V58H50V51\" stroke-width=\"1.6\"/><path d=\"M25 14q0 -6 7 -6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","문구와 책상"],[169,"노트북",["코딩"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M11 7h42q3 0 3 3v32q0 3 -3 3h-42q-3 0 -3 -3v-32q0 -3 3 -3ZM8 45L2 56Q32 62 62 56L56 45M16 13h32q2 0 2 2v22q0 2 -2 2h-32q-2 0 -2 -2v-22q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M15 50h33M27 54h9M20 25l6 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기술과 개발"],[170,"버그",["오류"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M16 36a16 22 0 1 0 32 0a16 22 0 1 0 -32 0ZM21 20Q22 2 42 14L43 20M32 24V58M16 33H4M48 33H60M19 23Q12.86 19.09 6 14M45 23Q51.10 19.03 58 14M18 46Q12.50 50.16 6 55M46 46Q51.53 50.13 58 55\" stroke-width=\"1.6\"/><path d=\"M25 11L19 4M38 11L44 4M21 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM37 43a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기술과 개발"],[171,"로봇",["인공지능"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M15 16h34q8 0 8 8v21q0 8 -8 8h-34q-8 0 -8 -8v-21q0 -8 8 -8ZM32 16V9M29 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM16 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM23 44H41M7 29H2V40H7M57 29H62V40H57\" stroke-width=\"1.6\"/><path d=\"M18 56v4M46 56v4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기술과 개발"],[172,"프린터",["인쇄"],"<g transform=\"rotate(0 32 32)\"><path d=\"M8 21h48q5 0 5 5v16q0 5 -5 5h-48q-5 0 -5 -5v-16q0 -5 5 -5ZM14 21V5H50V21M13 38H51V59H13Z\" stroke-width=\"1.6\"/><path d=\"M19 45h26M19 52h20M44 28h9\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기술과 개발"],[173,"라우터",["인터넷"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M9 34h46q5 0 5 5v11q0 5 -5 5h-46q-5 0 -5 -5v-11q0 -5 5 -5ZM11 34Q8.36 22.11 6 8M53 34Q54.91 21.97 58 8M20 17Q32 6 44 17M25 24Q32 17 39 24M31 29a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"1.6\"/><path d=\"M11 44h4M21 44h4M39 44h14\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기술과 개발"],[174,"USB",["메모리"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M7 42Q19.31 30.39 33 16L49 32Q36.61 43.53 23 58Q10 61 7 42ZM37 20Q44.17 13.37 52 5L60 13Q53.30 20.10 45 28\" stroke-width=\"1.6\"/><path d=\"M47 14l2 2M51 10l2 2M14 47a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기술과 개발"],[175,"디스켓",["저장"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M6 5H46L57 16V58H6ZM16 5V24H44V5M15 58V34H48V58M36 10V19\" stroke-width=\"1.6\"/><path d=\"M21 41h21M21 48h18\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기술과 개발"],[176,"게임패드",["게임"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M18 14H46C60 12 69 60 54 54L42 43H22Q-5 72 4 32Q8 13 18 14ZM12 29H26M19 22V36M39 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM48 25a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M29 37h6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기술과 개발"],[177,"스피커",["음향"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M17 4h30q4 0 4 4v48q0 4 -4 4h-30q-4 0 -4 -4v-48q0 -4 4 -4ZM18 40a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM26 40a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM26 15a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M18 9h1M45 9h1M19 56h1M45 56h1\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기술과 개발"],[178,"안테나",["위성","통신"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M15 59Q22.54 40.94 32 20L49 59ZM24 38Q33.03 42.93 44 48L18 53M27 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM19 7Q9 17 19 27M45 7Q55 17 45 27\" stroke-width=\"1.6\"/><path d=\"M13 2Q-2 17 13 32M51 2Q66 17 51 32\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기술과 개발"],[179,"스마트워치",["웨어러블"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M22 13h20q10 0 10 10v18q0 10 -10 10h-20q-10 0 -10 -10v-18q0 -10 10 -10ZM20 13L22 3H42L44 13M20 51L22 61H42L44 51M18 34H25L30 24Q32.49 31.46 36 40L40 34H46\" stroke-width=\"1.6\"/><path d=\"M54 24v8M27 56h10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기술과 개발"],[180,"콘센트",["전원"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M15 6h34q9 0 9 9v34q0 9 -9 9h-34q-9 0 -9 -9v-34q0 -9 9 -9ZM12 32a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM21 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM37 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M28 16h8M28 48h8\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기술과 개발"],[181,"명찰",["신분증"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M9 15h46q4 0 4 4v32q0 4 -4 4h-46q-4 0 -4 -4v-32q0 -4 4 -4ZM28 4h8q3 0 3 3v11q0 3 -3 3h-8q-3 0 -3 -3v-11q0 -3 3 -3ZM14 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM11 47Q20 31 29 47ZM35 31h16M35 39h12\" stroke-width=\"1.6\"/><path d=\"M29 10h6M35 46h7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","일과 협업"],[182,"넥타이",["출근"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M21 5H43L38 17H26ZM26 17Q23.28 31.37 19 48L32 60Q38.08 54.59 45 48L38 17M23 31Q30.32 26.34 39 21M21 43Q30.40 37.33 41 30\" stroke-width=\"1.6\"/><path d=\"M27 50l14 -9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","일과 협업"],[183,"악수",["협상"],"<g transform=\"rotate(0 32 32)\"><path d=\"M3 26Q7.78 19.69 13 12L23 19L35 15L44 19L52 12L62 26L52 33L48 41Q41.70 46.68 34 53L12 33ZM44 19L32 21L21 32Q24 39 35 30L48 41M13 33Q16.89 26.40 22 19M45 20Q48.66 25.53 53 32\" stroke-width=\"1.6\"/><path d=\"M27 42l8 7M33 39l8 7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","일과 협업"],[184,"칸반",["트렐로"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M7 8h50q3 0 3 3v42q0 3 -3 3h-50q-3 0 -3 -3v-42q0 -3 3 -3ZM22 9V56M41 9V56M4 18H60M9 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1ZM28 24h8q1 0 1 1v13q0 1 -1 1h-8q-1 0 -1 -1v-13q0 -1 1 -1ZM46 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1Z\" stroke-width=\"1.6\"/><path d=\"M9 40h8M9 46h7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","일과 협업"],[185,"명함",["영업"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 14Q28.33 11.44 57 10L61 48Q36.11 49.80 7 53ZM12 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM34 24l17 -1M35 31l11 -1\" stroke-width=\"1.6\"/><path d=\"M13 44l39 -3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","일과 협업"],[186,"공장",["생산"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M4 57V26L20 15V27L36 15V27L44 22Q44.25 14.63 45 6H54L58 57ZM12 57V42H24V57M33 37h6M46 37h6\" stroke-width=\"1.6\"/><path d=\"M33 45h6M46 45h6M46 13h8\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","일과 협업"],[187,"안전모",["현장"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 43Q6 13 25 14L26 8H38L39 14Q57 15 57 43M25 14Q26.37 23.66 28 35M39 14Q38.01 23.72 36 35M6 43h52q4 0 4 4v1q0 4 -4 4h-52q-4 0 -4 -4v-1q0 -4 4 -4Z\" stroke-width=\"1.6\"/><path d=\"M13 37q0 -12 8 -16\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","일과 협업"],[188,"운반차",["물류"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M6 5H14L21 48H59M20 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM47 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM22 42V21H53V42ZM34 21V30H41V21\" stroke-width=\"1.6\"/><path d=\"M26 38h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","일과 협업"],[189,"택배",["배송"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 17Q18.33 10.83 33 4L58 17V46L31 60Q19.73 53.14 6 46ZM6 17Q17.29 23.39 31 30L58 17M31 30V60M18 11Q30.59 16.63 45 24V35\" stroke-width=\"1.6\"/><path d=\"M12 36l11 6M12 41l7 4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","일과 협업"],[190,"달성률",["진척도"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M32 5A27 27 0 1 0 59 32H32ZM39 4Q58 6 60 25H39ZM14 36l7 8 7 -10\" stroke-width=\"1.6\"/><path d=\"M19 17l6 -4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","일과 협업"],[191,"토의",["토론"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M9 6h29q6 0 6 6v15q0 6 -6 6h-29q-6 0 -6 -6v-15q0 -6 6 -6ZM12 33L10 42L23 33M44 24H60V49H52L55 59Q48.73 54.16 41 49H25V34\" stroke-width=\"1.6\"/><path d=\"M12 16h23M12 23h14M34 41h17\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","일과 협업"],[192,"신문",["뉴스"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 9H50V50Q53 61 60 51V20H50M55 56H11Q4 56 4 50ZM12 26h14q1 0 1 1v13q0 1 -1 1h-14q-1 0 -1 -1v-13q0 -1 1 -1ZM12 17h30\" stroke-width=\"1.6\"/><path d=\"M33 28h10M33 34h9M33 40h11M11 48h31\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","일과 협업"],[193,"버스",["대중교통"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M18 5h28q8 0 8 8v33q0 8 -8 8h-28q-8 0 -8 -8v-33q0 -8 8 -8ZM18 16h28q3 0 3 3v15q0 3 -3 3h-28q-3 0 -3 -3v-15q0 -3 3 -3ZM32 16V37M16 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM42 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM15 54v6h7v-6M42 54v6h7v-6\" stroke-width=\"1.6\"/><path d=\"M25 11h14M27 46h10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","여행과 이동"],[194,"자전거",["라이딩"],"<g transform=\"rotate(0 32 32)\"><path d=\"M2 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM38 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM14 43Q18.36 33.23 24 22L33 43H14M33 43Q38.65 33.88 45 23H24M50 43Q47.37 28.61 43 12H53M24 22L20 16H15H27\" stroke-width=\"1.6\"/><path d=\"M30 43a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM33 46l4 6h5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","여행과 이동"],[195,"배",["항해"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M3 39Q15.78 35.40 31 32L61 39Q56.21 45.30 51 53H14ZM12 36V21H51V36M24 21V8H39V21M31 32V52\" stroke-width=\"1.6\"/><path d=\"M18 27h5M28 27h6M40 27h5M5 59q7 -5 13 0t13 0t14 0t13 0\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","여행과 이동"],[196,"열기구",["하늘"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M24 46C-30 -9 94 -9 40 46ZM29 46C3 -9 60 -9 35 46M24 46Q25.61 52.39 27 60H37L40 46M26 52H38\" stroke-width=\"1.6\"/><path d=\"M32 7v34\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","여행과 이동"],[197,"여권",["해외"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M15 4h35q4 0 4 4v48q0 4 -4 4h-35q-4 0 -4 -4v-48q0 -4 4 -4ZM17 4V60M22 30a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM29 30a6 13 0 1 0 12 0a6 13 0 1 0 -12 0ZM22 30H48M27 49h16\" stroke-width=\"1.6\"/><path d=\"M24 24h22M24 36h22\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","여행과 이동"],[198,"텐트",["캠핑"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M2 54Q12.06 35.57 24 14L48 54ZM24 14Q33.69 12.81 45 11L62 48Q55.54 50.71 48 54M13 54Q17.61 42.76 24 30L35 54M20 7l4 7 5 -9\" stroke-width=\"1.6\"/><path d=\"M35 24l13 22\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","여행과 이동"],[199,"등대",["바다"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M16 57Q19.59 42.36 23 25H41L48 57ZM18 25H46V15L32 4Q25.39 8.84 18 15ZM18 15H46M21 35Q30.55 31.87 42 29M19 47Q31.02 44.01 45 40M27 57V49H36V57\" stroke-width=\"1.6\"/><path d=\"M28 16v8M36 16v8M4 12l10 5M50 17l10 -5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","여행과 이동"],[200,"카약",["레저"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M2 42Q30 53 62 36Q50 60 14 56ZM11 9L18 4L30 16L25 21ZM28 19Q37.77 30.87 49 45L58 49L53 58L46 48Z\" stroke-width=\"1.6\"/><path d=\"M7 60h20M34 60h14\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","여행과 이동"],[201,"케이블카",["관광"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 18Q29.62 11.64 62 4M31 12V23M16 23h32q9 0 9 9v16q0 9 -9 9h-32q-9 0 -9 -9v-16q0 -9 9 -9ZM8 44H56M23 23V44M41 23V44\" stroke-width=\"1.6\"/><path d=\"M26 10a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM16 51h30\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","여행과 이동"],[202,"신호등",["교통"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M25 3h14q6 0 6 6v45q0 6 -6 6h-14q-6 0 -6 -6v-45q0 -6 6 -6ZM25 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM19 10H9L19 23M45 10H55L45 23M19 29H9L19 42M45 29H55L45 42\" stroke-width=\"1.6\"/><path d=\"M24 6h3M39 56h2\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","여행과 이동"],[203,"차키",["자동차","열쇠"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M13 29h12q8 0 8 8v13q0 8 -8 8h-12q-8 0 -8 -8v-13q0 -8 8 -8ZM17 29Q28.47 16.55 43 3L54 14L47 21L42 17L37 22L41 27L32 36M13 45a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M25 28l19 -19\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","여행과 이동"],[204,"표지판",["길찾기"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M30 4V10M30 27V33M30 49V61M8 10H49L59 19L49 27H8ZM55 33H14L4 41L14 49H55Z\" stroke-width=\"1.6\"/><path d=\"M18 18h24M23 41h20\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","여행과 이동"],[205,"도넛",["간식"],"<g transform=\"rotate(0 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M22 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM5 29Q12 40 17 32M40 32Q51 23 57 34\" stroke-width=\"1.6\"/><path d=\"M19 14l4 3M34 12l-2 5M44 18l6 3M17 43l5 -2M30 49l5 4M46 42l-2 5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","간식과 음료"],[206,"피자",["배달"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 57Q12.89 32.78 23 5Q51 9 60 34ZM20 14Q41 16 51 38M23 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM33 36a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM16 42a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M26 9q18 4 25 15\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","간식과 음료"],[207,"햄버거",["점심"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M6 27Q9 5 32 7Q57 6 58 27ZM6 41Q3 57 18 57H48Q60 56 58 41ZM7 32h50q4 0 4 4v1q0 4 -4 4h-50q-4 0 -4 -4v-1q0 -4 4 -4ZM16 27Q21.32 32.28 28 38L41 27\" stroke-width=\"1.6\"/><path d=\"M20 17l4 -2M30 21l4 -2M40 14l3 2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","간식과 음료"],[208,"우유",["아침"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M13 21Q17.41 15.77 23 10V3H47V10L54 22V58H13ZM13 21H39L47 10M39 21V58M23 10H47\" stroke-width=\"1.6\"/><path d=\"M26 30q-15 19 0 19q14 0 0 -19\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","간식과 음료"],[209,"와인",["건배"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M15 5H49Q59 40 32 40Q6 40 15 5M32 40V57M19 58H45M13 20Q22 16 32 20T51 20\" stroke-width=\"1.6\"/><path d=\"M19 25q1 8 9 10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","간식과 음료"],[210,"아이스크림",["여름"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M15 30Q22.27 44.56 32 61L49 30M15 30Q3 30 12 18C12 -2 52 -2 52 18Q62 32 47 30Q37 38 31 29Q21 37 15 30\" stroke-width=\"1.6\"/><path d=\"M23 36l12 15M41 37l-12 12M19 15l6 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","간식과 음료"],[211,"케이크",["생일"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 29Q30 14 58 29V55H6ZM6 37Q13 48 21 37T37 37T52 37L58 40M29 22V12H35V22M32 11Q24 8 32 1Q41 11 32 11\" stroke-width=\"1.6\"/><path d=\"M12 49h40\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","간식과 음료"],[212,"팝콘",["영화"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M10 26Q13.21 40.64 16 58H48L54 26ZM11 26Q2 12 17 15Q19 2 31 10Q45 -1 47 14Q61 12 53 26M21 26Q21.86 40.77 24 58M43 26Q42.23 40.78 40 58\" stroke-width=\"1.6\"/><path d=\"M23 21q1 -8 8 -3M37 20q4 -6 9 0\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","간식과 음료"],[213,"초콜릿",["디저트"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M5 44Q19.51 26.13 35 4L60 21Q45.82 39.12 30 61ZM13 33Q24.29 40.69 38 49M21 23Q32.80 29.89 46 39M28 13Q39.82 20.35 53 30M17 52Q30.82 33.26 48 12\" stroke-width=\"1.6\"/><path d=\"M10 43l6 4M24 52l5 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","간식과 음료"],[214,"찻주전자",["차"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M11 39a20 16 0 1 0 40 0a20 16 0 1 0 -40 0ZM15 29Q9.36 25.51 3 21L11 44L14 47M48 29C65 16 66 48 49 46M16 28Q31 5 46 28ZM27 13a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M17 39q0 8 9 10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","간식과 음료"],[215,"라면",["야식"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M3 32H61Q55 57 32 57Q9 56 3 32M21 56v4h22v-4M28 25Q40.68 15.08 56 4M30 29Q43.50 20.65 60 12M13 26q5 -7 12 0\" stroke-width=\"1.6\"/><path d=\"M10 38h44M15 18q-6 -5 0 -11M23 17q-6 -5 0 -11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","간식과 음료"],[216,"달걀",["요리"],"<g transform=\"rotate(0 32 32)\"><path d=\"M7 28C19 19 11 2 31 5Q48 4 49 19C77 37 48 64 35 55C8 64 -4 42 7 28ZM19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z\" stroke-width=\"1.6\"/><path d=\"M24 31q0 -6 7 -7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","간식과 음료"],[217,"사과",["과일"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M31 19C-10 -3 8 72 32 56C55 71 75 0 31 19Q33 9 25 4M32 15Q36 1 51 4Q48 16 32 15\" stroke-width=\"1.6\"/><path d=\"M15 33q-1 -9 7 -10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","과일과 식물"],[218,"바나나",["과일"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M6 44Q39 48 46 11L45 4L54 6L52 13Q65 45 28 55Q10 59 6 44ZM11 49Q43 54 52 21\" stroke-width=\"1.6\"/><path d=\"M5 43l-2 4M45 17l5 -2\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","과일과 식물"],[219,"수박",["여름"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M3 32Q28.00 21.13 58 10Q71 47 37 55Q12 60 3 32ZM9 30Q20 54 41 46Q58 38 52 13\" stroke-width=\"1.6\"/><path d=\"M22 32l2 3M34 28l2 4M44 23v4M33 40v2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","과일과 식물"],[220,"체리",["과일"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 42a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 44a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM17 29Q34 13 37 4Q36 21 47 31M35 9Q21 2 9 14Q23 23 35 9\" stroke-width=\"1.6\"/><path d=\"M9 41q0 -6 6 -6M39 43q0 -6 6 -6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","과일과 식물"],[221,"딸기",["과일"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M31 59C-20 18 18 9 31 16C52 8 78 26 31 59ZM31 15Q24.90 11.04 18 6L28 8L32 2L36 9Q41.91 6.94 49 5L39 15L45 22L31 18Q25.59 20.99 19 24L23 15\" stroke-width=\"1.6\"/><path d=\"M15 29l2 3M26 27l1 4M38 25v4M47 30l-2 3M24 40l2 3M36 39l-2 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","과일과 식물"],[222,"당근",["채소"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 59Q21 2 40 23Q62 42 5 59ZM36 19Q33 -2 42 5L44 17Q57 -3 57 9L48 20Q70 19 57 27L45 28\" stroke-width=\"1.6\"/><path d=\"M18 32l8 6M28 49l-5 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","과일과 식물"],[223,"선인장",["화분"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M24 58V42Q5 43 5 23Q9 14 15 23Q14 32 24 32V13Q32 -4 40 13V37Q50 38 50 24Q56 14 60 24Q60 48 40 47V58ZM17 59h30\" stroke-width=\"1.6\"/><path d=\"M30 16v9M35 30v9M29 45v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","과일과 식물"],[224,"튤립",["꽃"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M32 60V33Q10 31 16 5L26 14L32 4L39 14L49 6Q53 32 32 33M32 55Q14 55 7 36Q26 36 32 55Q35 37 56 34Q51 53 32 55\" stroke-width=\"1.6\"/><path d=\"M19 11q6 15 13 20\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","과일과 식물"],[225,"버섯",["숲"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M3 32Q12 -10 43 9Q56 16 61 32Q26 40 3 32ZM24 35Q25 43 18 54Q32 64 46 54Q39 44 40 35\" stroke-width=\"1.6\"/><path d=\"M18 20a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM36 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM42 26a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM27 43l-3 9\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","과일과 식물"],[226,"야자수",["휴양"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M18 57Q34 39 31 21Q43 42 30 57M31 21Q14 14 3 31Q1 9 26 14Q12 3 9 6Q26 -1 32 13Q47 -2 56 9Q40 11 37 16Q59 10 61 31Q49 18 31 21ZM7 58Q26 54 52 59\" stroke-width=\"1.6\"/><path d=\"M30 32l7 3M27 43l8 3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","과일과 식물"],[227,"단풍",["가을"],"<g transform=\"rotate(0 32 32)\"><path d=\"M32 61V27M32 50Q23.31 51.70 13 53L16 45Q9.87 39.17 3 32L12 31L10 20L23 27Q21.88 19.59 20 11L27 15Q29.50 9.56 32 3L38 15L45 11L42 27Q47.45 23.67 54 20L52 31L61 32L48 45L51 53Z\" stroke-width=\"1.6\"/><path d=\"M19 34l13 11 13 -11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","과일과 식물"],[228,"화분",["반려식물"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M13 33H51L46 58H18ZM11 25h42q2 0 2 2v4q0 2 -2 2h-42q-2 0 -2 -2v-4q0 -2 2 -2ZM32 25Q25 3 6 6Q11 23 32 25Q35 4 57 5Q55 23 32 25\" stroke-width=\"1.6\"/><path d=\"M24 39l2 13\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","과일과 식물"],[229,"고양이",["반려동물"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M8 26Q7.81 16.33 7 5L23 15Q34 11 42 15L57 5Q56.43 14.69 55 26Q66 56 32 57Q-1 56 8 26ZM20 31v4M44 31v4M28 38h8l-4 4ZM24 44q4 6 8 -2q4 8 9 2\" stroke-width=\"1.6\"/><path d=\"M14 39L2 36M14 43L2 46M50 39l12 -3M50 43l12 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","동물"],[230,"강아지",["반려견"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M14 18Q32 -2 50 18L53 39Q52 56 32 56Q8 56 11 39ZM14 18Q1 13 3 38L11 39M50 18Q63 13 61 38L53 39M23 28v4M41 28v4M26 37H38Q32 48 26 37ZM25 44q7 5 14 0\" stroke-width=\"1.6\"/><path d=\"M28 47q4 12 8 0\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","동물"],[231,"곰",["동물"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M8 34a24 24 0 1 0 48 0a24 24 0 1 0 -48 0ZM10 24C-6 13 13 -4 21 12M43 12C51 -4 70 13 54 24M20 42a12 10 0 1 0 24 0a12 10 0 1 0 -24 0ZM22 27v4M42 27v4M28 38h8l-4 5Z\" stroke-width=\"1.6\"/><path d=\"M27 45q5 3 10 0\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","동물"],[232,"토끼",["동물"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M10 42a22 17 0 1 0 44 0a22 17 0 1 0 -44 0ZM18 29C-6 -1 26 -11 28 25M36 25C40 -12 69 -1 46 29M23 39v3M41 39v3M27 47q3 6 5 -1q3 7 6 1\" stroke-width=\"1.6\"/><path d=\"M15 10l7 12M50 10l-8 12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","동물"],[233,"물고기",["바다"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M3 31Q20 3 47 27L60 15Q58.83 23.31 57 33L61 49Q54.58 43.91 47 38Q23 63 3 31ZM13 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM22 18Q31 33 21 46\" stroke-width=\"1.6\"/><path d=\"M32 27l8 5 -8 5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","동물"],[234,"고래",["바다"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M3 31Q17 5 36 27Q46 38 50 31Q46 25 45 17L54 21L61 14Q65 27 55 34Q48 60 19 52Q4 49 3 31ZM4 38Q14 43 24 38M12 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M21 16q0 -9 -9 -9M24 17q3 -10 10 -10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","동물"],[235,"문어",["해양"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M16 34C-4 -4 69 -5 48 34Q66 43 59 53Q54 57 48 45Q51 68 38 55L34 45Q33 66 24 56L22 45Q12 65 10 49Q-6 49 16 34ZM24 23v4M40 23v4M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M18 19q1 -6 8 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","동물"],[236,"거북이",["동물"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M6 32a21 16 0 1 0 42 0a21 16 0 1 0 -42 0ZM47 27C65 14 67 46 47 37M14 19Q11 4 24 16M35 17Q49 4 44 23M13 44Q11 59 24 48M35 47Q51 60 44 41M16 32L22 23H32L39 32L32 41H22Z\" stroke-width=\"1.6\"/><path d=\"M7 32h9M39 32h9M55 28a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","동물"],[237,"나비",["봄"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M31 29C-8 -26 -1 40 15 36C-3 56 18 67 31 40C47 68 65 54 49 36C67 39 71 -22 33 29ZM32 21V48M32 22Q31 10 23 8M32 22Q35 10 41 8\" stroke-width=\"1.6\"/><path d=\"M11 24a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM44 24a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM15 36l10 2M49 36l-10 2\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","동물"],[238,"벌",["꿀벌"],"<g transform=\"rotate(0 32 32)\"><path d=\"M9 38a23 15 0 1 0 46 0a23 15 0 1 0 -46 0ZM20 25Q4 4 24 7Q33 8 32 23Q44 -4 52 12Q55 20 42 24M40 24Q31 39 40 52M27 24Q18 39 27 52M9 38H3M44 35a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M42 43q4 4 8 0\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","동물"],[239,"펭귄",["겨울"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M12 31a20 27 0 1 0 40 0a20 27 0 1 0 -40 0ZM18 40a14 17 0 1 0 28 0a14 17 0 1 0 -28 0ZM14 24Q9.23 33.36 3 44L12 40M50 24Q55.39 33.02 61 44L52 40M24 15v3M40 15v3M26 23H38L32 29Z\" stroke-width=\"1.6\"/><path d=\"M13 60h14M37 60h14\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","동물"],[240,"부엉이",["야간"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 27Q7.66 16.92 7 5L23 13H41L57 5Q56.45 15.15 55 27Q58 56 32 56Q6 56 9 27ZM12 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM32 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM19 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM39 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM27 34L32 41L37 34\" stroke-width=\"1.6\"/><path d=\"M15 59h34M22 44l3 3 3 -3M36 44l3 3 3 -3\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","동물"],[241,"약",["응급"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M10 34Q21.50 22.95 34 9C48 -5 69 16 54 30L30 55C15 70 -5 49 10 34ZM22 22Q31.28 31.59 42 43\" stroke-width=\"1.6\"/><path d=\"M12 45q0 -6 6 -9M39 12q7 -4 12 2\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","건강과 운동"],[242,"구급함",["응급"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M9 15h46q5 0 5 5v32q0 5 -5 5h-46q-5 0 -5 -5v-32q0 -5 5 -5ZM21 15V7H43V15M27 23H37V31H45V41H37V49H27V41H19V31H27Z\" stroke-width=\"1.6\"/><path d=\"M10 20v32M54 20v32\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","건강과 운동"],[243,"치아",["치과"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M32 12C5 -4 4 20 12 31C16 73 23 64 27 44Q32 31 37 44C42 68 52 64 52 31C66 5 44 2 32 12L40 16\" stroke-width=\"1.6\"/><path d=\"M16 24q-3 -10 7 -10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","건강과 운동"],[244,"안경",["시력"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M4 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM30 35Q32 31 34 35M4 35Q7.14 25.45 10 14L17 17M60 35Q57.63 25.23 54 14L47 17\" stroke-width=\"1.6\"/><path d=\"M10 36l7 -7M40 36l7 -7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","건강과 운동"],[245,"덤벨",["근력"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M10 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM47 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM19 28H45V36H19M8 21H2V43H8M56 21H62V43H56\" stroke-width=\"1.6\"/><path d=\"M25 30l-2 4M32 30l-2 4M39 30l-2 4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","건강과 운동"],[246,"농구",["농구공"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M5 32H58M32 5V59M13 13Q38 32 13 51M50 13Q25 32 50 51\" stroke-width=\"1.6\"/><path d=\"M12 25l3 -4M10 29l1 -2\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","건강과 운동"],[247,"축구",["축구공"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 28Q25.35 23.64 32 19L44 28Q41.54 34.38 39 42H25ZM20 28Q13.57 26.59 6 25M32 19V6M44 28Q49.97 26.56 57 25M25 42Q20.90 47.55 16 54M39 42Q42.84 47.41 47 54\" stroke-width=\"1.6\"/><path d=\"M25 8l7 4 7 -4M6 34l7 11M57 34l-6 11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","건강과 운동"],[248,"야구",["야구공"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 13Q47 19 38 58M7 42Q20 40 24 58M11 37l-2 9M18 42l-5 6M23 48l-5 5\" stroke-width=\"1.6\"/><path d=\"M11 18l5 -8M17 20l6 -8M25 23l6 -7M31 29l7 -5M35 36l7 -3M36 44l7 -1M35 51l7 1\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","건강과 운동"],[249,"탁구",["라켓"],"<g transform=\"rotate(0 32 32)\"><path d=\"M11 44C-15 6 41 -10 47 21Q51 35 41 43L58 54L51 61L33 46Q18 51 11 44ZM16 49Q29.73 39.69 46 29M49 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M11 22q3 -12 14 -13\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","건강과 운동"],[250,"운동화",["산책"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M5 51Q4.90 37.18 6 21Q15 30 24 14Q35 32 53 35Q63 36 61 51ZM6 43H61M23 27l8 -6M29 32l8 -6M36 36l8 -6\" stroke-width=\"1.6\"/><path d=\"M9 29l10 10M13 47h40\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","건강과 운동"],[251,"요가매트",["스트레칭"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M3 42a11 13 0 1 0 22 0a11 13 0 1 0 -22 0ZM14 29Q28.67 19.46 45 7Q60 2 61 19L25 45M14 55Q27.75 57.19 44 59L61 43Q51.40 40.04 40 37M15 47q-8 -5 -2 -11q8 -3 7 8\" stroke-width=\"1.6\"/><path d=\"M27 29l22 -16M37 54l10 -9\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","건강과 운동"],[252,"줄넘기",["유산소"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M7 22Q-2 60 32 59Q66 60 57 22M4 21Q6.10 13.12 9 4L17 7Q14.60 14.79 12 24ZM52 24Q49.54 16.23 47 7L55 4Q57.14 11.87 60 21Z\" stroke-width=\"1.6\"/><path d=\"M11 36q3 14 14 16\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","건강과 운동"],[253,"소파",["휴식"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M8 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM54 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM9 28V17Q9 9 20 9H44Q55 9 55 17V28M15 38H49V52H15ZM32 9V38M10 52v6M54 52v6\" stroke-width=\"1.6\"/><path d=\"M19 43h25\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","집과 생활"],[254,"의자",["가구"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M18 4h28q6 0 6 6v13q0 6 -6 6h-28q-6 0 -6 -6v-13q0 -6 6 -6ZM19 29V37M45 29V37M12 37h40q3 0 3 3v2q0 3 -3 3h-40q-3 0 -3 -3v-2q0 -3 3 -3ZM18 45Q15.81 51.94 13 60M46 45Q48.28 51.91 51 60\" stroke-width=\"1.6\"/><path d=\"M18 10h27M18 15h27\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","집과 생활"],[255,"냉장고",["가전"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M17 3h30q4 0 4 4v49q0 4 -4 4h-30q-4 0 -4 -4v-49q0 -4 4 -4ZM13 25H51M20 12V20M20 31V44\" stroke-width=\"1.6\"/><path d=\"M18 61h6M41 61h6M30 9h13\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","집과 생활"],[256,"세탁기",["가전"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M12 4h40q3 0 3 3v49q0 3 -3 3h-40q-3 0 -3 -3v-49q0 -3 3 -3ZM9 17H55M15 37a17 17 0 1 0 34 0a17 17 0 1 0 -34 0ZM20 37a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM20 38q6 -6 12 0t12 0\" stroke-width=\"1.6\"/><path d=\"M44 11a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM15 11h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","집과 생활"],[257,"비누",["세면"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M5 40Q1 30 12 27L37 19Q53 16 58 32Q63 46 51 50L22 58Q9 61 5 40ZM6 34Q9 46 21 44L50 35Q55 34 55 26M8 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM27 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M21 34l16 -5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","집과 생활"],[258,"청소기",["청소"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M5 43Q5 17 25 24L35 42Q38 52 25 52H12ZM22 22Q22 -7 43 9Q55 14 45 26L54 50M41 58L43 50H60L62 58ZM8 45a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" stroke-width=\"1.6\"/><path d=\"M12 32l10 -3M47 31l-4 -3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","집과 생활"],[259,"세제",["세탁"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M16 17L17 5H34V17Q52 18 54 35V58H9L12 28ZM16 17H34M36 25Q48 25 47 40H36ZM25 29Q10 48 25 49Q39 48 25 29\" stroke-width=\"1.6\"/><path d=\"M20 9h10M14 54h34\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","집과 생활"],[260,"프라이팬",["요리"],"<g transform=\"rotate(0 32 32)\"><path d=\"M3 39a21 20 0 1 0 42 0a21 20 0 1 0 -42 0ZM38 24Q46.17 15.58 55 5L62 12Q53.74 21.22 44 32M8 39a16 15 0 1 0 32 0a16 15 0 1 0 -32 0Z\" stroke-width=\"1.6\"/><path d=\"M13 37q3 -10 12 -9M53 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","집과 생활"],[261,"국자",["주방"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M3 40a18 8 0 1 0 36 0a18 8 0 1 0 -36 0ZM3 40Q20 78 39 40L55 8Q50 1 46 9L32 34\" stroke-width=\"1.6\"/><path d=\"M12 44l15 -6M42 23l7 -13\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","집과 생활"],[262,"옷걸이",["옷장"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M24 14C24 -2 48 5 36 17L32 21V27L60 46Q65 52 56 52H8Q-1 52 4 46L32 27\" stroke-width=\"1.6\"/><path d=\"M16 46h32\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","집과 생활"],[263,"티셔츠",["의류"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M20 6Q32 21 44 6L61 19Q56.52 25.07 51 32L46 27V58H18V27L12 32Q8.03 25.90 3 19ZM20 6Q31 30 44 6\" stroke-width=\"1.6\"/><path d=\"M33 26h9v7l-5 3 -4 -3Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","집과 생활"],[264,"양말",["의류"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M25 5H51V42Q51 51 42 53L18 60Q3 61 6 48L25 34ZM25 15H51M36 54Q36 37 51 37M14 42Q18.81 49.08 25 57\" stroke-width=\"1.6\"/><path d=\"M26 21h24\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","집과 생활"],[265,"기타",["악기"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M33 19Q39.84 12.04 48 4L59 13Q50.95 21.06 41 30Q49 43 33 44C29 75 -8 54 6 35Q17 18 18 25Q21 12 33 19ZM19 36a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM30 31Q39.73 20.49 52 9M12 42l11 10\" stroke-width=\"1.6\"/><path d=\"M48 4l-3 -3M55 15l4 5M35 20l5 5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","예술과 공연"],[266,"피아노",["건반"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 12h52q3 0 3 3v34q0 3 -3 3h-52q-3 0 -3 -3v-34q0 -3 3 -3ZM3 21H61M13 21V52M23 21V52M33 21V52M43 21V52M53 21V52\" stroke-width=\"1.6\"/><path d=\"M10 22v15h6V22M20 22v15h6V22M40 22v15h6V22M50 22v15h6V22\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","예술과 공연"],[267,"드럼",["리듬"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M6 26a26 9 0 1 0 52 0a26 9 0 1 0 -52 0ZM6 26V49Q32 64 58 49V26M7 29Q12.28 40.62 19 54L32 35Q38.06 43.69 45 54L57 29M8 4Q21.22 13.20 36 25M57 3Q43.95 11.96 29 23\" stroke-width=\"1.6\"/><path d=\"M11 46l3 4M50 48l4 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","예술과 공연"],[268,"카세트",["녹음"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M7 12h50q4 0 4 4v33q0 4 -4 4h-50q-4 0 -4 -4v-33q0 -4 4 -4ZM18 20h28q7 0 7 7v4q0 7 -7 7h-28q-7 0 -7 -7v-4q0 -7 7 -7ZM16 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM13 53L19 42H45L51 53\" stroke-width=\"1.6\"/><path d=\"M27 27h10M27 31h10M20 49h24\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","예술과 공연"],[269,"영화판",["촬영"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M6 23H58V57H6ZM6 23L3 14L54 3L57 12ZM6 32H58M15 23l7 9M30 23l7 9M45 23l7 9M13 12l8 7M29 9l8 7M44 6l8 7\" stroke-width=\"1.6\"/><path d=\"M14 41h34M14 49h19\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","예술과 공연"],[270,"영사기",["영화"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M9 27h30q4 0 4 4v17q0 4 -4 4h-30q-4 0 -4 -4v-17q0 -4 4 -4ZM5 16a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM25 15a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM43 35Q50.94 31.57 60 27V53L43 45ZM14 52l-5 7M34 52l5 7\" stroke-width=\"1.6\"/><path d=\"M12 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM33 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM12 43h19\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","예술과 공연"],[271,"사진액자",["사진"],"<g transform=\"rotate(0 32 32)\"><path d=\"M5 8Q29.85 7.45 59 6L61 55Q34.78 56.30 4 58ZM12 15H52V48H12ZM12 40Q17.96 33.08 25 25L38 42L44 34L52 44M38 23a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M5 8l7 7M52 48l9 7M4 58l8 -10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","예술과 공연"],[272,"크레용",["그림"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 58Q7.97 49.63 11 40L45 5Q50.78 11.18 58 18L24 52ZM11 40Q16.76 45.76 24 52M36 14Q42.22 19.74 49 27M17 34Q22.78 39.73 30 46\" stroke-width=\"1.6\"/><path d=\"M9 50l6 5M22 32l13 -13\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","예술과 공연"],[273,"풍선",["파티"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M13 23a18 21 0 1 0 36 0a18 21 0 1 0 -36 0ZM31 44L25 50H37ZM31 50q-8 5 2 7t-1 6\" stroke-width=\"1.6\"/><path d=\"M19 21Q19 10 29 8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","예술과 공연"],[274,"폭죽",["축제"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 52Q18.97 36.63 31 18L46 31Q30.86 42.92 14 58ZM31 18Q36 4 60 3Q57 23 46 31M16 40L6 37L15 26L26 25M28 46L32 57L42 47L39 38M43 10l10 10\" stroke-width=\"1.6\"/><path d=\"M6 59l-4 3M4 49l-3 1M18 59v4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","예술과 공연"],[275,"왕관",["우승"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M6 20Q12.66 25.26 20 32L32 10Q37.93 19.90 44 32L58 20Q55.08 35.24 51 53H13ZM12 45H52M2 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM28 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM54 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M32 28l5 6 -5 6 -5 -6Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","예술과 공연"],[276,"입장권",["공연"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M4 13H60V24Q45 32 60 40V51H4V40Q18 32 4 24ZM42 14v6m0 6v5m0 6v5m0 5v4\" stroke-width=\"1.6\"/><path d=\"M25 21l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","예술과 공연"],[277,"지구",["세계"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M18 32a13 27 0 1 0 26 0a13 27 0 1 0 -26 0ZM5 32H58M10 16Q31 25 53 16M10 48Q31 39 53 48M31 5V59\" stroke-width=\"1.6\"/><path d=\"M7 26h3M51 39h4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","과학과 우주"],[278,"별똥별",["유성"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M19 26Q24.13 29.58 30 34L42 31Q39.59 36.47 37 43L43 54Q37.04 52.53 30 51L20 60Q19.45 53.57 19 46L6 40Q12.03 38.34 19 36ZM27 24Q35.36 14.44 46 4M38 25Q47.22 16.28 58 6M47 29Q53.67 23.27 61 16\" stroke-width=\"1.6\"/><path d=\"M12 29l-6 -5M50 43h9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","과학과 우주"],[279,"외계인",["우주"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M32 59Q-4 35 12 13Q32 -5 52 13Q68 35 32 59ZM14 24Q28 25 28 38Q14 37 14 24ZM50 24Q36 25 36 38Q50 37 50 24ZM28 47h8\" stroke-width=\"1.6\"/><path d=\"M18 30l6 4M46 30l-6 4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","과학과 우주"],[280,"우주선",["비행"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M2 33a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM13 25Q15 -4 49 16L52 25M20 43Q16.26 49.40 12 57M44 43Q47.66 49.45 52 57M32 46V60\" stroke-width=\"1.6\"/><path d=\"M12 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM30 34a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM48 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","과학과 우주"],[281,"현미경",["연구"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M9 59H57L54 52H13ZM26 52Q61 36 40 19L44 13Q75 37 41 52M14 30Q20.86 18.48 29 5L41 12Q33.22 23.23 25 37ZM8 40H34\" stroke-width=\"1.6\"/><path d=\"M24 13l12 7M17 33l-2 4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","과학과 우주"],[282,"시험관",["실험"],"<g transform=\"rotate(0 32 32)\"><path d=\"M20 6H44V13H20ZM24 13V50Q32 67 40 50V13M24 33q4 -4 8 0t8 0\" stroke-width=\"1.6\"/><path d=\"M28 43a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM33 24a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","과학과 우주"],[283,"플라스크",["화학"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M20 5H44V12H20ZM25 12V26L6 54Q4 59 13 59H51Q61 59 57 53L39 26V12M16 39Q24 35 32 39T48 39\" stroke-width=\"1.6\"/><path d=\"M21 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM31 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM38 46a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","과학과 우주"],[284,"자석",["자기장"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M7 6H22V36Q32 53 42 36V6H57V36C55 67 8 67 7 36ZM7 19H22M42 19H57\" stroke-width=\"1.6\"/><path d=\"M12 33q1 19 19 20\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","과학과 우주"],[285,"원자",["물리"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM18 6C31 -3 62 52 46 58C30 65 3 14 18 6ZM46 6C60 12 33 64 18 58C2 51 32 -2 46 6Z\" stroke-width=\"1.6\"/><path d=\"M53 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM28 49a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","과학과 우주"],[286,"인공위성",["GPS"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M17 32Q23.96 25.16 32 17L47 32Q40.04 38.84 32 47ZM4 15Q8.98 9.86 15 4L28 17Q22.98 22.10 17 28ZM36 47Q41.18 42.06 47 36L60 49Q54.95 54.07 49 60ZM15 38Q20.05 43.07 26 49Q12 54 15 38ZM44 18Q52 18 52 10\" stroke-width=\"1.6\"/><path d=\"M10 21Q14.86 15.74 21 10M43 53Q47.77 48.57 53 43M43 10q3 0 3 -4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","과학과 우주"],[287,"망치",["도구"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M7 51Q19.52 38.68 34 24L42 32Q29.09 44.40 15 60ZM23 14Q27.78 9.58 33 4L55 26Q49.74 30.86 44 37ZM35 6Q52 4 61 21L47 16\" stroke-width=\"1.6\"/><path d=\"M14 51l15 -16M30 14l11 11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","과학과 우주"],[288,"플러그",["전기"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M13 21H51V32Q51 48 32 48Q13 48 13 32ZM22 21V5M42 21V5M32 48V54Q32 62 49 58\" stroke-width=\"1.6\"/><path d=\"M18 28h28M19 33h10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","과학과 우주"],[289,"기쁨",["신남"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 28q7 -12 13 0M36 28q7 -12 13 0M16 35Q31 42 46 35Q31 64 16 35Z\" stroke-width=\"1.6\"/><path d=\"M9 33l4 -3M49 34l4 -3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기분과 하루"],[290,"졸림",["피곤"],"<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 30q7 7 13 0M35 30q7 7 13 0M26 44a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM41 4h11l-10 11h11\" stroke-width=\"1.6\"/><path d=\"M20 22h6M36 22h6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기분과 하루"],[291,"분노",["화남"],"<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 20l14 9M50 20l-14 9M21 28v5M41 28v5M20 46q11 -14 22 0\" stroke-width=\"1.6\"/><path d=\"M34 10v5h5M43 15h4v-5M34 24v-5h5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기분과 하루"],[292,"눈물",["슬픔"],"<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 27l13 -6M50 27l-13 -6M20 27Q9 44 20 44Q30 44 20 27M42 27Q32 44 42 44Q52 44 42 27M25 48q6 -8 12 0\" stroke-width=\"1.6\"/><path d=\"M16 16l8 -4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기분과 하루"],[293,"사랑",["호감"],"<g transform=\"rotate(0 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 34C-1 18 15 13 20 21C29 11 39 22 20 34ZM43 34C23 18 38 13 43 21C52 11 62 22 43 34ZM20 40q11 16 22 0\" stroke-width=\"1.6\"/><path d=\"M12 38l4 -2M46 36l4 2\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기분과 하루"],[294,"고민",["생각"],"<g transform=\"rotate(-2.88 32 32)\"><path d=\"M47 52A27 27 0 1 0 23 58M17 26h8M36 22h8M21 36h12M29 61Q26.58 52.61 23 43Q25 39 29 42L33 49V34Q37 29 39 34V42Q55 39 48 61Z\" stroke-width=\"1.6\"/><path d=\"M48 6q9 -8 11 0q1 4 -5 6v3M54 19v1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기분과 하루"],[295,"비밀",["조용"],"<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M19 24v5M43 24v5M20 40h22M24 37v6M31 37v6M38 37v6M43 40l5 5\" stroke-width=\"1.6\"/><path d=\"M16 18h7M39 18h7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기분과 하루"],[296,"여유",["선글라스"],"<g transform=\"rotate(-0.72 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M6 24H56M10 24Q17 46 28 24M34 24Q44 46 53 24M22 43q12 8 20 -2\" stroke-width=\"1.6\"/><path d=\"M13 27l4 4M38 27l5 5\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기분과 하루"],[297,"집중",["몰입"],"<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M10 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM33 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM30 28h3M20 25v6M43 25v6M25 44h13\" stroke-width=\"1.6\"/><path d=\"M4 12L1 6M9 7L8 1M53 8l4 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","기분과 하루"],[298,"아픔",["감기"],"<g transform=\"rotate(1.44 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M14 24l11 9M25 24l-11 9M36 24l11 9M47 24l-11 9M19 45l6 -4 6 5 6 -5 6 4\" stroke-width=\"1.6\"/><path d=\"M29 9l14 5 -2 6 -14 -5Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","기분과 하루"],[299,"응원",["파이팅"],"<g transform=\"rotate(-1.44 32 32)\"><path d=\"M10 46A27 27 0 1 1 53 46M18 54Q31 63 45 54M13 27l7 -7 6 7M36 27l7 -7 6 7M24 35H38Q31 55 24 35ZM8 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6ZM51 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6Z\" stroke-width=\"1.6\"/><path d=\"M6 38v6M11 38v6M51 38v6M56 38v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","기분과 하루"],[300,"휴식",["해먹"],"<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M3 14Q6.41 34.61 9 59M61 14Q58.29 34.71 55 59M4 21Q30 48 60 21Q35 78 4 21ZM11 22a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM27 29Q39 24 48 30\" stroke-width=\"1.6\"/><path d=\"M15 22q4 4 8 0M37 7h10l-10 10h10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","기분과 하루"]];
const JAROO_PEN_VARIANTS={"1":["<g transform=\"rotate(-1.3 32 32)\"><path d=\"M26 49C25 41 8 37 10 21C12 2 39 -2 50 11C61 26 46 38 41 45L39 51Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M17 23Q17 14 27 10M55 32l3 -6M58 36l4 -6M6 22l-6 -1M12 8L5 2M36 1l1 -5M52 7l6 -6\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.15\"/><path d=\"M26 30Q34 18 43 26L39 42L28 44Z\" fill=\"#BCEBE9\" stroke=\"#141e36\" stroke-width=\"0\"/><path d=\"M31 48C30 34 19 30 24 26C30 23 37 39 37 25C37 17 28 19 32 27S45 30 43 23C41 15 35 31 36 46M24 48L41 44Q45 46 41 49L26 53Z M26 53Q26 60 39 55L41 49M31 57Q37 66 39 55\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/></g><path d=\"M5 66L29 64L18 68L53 65L43 69L64 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M22 47Q21 41 13 32A22 22 0 1 1 50 32L42 47ZM23 54H41M28 61H36M32 45V26\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#F3BFE1\" stroke-width=\"10\"/><path d=\"M22 47Q21 41 13 32A22 22 0 1 1 50 32L42 47ZM23 54H41M28 61H36M32 45V26\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"2":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 56Q30.93 55.08 52 55\" stroke-width=\"5\"/><path d=\"M11 55Q10 33 31 30L13 33L7 23L28 10L31 2L39 11Q59 17 53 54ZM9 55Q30.12 53.21 55 53L58 60H6Z\" stroke-width=\"1.6\"/><path d=\"M35 16Q46 25 39 45M14 24l3 1M23 19l4 -1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M11 55Q10 33 31 30L13 33L7 23L28 10L31 2L39 11Q59 17 53 54ZM9 55Q30.12 53.21 55 53L58 60H6Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 56Q30.93 55.08 52 55\" stroke-width=\"5\"/><path d=\"M11 55Q10 33 31 30L13 33L7 23L28 10L31 2L39 11Q59 17 53 54ZM9 55Q30.12 53.21 55 53L58 60H6Z\" stroke-width=\"3.55\"/></g>"],"3":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M28 33v4\" stroke-width=\"5\"/><path d=\"M2 35a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z M11 35a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M21 35a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M28 35Q39.38 23.83 52 10L59 9L63 2L54 5L53 0L46 9L46 16\" stroke-width=\"1.6\"/><path d=\"M8 36Q9 26 14 22\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 35a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z M11 35a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M21 35a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M28 35Q39.38 23.83 52 10L59 9L63 2L54 5L53 0L46 9L46 16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M28 33v4\" stroke-width=\"5\"/><path d=\"M2 35a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z M11 35a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M21 35a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M28 35Q39.38 23.83 52 10L59 9L63 2L54 5L53 0L46 9L46 16\" stroke-width=\"3.55\"/></g>"],"4":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M40 26L48 17\" stroke-width=\"5\"/><path d=\"M26 58V39Q26 31 17 24L9 32Q7.60 20.43 5 7L28 12L21 18L32 29Q37.79 22.39 45 15L38 9Q48.06 6.83 60 5L55 28L50 21L36 38Q36.28 47.21 37 58Z\" stroke-width=\"1.6\"/><path d=\"M30 53V39M12 14l6 6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M26 58V39Q26 31 17 24L9 32Q7.60 20.43 5 7L28 12L21 18L32 29Q37.79 22.39 45 15L38 9Q48.06 6.83 60 5L55 28L50 21L36 38Q36.28 47.21 37 58Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M40 26L48 17\" stroke-width=\"5\"/><path d=\"M26 58V39Q26 31 17 24L9 32Q7.60 20.43 5 7L28 12L21 18L32 29Q37.79 22.39 45 15L38 9Q48.06 6.83 60 5L55 28L50 21L36 38Q36.28 47.21 37 58Z\" stroke-width=\"3.55\"/></g>"],"5":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M44 36h13\" stroke-width=\"5\"/><path d=\"M32 6Q30.97 27.61 31 53M16 59L19 53H44L48 59ZM4 20Q28.45 16.81 57 12M13 19Q8.80 28.85 3 40H24L13 19M3 40Q13 57 24 40M50 14Q45.49 23.24 40 34H61L50 14M40 34Q51 52 61 34\" stroke-width=\"1.6\"/><path d=\"M28 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M8 23l47 -7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M32 6Q30.97 27.61 31 53M16 59L19 53H44L48 59ZM4 20Q28.45 16.81 57 12M13 19Q8.80 28.85 3 40H24L13 19M3 40Q13 57 24 40M50 14Q45.49 23.24 40 34H61L50 14M40 34Q51 52 61 34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M44 36h13\" stroke-width=\"5\"/><path d=\"M32 6Q30.97 27.61 31 53M16 59L19 53H44L48 59ZM4 20Q28.45 16.81 57 12M13 19Q8.80 28.85 3 40H24L13 19M3 40Q13 57 24 40M50 14Q45.49 23.24 40 34H61L50 14M40 34Q51 52 61 34\" stroke-width=\"3.55\"/></g>"],"6":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 24L38 23\" stroke-width=\"5\"/><path d=\"M8 20Q5.02 12.99 1 5M30 13Q31.13 7.05 32 0M51 19Q55.85 13.29 62 7M17 23Q32 15 46 22L40 39Q33 48 23 40ZM25 54a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M23 26L26 34M53 31l9 -1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M8 20Q5.02 12.99 1 5M30 13Q31.13 7.05 32 0M51 19Q55.85 13.29 62 7M17 23Q32 15 46 22L40 39Q33 48 23 40ZM25 54a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 24L38 23\" stroke-width=\"5\"/><path d=\"M8 20Q5.02 12.99 1 5M30 13Q31.13 7.05 32 0M51 19Q55.85 13.29 62 7M17 23Q32 15 46 22L40 39Q33 48 23 40ZM25 54a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>"],"7":["<g transform=\"rotate(0 32 32)\"><path d=\"M10 16Q23 0 44 9C68 18 60 57 32 58C6 59 -1 32 10 16ZM12 26Q13 19 21 15\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M16 32L28 43L54 12\" fill=\"none\" stroke=\"#34b98e\" stroke-width=\"2.8\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M5 66L29 64L18 68L53 65L43 69L64 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M5 33L24 53L60 10\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#F3BFE1\" stroke-width=\"10\"/><path d=\"M5 33L24 53L60 10\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"8":["<g transform=\"rotate(1.3 32 32)\"><path d=\"M14 9L55 12L46 60L4 56Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M16 14L9 51L31 54M37 14L50 16L45 35M24 7L25 3L37 4L37 8L42 9L41 15L19 13L20 7Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.25\"/><path d=\"M16 22l3 4 6 -8M14 34l3 3 6 -7M12 45l3 3 6 -7\" fill=\"none\" stroke=\"#34b98e\" stroke-width=\"2\"/><path d=\"M30 24l12 1M27 35l11 1M25 46l8 1M36 55L53 22Q59 18 60 25L42 57L35 61ZM51 27l6 3M37 53l6 3\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 67L23 65L17 68L49 65M38 69L61 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M22 10H10V60H54V10H42M22 5H42V16H22ZM18 30l5 5 7 -9M35 31h10M18 45l5 5 7 -9M35 46h10\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#BBCDF9\" stroke-width=\"10\"/><path d=\"M22 10H10V60H54V10H42M22 5H42V16H22ZM18 30l5 5 7 -9M35 31h10M18 45l5 5 7 -9M35 46h10\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"9":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M29 29L34 18\" stroke-width=\"5\"/><path d=\"M32 3Q35.98 11.82 41 22L62 25Q54.37 31.14 46 39L50 60Q41.24 55.44 31 50L11 59Q13.22 49.32 16 38L1 22Q11.11 21.21 23 21Z\" stroke-width=\"1.6\"/><path d=\"M27 23l5 -12M13 30l8 8 -3 12M50 6l-4 8M58 14l-6 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M32 3Q35.98 11.82 41 22L62 25Q54.37 31.14 46 39L50 60Q41.24 55.44 31 50L11 59Q13.22 49.32 16 38L1 22Q11.11 21.21 23 21Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M29 29L34 18\" stroke-width=\"5\"/><path d=\"M32 3Q35.98 11.82 41 22L62 25Q54.37 31.14 46 39L50 60Q41.24 55.44 31 50L11 59Q13.22 49.32 16 38L1 22Q11.11 21.21 23 21Z\" stroke-width=\"3.55\"/></g>"],"10":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M28 54v2\" stroke-width=\"5\"/><path d=\"M8 21C5 2 47 -6 53 14Q60 33 36 39L34 44H23Q20 33 33 28C49 20 26 9 21 23ZM22 55a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M12 17Q16 7 28 7M54 36l7 4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 21C5 2 47 -6 53 14Q60 33 36 39L34 44H23Q20 33 33 28C49 20 26 9 21 23ZM22 55a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M28 54v2\" stroke-width=\"5\"/><path d=\"M8 21C5 2 47 -6 53 14Q60 33 36 39L34 44H23Q20 33 33 28C49 20 26 9 21 23ZM22 55a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>"],"11":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M27 6h8\" stroke-width=\"5\"/><path d=\"M7 35a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z M24 10L23 3L38 2L39 9ZM48 17l6 -7 5 5 -6 6M31 35Q37.23 28.79 44 21\" stroke-width=\"1.6\"/><path d=\"M28 35a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M13 35h4M31 16v4M31 51v4M46 35h4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 35a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z M24 10L23 3L38 2L39 9ZM48 17l6 -7 5 5 -6 6M31 35Q37.23 28.79 44 21\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M27 6h8\" stroke-width=\"5\"/><path d=\"M7 35a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z M24 10L23 3L38 2L39 9ZM48 17l6 -7 5 5 -6 6M31 35Q37.23 28.79 44 21\" stroke-width=\"3.55\"/></g>"],"12":["<g transform=\"rotate(0 32 32)\"><path d=\"M4 56L14 12L52 8L62 55L17 60Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M14 12L52 8L55 19L16 23Z\" fill=\"#F3BFE1\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M14 12L17 60M8 52L13 32M20 14Q15 1 22 3Q25 3 24 9M33 12Q28 0 35 1Q38 2 37 7M45 11Q41 0 46 0Q50 1 49 7M22 32l5 -1M33 31l5 -1M44 30l4 -1M23 43l4 -1M33 42l4 -1M41 44a7 7 0 1 1 14 -1a7 7 0 1 1 -14 1M44 43l3 3 5 -7\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 68Q19 65 33 66L21 69L54 65M43 68L63 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M6 12H58V56H6ZM6 25H58M19 4V17M45 4V17M23 39l7 7 12 -13\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#BCEBE9\" stroke-width=\"10\"/><path d=\"M6 12H58V56H6ZM6 25H58M19 4V17M45 4V17M23 39l7 7 12 -13\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"13":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M24 53l13 -1\" stroke-width=\"5\"/><path d=\"M5 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M41 18a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M23 35a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M2 48V32Q11 24 20 32L22 39M41 35Q50 22 58 32L62 47M2 46Q10.77 43.83 21 41M41 40Q50.27 42.04 61 45M16 60Q17 40 32 44Q46 43 47 60\" stroke-width=\"1.6\"/><path d=\"M24 8l4 6M35 11l3 -7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M41 18a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M23 35a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M2 48V32Q11 24 20 32L22 39M41 35Q50 22 58 32L62 47M2 46Q10.77 43.83 21 41M41 40Q50.27 42.04 61 45M16 60Q17 40 32 44Q46 43 47 60\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M24 53l13 -1\" stroke-width=\"5\"/><path d=\"M5 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M41 18a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M23 35a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M2 48V32Q11 24 20 32L22 39M41 35Q50 22 58 32L62 47M2 46Q10.77 43.83 21 41M41 40Q50.27 42.04 61 45M16 60Q17 40 32 44Q46 43 47 60\" stroke-width=\"3.55\"/></g>"],"14":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M28 37L37 36\" stroke-width=\"5\"/><path d=\"M4 6Q29.75 4.84 60 4L58 43Q33.58 42.98 5 45ZM29 46Q24.21 52.65 18 60M35 45Q40.46 51.95 47 60M32 45V58M12 34Q17.67 29.10 24 23L34 29Q41.96 21.79 51 13M43 13H51V20\" stroke-width=\"1.6\"/><path d=\"M10 11l43 -2M14 38h36\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 6Q29.75 4.84 60 4L58 43Q33.58 42.98 5 45ZM29 46Q24.21 52.65 18 60M35 45Q40.46 51.95 47 60M32 45V58M12 34Q17.67 29.10 24 23L34 29Q41.96 21.79 51 13M43 13H51V20\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M28 37L37 36\" stroke-width=\"5\"/><path d=\"M4 6Q29.75 4.84 60 4L58 43Q33.58 42.98 5 45ZM29 46Q24.21 52.65 18 60M35 45Q40.46 51.95 47 60M32 45V58M12 34Q17.67 29.10 24 23L34 29Q41.96 21.79 51 13M43 13H51V20\" stroke-width=\"3.55\"/></g>"],"15":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M27 31H36\" stroke-width=\"5\"/><path d=\"M31 3h1q10 0 10 10v17q0 10 -10 10h-1q-10 0 -10 -10v-17q0 -10 10 -10Z M14 26Q13 48 32 47Q51 46 49 24M32 48V58M20 59H45\" stroke-width=\"1.6\"/><path d=\"M22 17h7M22 23h6M36 16h6M37 22h5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M31 3h1q10 0 10 10v17q0 10 -10 10h-1q-10 0 -10 -10v-17q0 -10 10 -10Z M14 26Q13 48 32 47Q51 46 49 24M32 48V58M20 59H45\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M27 31H36\" stroke-width=\"5\"/><path d=\"M31 3h1q10 0 10 10v17q0 10 -10 10h-1q-10 0 -10 -10v-17q0 -10 10 -10Z M14 26Q13 48 32 47Q51 46 49 24M32 48V58M20 59H45\" stroke-width=\"3.55\"/></g>"],"16":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M45 27l6 -6\" stroke-width=\"5\"/><path d=\"M11 6Q27.55 4.83 47 4L49 19M11 6Q10.04 29.94 8 58L50 60Q49.53 50.34 49 39M26 46L30 36L54 11L61 17L36 42ZM49 17l6 6\" stroke-width=\"1.6\"/><path d=\"M17 15h19M16 22h12M14 49q6 -11 7 1l14 -2\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M11 6Q27.55 4.83 47 4L49 19M11 6Q10.04 29.94 8 58L50 60Q49.53 50.34 49 39M26 46L30 36L54 11L61 17L36 42ZM49 17l6 6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M45 27l6 -6\" stroke-width=\"5\"/><path d=\"M11 6Q27.55 4.83 47 4L49 19M11 6Q10.04 29.94 8 58L50 60Q49.53 50.34 49 39M26 46L30 36L54 11L61 17L36 42ZM49 17l6 6\" stroke-width=\"3.55\"/></g>"],"17":["<g transform=\"rotate(0 32 32)\"><path d=\"M12 9L46 13L41 62L3 55Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M19 3L49 7L58 21L50 58L10 51Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M49 7L46 19L58 21M23 13L40 15L38 23L21 21ZM17 30L46 34M14 47L23 48M39 44l3 -5 1 5 5 2 -5 1 -3 5 -1 -5 -4 -2Z\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M18 37L36 39\" fill=\"none\" stroke=\"#BCEBE9\" stroke-width=\"5\"/><path d=\"M17 36l18 3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 67L23 65L17 68L49 65M38 69L61 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M12 4H39L53 19V60H12ZM38 5V20H52M22 32H43M22 43H37\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#dcd2fb\" stroke-width=\"10\"/><path d=\"M12 4H39L53 19V60H12ZM38 5V20H52M22 32H43M22 43H37\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"18":["<g transform=\"rotate(1.3 32 32)\"><path d=\"M15 14Q-2 8 4 24Q8 34 24 35M51 12Q67 5 61 22Q57 32 44 34M15 9L51 6Q54 33 36 39L36 47L46 49L46 53L52 53L54 59L14 61L16 54L21 54L21 50L30 48L30 39Q15 37 15 9Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M19 13L20 22M20 54L46 53\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M32 16L35 22L41 24L35 27L33 33L30 27L24 25L30 22Z\" fill=\"#BBCDF9\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 68Q19 65 33 66L21 69L54 65M43 68L63 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M15 6H49Q50 37 32 39Q14 36 15 6ZM15 12H4Q5 29 19 28M49 12H60Q59 29 45 28M32 40V54M18 56H46\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#BCEBE9\" stroke-width=\"10\"/><path d=\"M15 6H49Q50 37 32 39Q14 36 15 6ZM15 12H4Q5 29 19 28M49 12H60Q59 29 45 28M32 40V54M18 56H46\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"19":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M25 14h14\" stroke-width=\"5\"/><path d=\"M23 4h18q2 0 2 2v10q0 2 -2 2h-18q-2 0 -2 -2v-10q0 -2 2 -2Z M32 18V30M10 41V31L54 29V41M32 30V42M4 42h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z M26 42h12q2 0 2 2v10q0 2 -2 2h-12q-2 0 -2 -2v-10q0 -2 2 -2Z M48 41h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M26 11h12M6 49h6M29 49h5M51 48h6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M23 4h18q2 0 2 2v10q0 2 -2 2h-18q-2 0 -2 -2v-10q0 -2 2 -2Z M32 18V30M10 41V31L54 29V41M32 30V42M4 42h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z M26 42h12q2 0 2 2v10q0 2 -2 2h-12q-2 0 -2 -2v-10q0 -2 2 -2Z M48 41h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M25 14h14\" stroke-width=\"5\"/><path d=\"M23 4h18q2 0 2 2v10q0 2 -2 2h-18q-2 0 -2 -2v-10q0 -2 2 -2Z M32 18V30M10 41V31L54 29V41M32 30V42M4 42h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z M26 42h12q2 0 2 2v10q0 2 -2 2h-12q-2 0 -2 -2v-10q0 -2 2 -2Z M48 41h12q2 0 2 2v9q0 2 -2 2h-12q-2 0 -2 -2v-9q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>"],"20":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M24 20l6 6\" stroke-width=\"5\"/><path d=\"M3 14Q9.37 16.93 17 20L26 17L34 26L28 30L21 26L14 33L3 30M62 48Q56.41 45.88 50 43L41 47L32 39L37 34L44 38L51 32L62 35M25 6Q45 0 52 19L44 16M52 19L55 10M39 57Q16 62 11 43L8 51M11 43l9 4\" stroke-width=\"1.6\"/><path d=\"M10 17l-4 13M57 35l-4 10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M3 14Q9.37 16.93 17 20L26 17L34 26L28 30L21 26L14 33L3 30M62 48Q56.41 45.88 50 43L41 47L32 39L37 34L44 38L51 32L62 35M25 6Q45 0 52 19L44 16M52 19L55 10M39 57Q16 62 11 43L8 51M11 43l9 4\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M24 20l6 6\" stroke-width=\"5\"/><path d=\"M3 14Q9.37 16.93 17 20L26 17L34 26L28 30L21 26L14 33L3 30M62 48Q56.41 45.88 50 43L41 47L32 39L37 34L44 38L51 32L62 35M25 6Q45 0 52 19L44 16M52 19L55 10M39 57Q16 62 11 43L8 51M11 43l9 4\" stroke-width=\"3.55\"/></g>"],"21":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M24 19Q31.34 18.24 40 18\" stroke-width=\"5\"/><path d=\"M24 17Q20.47 10.93 16 4L28 7L36 2L48 5Q44.24 10.47 40 17C67 41 62 63 33 59C1 65 -2 39 24 17ZM21 17Q31.11 16.29 43 16L44 20Q32.97 20.67 20 21Z\" stroke-width=\"1.6\"/><path d=\"M12 40q0 -6 7 -13M21 32l6 14 5 -12 6 12 5 -15M20 38h25\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M24 17Q20.47 10.93 16 4L28 7L36 2L48 5Q44.24 10.47 40 17C67 41 62 63 33 59C1 65 -2 39 24 17ZM21 17Q31.11 16.29 43 16L44 20Q32.97 20.67 20 21Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M24 19Q31.34 18.24 40 18\" stroke-width=\"5\"/><path d=\"M24 17Q20.47 10.93 16 4L28 7L36 2L48 5Q44.24 10.47 40 17C67 41 62 63 33 59C1 65 -2 39 24 17ZM21 17Q31.11 16.29 43 16L44 20Q32.97 20.67 20 21Z\" stroke-width=\"3.55\"/></g>"],"22":["<g transform=\"rotate(0 32 32)\"><path d=\"M18 3L59 11L60 16L47 60L4 54L3 50Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M58 12L44 56L4 50M17 33l9 1M22 29l-2 9M31 35l6 1M14 43l5 1M25 45l5 1M41 33l5 1 -5 15 -5 -1Z\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M17 22L21 10L52 15L48 27Z\" fill=\"#BCEBE9\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M45 17l-1 5\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.2\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M5 66L29 64L18 68L53 65L43 69L64 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M12 4H52V60H12ZM20 14H44V24H20ZM20 36H28M36 36H44M20 47H28M36 47H44\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#acf0dc\" stroke-width=\"10\"/><path d=\"M12 4H52V60H12ZM20 14H44V24H20ZM20 36H28M36 36H44M20 47H28M36 47H44\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"23":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M49 26V45\" stroke-width=\"5\"/><path d=\"M5 5Q5.33 28.92 6 57L60 56M13 49V38H21V49ZM29 49V30H37V49ZM45 49V21H54V49ZM12 30Q18.38 23.50 26 16L36 20Q44.97 11.91 56 3M45 4L56 3V13\" stroke-width=\"1.6\"/><path d=\"M8 61h36\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M5 5Q5.33 28.92 6 57L60 56M13 49V38H21V49ZM29 49V30H37V49ZM45 49V21H54V49ZM12 30Q18.38 23.50 26 16L36 20Q44.97 11.91 56 3M45 4L56 3V13\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M49 26V45\" stroke-width=\"5\"/><path d=\"M5 5Q5.33 28.92 6 57L60 56M13 49V38H21V49ZM29 49V30H37V49ZM45 49V21H54V49ZM12 30Q18.38 23.50 26 16L36 20Q44.97 11.91 56 3M45 4L56 3V13\" stroke-width=\"3.55\"/></g>"],"24":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M17 25V44\" stroke-width=\"5\"/><path d=\"M6 7Q4.86 29.07 5 55L60 58M13 49V21H22V49ZM29 49V31H38V49ZM45 49V41H54V49ZM13 10Q20.75 15.16 30 21L39 17Q48.27 25.20 59 35L58 25M59 35L49 34\" stroke-width=\"1.6\"/><path d=\"M10 59l24 2\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 7Q4.86 29.07 5 55L60 58M13 49V21H22V49ZM29 49V31H38V49ZM45 49V41H54V49ZM13 10Q20.75 15.16 30 21L39 17Q48.27 25.20 59 35L58 25M59 35L49 34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M17 25V44\" stroke-width=\"5\"/><path d=\"M6 7Q4.86 29.07 5 55L60 58M13 49V21H22V49ZM29 49V31H38V49ZM45 49V41H54V49ZM13 10Q20.75 15.16 30 21L39 17Q48.27 25.20 59 35L58 25M59 35L49 34\" stroke-width=\"3.55\"/></g>"],"25":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 40h7\" stroke-width=\"5\"/><path d=\"M2 19Q1 13 7 13L55 8Q60 8 61 14L63 45Q62 50 56 50L9 55Q4 55 4 51ZM4 24Q30.13 20.37 61 18M4 31Q30.14 27.48 61 25M13 36h8q2 0 2 2v5q0 2 -2 2h-8q-2 0 -2 -2v-5q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M29 44l15 -1M48 42h7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 19Q1 13 7 13L55 8Q60 8 61 14L63 45Q62 50 56 50L9 55Q4 55 4 51ZM4 24Q30.13 20.37 61 18M4 31Q30.14 27.48 61 25M13 36h8q2 0 2 2v5q0 2 -2 2h-8q-2 0 -2 -2v-5q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 40h7\" stroke-width=\"5\"/><path d=\"M2 19Q1 13 7 13L55 8Q60 8 61 14L63 45Q62 50 56 50L9 55Q4 55 4 51ZM4 24Q30.13 20.37 61 18M4 31Q30.14 27.48 61 25M13 36h8q2 0 2 2v5q0 2 -2 2h-8q-2 0 -2 -2v-5q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>"],"26":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M30 47h14\" stroke-width=\"5\"/><path d=\"M14 4L20 9L26 4L32 8L39 3L44 7L51 3Q52.71 29.19 53 60L46 55L39 60L32 56L24 61L19 56L12 60Z\" stroke-width=\"1.6\"/><path d=\"M20 17h21M19 24h13M40 24h5M20 31h14M40 31h5M19 39h26\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M14 4L20 9L26 4L32 8L39 3L44 7L51 3Q52.71 29.19 53 60L46 55L39 60L32 56L24 61L19 56L12 60Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M30 47h14\" stroke-width=\"5\"/><path d=\"M14 4L20 9L26 4L32 8L39 3L44 7L51 3Q52.71 29.19 53 60L46 55L39 60L32 56L24 61L19 56L12 60Z\" stroke-width=\"3.55\"/></g>"],"27":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M16 17l21 -3\" stroke-width=\"5\"/><path d=\"M54 20L51 8L10 14Q2 16 5 27L7 52Q9 57 17 56L56 53L55 42M8 22Q30.05 20.19 56 19L57 30M60 29Q51.28 29.78 41 30Q30 36 41 43L61 42Z\" stroke-width=\"1.6\"/><path d=\"M42 36a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M11 27l17 -1M13 49h16\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M54 20L51 8L10 14Q2 16 5 27L7 52Q9 57 17 56L56 53L55 42M8 22Q30.05 20.19 56 19L57 30M60 29Q51.28 29.78 41 30Q30 36 41 43L61 42Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M16 17l21 -3\" stroke-width=\"5\"/><path d=\"M54 20L51 8L10 14Q2 16 5 27L7 52Q9 57 17 56L56 53L55 42M8 22Q30.05 20.19 56 19L57 30M60 29Q51.28 29.78 41 30Q30 36 41 43L61 42Z\" stroke-width=\"3.55\"/></g>"],"28":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 43Q25 49 32 49\" stroke-width=\"5\"/><path d=\"M13 29a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z M18 29a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M15 20Q-7 53 25 57Q41 59 51 45M24 22l6 14 5 -11 5 11 6 -14M23 28h24\" stroke-width=\"1.6\"/><path d=\"M8 39l6 6M12 47l5 5M48 5l3 -5\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M13 29a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z M18 29a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M15 20Q-7 53 25 57Q41 59 51 45M24 22l6 14 5 -11 5 11 6 -14M23 28h24\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 43Q25 49 32 49\" stroke-width=\"5\"/><path d=\"M13 29a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z M18 29a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z M15 20Q-7 53 25 57Q41 59 51 45M24 22l6 14 5 -11 5 11 6 -14M23 28h24\" stroke-width=\"3.55\"/></g>"],"29":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 55h38\" stroke-width=\"5\"/><path d=\"M2 21Q15.91 12.91 32 3L62 19ZM7 25H57M10 50V26H17V50M28 49V26H35V49M46 50V26H53V50M5 51Q29.36 49.72 58 50L62 58Q34.42 59.53 2 59Z\" stroke-width=\"1.6\"/><path d=\"M14 30v16M31 30v16M49 30v16M29 14a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M2 21Q15.91 12.91 32 3L62 19ZM7 25H57M10 50V26H17V50M28 49V26H35V49M46 50V26H53V50M5 51Q29.36 49.72 58 50L62 58Q34.42 59.53 2 59Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 55h38\" stroke-width=\"5\"/><path d=\"M2 21Q15.91 12.91 32 3L62 19ZM7 25H57M10 50V26H17V50M28 49V26H35V49M46 50V26H53V50M5 51Q29.36 49.72 58 50L62 58Q34.42 59.53 2 59Z\" stroke-width=\"3.55\"/></g>"],"30":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M30 33h4\" stroke-width=\"5\"/><path d=\"M4 16Q29.27 14.16 59 14L61 53Q35.67 53.00 6 55ZM23 15L24 7H40L42 15M4 24Q14.52 28.31 27 33M37 33Q47.67 28.62 60 23M28 28h8q1 0 1 1v8q0 1 -1 1h-8q-1 0 -1 -1v-8q0 -1 1 -1Z\" stroke-width=\"1.6\"/><path d=\"M10 49l40 -1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M4 16Q29.27 14.16 59 14L61 53Q35.67 53.00 6 55ZM23 15L24 7H40L42 15M4 24Q14.52 28.31 27 33M37 33Q47.67 28.62 60 23M28 28h8q1 0 1 1v8q0 1 -1 1h-8q-1 0 -1 -1v-8q0 -1 1 -1Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M30 33h4\" stroke-width=\"5\"/><path d=\"M4 16Q29.27 14.16 59 14L61 53Q35.67 53.00 6 55ZM23 15L24 7H40L42 15M4 24Q14.52 28.31 27 33M37 33Q47.67 28.62 60 23M28 28h8q1 0 1 1v8q0 1 -1 1h-8q-1 0 -1 -1v-8q0 -1 1 -1Z\" stroke-width=\"3.55\"/></g>"],"31":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M24 56h16\" stroke-width=\"5\"/><path d=\"M14 61Q23.38 34.20 32 2L50 60M24 28Q32.54 34.27 43 41L18 52M40 28Q31.41 34.20 21 41L47 51M9 18Q30.14 16.77 55 17L39 11H24ZM4 32Q29.80 32.14 60 30L46 25H17Z\" stroke-width=\"1.6\"/><path d=\"M9 18v6M54 18v5M5 33v6M59 31v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M14 61Q23.38 34.20 32 2L50 60M24 28Q32.54 34.27 43 41L18 52M40 28Q31.41 34.20 21 41L47 51M9 18Q30.14 16.77 55 17L39 11H24ZM4 32Q29.80 32.14 60 30L46 25H17Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M24 56h16\" stroke-width=\"5\"/><path d=\"M14 61Q23.38 34.20 32 2L50 60M24 28Q32.54 34.27 43 41L18 52M40 28Q31.41 34.20 21 41L47 51M9 18Q30.14 16.77 55 17L39 11H24ZM4 32Q29.80 32.14 60 30L46 25H17Z\" stroke-width=\"3.55\"/></g>"],"32":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M32 29L28 38\" stroke-width=\"5\"/><path d=\"M37 2Q24.21 17.71 9 36L27 35Q24.70 47.52 21 62L56 23Q47.30 24.26 37 25Z\" stroke-width=\"1.6\"/><path d=\"M29 21l-9 11M48 44l8 5M13 17l-8 -6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M37 2Q24.21 17.71 9 36L27 35Q24.70 47.52 21 62L56 23Q47.30 24.26 37 25Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M32 29L28 38\" stroke-width=\"5\"/><path d=\"M37 2Q24.21 17.71 9 36L27 35Q24.70 47.52 21 62L56 23Q47.30 24.26 37 25Z\" stroke-width=\"3.55\"/></g>"],"33":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M46 12h4\" stroke-width=\"5\"/><path d=\"M4 57Q4.51 45.47 6 32L22 24V33L37 23V32L57 24Q58.60 39.16 60 57ZM11 28Q11.60 19.23 13 9L21 8V24M43 29Q43.02 18.40 44 6H51L54 25M30 36Q26.30 41.05 22 47H30L28 54Q32.41 48.33 38 42H30Z\" stroke-width=\"1.6\"/><path d=\"M10 40h7M11 46h6M44 40h8M44 46h8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 57Q4.51 45.47 6 32L22 24V33L37 23V32L57 24Q58.60 39.16 60 57ZM11 28Q11.60 19.23 13 9L21 8V24M43 29Q43.02 18.40 44 6H51L54 25M30 36Q26.30 41.05 22 47H30L28 54Q32.41 48.33 38 42H30Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M46 12h4\" stroke-width=\"5\"/><path d=\"M4 57Q4.51 45.47 6 32L22 24V33L37 23V32L57 24Q58.60 39.16 60 57ZM11 28Q11.60 19.23 13 9L21 8V24M43 29Q43.02 18.40 44 6H51L54 25M30 36Q26.30 41.05 22 47H30L28 54Q32.41 48.33 38 42H30Z\" stroke-width=\"3.55\"/></g>"],"34":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M15 26l6 1\" stroke-width=\"5\"/><path d=\"M3 44Q8.29 32.14 14 18L59 21Q56.66 33.35 55 48ZM31 48L30 56M16 58Q29.80 58.49 46 59M10 31Q31.58 33.01 57 34M28 20Q24.42 31.86 21 46M44 21Q41.81 32.98 39 47\" stroke-width=\"1.6\"/><path d=\"M35 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z M28 8h3M49 8h5M47 2l3 -3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M3 44Q8.29 32.14 14 18L59 21Q56.66 33.35 55 48ZM31 48L30 56M16 58Q29.80 58.49 46 59M10 31Q31.58 33.01 57 34M28 20Q24.42 31.86 21 46M44 21Q41.81 32.98 39 47\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M15 26l6 1\" stroke-width=\"5\"/><path d=\"M3 44Q8.29 32.14 14 18L59 21Q56.66 33.35 55 48ZM31 48L30 56M16 58Q29.80 58.49 46 59M10 31Q31.58 33.01 57 34M28 20Q24.42 31.86 21 46M44 21Q41.81 32.98 39 47\" stroke-width=\"3.55\"/></g>"],"35":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M30 24h3\" stroke-width=\"5\"/><path d=\"M28 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M30 21Q25 3 32 1L35 21M36 24Q60 23 61 32L35 28M30 29Q14 53 5 44L28 25M31 31Q29.30 44.31 28 60L37 59Q35.96 45.62 34 30\" stroke-width=\"1.6\"/><path d=\"M12 26l7 -3M42 11l5 6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M28 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M30 21Q25 3 32 1L35 21M36 24Q60 23 61 32L35 28M30 29Q14 53 5 44L28 25M31 31Q29.30 44.31 28 60L37 59Q35.96 45.62 34 30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M30 24h3\" stroke-width=\"5\"/><path d=\"M28 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M30 21Q25 3 32 1L35 21M36 24Q60 23 61 32L35 28M30 29Q14 53 5 44L28 25M31 31Q29.30 44.31 28 60L37 59Q35.96 45.62 34 30\" stroke-width=\"3.55\"/></g>"],"36":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#acf0dc\" d=\"M14 26v14\" stroke-width=\"5\"/><path d=\"M4 15Q26.98 13.61 54 13L55 48Q31.96 48.03 5 50ZM55 24L62 25V37L55 38M11 23V43H19V23ZM26 23V42H34V22ZM41 22V42H48V22Z\" stroke-width=\"1.6\"/><path d=\"M9 18l20 -1\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 15Q26.98 13.61 54 13L55 48Q31.96 48.03 5 50ZM55 24L62 25V37L55 38M11 23V43H19V23ZM26 23V42H34V22ZM41 22V42H48V22Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#acf0dc\" d=\"M14 26v14\" stroke-width=\"5\"/><path d=\"M4 15Q26.98 13.61 54 13L55 48Q31.96 48.03 5 50ZM55 24L62 25V37L55 38M11 23V43H19V23ZM26 23V42H34V22ZM41 22V42H48V22Z\" stroke-width=\"3.55\"/></g>"],"37":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M48 49h6\" stroke-width=\"5\"/><path d=\"M18 31a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M5 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M46 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M8 53a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M42 50a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 17l4 4M47 19l-5 4M21 47l4 -5M42 40l3 3\" stroke-width=\"1.6\"/><path d=\"M26 25v12M36 25v12M26 31h10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M18 31a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M5 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M46 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M8 53a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M42 50a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 17l4 4M47 19l-5 4M21 47l4 -5M42 40l3 3\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M48 49h6\" stroke-width=\"5\"/><path d=\"M18 31a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M5 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M46 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M8 53a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M42 50a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 17l4 4M47 19l-5 4M21 47l4 -5M42 40l3 3\" stroke-width=\"3.55\"/></g>"],"38":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#acf0dc\" d=\"M31 25Q32.55 18.13 34 10\" stroke-width=\"5\"/><path d=\"M2 34L12 33L18 17Q20.64 34.13 25 54L34 6Q37.19 24.40 41 46L48 23L53 33L62 32\" stroke-width=\"1.6\"/><path d=\"M5 12h7M52 53h8M11 49h4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M2 34L12 33L18 17Q20.64 34.13 25 54L34 6Q37.19 24.40 41 46L48 23L53 33L62 32\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#acf0dc\" d=\"M31 25Q32.55 18.13 34 10\" stroke-width=\"5\"/><path d=\"M2 34L12 33L18 17Q20.64 34.13 25 54L34 6Q37.19 24.40 41 46L48 23L53 33L62 32\" stroke-width=\"3.55\"/></g>"],"39":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 26h3\" stroke-width=\"5\"/><path d=\"M14 4h36q6 0 6 6v44q0 6 -6 6h-36q-6 0 -6 -6v-44q0 -6 6 -6Z M17 24a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z M19 44h26q2 0 2 2v6q0 2 -2 2h-26q-2 0 -2 -2v-6q0 -2 2 -2Z M31 25l9 -8\" stroke-width=\"1.6\"/><path d=\"M21 24h3M32 12v4M39 49h4M23 48v3M28 48v3\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M14 4h36q6 0 6 6v44q0 6 -6 6h-36q-6 0 -6 -6v-44q0 -6 6 -6Z M17 24a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z M19 44h26q2 0 2 2v6q0 2 -2 2h-26q-2 0 -2 -2v-6q0 -2 2 -2Z M31 25l9 -8\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 26h3\" stroke-width=\"5\"/><path d=\"M14 4h36q6 0 6 6v44q0 6 -6 6h-36q-6 0 -6 -6v-44q0 -6 6 -6Z M17 24a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z M19 44h26q2 0 2 2v6q0 2 -2 2h-26q-2 0 -2 -2v-6q0 -2 2 -2Z M31 25l9 -8\" stroke-width=\"3.55\"/></g>"],"40":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M15 26h30\" stroke-width=\"5\"/><path d=\"M13 21h38q4 0 4 4v25q0 4 -4 4h-38q-4 0 -4 -4v-25q0 -4 4 -4Z M16 20V6H22V20M30 21V4H36V21M44 20V7H50V20M5 55H59M19 32v13M25 32v13M31 32v13M37 32v13M43 32v13\" stroke-width=\"1.6\"/><path d=\"M13 10h12M27 9h12M41 11h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M13 21h38q4 0 4 4v25q0 4 -4 4h-38q-4 0 -4 -4v-25q0 -4 4 -4Z M16 20V6H22V20M30 21V4H36V21M44 20V7H50V20M5 55H59M19 32v13M25 32v13M31 32v13M37 32v13M43 32v13\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M15 26h30\" stroke-width=\"5\"/><path d=\"M13 21h38q4 0 4 4v25q0 4 -4 4h-38q-4 0 -4 -4v-25q0 -4 4 -4Z M16 20V6H22V20M30 21V4H36V21M44 20V7H50V20M5 55H59M19 32v13M25 32v13M31 32v13M37 32v13M43 32v13\" stroke-width=\"3.55\"/></g>"],"41":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#acf0dc\" d=\"M46 49h4\" stroke-width=\"5\"/><path d=\"M10 5h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z M9 23h45q3 0 3 3v10q0 3 -3 3h-45q-3 0 -3 -3v-10q0 -3 3 -3Z M10 41h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z\" stroke-width=\"1.6\"/><path d=\"M13 13h17M12 31h17M13 49h17M46 13a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M46 31a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M10 5h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z M9 23h45q3 0 3 3v10q0 3 -3 3h-45q-3 0 -3 -3v-10q0 -3 3 -3Z M10 41h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#acf0dc\" d=\"M46 49h4\" stroke-width=\"5\"/><path d=\"M10 5h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z M9 23h45q3 0 3 3v10q0 3 -3 3h-45q-3 0 -3 -3v-10q0 -3 3 -3Z M10 41h44q3 0 3 3v10q0 3 -3 3h-44q-3 0 -3 -3v-10q0 -3 3 -3Z\" stroke-width=\"3.55\"/></g>"],"42":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M16 13q10 5 24 2\" stroke-width=\"5\"/><path d=\"M9 12a23 9 0 1 0 46 0a23 9 0 1 0 -46 0Z M9 12V51C9 63 55 63 55 50V12M9 25C10 37 55 36 55 25M9 38C10 51 55 50 55 38\" stroke-width=\"1.6\"/><path d=\"M14 20v6M14 34v5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 12a23 9 0 1 0 46 0a23 9 0 1 0 -46 0Z M9 12V51C9 63 55 63 55 50V12M9 25C10 37 55 36 55 25M9 38C10 51 55 50 55 38\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M16 13q10 5 24 2\" stroke-width=\"5\"/><path d=\"M9 12a23 9 0 1 0 46 0a23 9 0 1 0 -46 0Z M9 12V51C9 63 55 63 55 50V12M9 25C10 37 55 36 55 25M9 38C10 51 55 50 55 38\" stroke-width=\"3.55\"/></g>"],"43":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M31 45v10\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M32 60V26L21 37M32 26Q36.86 31.26 43 37\" stroke-width=\"1.6\"/><path d=\"M12 33q-5 -8 5 -10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M32 60V26L21 37M32 26Q36.86 31.26 43 37\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M31 45v10\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M32 60V26L21 37M32 26Q36.86 31.26 43 37\" stroke-width=\"3.55\"/></g>"],"44":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M34 31l-4 11\" stroke-width=\"5\"/><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M21 29L12 37L21 45M43 29L52 37L43 45M36 26Q32.11 36.04 28 48\" stroke-width=\"1.6\"/><path d=\"M10 15h2M17 15h2\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M21 29L12 37L21 45M43 29L52 37L43 45M36 26Q32.11 36.04 28 48\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M34 31l-4 11\" stroke-width=\"5\"/><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M21 29L12 37L21 45M43 29L52 37L43 45M36 26Q32.11 36.04 28 48\" stroke-width=\"3.55\"/></g>"],"45":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M30 32l8 -9\" stroke-width=\"5\"/><path d=\"M12 9Q31.36 8.86 54 7L56 44Q34.39 45.09 9 45ZM9 45L1 55L62 54L56 44M23 53l3 -5h12l3 5M22 26l7 7 14 -16\" stroke-width=\"1.6\"/><path d=\"M17 13l31 -1M13 41h36\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M12 9Q31.36 8.86 54 7L56 44Q34.39 45.09 9 45ZM9 45L1 55L62 54L56 44M23 53l3 -5h12l3 5M22 26l7 7 14 -16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M30 32l8 -9\" stroke-width=\"5\"/><path d=\"M12 9Q31.36 8.86 54 7L56 44Q34.39 45.09 9 45ZM9 45L1 55L62 54L56 44M23 53l3 -5h12l3 5M22 26l7 7 14 -16\" stroke-width=\"3.55\"/></g>"],"46":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M29 32h6\" stroke-width=\"5\"/><path d=\"M23 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M7 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M46 11a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M47 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M3 49a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M19 17l7 8M48 16l-10 9M15 45l10 -8M39 37l10 9M20 12h25M54 18v24\" stroke-width=\"1.6\"/><path d=\"M8 20Q7.14 28.75 6 39\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M23 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M7 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M46 11a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M47 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M3 49a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M19 17l7 8M48 16l-10 9M15 45l10 -8M39 37l10 9M20 12h25M54 18v24\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M29 32h6\" stroke-width=\"5\"/><path d=\"M23 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M7 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M46 11a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M47 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M3 49a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M19 17l7 8M48 16l-10 9M15 45l10 -8M39 37l10 9M20 12h25M54 18v24\" stroke-width=\"3.55\"/></g>"],"47":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M38 31h10\" stroke-width=\"5\"/><path d=\"M16 26h33q4 0 4 4v25q0 4 -4 4h-33q-4 0 -4 -4v-25q0 -4 4 -4Z M20 26V16C20 -1 45 -1 45 16V26M26 26V16Q32 5 39 16V26M28 39a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M32 43v7\" stroke-width=\"1.6\"/><path d=\"M17 32l1 18\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M16 26h33q4 0 4 4v25q0 4 -4 4h-33q-4 0 -4 -4v-25q0 -4 4 -4Z M20 26V16C20 -1 45 -1 45 16V26M26 26V16Q32 5 39 16V26M28 39a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M32 43v7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M38 31h10\" stroke-width=\"5\"/><path d=\"M16 26h33q4 0 4 4v25q0 4 -4 4h-33q-4 0 -4 -4v-25q0 -4 4 -4Z M20 26V16C20 -1 45 -1 45 16V26M26 26V16Q32 5 39 16V26M28 39a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M32 43v7\" stroke-width=\"3.55\"/></g>"],"48":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M29 39l11 -12\" stroke-width=\"5\"/><path d=\"M32 2Q43 11 57 11Q58 50 32 61Q5 49 7 12Q22 10 32 2ZM20 31L29 40L45 21\" stroke-width=\"1.6\"/><path d=\"M13 17q1 21 14 33M38 11l10 4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M32 2Q43 11 57 11Q58 50 32 61Q5 49 7 12Q22 10 32 2ZM20 31L29 40L45 21\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M29 39l11 -12\" stroke-width=\"5\"/><path d=\"M32 2Q43 11 57 11Q58 50 32 61Q5 49 7 12Q22 10 32 2ZM20 31L29 40L45 21\" stroke-width=\"3.55\"/></g>"],"49":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M27 37h11\" stroke-width=\"5\"/><path d=\"M17 13h30q4 0 4 4v30q0 4 -4 4h-30q-4 0 -4 -4v-30q0 -4 4 -4Z M23 21h18q2 0 2 2v18q0 2 -2 2h-18q-2 0 -2 -2v-18q0 -2 2 -2Z M20 3v10M31 2v11M43 4v9M20 51v9M32 51v10M44 51v8M3 21h10M3 32h10M3 43h10M51 20h10M51 31h9M51 43h10\" stroke-width=\"1.6\"/><path d=\"M24 26a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M17 13h30q4 0 4 4v30q0 4 -4 4h-30q-4 0 -4 -4v-30q0 -4 4 -4Z M23 21h18q2 0 2 2v18q0 2 -2 2h-18q-2 0 -2 -2v-18q0 -2 2 -2Z M20 3v10M31 2v11M43 4v9M20 51v9M32 51v10M44 51v8M3 21h10M3 32h10M3 43h10M51 20h10M51 31h9M51 43h10\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M27 37h11\" stroke-width=\"5\"/><path d=\"M17 13h30q4 0 4 4v30q0 4 -4 4h-30q-4 0 -4 -4v-30q0 -4 4 -4Z M23 21h18q2 0 2 2v18q0 2 -2 2h-18q-2 0 -2 -2v-18q0 -2 2 -2Z M20 3v10M31 2v11M43 4v9M20 51v9M32 51v10M44 51v8M3 21h10M3 32h10M3 43h10M51 20h10M51 31h9M51 43h10\" stroke-width=\"3.55\"/></g>"],"50":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M54 15v3\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M16 21l8 -4M38 17l8 4M17 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M37 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M26 44a5 7 0 1 0 10 0a5 7 0 1 0 -10 0Z M54 6Q43 22 54 22Q64 22 54 6Z\" stroke-width=\"1.6\"/><path d=\"M6 15l-5 -5M11 10L9 3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M16 21l8 -4M38 17l8 4M17 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M37 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M26 44a5 7 0 1 0 10 0a5 7 0 1 0 -10 0Z M54 6Q43 22 54 22Q64 22 54 6Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M54 15v3\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M16 21l8 -4M38 17l8 4M17 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M37 30a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M26 44a5 7 0 1 0 10 0a5 7 0 1 0 -10 0Z M54 6Q43 22 54 22Q64 22 54 6Z\" stroke-width=\"3.55\"/></g>"],"51":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M28 41h8\" stroke-width=\"5\"/><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L23 55M38 44L42 55M16 56H49M5 37H59\" stroke-width=\"1.6\"/><path d=\"M12 30l11 -13M19 30l6 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L23 55M38 44L42 55M16 56H49M5 37H59\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M28 41h8\" stroke-width=\"5\"/><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L23 55M38 44L42 55M16 56H49M5 37H59\" stroke-width=\"3.55\"/></g>"],"52":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#acf0dc\" d=\"M28 7h8\" stroke-width=\"5\"/><path d=\"M21 2h22q6 0 6 6v48q0 6 -6 6h-22q-6 0 -6 -6v-48q0 -6 6 -6Z M16 11H48M16 51H47M30 56a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M23 31l11 -12M26 37l15 -16\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M21 2h22q6 0 6 6v48q0 6 -6 6h-22q-6 0 -6 -6v-48q0 -6 6 -6Z M16 11H48M16 51H47M30 56a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#acf0dc\" d=\"M28 7h8\" stroke-width=\"5\"/><path d=\"M21 2h22q6 0 6 6v48q0 6 -6 6h-22q-6 0 -6 -6v-48q0 -6 6 -6Z M16 11H48M16 51H47M30 56a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>"],"53":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 31h10\" stroke-width=\"5\"/><path d=\"M9 7h46q5 0 5 5v40q0 5 -5 5h-46q-5 0 -5 -5v-40q0 -5 5 -5Z M4 19H60M12 26h14q1 0 1 1v20q0 1 -1 1h-14q-1 0 -1 -1v-20q0 -1 1 -1Z M33 28H54M33 36H49M33 44H46\" stroke-width=\"1.6\"/><path d=\"M11 13h1M18 13h1\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 7h46q5 0 5 5v40q0 5 -5 5h-46q-5 0 -5 -5v-40q0 -5 5 -5Z M4 19H60M12 26h14q1 0 1 1v20q0 1 -1 1h-14q-1 0 -1 -1v-20q0 -1 1 -1Z M33 28H54M33 36H49M33 44H46\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 31h10\" stroke-width=\"5\"/><path d=\"M9 7h46q5 0 5 5v40q0 5 -5 5h-46q-5 0 -5 -5v-40q0 -5 5 -5Z M4 19H60M12 26h14q1 0 1 1v20q0 1 -1 1h-14q-1 0 -1 -1v-20q0 -1 1 -1Z M33 28H54M33 36H49M33 44H46\" stroke-width=\"3.55\"/></g>"],"54":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M38 46h11\" stroke-width=\"5\"/><path d=\"M6 52Q4.56 33.14 3 11L23 10L30 17L54 15L55 25M6 52Q9.97 40.13 14 26L63 24Q58.58 37.72 54 54Z\" stroke-width=\"1.6\"/><path d=\"M16 30l40 -2M9 16h10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M6 52Q4.56 33.14 3 11L23 10L30 17L54 15L55 25M6 52Q9.97 40.13 14 26L63 24Q58.58 37.72 54 54Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M38 46h11\" stroke-width=\"5\"/><path d=\"M6 52Q4.56 33.14 3 11L23 10L30 17L54 15L55 25M6 52Q9.97 40.13 14 26L63 24Q58.58 37.72 54 54Z\" stroke-width=\"3.55\"/></g>"],"55":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M40 15h7\" stroke-width=\"5\"/><path d=\"M12 4H36L53 20V59H10Z M36 4V20L53 19M19 30h23M19 40h21M19 49h11\" stroke-width=\"1.6\"/><path d=\"M15 10l-2 41\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M12 4H36L53 20V59H10Z M36 4V20L53 19M19 30h23M19 40h21M19 49h11\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M40 15h7\" stroke-width=\"5\"/><path d=\"M12 4H36L53 20V59H10Z M36 4V20L53 19M19 30h23M19 40h21M19 49h11\" stroke-width=\"3.55\"/></g>"],"56":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M43 44l5 -6\" stroke-width=\"5\"/><path d=\"M24 10L26 3H38L40 11L48 15L56 12L61 22L55 28V36L61 44L54 53L46 49L38 54L37 61H25L23 53L16 49L8 52L3 42L9 35V27L3 21L10 11L17 15ZM20 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" stroke-width=\"1.6\"/><path d=\"M16 28q3 -11 14 -13\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M24 10L26 3H38L40 11L48 15L56 12L61 22L55 28V36L61 44L54 53L46 49L38 54L37 61H25L23 53L16 49L8 52L3 42L9 35V27L3 21L10 11L17 15ZM20 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M43 44l5 -6\" stroke-width=\"5\"/><path d=\"M24 10L26 3H38L40 11L48 15L56 12L61 22L55 28V36L61 44L54 53L46 49L38 54L37 61H25L23 53L16 49L8 52L3 42L9 35V27L3 21L10 11L17 15ZM20 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" stroke-width=\"3.55\"/></g>"],"57":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M22 23v16\" stroke-width=\"5\"/><path d=\"M5 27H17V18H29V45H17V37H5M59 26H47V17H36V44H47V36H59M29 24h6M29 37h6\" stroke-width=\"1.6\"/><path d=\"M32 3v7M24 5l3 6M41 5l-4 6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 27H17V18H29V45H17V37H5M59 26H47V17H36V44H47V36H59M29 24h6M29 37h6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M22 23v16\" stroke-width=\"5\"/><path d=\"M5 27H17V18H29V45H17V37H5M59 26H47V17H36V44H47V36H59M29 24h6M29 37h6\" stroke-width=\"3.55\"/></g>"],"58":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#d0baf7\" d=\"M49 48l7 7\" stroke-width=\"5\"/><path d=\"M5 26a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z M10 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z M38 43Q45.04 51.12 54 60L61 53Q53.40 45.40 44 37Z\" stroke-width=\"1.6\"/><path d=\"M15 24Q16 16 25 14M45 47l4 -4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M5 26a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z M10 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z M38 43Q45.04 51.12 54 60L61 53Q53.40 45.40 44 37Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#d0baf7\" d=\"M49 48l7 7\" stroke-width=\"5\"/><path d=\"M5 26a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z M10 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z M38 43Q45.04 51.12 54 60L61 53Q53.40 45.40 44 37Z\" stroke-width=\"3.55\"/></g>"],"59":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M32 45h11\" stroke-width=\"5\"/><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M14 28l9 8 -9 8M30 45h16\" stroke-width=\"1.6\"/><path d=\"M10 15h2M17 15h2M25 15h2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M14 28l9 8 -9 8M30 45h16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M32 45h11\" stroke-width=\"5\"/><path d=\"M7 10h50q4 0 4 4v36q0 4 -4 4h-50q-4 0 -4 -4v-36q0 -4 4 -4Z M4 21H60M14 28l9 8 -9 8M30 45h16\" stroke-width=\"3.55\"/></g>"],"60":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M45 13h4\" stroke-width=\"5\"/><path d=\"M11 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M11 53a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M40 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M17 16V47M47 20Q48 35 31 34Q17 34 17 45\" stroke-width=\"1.6\"/><path d=\"M21 40Q24 37 32 38\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M11 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M11 53a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M40 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M17 16V47M47 20Q48 35 31 34Q17 34 17 45\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M45 13h4\" stroke-width=\"5\"/><path d=\"M11 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M11 53a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M40 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M17 16V47M47 20Q48 35 31 34Q17 34 17 45\" stroke-width=\"3.55\"/></g>"],"61":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M54 34h5\" stroke-width=\"5\"/><path d=\"M5 46Q4.44 39.57 4 32L13 26Q16.06 20.39 20 14L43 12Q46.94 18.12 52 25L60 32Q60.34 37.99 61 45H54M38 46H25M9 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M38 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M15 26Q31.08 24.88 50 25M31 14v11\" stroke-width=\"1.6\"/><path d=\"M14 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M43 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M28 32h6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M5 46Q4.44 39.57 4 32L13 26Q16.06 20.39 20 14L43 12Q46.94 18.12 52 25L60 32Q60.34 37.99 61 45H54M38 46H25M9 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M38 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M15 26Q31.08 24.88 50 25M31 14v11\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M54 34h5\" stroke-width=\"5\"/><path d=\"M5 46Q4.44 39.57 4 32L13 26Q16.06 20.39 20 14L43 12Q46.94 18.12 52 25L60 32Q60.34 37.99 61 45H54M38 46H25M9 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M38 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M15 26Q31.08 24.88 50 25M31 14v11\" stroke-width=\"3.55\"/></g>"],"62":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M42 17l-4 7\" stroke-width=\"5\"/><path d=\"M5 33a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M12 39A21 21 0 0 1 52 39M29 37Q37.62 29.06 47 19L35 40ZM29 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M15 31l5 1M22 18l3 6M32 13v6M26 49h12\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M5 33a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M12 39A21 21 0 0 1 52 39M29 37Q37.62 29.06 47 19L35 40ZM29 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M42 17l-4 7\" stroke-width=\"5\"/><path d=\"M5 33a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M12 39A21 21 0 0 1 52 39M29 37Q37.62 29.06 47 19L35 40ZM29 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>"],"63":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M24 30v5\" stroke-width=\"5\"/><path d=\"M6 32a20 27 0 1 0 40 0a20 27 0 1 0 -40 0Z M14 32a12 18 0 1 0 24 0a12 18 0 1 0 -24 0Z M26 5C68 -1 69 63 26 59M24 14V50M14 29Q24.47 32.19 37 35M17 43Q25.37 32.96 35 21\" stroke-width=\"1.6\"/><path d=\"M40 9l8 1M45 17l8 2M47 28l9 2M46 39l9 2M42 50l8 1\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 32a20 27 0 1 0 40 0a20 27 0 1 0 -40 0Z M14 32a12 18 0 1 0 24 0a12 18 0 1 0 -24 0Z M26 5C68 -1 69 63 26 59M24 14V50M14 29Q24.47 32.19 37 35M17 43Q25.37 32.96 35 21\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M24 30v5\" stroke-width=\"5\"/><path d=\"M6 32a20 27 0 1 0 40 0a20 27 0 1 0 -40 0Z M14 32a12 18 0 1 0 24 0a12 18 0 1 0 -24 0Z M26 5C68 -1 69 63 26 59M24 14V50M14 29Q24.47 32.19 37 35M17 43Q25.37 32.96 35 21\" stroke-width=\"3.55\"/></g>"],"64":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#acf0dc\" d=\"M18 21h11\" stroke-width=\"5\"/><path d=\"M11 6h27q3 0 3 3v44q0 3 -3 3h-27q-3 0 -3 -3v-44q0 -3 3 -3Z M15 13h19q1 0 1 1v12q0 1 -1 1h-19q-1 0 -1 -1v-12q0 -1 1 -1Z M3 58H47M41 30Q49 28 48 43C48 59 63 56 58 36L56 19Q51.84 14.41 47 9M51 15l-1 10 7 4\" stroke-width=\"1.6\"/><path d=\"M13 52h23\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M11 6h27q3 0 3 3v44q0 3 -3 3h-27q-3 0 -3 -3v-44q0 -3 3 -3Z M15 13h19q1 0 1 1v12q0 1 -1 1h-19q-1 0 -1 -1v-12q0 -1 1 -1Z M3 58H47M41 30Q49 28 48 43C48 59 63 56 58 36L56 19Q51.84 14.41 47 9M51 15l-1 10 7 4\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#acf0dc\" d=\"M18 21h11\" stroke-width=\"5\"/><path d=\"M11 6h27q3 0 3 3v44q0 3 -3 3h-27q-3 0 -3 -3v-44q0 -3 3 -3Z M15 13h19q1 0 1 1v12q0 1 -1 1h-19q-1 0 -1 -1v-12q0 -1 1 -1Z M3 58H47M41 30Q49 28 48 43C48 59 63 56 58 36L56 19Q51.84 14.41 47 9M51 15l-1 10 7 4\" stroke-width=\"3.55\"/></g>"],"65":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M39 27l5 1\" stroke-width=\"5\"/><path d=\"M6 51Q18.00 39.05 33 26Q29 5 50 5L41 15L48 23L60 12Q62 34 41 33L15 60Q3 62 6 51ZM11 53a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M16 47Q23.50 40.25 32 32\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M6 51Q18.00 39.05 33 26Q29 5 50 5L41 15L48 23L60 12Q62 34 41 33L15 60Q3 62 6 51ZM11 53a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M39 27l5 1\" stroke-width=\"5\"/><path d=\"M6 51Q18.00 39.05 33 26Q29 5 50 5L41 15L48 23L60 12Q62 34 41 33L15 60Q3 62 6 51ZM11 53a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>"],"66":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 26h12\" stroke-width=\"5\"/><path d=\"M12 21H24L29 15H43L47 21L54 22V46H46L41 52H20L15 45H9V25ZM3 27V43M4 35H9M57 26h5v17h-5M27 7h18M36 8v7\" stroke-width=\"1.6\"/><path d=\"M17 29v9M22 29v9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M12 21H24L29 15H43L47 21L54 22V46H46L41 52H20L15 45H9V25ZM3 27V43M4 35H9M57 26h5v17h-5M27 7h18M36 8v7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 26h12\" stroke-width=\"5\"/><path d=\"M12 21H24L29 15H43L47 21L54 22V46H46L41 52H20L15 45H9V25ZM3 27V43M4 35H9M57 26h5v17h-5M27 7h18M36 8v7\" stroke-width=\"3.55\"/></g>"],"67":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M18 33h15\" stroke-width=\"5\"/><path d=\"M7 22Q20.32 20.74 36 20L44 30Q52.22 26.19 62 22L60 28Q52.06 37.06 42 47L10 51ZM12 20V11H30V20M58 38Q48 53 57 54Q67 54 58 38Z\" stroke-width=\"1.6\"/><path d=\"M15 45l19 -2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M7 22Q20.32 20.74 36 20L44 30Q52.22 26.19 62 22L60 28Q52.06 37.06 42 47L10 51ZM12 20V11H30V20M58 38Q48 53 57 54Q67 54 58 38Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M18 33h15\" stroke-width=\"5\"/><path d=\"M7 22Q20.32 20.74 36 20L44 30Q52.22 26.19 62 22L60 28Q52.06 37.06 42 47L10 51ZM12 20V11H30V20M58 38Q48 53 57 54Q67 54 58 38Z\" stroke-width=\"3.55\"/></g>"],"68":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M29 26h9\" stroke-width=\"5\"/><path d=\"M14 4h36q5 0 5 5v37q0 5 -5 5h-36q-5 0 -5 -5v-37q0 -5 5 -5Z M30 51V62M35 51V62M25 42V14C52 9 49 36 25 31\" stroke-width=\"1.6\"/><path d=\"M13 10v32\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M14 4h36q5 0 5 5v37q0 5 -5 5h-36q-5 0 -5 -5v-37q0 -5 5 -5Z M30 51V62M35 51V62M25 42V14C52 9 49 36 25 31\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M29 26h9\" stroke-width=\"5\"/><path d=\"M14 4h36q5 0 5 5v37q0 5 -5 5h-36q-5 0 -5 -5v-37q0 -5 5 -5Z M30 51V62M35 51V62M25 42V14C52 9 49 36 25 31\" stroke-width=\"3.55\"/></g>"],"69":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M40 44l-2 9\" stroke-width=\"5\"/><path d=\"M4 59Q53 29 21 4H39Q67 31 56 60ZM32 9l4 6M39 23l2 7M40 42l-3 12\" stroke-width=\"1.6\"/><path d=\"M6 39l9 -8M17 24l3 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 59Q53 29 21 4H39Q67 31 56 60ZM32 9l4 6M39 23l2 7M40 42l-3 12\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M40 44l-2 9\" stroke-width=\"5\"/><path d=\"M4 59Q53 29 21 4H39Q67 31 56 60ZM32 9l4 6M39 23l2 7M40 42l-3 12\" stroke-width=\"3.55\"/></g>"],"70":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M34 14l7 2\" stroke-width=\"5\"/><path d=\"M10 61Q14.92 34.90 19 4M19 8Q30 1 42 9Q51 14 61 7L56 37Q46 43 35 36Q25 31 14 38M18 22Q28 16 39 23Q49 28 58 22M31 5l-5 28M46 11l-5 27\" stroke-width=\"1.6\"/><path d=\"M7 54h9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M10 61Q14.92 34.90 19 4M19 8Q30 1 42 9Q51 14 61 7L56 37Q46 43 35 36Q25 31 14 38M18 22Q28 16 39 23Q49 28 58 22M31 5l-5 28M46 11l-5 27\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M34 14l7 2\" stroke-width=\"5\"/><path d=\"M10 61Q14.92 34.90 19 4M19 8Q30 1 42 9Q51 14 61 7L56 37Q46 43 35 36Q25 31 14 38M18 22Q28 16 39 23Q49 28 58 22M31 5l-5 28M46 11l-5 27\" stroke-width=\"3.55\"/></g>"],"71":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M14 26l24 -1\" stroke-width=\"5\"/><path d=\"M6 22Q24.90 21.86 47 20Q48 50 28 52Q8 53 6 22ZM47 25C65 17 65 43 43 42M4 54Q30 62 55 53M18 16Q12 10 19 4M32 15Q25 10 34 1\" stroke-width=\"1.6\"/><path d=\"M12 29q0 8 5 12\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M6 22Q24.90 21.86 47 20Q48 50 28 52Q8 53 6 22ZM47 25C65 17 65 43 43 42M4 54Q30 62 55 53M18 16Q12 10 19 4M32 15Q25 10 34 1\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M14 26l24 -1\" stroke-width=\"5\"/><path d=\"M6 22Q24.90 21.86 47 20Q48 50 28 52Q8 53 6 22ZM47 25C65 17 65 43 43 42M4 54Q30 62 55 53M18 16Q12 10 19 4M32 15Q25 10 34 1\" stroke-width=\"3.55\"/></g>"],"72":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M25 16l23 -6\" stroke-width=\"5\"/><path d=\"M20 45V14L53 5V43M20 22Q35.19 17.90 53 13M3 49a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z M36 46a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z\" stroke-width=\"1.6\"/><path d=\"M25 28v11\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M20 45V14L53 5V43M20 22Q35.19 17.90 53 13M3 49a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z M36 46a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M25 16l23 -6\" stroke-width=\"5\"/><path d=\"M20 45V14L53 5V43M20 22Q35.19 17.90 53 13M3 49a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z M36 46a9 7 0 1 0 18 0a9 7 0 1 0 -18 0Z\" stroke-width=\"3.55\"/></g>"],"73":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M8 41v7\" stroke-width=\"5\"/><path d=\"M6 35C4 -3 60 -5 58 35M11 31C12 7 52 6 53 31M10 30h3q5 0 5 5v14q0 5 -5 5h-3q-5 0 -5 -5v-14q0 -5 5 -5Z M51 29h3q5 0 5 5v15q0 5 -5 5h-3q-5 0 -5 -5v-15q0 -5 5 -5Z\" stroke-width=\"1.6\"/><path d=\"M15 36v13M49 36v12\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M6 35C4 -3 60 -5 58 35M11 31C12 7 52 6 53 31M10 30h3q5 0 5 5v14q0 5 -5 5h-3q-5 0 -5 -5v-14q0 -5 5 -5Z M51 29h3q5 0 5 5v15q0 5 -5 5h-3q-5 0 -5 -5v-15q0 -5 5 -5Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M8 41v7\" stroke-width=\"5\"/><path d=\"M6 35C4 -3 60 -5 58 35M11 31C12 7 52 6 53 31M10 30h3q5 0 5 5v14q0 5 -5 5h-3q-5 0 -5 -5v-14q0 -5 5 -5Z M51 29h3q5 0 5 5v15q0 5 -5 5h-3q-5 0 -5 -5v-15q0 -5 5 -5Z\" stroke-width=\"3.55\"/></g>"],"74":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 30l3 -4\" stroke-width=\"5\"/><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M22 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M29 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M11 34Q10 17 26 12M38 53Q52 47 54 33\" stroke-width=\"1.6\"/><path d=\"M16 31q2 -11 12 -14M40 47q8 -3 9 -11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M22 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M29 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M11 34Q10 17 26 12M38 53Q52 47 54 33\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 30l3 -4\" stroke-width=\"5\"/><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M22 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M29 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M11 34Q10 17 26 12M38 53Q52 47 54 33\" stroke-width=\"3.55\"/></g>"],"75":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M49 21h6\" stroke-width=\"5\"/><path d=\"M9 15h46q5 0 5 5v28q0 5 -5 5h-46q-5 0 -5 -5v-28q0 -5 5 -5Z M20 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M25 34a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 14L23 7H41L45 15M9 11h7\" stroke-width=\"1.6\"/><path d=\"M8 25h9M28 33l4 -4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 15h46q5 0 5 5v28q0 5 -5 5h-46q-5 0 -5 -5v-28q0 -5 5 -5Z M20 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M25 34a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 14L23 7H41L45 15M9 11h7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M49 21h6\" stroke-width=\"5\"/><path d=\"M9 15h46q5 0 5 5v28q0 5 -5 5h-46q-5 0 -5 -5v-28q0 -5 5 -5Z M20 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M25 34a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M19 14L23 7H41L45 15M9 11h7\" stroke-width=\"3.55\"/></g>"],"76":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 20h6\" stroke-width=\"5\"/><path d=\"M8 15h31q4 0 4 4v27q0 4 -4 4h-31q-4 0 -4 -4v-27q0 -4 4 -4Z M43 26Q50.68 21.60 60 17V49L43 39ZM19 24Q25.05 27.57 32 32L19 40Z\" stroke-width=\"1.6\"/><path d=\"M9 44h28\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 15h31q4 0 4 4v27q0 4 -4 4h-31q-4 0 -4 -4v-27q0 -4 4 -4Z M43 26Q50.68 21.60 60 17V49L43 39ZM19 24Q25.05 27.57 32 32L19 40Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 20h6\" stroke-width=\"5\"/><path d=\"M8 15h31q4 0 4 4v27q0 4 -4 4h-31q-4 0 -4 -4v-27q0 -4 4 -4Z M43 26Q50.68 21.60 60 17V49L43 39ZM19 24Q25.05 27.57 32 32L19 40Z\" stroke-width=\"3.55\"/></g>"],"77":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M39 39l12 -3\" stroke-width=\"5\"/><path d=\"M32 15Q20 5 3 9L5 51Q22 48 32 56Q42 48 60 51L62 8Q44 5 32 15V56\" stroke-width=\"1.6\"/><path d=\"M9 18l15 3M9 26l14 3M39 23l15 -4M39 31l15 -4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M32 15Q20 5 3 9L5 51Q22 48 32 56Q42 48 60 51L62 8Q44 5 32 15V56\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M39 39l12 -3\" stroke-width=\"5\"/><path d=\"M32 15Q20 5 3 9L5 51Q22 48 32 56Q42 48 60 51L62 8Q44 5 32 15V56\" stroke-width=\"3.55\"/></g>"],"78":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M47 10l6 6\" stroke-width=\"5\"/><path d=\"M5 59Q7.44 51.07 11 42L47 4Q52.72 8.84 59 15L22 53ZM11 42Q15.91 47.21 22 53M39 13Q44.70 17.86 51 24M17 47Q29.80 34.49 44 19\" stroke-width=\"1.6\"/><path d=\"M7 52l5 4M42 10l11 11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M5 59Q7.44 51.07 11 42L47 4Q52.72 8.84 59 15L22 53ZM11 42Q15.91 47.21 22 53M39 13Q44.70 17.86 51 24M17 47Q29.80 34.49 44 19\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M47 10l6 6\" stroke-width=\"5\"/><path d=\"M5 59Q7.44 51.07 11 42L47 4Q52.72 8.84 59 15L22 53ZM11 42Q15.91 47.21 22 53M39 13Q44.70 17.86 51 24M17 47Q29.80 34.49 44 19\" stroke-width=\"3.55\"/></g>"],"79":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M40 18h4\" stroke-width=\"5\"/><path d=\"M33 5C-1 5 -7 58 25 58C44 58 23 39 42 40C73 46 62 7 33 5ZM12 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M24 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M38 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M16 42a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M52 25l2 6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M33 5C-1 5 -7 58 25 58C44 58 23 39 42 40C73 46 62 7 33 5ZM12 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M24 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M38 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M16 42a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M40 18h4\" stroke-width=\"5\"/><path d=\"M33 5C-1 5 -7 58 25 58C44 58 23 39 42 40C73 46 62 7 33 5ZM12 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M24 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M38 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M16 42a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>"],"80":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#acf0dc\" d=\"M28 42l-5 8\" stroke-width=\"5\"/><path d=\"M8 56Q16 54 14 43Q15 28 28 32L53 4Q62 0 59 10L36 40Q36 59 8 56ZM28 32L36 40M32 27L41 34\" stroke-width=\"1.6\"/><path d=\"M18 50q6 -4 5 -12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M8 56Q16 54 14 43Q15 28 28 32L53 4Q62 0 59 10L36 40Q36 59 8 56ZM28 32L36 40M32 27L41 34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#acf0dc\" d=\"M28 42l-5 8\" stroke-width=\"5\"/><path d=\"M8 56Q16 54 14 43Q15 28 28 32L53 4Q62 0 59 10L36 40Q36 59 8 56ZM28 32L36 40M32 27L41 34\" stroke-width=\"3.55\"/></g>"],"81":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M39 43l4 -5\" stroke-width=\"5\"/><path d=\"M14 32a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z M32 1v9M32 54v9M1 32h9M54 32h9M9 9l7 7M48 48l7 7M9 55l7 -7M48 16l7 -7\" stroke-width=\"1.6\"/><path d=\"M19 31q2 -10 11 -12\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M14 32a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z M32 1v9M32 54v9M1 32h9M54 32h9M9 9l7 7M48 48l7 7M9 55l7 -7M48 16l7 -7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M39 43l4 -5\" stroke-width=\"5\"/><path d=\"M14 32a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z M32 1v9M32 54v9M1 32h9M54 32h9M9 9l7 7M48 48l7 7M9 55l7 -7M48 16l7 -7\" stroke-width=\"3.55\"/></g>"],"82":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M50 19v3\" stroke-width=\"5\"/><path d=\"M42 4C8 -3 -8 51 29 59Q52 63 61 39Q29 49 42 4ZM50 12l3 6 6 2 -6 3 -3 6 -2 -6 -6 -3 6 -2Z\" stroke-width=\"1.6\"/><path d=\"M13 37q2 11 12 15\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M42 4C8 -3 -8 51 29 59Q52 63 61 39Q29 49 42 4ZM50 12l3 6 6 2 -6 3 -3 6 -2 -6 -6 -3 6 -2Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M50 19v3\" stroke-width=\"5\"/><path d=\"M42 4C8 -3 -8 51 29 59Q52 63 61 39Q29 49 42 4ZM50 12l3 6 6 2 -6 3 -3 6 -2 -6 -6 -3 6 -2Z\" stroke-width=\"3.55\"/></g>"],"83":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 41h12\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z\" stroke-width=\"1.6\"/><path d=\"M13 35q-6 -7 4 -11M42 16q5 1 6 6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 41h12\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z\" stroke-width=\"3.55\"/></g>"],"84":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M29 50l-3 10\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 11M30 49l-4 12M45 48l-5 10M55 48l-3 6\" stroke-width=\"1.6\"/><path d=\"M22 48l-2 5M37 53l-3 7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 11M30 49l-4 12M45 48l-5 10M55 48l-3 6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M29 50l-3 10\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 11M30 49l-4 12M45 48l-5 10M55 48l-3 6\" stroke-width=\"3.55\"/></g>"],"85":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 32h4\" stroke-width=\"5\"/><path d=\"M32 2V62M6 17Q29.73 31.13 58 47M6 47Q30.39 34.01 58 17M23 9l9 9 9 -9M23 55l9 -9 9 9M7 27l13 -2 -3 -13M47 52l-3 -13 13 -2M7 37l13 2 -3 13M47 12l-3 13 13 2\" stroke-width=\"1.6\"/><path d=\"M27 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M32 2V62M6 17Q29.73 31.13 58 47M6 47Q30.39 34.01 58 17M23 9l9 9 9 -9M23 55l9 -9 9 9M7 27l13 -2 -3 -13M47 52l-3 -13 13 -2M7 37l13 2 -3 13M47 12l-3 13 13 2\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 32h4\" stroke-width=\"5\"/><path d=\"M32 2V62M6 17Q29.73 31.13 58 47M6 47Q30.39 34.01 58 17M23 9l9 9 9 -9M23 55l9 -9 9 9M7 27l13 -2 -3 -13M47 52l-3 -13 13 -2M7 37l13 2 -3 13M47 12l-3 13 13 2\" stroke-width=\"3.55\"/></g>"],"86":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#acf0dc\" d=\"M19 41h14\" stroke-width=\"5\"/><path d=\"M4 21H37C55 21 46 -3 34 9Q31 12 34 15M7 31H52Q67 31 58 21M12 41H37C54 41 47 63 35 56\" stroke-width=\"1.6\"/><path d=\"M2 36h15M20 26h8\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 21H37C55 21 46 -3 34 9Q31 12 34 15M7 31H52Q67 31 58 21M12 41H37C54 41 47 63 35 56\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#acf0dc\" d=\"M19 41h14\" stroke-width=\"5\"/><path d=\"M4 21H37C55 21 46 -3 34 9Q31 12 34 15M7 31H52Q67 31 58 21M12 41H37C54 41 47 63 35 56\" stroke-width=\"3.55\"/></g>"],"87":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 47V29\" stroke-width=\"5\"/><path d=\"M23 38V13C23 0 40 0 40 13V38A14 14 0 1 1 23 38ZM25 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M32 41V18\" stroke-width=\"1.6\"/><path d=\"M45 12h8M45 20h5M45 28h8\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M23 38V13C23 0 40 0 40 13V38A14 14 0 1 1 23 38ZM25 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M32 41V18\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 47V29\" stroke-width=\"5\"/><path d=\"M23 38V13C23 0 40 0 40 13V38A14 14 0 1 1 23 38ZM25 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M32 41V18\" stroke-width=\"3.55\"/></g>"],"88":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 24l4 -9\" stroke-width=\"5\"/><path d=\"M3 33Q5 12 32 9Q59 10 62 33Q52 26 43 33Q32 26 21 33Q12 26 3 33ZM21 32Q21 15 32 9Q43 15 43 33M32 30V51Q30 64 22 53M32 4v5\" stroke-width=\"1.6\"/><path d=\"M9 10l-4 6M53 4l-3 6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M3 33Q5 12 32 9Q59 10 62 33Q52 26 43 33Q32 26 21 33Q12 26 3 33ZM21 32Q21 15 32 9Q43 15 43 33M32 30V51Q30 64 22 53M32 4v5\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 24l4 -9\" stroke-width=\"5\"/><path d=\"M3 33Q5 12 32 9Q59 10 62 33Q52 26 43 33Q32 26 21 33Q12 26 3 33ZM21 32Q21 15 32 9Q43 15 43 33M32 30V51Q30 64 22 53M32 4v5\" stroke-width=\"3.55\"/></g>"],"89":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M19 39h11\" stroke-width=\"5\"/><path d=\"M3 27Q4 18 15 18Q28 -4 44 16Q57 14 61 26M5 31H44M15 39H60M2 47H37M30 55H55\" stroke-width=\"1.6\"/><path d=\"M51 31h8M5 39h4M44 47h6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M3 27Q4 18 15 18Q28 -4 44 16Q57 14 61 26M5 31H44M15 39H60M2 47H37M30 55H55\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M19 39h11\" stroke-width=\"5\"/><path d=\"M3 27Q4 18 15 18Q28 -4 44 16Q57 14 61 26M5 31H44M15 39H60M2 47H37M30 55H55\" stroke-width=\"3.55\"/></g>"],"90":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M32 43l-4 4\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M31 33Q26.54 40.45 21 49L32 48Q30.07 54.41 28 62L45 42L35 43L40 33Z\" stroke-width=\"1.6\"/><path d=\"M13 47l-5 8M53 47l-4 8\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M31 33Q26.54 40.45 21 49L32 48Q30.07 54.41 28 62L45 42L35 43L40 33Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M32 43l-4 4\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M31 33Q26.54 40.45 21 49L32 48Q30.07 54.41 28 62L45 42L35 43L40 33Z\" stroke-width=\"3.55\"/></g>"],"91":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M15 35h6\" stroke-width=\"5\"/><path d=\"M3 30Q14.94 17.54 30 4L62 29L56 34L31 13Q20.14 22.83 8 35ZM11 34V57H52V32M25 57V39H38V57M44 15V7H51V22\" stroke-width=\"1.6\"/><path d=\"M33 48a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M3 30Q14.94 17.54 30 4L62 29L56 34L31 13Q20.14 22.83 8 35ZM11 34V57H52V32M25 57V39H38V57M44 15V7H51V22\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M15 35h6\" stroke-width=\"5\"/><path d=\"M3 30Q14.94 17.54 30 4L62 29L56 34L31 13Q20.14 22.83 8 35ZM11 34V57H52V32M25 57V39H38V57M44 15V7H51V22\" stroke-width=\"3.55\"/></g>"],"92":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M17 17h5\" stroke-width=\"5\"/><path d=\"M9 59Q11.16 35.59 12 8L40 4V59M40 21Q46.87 22.52 55 24L57 59M3 60H62M23 58V47H32V58\" stroke-width=\"1.6\"/><path d=\"M17 17h5M29 16h5M17 26h5M29 25h5M17 35h5M29 34h5M45 34h6M45 43h6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M9 59Q11.16 35.59 12 8L40 4V59M40 21Q46.87 22.52 55 24L57 59M3 60H62M23 58V47H32V58\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M17 17h5\" stroke-width=\"5\"/><path d=\"M9 59Q11.16 35.59 12 8L40 4V59M40 21Q46.87 22.52 55 24L57 59M3 60H62M23 58V47H32V58\" stroke-width=\"3.55\"/></g>"],"93":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 39h3\" stroke-width=\"5\"/><path d=\"M19 3h26q8 0 8 8v30q0 8 -8 8h-26q-8 0 -8 -8v-30q0 -8 8 -8Z M19 13h26q3 0 3 3v11q0 3 -3 3h-26q-3 0 -3 -3v-11q0 -3 3 -3Z M32 13V30M20 49Q15.55 55.10 10 62M44 49Q48.84 54.79 54 62M16 55H48M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M25 8h14\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M19 3h26q8 0 8 8v30q0 8 -8 8h-26q-8 0 -8 -8v-30q0 -8 8 -8Z M19 13h26q3 0 3 3v11q0 3 -3 3h-26q-3 0 -3 -3v-11q0 -3 3 -3Z M32 13V30M20 49Q15.55 55.10 10 62M44 49Q48.84 54.79 54 62M16 55H48M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 39h3\" stroke-width=\"5\"/><path d=\"M19 3h26q8 0 8 8v30q0 8 -8 8h-26q-8 0 -8 -8v-30q0 -8 8 -8Z M19 13h26q3 0 3 3v11q0 3 -3 3h-26q-3 0 -3 -3v-11q0 -3 3 -3Z M32 13V30M20 49Q15.55 55.10 10 62M44 49Q48.84 54.79 54 62M16 55H48M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>"],"94":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M32 27l6 -4\" stroke-width=\"5\"/><path d=\"M4 40Q12.61 33.38 23 26L20 5L26 2L37 20Q45.26 14.91 55 9Q65 5 60 16L43 31Q44.47 41.19 47 53L41 58Q36.15 49.39 31 39L17 48L10 58L5 56L9 46Z\" stroke-width=\"1.6\"/><path d=\"M41 25l13 -10M19 47l-5 10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 40Q12.61 33.38 23 26L20 5L26 2L37 20Q45.26 14.91 55 9Q65 5 60 16L43 31Q44.47 41.19 47 53L41 58Q36.15 49.39 31 39L17 48L10 58L5 56L9 46Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M32 27l6 -4\" stroke-width=\"5\"/><path d=\"M4 40Q12.61 33.38 23 26L20 5L26 2L37 20Q45.26 14.91 55 9Q65 5 60 16L43 31Q44.47 41.19 47 53L41 58Q36.15 49.39 31 39L17 48L10 58L5 56L9 46Z\" stroke-width=\"3.55\"/></g>"],"95":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M28 28h7\" stroke-width=\"5\"/><path d=\"M16 15h32q6 0 6 6v29q0 6 -6 6h-32q-6 0 -6 -6v-29q0 -6 6 -6Z M23 15V5H40V15M20 16V55M44 16V55M15 57v4M48 57v4M27 24h9q2 0 2 2v4q0 2 -2 2h-9q-2 0 -2 -2v-4q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M14 21v25\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M16 15h32q6 0 6 6v29q0 6 -6 6h-32q-6 0 -6 -6v-29q0 -6 6 -6Z M23 15V5H40V15M20 16V55M44 16V55M15 57v4M48 57v4M27 24h9q2 0 2 2v4q0 2 -2 2h-9q-2 0 -2 -2v-4q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M28 28h7\" stroke-width=\"5\"/><path d=\"M16 15h32q6 0 6 6v29q0 6 -6 6h-32q-6 0 -6 -6v-29q0 -6 6 -6Z M23 15V5H40V15M20 16V55M44 16V55M15 57v4M48 57v4M27 24h9q2 0 2 2v4q0 2 -2 2h-9q-2 0 -2 -2v-4q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>"],"96":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M28 28l7 3\" stroke-width=\"5\"/><path d=\"M4 13Q12.85 9.58 23 5L41 12Q49.59 7.97 60 4L59 51Q50.63 54.48 41 59L22 51Q14.13 54.57 5 59ZM23 5Q22.89 26.17 22 51M41 12V59\" stroke-width=\"1.6\"/><path d=\"M10 40l5 -7 7 3 7 -8 10 4 11 -12M48 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M4 13Q12.85 9.58 23 5L41 12Q49.59 7.97 60 4L59 51Q50.63 54.48 41 59L22 51Q14.13 54.57 5 59ZM23 5Q22.89 26.17 22 51M41 12V59\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M28 28l7 3\" stroke-width=\"5\"/><path d=\"M4 13Q12.85 9.58 23 5L41 12Q49.59 7.97 60 4L59 51Q50.63 54.48 41 59L22 51Q14.13 54.57 5 59ZM23 5Q22.89 26.17 22 51M41 12V59\" stroke-width=\"3.55\"/></g>"],"97":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M29 23h6\" stroke-width=\"5\"/><path d=\"M32 61C25 52 9 37 10 23C11 -5 54 -4 54 23Q54 39 32 61ZM23 23a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" stroke-width=\"1.6\"/><path d=\"M16 22q0 -10 11 -14\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M32 61C25 52 9 37 10 23C11 -5 54 -4 54 23Q54 39 32 61ZM23 23a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M29 23h6\" stroke-width=\"5\"/><path d=\"M32 61C25 52 9 37 10 23C11 -5 54 -4 54 23Q54 39 32 61ZM23 23a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" stroke-width=\"3.55\"/></g>"],"98":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M34 34l9 4\" stroke-width=\"5\"/><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M31 13Q31.29 22.21 32 33L46 40M30 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M9 32h5M50 32h5M32 51v4M16 16l3 3M48 16l-3 3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M31 13Q31.29 22.21 32 33L46 40M30 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M34 34l9 4\" stroke-width=\"5\"/><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M31 13Q31.29 22.21 32 33L46 40M30 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>"],"99":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M26 23h12\" stroke-width=\"5\"/><path d=\"M12 5H52V10H12ZM12 54H52V60H12ZM17 11Q15 26 30 32Q16 40 17 54M47 11Q50 26 35 32Q48 39 47 54M21 51Q26.09 47.37 32 43L44 51Z\" stroke-width=\"1.6\"/><path d=\"M21 19h22M32 35v4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M12 5H52V10H12ZM12 54H52V60H12ZM17 11Q15 26 30 32Q16 40 17 54M47 11Q50 26 35 32Q48 39 47 54M21 51Q26.09 47.37 32 43L44 51Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M26 23h12\" stroke-width=\"5\"/><path d=\"M12 5H52V10H12ZM12 54H52V60H12ZM17 11Q15 26 30 32Q16 40 17 54M47 11Q50 26 35 32Q48 39 47 54M21 51Q26.09 47.37 32 43L44 51Z\" stroke-width=\"3.55\"/></g>"],"100":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M30 34h4\" stroke-width=\"5\"/><path d=\"M9 34a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z M18 53L13 61M46 53L51 61M5 21Q0 2 21 5ZM43 5Q64 1 59 21ZM32 11V4M27 4h10M32 20V34L22 40\" stroke-width=\"1.6\"/><path d=\"M15 34h4M45 34h4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M9 34a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z M18 53L13 61M46 53L51 61M5 21Q0 2 21 5ZM43 5Q64 1 59 21ZM32 11V4M27 4h10M32 20V34L22 40\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M30 34h4\" stroke-width=\"5\"/><path d=\"M9 34a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z M18 53L13 61M46 53L51 61M5 21Q0 2 21 5ZM43 5Q64 1 59 21ZM32 11V4M27 4h10M32 20V34L22 40\" stroke-width=\"3.55\"/></g>"],"101":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M28 32l5 4 5 -5\" stroke-width=\"5\"/><path d=\"M3 14Q28.81 13.61 59 11L62 50Q35.81 52.03 5 53ZM4 15Q17.52 24.42 33 36L59 12M6 51Q15.07 42.12 25 31M41 30Q49.45 39.03 60 49\" stroke-width=\"1.6\"/><path d=\"M9 16l22 16\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M3 14Q28.81 13.61 59 11L62 50Q35.81 52.03 5 53ZM4 15Q17.52 24.42 33 36L59 12M6 51Q15.07 42.12 25 31M41 30Q49.45 39.03 60 49\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M28 32l5 4 5 -5\" stroke-width=\"5\"/><path d=\"M3 14Q28.81 13.61 59 11L62 50Q35.81 52.03 5 53ZM4 15Q17.52 24.42 33 36L59 12M6 51Q15.07 42.12 25 31M41 30Q49.45 39.03 60 49\" stroke-width=\"3.55\"/></g>"],"102":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M36 42l5 6\" stroke-width=\"5\"/><path d=\"M2 25Q29.92 16.25 62 4L43 58Q36.46 48.98 28 39L17 51Q16.24 43.16 15 34ZM15 34Q36.71 21.53 61 5L24 35Q21.05 42.48 17 51M24 35Q32.77 45.55 43 58\" stroke-width=\"1.6\"/><path d=\"M2 42l7 -4M4 53l6 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 25Q29.92 16.25 62 4L43 58Q36.46 48.98 28 39L17 51Q16.24 43.16 15 34ZM15 34Q36.71 21.53 61 5L24 35Q21.05 42.48 17 51M24 35Q32.77 45.55 43 58\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M36 42l5 6\" stroke-width=\"5\"/><path d=\"M2 25Q29.92 16.25 62 4L43 58Q36.46 48.98 28 39L17 51Q16.24 43.16 15 34ZM15 34Q36.71 21.53 61 5L24 35Q21.05 42.48 17 51M24 35Q32.77 45.55 43 58\" stroke-width=\"3.55\"/></g>"],"103":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M41 12l6 4\" stroke-width=\"5\"/><path d=\"M5 13Q11.08 9.00 18 4L28 19L20 27Q25 38 37 44L45 35Q52.07 39.83 60 46L51 59C29 61 4 35 5 13Z\" stroke-width=\"1.6\"/><path d=\"M12 14l8 9M42 45l9 7M37 6q17 3 20 19M37 14q11 2 12 11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M5 13Q11.08 9.00 18 4L28 19L20 27Q25 38 37 44L45 35Q52.07 39.83 60 46L51 59C29 61 4 35 5 13Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#acf0dc\" d=\"M41 12l6 4\" stroke-width=\"5\"/><path d=\"M5 13Q11.08 9.00 18 4L28 19L20 27Q25 38 37 44L45 35Q52.07 39.83 60 46L51 59C29 61 4 35 5 13Z\" stroke-width=\"3.55\"/></g>"],"104":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M30 29h4\" stroke-width=\"5\"/><path d=\"M14 50Q2 44 3 28Q4 6 34 6C69 5 72 52 37 51L27 50Q20.03 54.50 12 60ZM17 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M30 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M43 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M9 25q2 -8 12 -11\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M14 50Q2 44 3 28Q4 6 34 6C69 5 72 52 37 51L27 50Q20.03 54.50 12 60ZM17 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M30 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M43 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M30 29h4\" stroke-width=\"5\"/><path d=\"M14 50Q2 44 3 28Q4 6 34 6C69 5 72 52 37 51L27 50Q20.03 54.50 12 60ZM17 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M30 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z M43 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>"],"105":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M52 29l-7 8\" stroke-width=\"5\"/><path d=\"M45 23Q35.31 35.32 23 49C12 60 0 45 10 34L35 7C49 -7 69 12 54 28L29 57Q15 68 6 53M41 28Q33.08 37.08 23 47Q15 51 16 42L40 14Q47 8 50 18\" stroke-width=\"1.6\"/><path d=\"M26 28l10 -11\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M45 23Q35.31 35.32 23 49C12 60 0 45 10 34L35 7C49 -7 69 12 54 28L29 57Q15 68 6 53M41 28Q33.08 37.08 23 47Q15 51 16 42L40 14Q47 8 50 18\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M52 29l-7 8\" stroke-width=\"5\"/><path d=\"M45 23Q35.31 35.32 23 49C12 60 0 45 10 34L35 7C49 -7 69 12 54 28L29 57Q15 68 6 53M41 28Q33.08 37.08 23 47Q15 51 16 42L40 14Q47 8 50 18\" stroke-width=\"3.55\"/></g>"],"106":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M28 35l9 -9\" stroke-width=\"5\"/><path d=\"M26 42Q17 55 10 49Q-1 40 10 29L21 18Q31 12 39 23M23 41Q34 52 44 43L57 28C67 14 50 4 39 14L35 18M20 42Q31.19 32.05 44 20\" stroke-width=\"1.6\"/><path d=\"M12 34l10 -10M45 38l9 -11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M26 42Q17 55 10 49Q-1 40 10 29L21 18Q31 12 39 23M23 41Q34 52 44 43L57 28C67 14 50 4 39 14L35 18M20 42Q31.19 32.05 44 20\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#9bd1f9\" d=\"M28 35l9 -9\" stroke-width=\"5\"/><path d=\"M26 42Q17 55 10 49Q-1 40 10 29L21 18Q31 12 39 23M23 41Q34 52 44 43L57 28C67 14 50 4 39 14L35 18M20 42Q31.19 32.05 44 20\" stroke-width=\"3.55\"/></g>"],"107":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M12 14h11\" stroke-width=\"5\"/><path d=\"M10 18Q12.63 36.82 15 59H50L55 18ZM6 11H58V18H6ZM23 10V4H40V10\" stroke-width=\"1.6\"/><path d=\"M21 26l2 25M32 26v26M44 26l-2 25\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M10 18Q12.63 36.82 15 59H50L55 18ZM6 11H58V18H6ZM23 10V4H40V10\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M12 14h11\" stroke-width=\"5\"/><path d=\"M10 18Q12.63 36.82 15 59H50L55 18ZM6 11H58V18H6ZM23 10V4H40V10\" stroke-width=\"3.55\"/></g>"],"108":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M26 25h13\" stroke-width=\"5\"/><path d=\"M21 12h31q3 0 3 3v41q0 3 -3 3h-31q-3 0 -3 -3v-41q0 -3 3 -3Z M44 12V4H8V50H18M25 25H47M25 34H41M25 43H44\" stroke-width=\"1.6\"/><path d=\"M12 9v34\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M21 12h31q3 0 3 3v41q0 3 -3 3h-31q-3 0 -3 -3v-41q0 -3 3 -3Z M44 12V4H8V50H18M25 25H47M25 34H41M25 43H44\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M26 25h13\" stroke-width=\"5\"/><path d=\"M21 12h31q3 0 3 3v41q0 3 -3 3h-31q-3 0 -3 -3v-41q0 -3 3 -3Z M44 12V4H8V50H18M25 25H47M25 34H41M25 43H44\" stroke-width=\"3.55\"/></g>"],"109":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M51 8l4 4\" stroke-width=\"5\"/><path d=\"M31 11H7V58H52V33M20 43L24 31L51 3L60 11L32 39ZM24 31L32 39M44 10l9 9\" stroke-width=\"1.6\"/><path d=\"M17 49h26\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M31 11H7V58H52V33M20 43L24 31L51 3L60 11L32 39ZM24 31L32 39M44 10l9 9\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M51 8l4 4\" stroke-width=\"5\"/><path d=\"M31 11H7V58H52V33M20 43L24 31L51 3L60 11L32 39ZM24 31L32 39M44 10l9 9\" stroke-width=\"3.55\"/></g>"],"110":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M32 19V36\" stroke-width=\"5\"/><path d=\"M4 42V56H60V41M27 46V23H14L32 4Q40.91 12.57 51 23H38V46Z\" stroke-width=\"1.6\"/><path d=\"M10 51h10M49 51h5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 42V56H60V41M27 46V23H14L32 4Q40.91 12.57 51 23H38V46Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M32 19V36\" stroke-width=\"5\"/><path d=\"M4 42V56H60V41M27 46V23H14L32 4Q40.91 12.57 51 23H38V46Z\" stroke-width=\"3.55\"/></g>"],"111":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M29 26v12\" stroke-width=\"5\"/><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M24 15Q34.76 23.22 48 32L24 49Z\" stroke-width=\"1.6\"/><path d=\"M10 34q0 -13 11 -20\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M24 15Q34.76 23.22 48 32L24 49Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M29 26v12\" stroke-width=\"5\"/><path d=\"M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z M24 15Q34.76 23.22 48 32L24 49Z\" stroke-width=\"3.55\"/></g>"],"112":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M24 23v18\" stroke-width=\"5\"/><path d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M22 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z M38 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M44 12l7 7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M22 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z M38 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M24 23v18\" stroke-width=\"5\"/><path d=\"M5 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z M22 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z M38 18h4q2 0 2 2v25q0 2 -2 2h-4q-2 0 -2 -2v-25q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>"],"113":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#acf0dc\" d=\"M43 17h8\" stroke-width=\"5\"/><path d=\"M7 30A25 25 0 0 1 52 17L53 5M52 17H38M57 34A25 25 0 0 1 12 47L11 59M12 47H26\" stroke-width=\"1.6\"/><path d=\"M11 28l2 -6M53 35l-2 6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M7 30A25 25 0 0 1 52 17L53 5M52 17H38M57 34A25 25 0 0 1 12 47L11 59M12 47H26\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#acf0dc\" d=\"M43 17h8\" stroke-width=\"5\"/><path d=\"M7 30A25 25 0 0 1 52 17L53 5M52 17H38M57 34A25 25 0 0 1 12 47L11 59M12 47H26\" stroke-width=\"3.55\"/></g>"],"114":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 11l16 14\" stroke-width=\"5\"/><path d=\"M29 4Q41.89 14.99 56 29L48 35Q37.68 24.16 25 12ZM27 14Q19.02 18.33 10 24L35 49Q39.40 41.97 45 34M20 34Q11.83 44.79 3 58L26 40Z\" stroke-width=\"1.6\"/><path d=\"M18 27l15 15\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M29 4Q41.89 14.99 56 29L48 35Q37.68 24.16 25 12ZM27 14Q19.02 18.33 10 24L35 49Q39.40 41.97 45 34M20 34Q11.83 44.79 3 58L26 40Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 11l16 14\" stroke-width=\"5\"/><path d=\"M29 4Q41.89 14.99 56 29L48 35Q37.68 24.16 25 12ZM27 14Q19.02 18.33 10 24L35 49Q39.40 41.97 45 34M20 34Q11.83 44.79 3 58L26 40Z\" stroke-width=\"3.55\"/></g>"],"115":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M27 19l13 6\" stroke-width=\"5\"/><path d=\"M10 61Q11.59 34.76 14 4M14 8C29 -4 42 21 59 8L55 38C38 50 27 25 11 38\" stroke-width=\"1.6\"/><path d=\"M19 12l-2 19M4 60h18\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M10 61Q11.59 34.76 14 4M14 8C29 -4 42 21 59 8L55 38C38 50 27 25 11 38\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M27 19l13 6\" stroke-width=\"5\"/><path d=\"M10 61Q11.59 34.76 14 4M14 8C29 -4 42 21 59 8L55 38C38 50 27 25 11 38\" stroke-width=\"3.55\"/></g>"],"116":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M9 55l5 -7\" stroke-width=\"5\"/><path d=\"M14 34Q26 6 60 3Q60 36 32 49ZM16 30L6 31L3 45Q10.28 42.46 19 40M36 47L34 58L20 61Q22.49 53.70 25 45M34 22a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M10 44Q7.05 51.93 3 61L20 52\" stroke-width=\"1.6\"/><path d=\"M36 10l16 17M23 32l7 -8\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M14 34Q26 6 60 3Q60 36 32 49ZM16 30L6 31L3 45Q10.28 42.46 19 40M36 47L34 58L20 61Q22.49 53.70 25 45M34 22a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M10 44Q7.05 51.93 3 61L20 52\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M9 55l5 -7\" stroke-width=\"5\"/><path d=\"M14 34Q26 6 60 3Q60 36 32 49ZM16 30L6 31L3 45Q10.28 42.46 19 40M36 47L34 58L20 61Q22.49 53.70 25 45M34 22a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M10 44Q7.05 51.93 3 61L20 52\" stroke-width=\"3.55\"/></g>"],"117":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#acf0dc\" d=\"M34 28h7\" stroke-width=\"5\"/><path d=\"M3 56V45H16V34H30V23H44V12H60V57ZM6 31Q18.53 19.15 33 5L23 6M33 5V15\" stroke-width=\"1.6\"/><path d=\"M8 52h44\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M3 56V45H16V34H30V23H44V12H60V57ZM6 31Q18.53 19.15 33 5L23 6M33 5V15\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#acf0dc\" d=\"M34 28h7\" stroke-width=\"5\"/><path d=\"M3 56V45H16V34H30V23H44V12H60V57ZM6 31Q18.53 19.15 33 5L23 6M33 5V15\" stroke-width=\"3.55\"/></g>"],"118":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M43 51h11\" stroke-width=\"5\"/><path d=\"M6 5h18q2 0 2 2v9q0 2 -2 2h-18q-2 0 -2 -2v-9q0 -2 2 -2Z M39 44h19q2 0 2 2v10q0 2 -2 2h-19q-2 0 -2 -2v-10q0 -2 2 -2Z M26 11H48V36L42 30M48 36L54 30M37 51H15V26L9 32M15 26l6 6\" stroke-width=\"1.6\"/><path d=\"M10 11h9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 5h18q2 0 2 2v9q0 2 -2 2h-18q-2 0 -2 -2v-9q0 -2 2 -2Z M39 44h19q2 0 2 2v10q0 2 -2 2h-19q-2 0 -2 -2v-10q0 -2 2 -2Z M26 11H48V36L42 30M48 36L54 30M37 51H15V26L9 32M15 26l6 6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M43 51h11\" stroke-width=\"5\"/><path d=\"M6 5h18q2 0 2 2v9q0 2 -2 2h-18q-2 0 -2 -2v-9q0 -2 2 -2Z M39 44h19q2 0 2 2v10q0 2 -2 2h-19q-2 0 -2 -2v-10q0 -2 2 -2Z M26 11H48V36L42 30M48 36L54 30M37 51H15V26L9 32M15 26l6 6\" stroke-width=\"3.55\"/></g>"],"119":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M10 48h8\" stroke-width=\"5\"/><path d=\"M6 7H24C15 26 44 26 37 7H56V26C37 17 37 48 56 39V57H38C46 39 17 39 24 57H6V38C24 46 24 18 6 25Z\" stroke-width=\"1.6\"/><path d=\"M11 12h8M50 44v8\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M6 7H24C15 26 44 26 37 7H56V26C37 17 37 48 56 39V57H38C46 39 17 39 24 57H6V38C24 46 24 18 6 25Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M10 48h8\" stroke-width=\"5\"/><path d=\"M6 7H24C15 26 44 26 37 7H56V26C37 17 37 48 56 39V57H38C46 39 17 39 24 57H6V38C24 46 24 18 6 25Z\" stroke-width=\"3.55\"/></g>"],"120":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M47 14l6 11\" stroke-width=\"5\"/><path d=\"M5 31Q24.75 21.20 47 8L57 27Q36.13 33.40 12 42ZM43 11Q47.07 19.31 52 29M30 36Q23.17 47.28 16 61M33 36Q40.91 46.51 50 59M32 37V57M8 35L2 39L6 46L13 42\" stroke-width=\"1.6\"/><path d=\"M17 29l18 -10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M5 31Q24.75 21.20 47 8L57 27Q36.13 33.40 12 42ZM43 11Q47.07 19.31 52 29M30 36Q23.17 47.28 16 61M33 36Q40.91 46.51 50 59M32 37V57M8 35L2 39L6 46L13 42\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M47 14l6 11\" stroke-width=\"5\"/><path d=\"M5 31Q24.75 21.20 47 8L57 27Q36.13 33.40 12 42ZM43 11Q47.07 19.31 52 29M30 36Q23.17 47.28 16 61M33 36Q40.91 46.51 50 59M32 37V57M8 35L2 39L6 46L13 42\" stroke-width=\"3.55\"/></g>"],"121":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M33 28l7 -8\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 46Q23.35 37.31 27 27L45 15Q40.91 24.97 37 37Z M27 27Q31.51 31.69 37 37\" stroke-width=\"1.6\"/><path d=\"M31 6v5M31 53v5M5 32h6M51 32h6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 46Q23.35 37.31 27 27L45 15Q40.91 24.97 37 37Z M27 27Q31.51 31.69 37 37\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M33 28l7 -8\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 46Q23.35 37.31 27 27L45 15Q40.91 24.97 37 37Z M27 27Q31.51 31.69 37 37\" stroke-width=\"3.55\"/></g>"],"122":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M29 27h6\" stroke-width=\"5\"/><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M8 21H56M8 32H56M7 42H57M23 10V52M41 21V51\" stroke-width=\"1.6\"/><path d=\"M13 16h17M29 27h6M46 37h6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M8 21H56M8 32H56M7 42H57M23 10V52M41 21V51\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M29 27h6\" stroke-width=\"5\"/><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M8 21H56M8 32H56M7 42H57M23 10V52M41 21V51\" stroke-width=\"3.55\"/></g>"],"123":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M33 15V48\" stroke-width=\"5\"/><path d=\"M4 54H60M9 54V30H20V54M26 54V9H37V54M44 54V21H55V54\" stroke-width=\"1.6\"/><path d=\"M12 35v14M29 13v36M47 25v24\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M4 54H60M9 54V30H20V54M26 54V9H37V54M44 54V21H55V54\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M33 15V48\" stroke-width=\"5\"/><path d=\"M4 54H60M9 54V30H20V54M26 54V9H37V54M44 54V21H55V54\" stroke-width=\"3.55\"/></g>"],"124":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M22 38l6 6 11 -13\" stroke-width=\"5\"/><path d=\"M12 4H36L53 20V59H10Z M36 4V20H53M16 37a15 15 0 1 0 30 0a15 15 0 1 0 -30 0ZM22 37l6 6 11 -13\" stroke-width=\"1.6\"/><path d=\"M16 10h11M16 15h8\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M12 4H36L53 20V59H10Z M36 4V20H53M16 37a15 15 0 1 0 30 0a15 15 0 1 0 -30 0ZM22 37l6 6 11 -13\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M22 38l6 6 11 -13\" stroke-width=\"5\"/><path d=\"M12 4H36L53 20V59H10Z M36 4V20H53M16 37a15 15 0 1 0 30 0a15 15 0 1 0 -30 0ZM22 37l6 6 11 -13\" stroke-width=\"3.55\"/></g>"],"125":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M19 11h26\" stroke-width=\"5\"/><path d=\"M4 11a28 7 0 1 0 56 0a28 7 0 1 0 -56 0ZM4 11Q14.26 23.77 26 39V60L38 53V39L60 11\" stroke-width=\"1.6\"/><path d=\"M15 21Q19.97 26.60 26 33M31 41V53\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 11a28 7 0 1 0 56 0a28 7 0 1 0 -56 0ZM4 11Q14.26 23.77 26 39V60L38 53V39L60 11\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M19 11h26\" stroke-width=\"5\"/><path d=\"M4 11a28 7 0 1 0 56 0a28 7 0 1 0 -56 0ZM4 11Q14.26 23.77 26 39V60L38 53V39L60 11\" stroke-width=\"3.55\"/></g>"],"126":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M45 40l11 14\" stroke-width=\"5\"/><path d=\"M5 24a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM39 39Q45.82 48.72 54 60L62 53Q53.37 44.15 43 34M11 30l9 -12 8 9 11 -12\" stroke-width=\"1.6\"/><path d=\"M16 34h18M44 42l9 11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M5 24a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM39 39Q45.82 48.72 54 60L62 53Q53.37 44.15 43 34M11 30l9 -12 8 9 11 -12\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M45 40l11 14\" stroke-width=\"5\"/><path d=\"M5 24a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM39 39Q45.82 48.72 54 60L62 53Q53.37 44.15 43 34M11 30l9 -12 8 9 11 -12\" stroke-width=\"3.55\"/></g>"],"127":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M27 48h10\" stroke-width=\"5\"/><path d=\"M4 56V30H22V15H41V38H60V56ZM22 30V56M41 38V56M28 26l5 -4v16\" stroke-width=\"1.6\"/><path d=\"M10 39q8 -6 5 1l-5 7h7M48 43q8 0 2 4q7 4 -2 5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 56V30H22V15H41V38H60V56ZM22 30V56M41 38V56M28 26l5 -4v16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M27 48h10\" stroke-width=\"5\"/><path d=\"M4 56V30H22V15H41V38H60V56ZM22 30V56M41 38V56M28 26l5 -4v16\" stroke-width=\"3.55\"/></g>"],"128":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M18 41q1 12 15 14\" stroke-width=\"5\"/><path d=\"M12 40a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM22 22Q15.72 13.14 8 3H23L34 20M33 17Q36.59 10.51 41 3H56L42 23M26 35L33 30V49\" stroke-width=\"1.6\"/><path d=\"M16 40a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM27 49h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M12 40a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM22 22Q15.72 13.14 8 3H23L34 20M33 17Q36.59 10.51 41 3H56L42 23M26 35L33 30V49\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M18 41q1 12 15 14\" stroke-width=\"5\"/><path d=\"M12 40a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM22 22Q15.72 13.14 8 3H23L34 20M33 17Q36.59 10.51 41 3H56L42 23M26 35L33 30V49\" stroke-width=\"3.55\"/></g>"],"129":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M19 55h30\" stroke-width=\"5\"/><path d=\"M11 59L15 50Q31 36 26 29L14 34L6 27L24 10L23 2L35 8Q57 11 51 50L56 59ZM15 50H51\" stroke-width=\"1.6\"/><path d=\"M24 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM36 12Q49 22 45 41M11 26l6 -4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M11 59L15 50Q31 36 26 29L14 34L6 27L24 10L23 2L35 8Q57 11 51 50L56 59ZM15 50H51\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M19 55h30\" stroke-width=\"5\"/><path d=\"M11 59L15 50Q31 36 26 29L14 34L6 27L24 10L23 2L35 8Q57 11 51 50L56 59ZM15 50H51\" stroke-width=\"3.55\"/></g>"],"130":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 29h5\" stroke-width=\"5\"/><path d=\"M5 24H19L49 8V49L19 35H5ZM19 24V35L27 55L17 58L10 35M55 28h7M54 18l6 -5M54 38l6 5\" stroke-width=\"1.6\"/><path d=\"M42 16v25\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M5 24H19L49 8V49L19 35H5ZM19 24V35L27 55L17 58L10 35M55 28h7M54 18l6 -5M54 38l6 5\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 29h5\" stroke-width=\"5\"/><path d=\"M5 24H19L49 8V49L19 35H5ZM19 24V35L27 55L17 58L10 35M55 28h7M54 18l6 -5M54 38l6 5\" stroke-width=\"3.55\"/></g>"],"131":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M22 45h20\" stroke-width=\"5\"/><path d=\"M22 11h20q12 0 12 12v24q0 12 -12 12h-20q-12 0 -12 -12v-24q0 -12 12 -12ZM24 11Q31 -4 40 11M22 32h20q5 0 5 5v10q0 5 -5 5h-20q-5 0 -5 -5v-10q0 -5 5 -5ZM17 38H47\" stroke-width=\"1.6\"/><path d=\"M23 20h16M40 38v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M22 11h20q12 0 12 12v24q0 12 -12 12h-20q-12 0 -12 -12v-24q0 -12 12 -12ZM24 11Q31 -4 40 11M22 32h20q5 0 5 5v10q0 5 -5 5h-20q-5 0 -5 -5v-10q0 -5 5 -5ZM17 38H47\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M22 45h20\" stroke-width=\"5\"/><path d=\"M22 11h20q12 0 12 12v24q0 12 -12 12h-20q-12 0 -12 -12v-24q0 -12 12 -12ZM24 11Q31 -4 40 11M22 32h20q5 0 5 5v10q0 5 -5 5h-20q-5 0 -5 -5v-10q0 -5 5 -5ZM17 38H47\" stroke-width=\"3.55\"/></g>"],"132":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M37 48h7\" stroke-width=\"5\"/><path d=\"M17 18a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM5 58Q6 35 25 34L31 41L38 34Q57 36 59 58ZM16 57v-9M48 57v-9\" stroke-width=\"1.6\"/><path d=\"M19 16q10 0 14 -8q3 8 11 7M28 25q4 3 7 0\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M17 18a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM5 58Q6 35 25 34L31 41L38 34Q57 36 59 58ZM16 57v-9M48 57v-9\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M37 48h7\" stroke-width=\"5\"/><path d=\"M17 18a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM5 58Q6 35 25 34L31 41L38 34Q57 36 59 58ZM16 57v-9M48 57v-9\" stroke-width=\"3.55\"/></g>"],"133":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M24 52h15\" stroke-width=\"5\"/><path d=\"M22 27a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM4 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM44 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM14 56Q15 38 32 38Q49 38 50 56ZM19 29Q1 23 2 45H14M45 29Q63 22 62 45H50\" stroke-width=\"1.6\"/><path d=\"M27 41l5 6 5 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M22 27a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM4 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM44 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM14 56Q15 38 32 38Q49 38 50 56ZM19 29Q1 23 2 45H14M45 29Q63 22 62 45H50\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M24 52h15\" stroke-width=\"5\"/><path d=\"M22 27a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM4 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM44 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM14 56Q15 38 32 38Q49 38 50 56ZM19 29Q1 23 2 45H14M45 29Q63 22 62 45H50\" stroke-width=\"3.55\"/></g>"],"134":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BCEBE9\" d=\"M10 21h8\" stroke-width=\"5\"/><path d=\"M6 15h51q3 0 3 3v29q0 3 -3 3h-51q-3 0 -3 -3v-29q0 -3 3 -3ZM19 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM23 29l4 8 4 -8 4 8 4 -8M23 33h16\" stroke-width=\"1.6\"/><path d=\"M9 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM50 32a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM8 21h9M44 44h11\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 15h51q3 0 3 3v29q0 3 -3 3h-51q-3 0 -3 -3v-29q0 -3 3 -3ZM19 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM23 29l4 8 4 -8 4 8 4 -8M23 33h16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BCEBE9\" d=\"M10 21h8\" stroke-width=\"5\"/><path d=\"M6 15h51q3 0 3 3v29q0 3 -3 3h-51q-3 0 -3 -3v-29q0 -3 3 -3ZM19 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM23 29l4 8 4 -8 4 8 4 -8M23 33h16\" stroke-width=\"3.55\"/></g>"],"135":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M26 30h12\" stroke-width=\"5\"/><path d=\"M11 4h42q3 0 3 3v49q0 3 -3 3h-42q-3 0 -3 -3v-49q0 -3 3 -3ZM8 22H56M8 40H56M26 12h12M26 30h12M26 48h12\" stroke-width=\"1.6\"/><path d=\"M13 8v10M13 26v10M13 44v10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M11 4h42q3 0 3 3v49q0 3 -3 3h-42q-3 0 -3 -3v-49q0 -3 3 -3ZM8 22H56M8 40H56M26 12h12M26 30h12M26 48h12\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M26 30h12\" stroke-width=\"5\"/><path d=\"M11 4h42q3 0 3 3v49q0 3 -3 3h-42q-3 0 -3 -3v-49q0 -3 3 -3ZM8 22H56M8 40H56M26 12h12M26 30h12M26 48h12\" stroke-width=\"3.55\"/></g>"],"136":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 22V54\" stroke-width=\"5\"/><path d=\"M6 18h52q2 0 2 2v8q0 2 -2 2h-52q-2 0 -2 -2v-8q0 -2 2 -2ZM9 30V58H55V30M27 18V58M37 18V58M32 18C-8 12 21 -11 32 18C46 -10 70 13 32 18\" stroke-width=\"1.6\"/><path d=\"M14 52h9M41 52h10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M6 18h52q2 0 2 2v8q0 2 -2 2h-52q-2 0 -2 -2v-8q0 -2 2 -2ZM9 30V58H55V30M27 18V58M37 18V58M32 18C-8 12 21 -11 32 18C46 -10 70 13 32 18\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 22V54\" stroke-width=\"5\"/><path d=\"M6 18h52q2 0 2 2v8q0 2 -2 2h-52q-2 0 -2 -2v-8q0 -2 2 -2ZM9 30V58H55V30M27 18V58M37 18V58M32 18C-8 12 21 -11 32 18C46 -10 70 13 32 18\" stroke-width=\"3.55\"/></g>"],"137":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M34 26l-6 10\" stroke-width=\"5\"/><path d=\"M34 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM36 20Q30.62 28.09 25 38L39 45Q36.88 51.83 35 60M25 38Q20.28 42.95 15 49L4 43M41 21Q44.61 26.11 49 32L60 24M33 22L21 19L12 30\" stroke-width=\"1.6\"/><path d=\"M4 14h13M2 21h7M29 38l5 -8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M34 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM36 20Q30.62 28.09 25 38L39 45Q36.88 51.83 35 60M25 38Q20.28 42.95 15 49L4 43M41 21Q44.61 26.11 49 32L60 24M33 22L21 19L12 30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M34 26l-6 10\" stroke-width=\"5\"/><path d=\"M34 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM36 20Q30.62 28.09 25 38L39 45Q36.88 51.83 35 60M25 38Q20.28 42.95 15 49L4 43M41 21Q44.61 26.11 49 32L60 24M33 22L21 19L12 30\" stroke-width=\"3.55\"/></g>"],"138":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M19 39Q25.13 43.88 32 50\" stroke-width=\"5\"/><path d=\"M32 56C-26 14 15 -9 32 16C52 -8 85 17 32 56Z M6 33H20L26 22Q28.89 32.22 33 44L39 30L43 33H58\" stroke-width=\"1.6\"/><path d=\"M12 20q2 -7 9 -6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M32 56C-26 14 15 -9 32 16C52 -8 85 17 32 56Z M6 33H20L26 22Q28.89 32.22 33 44L39 30L43 33H58\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M19 39Q25.13 43.88 32 50\" stroke-width=\"5\"/><path d=\"M32 56C-26 14 15 -9 32 16C52 -8 85 17 32 56Z M6 33H20L26 22Q28.89 32.22 33 44L39 30L43 33H58\" stroke-width=\"3.55\"/></g>"],"139":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 41q8 5 14 -2\" stroke-width=\"5\"/><path d=\"M12 33a19 19 0 1 0 38 0a19 19 0 1 0 -38 0ZM6 7V58M2 7V20Q6 28 10 20V7M58 58V6Q50 12 53 32H58\" stroke-width=\"1.6\"/><path d=\"M17 33a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M12 33a19 19 0 1 0 38 0a19 19 0 1 0 -38 0ZM6 7V58M2 7V20Q6 28 10 20V7M58 58V6Q50 12 53 32H58\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 41q8 5 14 -2\" stroke-width=\"5\"/><path d=\"M12 33a19 19 0 1 0 38 0a19 19 0 1 0 -38 0ZM6 7V58M2 7V20Q6 28 10 20V7M58 58V6Q50 12 53 32H58\" stroke-width=\"3.55\"/></g>"],"140":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M19 31h25\" stroke-width=\"5\"/><path d=\"M10 10Q12.18 31.69 16 57Q32 62 48 57L54 10M10 10a22 6 0 1 0 44 0a22 6 0 1 0 -44 0ZM13 28Q23 24 32 28T51 27\" stroke-width=\"1.6\"/><path d=\"M21 38a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM31 45a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM43 34l-2 17\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M10 10Q12.18 31.69 16 57Q32 62 48 57L54 10M10 10a22 6 0 1 0 44 0a22 6 0 1 0 -44 0ZM13 28Q23 24 32 28T51 27\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M19 31h25\" stroke-width=\"5\"/><path d=\"M10 10Q12.18 31.69 16 57Q32 62 48 57L54 10M10 10a22 6 0 1 0 44 0a22 6 0 1 0 -44 0ZM13 28Q23 24 32 28T51 27\" stroke-width=\"3.55\"/></g>"],"141":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M33 24l15 1\" stroke-width=\"5\"/><path d=\"M4 13V55M60 23V55M4 46H60V35H4M9 35V24Q24 20 24 35M25 35V21Q54 16 60 31\" stroke-width=\"1.6\"/><path d=\"M8 41h47M32 24v8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 13V55M60 23V55M4 46H60V35H4M9 35V24Q24 20 24 35M25 35V21Q54 16 60 31\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M33 24l15 1\" stroke-width=\"5\"/><path d=\"M4 13V55M60 23V55M4 46H60V35H4M9 35V24Q24 20 24 35M25 35V21Q54 16 60 31\" stroke-width=\"3.55\"/></g>"],"142":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M21 20l4 -6 5 8\" stroke-width=\"5\"/><path d=\"M2 54Q11.73 32.41 25 8L39 32Q42.89 25.85 48 19L62 54ZM15 28l8 -4 5 6 6 -6M39 32l10 18\" stroke-width=\"1.6\"/><path d=\"M12 44l6 -11M48 26l7 17\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M2 54Q11.73 32.41 25 8L39 32Q42.89 25.85 48 19L62 54ZM15 28l8 -4 5 6 6 -6M39 32l10 18\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M21 20l4 -6 5 8\" stroke-width=\"5\"/><path d=\"M2 54Q11.73 32.41 25 8L39 32Q42.89 25.85 48 19L62 54ZM15 28l8 -4 5 6 6 -6M39 32l10 18\" stroke-width=\"3.55\"/></g>"],"143":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M37 13q11 1 12 10\" stroke-width=\"5\"/><path d=\"M26 40Q1 46 10 24Q5 12 22 13Q33 -6 45 12Q61 13 54 29Q60 47 36 40M31 23V58M18 32Q24.10 35.48 31 40L45 24M20 59h23\" stroke-width=\"1.6\"/><path d=\"M16 20q3 -5 10 -4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M26 40Q1 46 10 24Q5 12 22 13Q33 -6 45 12Q61 13 54 29Q60 47 36 40M31 23V58M18 32Q24.10 35.48 31 40L45 24M20 59h23\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M37 13q11 1 12 10\" stroke-width=\"5\"/><path d=\"M26 40Q1 46 10 24Q5 12 22 13Q33 -6 45 12Q61 13 54 29Q60 47 36 40M31 23V58M18 32Q24.10 35.48 31 40L45 24M20 59h23\" stroke-width=\"3.55\"/></g>"],"144":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BCEBE9\" d=\"M37 24Q40 13 53 11\" stroke-width=\"5\"/><path d=\"M33 56Q33 29 10 21M32 41Q27 15 3 15Q4 42 31 39M32 36Q29 5 60 6Q61 34 32 36L53 14M14 58Q31 45 51 58Z\" stroke-width=\"1.6\"/><path d=\"M39 24l1 -9\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M33 56Q33 29 10 21M32 41Q27 15 3 15Q4 42 31 39M32 36Q29 5 60 6Q61 34 32 36L53 14M14 58Q31 45 51 58Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BCEBE9\" d=\"M37 24Q40 13 53 11\" stroke-width=\"5\"/><path d=\"M33 56Q33 29 10 21M32 41Q27 15 3 15Q4 42 31 39M32 36Q29 5 60 6Q61 34 32 36L53 14M14 58Q31 45 51 58Z\" stroke-width=\"3.55\"/></g>"],"145":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M18 39h28\" stroke-width=\"5\"/><path d=\"M7 17H57L62 48H2ZM17 39H47M12 24h4m5 0h4m5 0h4m5 0h4m5 0h4M11 31h5m5 0h4m5 0h4m5 0h4m5 0h5\" stroke-width=\"1.6\"/><path d=\"M3 52h57\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M7 17H57L62 48H2ZM17 39H47M12 24h4m5 0h4m5 0h4m5 0h4m5 0h4M11 31h5m5 0h4m5 0h4m5 0h4m5 0h5\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M18 39h28\" stroke-width=\"5\"/><path d=\"M7 17H57L62 48H2ZM17 39H47M12 24h4m5 0h4m5 0h4m5 0h4m5 0h4M11 31h5m5 0h4m5 0h4m5 0h4m5 0h5\" stroke-width=\"3.55\"/></g>"],"146":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 16v5\" stroke-width=\"5\"/><path d=\"M32 4h0q18 0 18 18v20q0 18 -18 18h-0q-18 0 -18 -18v-20q0 -18 18 -18ZM14 27H50M32 4V14M32 14h0q3 0 3 3v4q0 3 -3 3h-0q-3 0 -3 -3v-4q0 -3 3 -3Z\" stroke-width=\"1.6\"/><path d=\"M20 35q0 15 11 18\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M32 4h0q18 0 18 18v20q0 18 -18 18h-0q-18 0 -18 -18v-20q0 -18 18 -18ZM14 27H50M32 4V14M32 14h0q3 0 3 3v4q0 3 -3 3h-0q-3 0 -3 -3v-4q0 -3 3 -3Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 16v5\" stroke-width=\"5\"/><path d=\"M32 4h0q18 0 18 18v20q0 18 -18 18h-0q-18 0 -18 -18v-20q0 -18 18 -18ZM14 27H50M32 4V14M32 14h0q3 0 3 3v4q0 3 -3 3h-0q-3 0 -3 -3v-4q0 -3 3 -3Z\" stroke-width=\"3.55\"/></g>"],"147":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 51h4\" stroke-width=\"5\"/><path d=\"M3 21Q32 -5 61 21M11 31Q32 11 53 31M19 41Q32 29 45 41M27 51a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M9 21q18 -14 32 -8\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M3 21Q32 -5 61 21M11 31Q32 11 53 31M19 41Q32 29 45 41M27 51a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 51h4\" stroke-width=\"5\"/><path d=\"M3 21Q32 -5 61 21M11 31Q32 11 53 31M19 41Q32 29 45 41M27 51a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>"],"148":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BCEBE9\" d=\"M19 55h7\" stroke-width=\"5\"/><path d=\"M17 3h30q6 0 6 6v46q0 6 -6 6h-30q-6 0 -6 -6v-46q0 -6 6 -6ZM16 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM25 34Q33.85 29.61 44 24L31 39ZM12 48H52\" stroke-width=\"1.6\"/><path d=\"M28 26a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM19 55h7M41 55h4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M17 3h30q6 0 6 6v46q0 6 -6 6h-30q-6 0 -6 -6v-46q0 -6 6 -6ZM16 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM25 34Q33.85 29.61 44 24L31 39ZM12 48H52\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BCEBE9\" d=\"M19 55h7\" stroke-width=\"5\"/><path d=\"M17 3h30q6 0 6 6v46q0 6 -6 6h-30q-6 0 -6 -6v-46q0 -6 6 -6ZM16 26a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM25 34Q33.85 29.61 44 24L31 39ZM12 48H52\" stroke-width=\"3.55\"/></g>"],"149":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M9 44q1 9 10 6\" stroke-width=\"5\"/><path d=\"M5 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM31 50a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM21 37Q36.77 23.37 54 6Q55 16 44 23L23 40M37 40Q30.64 23.21 22 4Q17 14 31 42\" stroke-width=\"1.6\"/><path d=\"M31 28a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M5 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM31 50a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM21 37Q36.77 23.37 54 6Q55 16 44 23L23 40M37 40Q30.64 23.21 22 4Q17 14 31 42\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M9 44q1 9 10 6\" stroke-width=\"5\"/><path d=\"M5 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM31 50a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM21 37Q36.77 23.37 54 6Q55 16 44 23L23 40M37 40Q30.64 23.21 22 4Q17 14 31 42\" stroke-width=\"3.55\"/></g>"],"150":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M16 40l11 11\" stroke-width=\"5\"/><path d=\"M7 59Q12.60 42.61 18 23Q44 30 44 49ZM18 23Q19 39 44 49M30 21Q43 14 35 6M44 30Q62 19 61 34M39 24Q46.48 16.29 55 7\" stroke-width=\"1.6\"/><path d=\"M13 41l12 12M17 35l16 16M14 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM51 47a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M7 59Q12.60 42.61 18 23Q44 30 44 49ZM18 23Q19 39 44 49M30 21Q43 14 35 6M44 30Q62 19 61 34M39 24Q46.48 16.29 55 7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M16 40l11 11\" stroke-width=\"5\"/><path d=\"M7 59Q12.60 42.61 18 23Q44 30 44 49ZM18 23Q19 39 44 49M30 21Q43 14 35 6M44 30Q62 19 61 34M39 24Q46.48 16.29 55 7\" stroke-width=\"3.55\"/></g>"],"151":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 32l12 -4\" stroke-width=\"5\"/><path d=\"M13 27C-14 0 76 -4 51 27V57H13ZM20 26Q9 11 32 13Q55 12 44 26V49H20Z\" stroke-width=\"1.6\"/><path d=\"M25 32l10 -6M28 38l11 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M13 27C-14 0 76 -4 51 27V57H13ZM20 26Q9 11 32 13Q55 12 44 26V49H20Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 32l12 -4\" stroke-width=\"5\"/><path d=\"M13 27C-14 0 76 -4 51 27V57H13ZM20 26Q9 11 32 13Q55 12 44 26V49H20Z\" stroke-width=\"3.55\"/></g>"],"152":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M20 30v10\" stroke-width=\"5\"/><path d=\"M11 15Q14.10 35.19 17 59H47L53 15M6 15H58L54 6H10ZM13 25H51L49 46H15Z\" stroke-width=\"1.6\"/><path d=\"M26 35a6 8 0 1 0 12 0a6 8 0 1 0 -12 0ZM34 28l-4 14\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M11 15Q14.10 35.19 17 59H47L53 15M6 15H58L54 6H10ZM13 25H51L49 46H15Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M20 30v10\" stroke-width=\"5\"/><path d=\"M11 15Q14.10 35.19 17 59H47L53 15M6 15H58L54 6H10ZM13 25H51L49 46H15Z\" stroke-width=\"3.55\"/></g>"],"153":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 23l10 -10\" stroke-width=\"5\"/><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L22 55H42L38 44M15 56H49M4 36H60\" stroke-width=\"1.6\"/><path d=\"M11 23Q15.76 18.56 21 13M17 25Q22.31 19.27 29 13M30 40h4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L22 55H42L38 44M15 56H49M4 36H60\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 23l10 -10\" stroke-width=\"5\"/><path d=\"M8 7h48q4 0 4 4v29q0 4 -4 4h-48q-4 0 -4 -4v-29q0 -4 4 -4Z  M26 44L22 55H42L38 44M15 56H49M4 36H60\" stroke-width=\"3.55\"/></g>"],"154":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M33 20Q29.80 25.53 26 32H39L32 43\" stroke-width=\"5\"/><path d=\"M7 18h45q4 0 4 4v22q0 4 -4 4h-45q-4 0 -4 -4v-22q0 -4 4 -4ZM56 27H62V39H56M35 7Q27.30 19.69 19 35H31L27 57Q35.66 43.89 45 28H33Z\" stroke-width=\"1.6\"/><path d=\"M9 24v17M13 24v17\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 18h45q4 0 4 4v22q0 4 -4 4h-45q-4 0 -4 -4v-22q0 -4 4 -4ZM56 27H62V39H56M35 7Q27.30 19.69 19 35H31L27 57Q35.66 43.89 45 28H33Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M33 20Q29.80 25.53 26 32H39L32 43\" stroke-width=\"5\"/><path d=\"M7 18h45q4 0 4 4v22q0 4 -4 4h-45q-4 0 -4 -4v-22q0 -4 4 -4ZM56 27H62V39H56M35 7Q27.30 19.69 19 35H31L27 57Q35.66 43.89 45 28H33Z\" stroke-width=\"3.55\"/></g>"],"155":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 48l-5 11\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 10M30 48l-5 12M45 48l-5 10M57 48l-3 7\" stroke-width=\"1.6\"/><path d=\"M18 20q6 -12 17 -9\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 10M30 48l-5 12M45 48l-5 10M57 48l-3 7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 48l-5 11\" stroke-width=\"5\"/><path d=\"M14 43C-1 43 -1 22 13 19C20 -3 46 2 50 19C66 18 66 42 52 43Z M15 48l-5 10M30 48l-5 12M45 48l-5 10M57 48l-3 7\" stroke-width=\"3.55\"/></g>"],"156":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M52 13h4\" stroke-width=\"5\"/><path d=\"M14 31a18 18 0 1 0 36 0a18 18 0 1 0 -36 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM49 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M20 24q3 -7 10 -7M6 48l4 -1\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M14 31a18 18 0 1 0 36 0a18 18 0 1 0 -36 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM49 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#d0baf7\" d=\"M52 13h4\" stroke-width=\"5\"/><path d=\"M14 31a18 18 0 1 0 36 0a18 18 0 1 0 -36 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM49 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>"],"157":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M22 24Q27.96 17.54 35 10\" stroke-width=\"5\"/><path d=\"M4 40Q18.58 24.18 35 5L59 25Q46.23 40.24 30 57H23ZM17 25Q28.11 34.11 41 45M30 57H61\" stroke-width=\"1.6\"/><path d=\"M36 11l15 13M46 51h7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 40Q18.58 24.18 35 5L59 25Q46.23 40.24 30 57H23ZM17 25Q28.11 34.11 41 45M30 57H61\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M22 24Q27.96 17.54 35 10\" stroke-width=\"5\"/><path d=\"M4 40Q18.58 24.18 35 5L59 25Q46.23 40.24 30 57H23ZM17 25Q28.11 34.11 41 45M30 57H61\" stroke-width=\"3.55\"/></g>"],"158":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M28 46l25 -25\" stroke-width=\"5\"/><path d=\"M4 44Q22.47 25.67 44 4L60 20Q41.98 38.78 20 60ZM12 36l7 7M20 28l4 4M28 20l7 7M36 12l4 4\" stroke-width=\"1.6\"/><path d=\"M18 51a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM27 48l27 -27\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 44Q22.47 25.67 44 4L60 20Q41.98 38.78 20 60ZM12 36l7 7M20 28l4 4M28 20l7 7M36 12l4 4\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M28 46l25 -25\" stroke-width=\"5\"/><path d=\"M4 44Q22.47 25.67 44 4L60 20Q41.98 38.78 20 60ZM12 36l7 7M20 28l4 4M28 20l7 7M36 12l4 4\" stroke-width=\"3.55\"/></g>"],"159":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M15 30l38 -16\" stroke-width=\"5\"/><path d=\"M4 45Q6.24 37.16 9 28L51 9Q61 8 60 24L16 42V47H59V55H4ZM16 42Q12.79 35.55 9 28\" stroke-width=\"1.6\"/><path d=\"M21 37l32 -14M24 48h26\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 45Q6.24 37.16 9 28L51 9Q61 8 60 24L16 42V47H59V55H4ZM16 42Q12.79 35.55 9 28\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M15 30l38 -16\" stroke-width=\"5\"/><path d=\"M4 45Q6.24 37.16 9 28L51 9Q61 8 60 24L16 42V47H59V55H4ZM16 42Q12.79 35.55 9 28\" stroke-width=\"3.55\"/></g>"],"160":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M10 28q2 -13 16 -15\" stroke-width=\"5\"/><path d=\"M4 31a23 23 0 1 0 46 0a23 23 0 1 0 -46 0ZM16 31a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM27 54H61V35H50M54 36v7m4 -7v7\" stroke-width=\"1.6\"/><path d=\"M9 33q2 16 17 16\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 31a23 23 0 1 0 46 0a23 23 0 1 0 -46 0ZM16 31a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM27 54H61V35H50M54 36v7m4 -7v7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M10 28q2 -13 16 -15\" stroke-width=\"5\"/><path d=\"M4 31a23 23 0 1 0 46 0a23 23 0 1 0 -46 0ZM16 31a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM27 54H61V35H50M54 36v7m4 -7v7\" stroke-width=\"3.55\"/></g>"],"161":["<g transform=\"rotate(-1.3 32 32)\"><path d=\"M11 5L56 9L52 48L40 59L7 54ZM52 48L40 45L40 59M16 17l29 3M15 27l27 3M14 37l14 2\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M14 37l14 2\" fill=\"none\" stroke=\"#98DFED\" stroke-width=\"2\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 67L23 65L17 68L49 65M38 69L61 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M9 6H55V44L42 58H9ZM42 57V44H55M19 20H44M19 31H35\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#dcd2fb\" stroke-width=\"10\"/><path d=\"M9 6H55V44L42 58H9ZM42 57V44H55M19 20H44M19 31H35\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"162":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M40 21l11 -11\" stroke-width=\"5\"/><path d=\"M5 59Q9.15 46.25 13 31L31 23Q36.21 27.91 42 34L33 52ZM31 23Q39.03 14.02 49 4L61 16Q51.94 23.94 42 34M5 59Q12.08 51.36 21 43M20 40a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M36 19l10 10M19 33l10 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M5 59Q9.15 46.25 13 31L31 23Q36.21 27.91 42 34L33 52ZM31 23Q39.03 14.02 49 4L61 16Q51.94 23.94 42 34M5 59Q12.08 51.36 21 43M20 40a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M40 21l11 -11\" stroke-width=\"5\"/><path d=\"M5 59Q9.15 46.25 13 31L31 23Q36.21 27.91 42 34L33 52ZM31 23Q39.03 14.02 49 4L61 16Q51.94 23.94 42 34M5 59Q12.08 51.36 21 43M20 40a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>"],"163":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M15 51h31\" stroke-width=\"5\"/><path d=\"M19 6h26q2 0 2 2v8q0 2 -2 2h-26q-2 0 -2 -2v-8q0 -2 2 -2ZM21 18V25L8 32V56Q31 61 56 56V32L43 25V18M8 36H56\" stroke-width=\"1.6\"/><path d=\"M23 10v5m5 -5v5m5 -5v5M32 39q-11 14 0 14q11 0 0 -14\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M19 6h26q2 0 2 2v8q0 2 -2 2h-26q-2 0 -2 -2v-8q0 -2 2 -2ZM21 18V25L8 32V56Q31 61 56 56V32L43 25V18M8 36H56\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M15 51h31\" stroke-width=\"5\"/><path d=\"M19 6h26q2 0 2 2v8q0 2 -2 2h-26q-2 0 -2 -2v-8q0 -2 2 -2ZM21 18V25L8 32V56Q31 61 56 56V32L43 25V18M8 36H56\" stroke-width=\"3.55\"/></g>"],"164":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M24 49h16\" stroke-width=\"5\"/><path d=\"M3 33H21L26 41H39L44 33H61V56H3ZM3 33Q7.43 21.89 13 9H51L61 33M13 33V19H51V33\" stroke-width=\"1.6\"/><path d=\"M18 24h26M18 29h18\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M3 33H21L26 41H39L44 33H61V56H3ZM3 33Q7.43 21.89 13 9H51L61 33M13 33V19H51V33\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M24 49h16\" stroke-width=\"5\"/><path d=\"M3 33H21L26 41H39L44 33H61V56H3ZM3 33Q7.43 21.89 13 9H51L61 33M13 33V19H51V33\" stroke-width=\"3.55\"/></g>"],"165":["<g transform=\"rotate(-2.6 32 32)\"><path d=\"M14 6L49 4L51 58L33 45L16 60ZM19 11L20 49\" fill=\"#fff\" stroke=\"#141e36\" stroke-width=\"1.45\"/><path d=\"M24 25l6 6 11 -13\" fill=\"none\" stroke=\"#38b187\" stroke-width=\"2.4\"/><path d=\"M55 4l3 -5M60 6l5 -3\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.3\"/></g><path d=\"M3 68Q19 65 33 66L21 69L54 65M43 68L63 66\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"1.05\"/>","<path d=\"M14 5H50V60L32 45L14 60Z\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>","<path d=\"M8 49L55 44\" fill=\"none\" stroke=\"#c8e4fa\" stroke-width=\"10\"/><path d=\"M14 5H50V60L32 45L14 60Z\" fill=\"none\" stroke=\"#141e36\" stroke-width=\"4.3\"/>"],"166":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M39 32l12 3\" stroke-width=\"5\"/><path d=\"M9 58Q15 46 32 53L37 58ZM20 51Q13.67 38.98 6 25L34 7L40 13M28 26Q37.56 17.16 48 6L61 34ZM38 29Q42 44 53 32\" stroke-width=\"1.6\"/><path d=\"M4 25a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM31 38l-4 5M51 43l2 6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M9 58Q15 46 32 53L37 58ZM20 51Q13.67 38.98 6 25L34 7L40 13M28 26Q37.56 17.16 48 6L61 34ZM38 29Q42 44 53 32\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M39 32l12 3\" stroke-width=\"5\"/><path d=\"M9 58Q15 46 32 53L37 58ZM20 51Q13.67 38.98 6 25L34 7L40 13M28 26Q37.56 17.16 48 6L61 34ZM38 29Q42 44 53 32\" stroke-width=\"3.55\"/></g>"],"167":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BCEBE9\" d=\"M34 40l5 4 11 -14\" stroke-width=\"5\"/><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M17 52L12 60M47 51L52 60M15 20H37M15 28H30M34 40l5 4 11 -14\" stroke-width=\"1.6\"/><path d=\"M13 47h16M38 14h11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M17 52L12 60M47 51L52 60M15 20H37M15 28H30M34 40l5 4 11 -14\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BCEBE9\" d=\"M34 40l5 4 11 -14\" stroke-width=\"5\"/><path d=\"M8 10Q30.06 8.54 56 8L58 51Q34.54 51.66 7 52Z M17 52L12 60M47 51L52 60M15 20H37M15 28H30M34 40l5 4 11 -14\" stroke-width=\"3.55\"/></g>"],"168":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M18 55h28\" stroke-width=\"5\"/><path d=\"M23 39C28 26 9 5 32 4C55 4 36 26 41 39M10 51Q9 38 22 39H42Q55 38 54 51ZM14 51V58H50V51\" stroke-width=\"1.6\"/><path d=\"M25 14q0 -6 7 -6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M23 39C28 26 9 5 32 4C55 4 36 26 41 39M10 51Q9 38 22 39H42Q55 38 54 51ZM14 51V58H50V51\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M18 55h28\" stroke-width=\"5\"/><path d=\"M23 39C28 26 9 5 32 4C55 4 36 26 41 39M10 51Q9 38 22 39H42Q55 38 54 51ZM14 51V58H50V51\" stroke-width=\"3.55\"/></g>"],"169":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M21 25l6 -6\" stroke-width=\"5\"/><path d=\"M11 7h42q3 0 3 3v32q0 3 -3 3h-42q-3 0 -3 -3v-32q0 -3 3 -3ZM8 45L2 56Q32 62 62 56L56 45M16 13h32q2 0 2 2v22q0 2 -2 2h-32q-2 0 -2 -2v-22q0 -2 2 -2Z\" stroke-width=\"1.6\"/><path d=\"M15 50h33M27 54h9M20 25l6 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M11 7h42q3 0 3 3v32q0 3 -3 3h-42q-3 0 -3 -3v-32q0 -3 3 -3ZM8 45L2 56Q32 62 62 56L56 45M16 13h32q2 0 2 2v22q0 2 -2 2h-32q-2 0 -2 -2v-22q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M21 25l6 -6\" stroke-width=\"5\"/><path d=\"M11 7h42q3 0 3 3v32q0 3 -3 3h-42q-3 0 -3 -3v-32q0 -3 3 -3ZM8 45L2 56Q32 62 62 56L56 45M16 13h32q2 0 2 2v22q0 2 -2 2h-32q-2 0 -2 -2v-22q0 -2 2 -2Z\" stroke-width=\"3.55\"/></g>"],"170":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M38 43h4\" stroke-width=\"5\"/><path d=\"M16 36a16 22 0 1 0 32 0a16 22 0 1 0 -32 0ZM21 20Q22 2 42 14L43 20M32 24V58M16 33H4M48 33H60M19 23Q12.86 19.09 6 14M45 23Q51.10 19.03 58 14M18 46Q12.50 50.16 6 55M46 46Q51.53 50.13 58 55\" stroke-width=\"1.6\"/><path d=\"M25 11L19 4M38 11L44 4M21 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM37 43a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M16 36a16 22 0 1 0 32 0a16 22 0 1 0 -32 0ZM21 20Q22 2 42 14L43 20M32 24V58M16 33H4M48 33H60M19 23Q12.86 19.09 6 14M45 23Q51.10 19.03 58 14M18 46Q12.50 50.16 6 55M46 46Q51.53 50.13 58 55\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M38 43h4\" stroke-width=\"5\"/><path d=\"M16 36a16 22 0 1 0 32 0a16 22 0 1 0 -32 0ZM21 20Q22 2 42 14L43 20M32 24V58M16 33H4M48 33H60M19 23Q12.86 19.09 6 14M45 23Q51.10 19.03 58 14M18 46Q12.50 50.16 6 55M46 46Q51.53 50.13 58 55\" stroke-width=\"3.55\"/></g>"],"171":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 44h17\" stroke-width=\"5\"/><path d=\"M15 16h34q8 0 8 8v21q0 8 -8 8h-34q-8 0 -8 -8v-21q0 -8 8 -8ZM32 16V9M29 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM16 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM23 44H41M7 29H2V40H7M57 29H62V40H57\" stroke-width=\"1.6\"/><path d=\"M18 56v4M46 56v4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M15 16h34q8 0 8 8v21q0 8 -8 8h-34q-8 0 -8 -8v-21q0 -8 8 -8ZM32 16V9M29 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM16 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM23 44H41M7 29H2V40H7M57 29H62V40H57\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 44h17\" stroke-width=\"5\"/><path d=\"M15 16h34q8 0 8 8v21q0 8 -8 8h-34q-8 0 -8 -8v-21q0 -8 8 -8ZM32 16V9M29 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM16 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM23 44H41M7 29H2V40H7M57 29H62V40H57\" stroke-width=\"3.55\"/></g>"],"172":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BCEBE9\" d=\"M44 28h9\" stroke-width=\"5\"/><path d=\"M8 21h48q5 0 5 5v16q0 5 -5 5h-48q-5 0 -5 -5v-16q0 -5 5 -5ZM14 21V5H50V21M13 38H51V59H13Z\" stroke-width=\"1.6\"/><path d=\"M19 45h26M19 52h20M44 28h9\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M8 21h48q5 0 5 5v16q0 5 -5 5h-48q-5 0 -5 -5v-16q0 -5 5 -5ZM14 21V5H50V21M13 38H51V59H13Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BCEBE9\" d=\"M44 28h9\" stroke-width=\"5\"/><path d=\"M8 21h48q5 0 5 5v16q0 5 -5 5h-48q-5 0 -5 -5v-16q0 -5 5 -5ZM14 21V5H50V21M13 38H51V59H13Z\" stroke-width=\"3.55\"/></g>"],"173":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M39 44h14\" stroke-width=\"5\"/><path d=\"M9 34h46q5 0 5 5v11q0 5 -5 5h-46q-5 0 -5 -5v-11q0 -5 5 -5ZM11 34Q8.36 22.11 6 8M53 34Q54.91 21.97 58 8M20 17Q32 6 44 17M25 24Q32 17 39 24M31 29a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"1.6\"/><path d=\"M11 44h4M21 44h4M39 44h14\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M9 34h46q5 0 5 5v11q0 5 -5 5h-46q-5 0 -5 -5v-11q0 -5 5 -5ZM11 34Q8.36 22.11 6 8M53 34Q54.91 21.97 58 8M20 17Q32 6 44 17M25 24Q32 17 39 24M31 29a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M39 44h14\" stroke-width=\"5\"/><path d=\"M9 34h46q5 0 5 5v11q0 5 -5 5h-46q-5 0 -5 -5v-11q0 -5 5 -5ZM11 34Q8.36 22.11 6 8M53 34Q54.91 21.97 58 8M20 17Q32 6 44 17M25 24Q32 17 39 24M31 29a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"3.55\"/></g>"],"174":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M23 35l10 -10\" stroke-width=\"5\"/><path d=\"M7 42Q19.31 30.39 33 16L49 32Q36.61 43.53 23 58Q10 61 7 42ZM37 20Q44.17 13.37 52 5L60 13Q53.30 20.10 45 28\" stroke-width=\"1.6\"/><path d=\"M47 14l2 2M51 10l2 2M14 47a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M7 42Q19.31 30.39 33 16L49 32Q36.61 43.53 23 58Q10 61 7 42ZM37 20Q44.17 13.37 52 5L60 13Q53.30 20.10 45 28\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M23 35l10 -10\" stroke-width=\"5\"/><path d=\"M7 42Q19.31 30.39 33 16L49 32Q36.61 43.53 23 58Q10 61 7 42ZM37 20Q44.17 13.37 52 5L60 13Q53.30 20.10 45 28\" stroke-width=\"3.55\"/></g>"],"175":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M36 10v9\" stroke-width=\"5\"/><path d=\"M6 5H46L57 16V58H6ZM16 5V24H44V5M15 58V34H48V58M36 10V19\" stroke-width=\"1.6\"/><path d=\"M21 41h21M21 48h18\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M6 5H46L57 16V58H6ZM16 5V24H44V5M15 58V34H48V58M36 10V19\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M36 10v9\" stroke-width=\"5\"/><path d=\"M6 5H46L57 16V58H6ZM16 5V24H44V5M15 58V34H48V58M36 10V19\" stroke-width=\"3.55\"/></g>"],"176":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M49 25h3\" stroke-width=\"5\"/><path d=\"M18 14H46C60 12 69 60 54 54L42 43H22Q-5 72 4 32Q8 13 18 14ZM12 29H26M19 22V36M39 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM48 25a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M29 37h6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M18 14H46C60 12 69 60 54 54L42 43H22Q-5 72 4 32Q8 13 18 14ZM12 29H26M19 22V36M39 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM48 25a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M49 25h3\" stroke-width=\"5\"/><path d=\"M18 14H46C60 12 69 60 54 54L42 43H22Q-5 72 4 32Q8 13 18 14ZM12 29H26M19 22V36M39 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM48 25a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>"],"177":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M29 40h6\" stroke-width=\"5\"/><path d=\"M17 4h30q4 0 4 4v48q0 4 -4 4h-30q-4 0 -4 -4v-48q0 -4 4 -4ZM18 40a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM26 40a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM26 15a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M18 9h1M45 9h1M19 56h1M45 56h1\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M17 4h30q4 0 4 4v48q0 4 -4 4h-30q-4 0 -4 -4v-48q0 -4 4 -4ZM18 40a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM26 40a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM26 15a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M29 40h6\" stroke-width=\"5\"/><path d=\"M17 4h30q4 0 4 4v48q0 4 -4 4h-30q-4 0 -4 -4v-48q0 -4 4 -4ZM18 40a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM26 40a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM26 15a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>"],"178":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M30 17h4\" stroke-width=\"5\"/><path d=\"M15 59Q22.54 40.94 32 20L49 59ZM24 38Q33.03 42.93 44 48L18 53M27 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM19 7Q9 17 19 27M45 7Q55 17 45 27\" stroke-width=\"1.6\"/><path d=\"M13 2Q-2 17 13 32M51 2Q66 17 51 32\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M15 59Q22.54 40.94 32 20L49 59ZM24 38Q33.03 42.93 44 48L18 53M27 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM19 7Q9 17 19 27M45 7Q55 17 45 27\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M30 17h4\" stroke-width=\"5\"/><path d=\"M15 59Q22.54 40.94 32 20L49 59ZM24 38Q33.03 42.93 44 48L18 53M27 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM19 7Q9 17 19 27M45 7Q55 17 45 27\" stroke-width=\"3.55\"/></g>"],"179":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 32l4 -7 6 14\" stroke-width=\"5\"/><path d=\"M22 13h20q10 0 10 10v18q0 10 -10 10h-20q-10 0 -10 -10v-18q0 -10 10 -10ZM20 13L22 3H42L44 13M20 51L22 61H42L44 51M18 34H25L30 24Q32.49 31.46 36 40L40 34H46\" stroke-width=\"1.6\"/><path d=\"M54 24v8M27 56h10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M22 13h20q10 0 10 10v18q0 10 -10 10h-20q-10 0 -10 -10v-18q0 -10 10 -10ZM20 13L22 3H42L44 13M20 51L22 61H42L44 51M18 34H25L30 24Q32.49 31.46 36 40L40 34H46\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 32l4 -7 6 14\" stroke-width=\"5\"/><path d=\"M22 13h20q10 0 10 10v18q0 10 -10 10h-20q-10 0 -10 -10v-18q0 -10 10 -10ZM20 13L22 3H42L44 13M20 51L22 61H42L44 51M18 34H25L30 24Q32.49 31.46 36 40L40 34H46\" stroke-width=\"3.55\"/></g>"],"180":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M28 48h8\" stroke-width=\"5\"/><path d=\"M15 6h34q9 0 9 9v34q0 9 -9 9h-34q-9 0 -9 -9v-34q0 -9 9 -9ZM12 32a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM21 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM37 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M28 16h8M28 48h8\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M15 6h34q9 0 9 9v34q0 9 -9 9h-34q-9 0 -9 -9v-34q0 -9 9 -9ZM12 32a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM21 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM37 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M28 48h8\" stroke-width=\"5\"/><path d=\"M15 6h34q9 0 9 9v34q0 9 -9 9h-34q-9 0 -9 -9v-34q0 -9 9 -9ZM12 32a20 20 0 1 0 40 0a20 20 0 1 0 -40 0ZM21 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM37 32a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>"],"181":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M35 31h16\" stroke-width=\"5\"/><path d=\"M9 15h46q4 0 4 4v32q0 4 -4 4h-46q-4 0 -4 -4v-32q0 -4 4 -4ZM28 4h8q3 0 3 3v11q0 3 -3 3h-8q-3 0 -3 -3v-11q0 -3 3 -3ZM14 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM11 47Q20 31 29 47ZM35 31h16M35 39h12\" stroke-width=\"1.6\"/><path d=\"M29 10h6M35 46h7\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M9 15h46q4 0 4 4v32q0 4 -4 4h-46q-4 0 -4 -4v-32q0 -4 4 -4ZM28 4h8q3 0 3 3v11q0 3 -3 3h-8q-3 0 -3 -3v-11q0 -3 3 -3ZM14 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM11 47Q20 31 29 47ZM35 31h16M35 39h12\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M35 31h16\" stroke-width=\"5\"/><path d=\"M9 15h46q4 0 4 4v32q0 4 -4 4h-46q-4 0 -4 -4v-32q0 -4 4 -4ZM28 4h8q3 0 3 3v11q0 3 -3 3h-8q-3 0 -3 -3v-11q0 -3 3 -3ZM14 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM11 47Q20 31 29 47ZM35 31h16M35 39h12\" stroke-width=\"3.55\"/></g>"],"182":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 10h12\" stroke-width=\"5\"/><path d=\"M21 5H43L38 17H26ZM26 17Q23.28 31.37 19 48L32 60Q38.08 54.59 45 48L38 17M23 31Q30.32 26.34 39 21M21 43Q30.40 37.33 41 30\" stroke-width=\"1.6\"/><path d=\"M27 50l14 -9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M21 5H43L38 17H26ZM26 17Q23.28 31.37 19 48L32 60Q38.08 54.59 45 48L38 17M23 31Q30.32 26.34 39 21M21 43Q30.40 37.33 41 30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M26 10h12\" stroke-width=\"5\"/><path d=\"M21 5H43L38 17H26ZM26 17Q23.28 31.37 19 48L32 60Q38.08 54.59 45 48L38 17M23 31Q30.32 26.34 39 21M21 43Q30.40 37.33 41 30\" stroke-width=\"3.55\"/></g>"],"183":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M9 25l5 -8\" stroke-width=\"5\"/><path d=\"M3 26Q7.78 19.69 13 12L23 19L35 15L44 19L52 12L62 26L52 33L48 41Q41.70 46.68 34 53L12 33ZM44 19L32 21L21 32Q24 39 35 30L48 41M13 33Q16.89 26.40 22 19M45 20Q48.66 25.53 53 32\" stroke-width=\"1.6\"/><path d=\"M27 42l8 7M33 39l8 7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M3 26Q7.78 19.69 13 12L23 19L35 15L44 19L52 12L62 26L52 33L48 41Q41.70 46.68 34 53L12 33ZM44 19L32 21L21 32Q24 39 35 30L48 41M13 33Q16.89 26.40 22 19M45 20Q48.66 25.53 53 32\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M9 25l5 -8\" stroke-width=\"5\"/><path d=\"M3 26Q7.78 19.69 13 12L23 19L35 15L44 19L52 12L62 26L52 33L48 41Q41.70 46.68 34 53L12 33ZM44 19L32 21L21 32Q24 39 35 30L48 41M13 33Q16.89 26.40 22 19M45 20Q48.66 25.53 53 32\" stroke-width=\"3.55\"/></g>"],"184":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M31 28v7\" stroke-width=\"5\"/><path d=\"M7 8h50q3 0 3 3v42q0 3 -3 3h-50q-3 0 -3 -3v-42q0 -3 3 -3ZM22 9V56M41 9V56M4 18H60M9 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1ZM28 24h8q1 0 1 1v13q0 1 -1 1h-8q-1 0 -1 -1v-13q0 -1 1 -1ZM46 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1Z\" stroke-width=\"1.6\"/><path d=\"M9 40h8M9 46h7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M7 8h50q3 0 3 3v42q0 3 -3 3h-50q-3 0 -3 -3v-42q0 -3 3 -3ZM22 9V56M41 9V56M4 18H60M9 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1ZM28 24h8q1 0 1 1v13q0 1 -1 1h-8q-1 0 -1 -1v-13q0 -1 1 -1ZM46 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M31 28v7\" stroke-width=\"5\"/><path d=\"M7 8h50q3 0 3 3v42q0 3 -3 3h-50q-3 0 -3 -3v-42q0 -3 3 -3ZM22 9V56M41 9V56M4 18H60M9 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1ZM28 24h8q1 0 1 1v13q0 1 -1 1h-8q-1 0 -1 -1v-13q0 -1 1 -1ZM46 24h8q1 0 1 1v7q0 1 -1 1h-8q-1 0 -1 -1v-7q0 -1 1 -1Z\" stroke-width=\"3.55\"/></g>"],"185":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M17 30h6\" stroke-width=\"5\"/><path d=\"M4 14Q28.33 11.44 57 10L61 48Q36.11 49.80 7 53ZM12 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM34 24l17 -1M35 31l11 -1\" stroke-width=\"1.6\"/><path d=\"M13 44l39 -3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 14Q28.33 11.44 57 10L61 48Q36.11 49.80 7 53ZM12 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM34 24l17 -1M35 31l11 -1\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M17 30h6\" stroke-width=\"5\"/><path d=\"M4 14Q28.33 11.44 57 10L61 48Q36.11 49.80 7 53ZM12 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM34 24l17 -1M35 31l11 -1\" stroke-width=\"3.55\"/></g>"],"186":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M33 37h6\" stroke-width=\"5\"/><path d=\"M4 57V26L20 15V27L36 15V27L44 22Q44.25 14.63 45 6H54L58 57ZM12 57V42H24V57M33 37h6M46 37h6\" stroke-width=\"1.6\"/><path d=\"M33 45h6M46 45h6M46 13h8\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M4 57V26L20 15V27L36 15V27L44 22Q44.25 14.63 45 6H54L58 57ZM12 57V42H24V57M33 37h6M46 37h6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M33 37h6\" stroke-width=\"5\"/><path d=\"M4 57V26L20 15V27L36 15V27L44 22Q44.25 14.63 45 6H54L58 57ZM12 57V42H24V57M33 37h6M46 37h6\" stroke-width=\"3.55\"/></g>"],"187":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M9 47h46\" stroke-width=\"5\"/><path d=\"M7 43Q6 13 25 14L26 8H38L39 14Q57 15 57 43M25 14Q26.37 23.66 28 35M39 14Q38.01 23.72 36 35M6 43h52q4 0 4 4v1q0 4 -4 4h-52q-4 0 -4 -4v-1q0 -4 4 -4Z\" stroke-width=\"1.6\"/><path d=\"M13 37q0 -12 8 -16\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M7 43Q6 13 25 14L26 8H38L39 14Q57 15 57 43M25 14Q26.37 23.66 28 35M39 14Q38.01 23.72 36 35M6 43h52q4 0 4 4v1q0 4 -4 4h-52q-4 0 -4 -4v-1q0 -4 4 -4Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M9 47h46\" stroke-width=\"5\"/><path d=\"M7 43Q6 13 25 14L26 8H38L39 14Q57 15 57 43M25 14Q26.37 23.66 28 35M39 14Q38.01 23.72 36 35M6 43h52q4 0 4 4v1q0 4 -4 4h-52q-4 0 -4 -4v-1q0 -4 4 -4Z\" stroke-width=\"3.55\"/></g>"],"188":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M36 23v5\" stroke-width=\"5\"/><path d=\"M6 5H14L21 48H59M20 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM47 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM22 42V21H53V42ZM34 21V30H41V21\" stroke-width=\"1.6\"/><path d=\"M26 38h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M6 5H14L21 48H59M20 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM47 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM22 42V21H53V42ZM34 21V30H41V21\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M36 23v5\" stroke-width=\"5\"/><path d=\"M6 5H14L21 48H59M20 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM47 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM22 42V21H53V42ZM34 21V30H41V21\" stroke-width=\"3.55\"/></g>"],"189":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 12l26 13\" stroke-width=\"5\"/><path d=\"M6 17Q18.33 10.83 33 4L58 17V46L31 60Q19.73 53.14 6 46ZM6 17Q17.29 23.39 31 30L58 17M31 30V60M18 11Q30.59 16.63 45 24V35\" stroke-width=\"1.6\"/><path d=\"M12 36l11 6M12 41l7 4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 17Q18.33 10.83 33 4L58 17V46L31 60Q19.73 53.14 6 46ZM6 17Q17.29 23.39 31 30L58 17M31 30V60M18 11Q30.59 16.63 45 24V35\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 12l26 13\" stroke-width=\"5\"/><path d=\"M6 17Q18.33 10.83 33 4L58 17V46L31 60Q19.73 53.14 6 46ZM6 17Q17.29 23.39 31 30L58 17M31 30V60M18 11Q30.59 16.63 45 24V35\" stroke-width=\"3.55\"/></g>"],"190":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M43 20h11\" stroke-width=\"5\"/><path d=\"M32 5A27 27 0 1 0 59 32H32ZM39 4Q58 6 60 25H39ZM14 36l7 8 7 -10\" stroke-width=\"1.6\"/><path d=\"M19 17l6 -4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M32 5A27 27 0 1 0 59 32H32ZM39 4Q58 6 60 25H39ZM14 36l7 8 7 -10\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M43 20h11\" stroke-width=\"5\"/><path d=\"M32 5A27 27 0 1 0 59 32H32ZM39 4Q58 6 60 25H39ZM14 36l7 8 7 -10\" stroke-width=\"3.55\"/></g>"],"191":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 16h23\" stroke-width=\"5\"/><path d=\"M9 6h29q6 0 6 6v15q0 6 -6 6h-29q-6 0 -6 -6v-15q0 -6 6 -6ZM12 33L10 42L23 33M44 24H60V49H52L55 59Q48.73 54.16 41 49H25V34\" stroke-width=\"1.6\"/><path d=\"M12 16h23M12 23h14M34 41h17\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M9 6h29q6 0 6 6v15q0 6 -6 6h-29q-6 0 -6 -6v-15q0 -6 6 -6ZM12 33L10 42L23 33M44 24H60V49H52L55 59Q48.73 54.16 41 49H25V34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M12 16h23\" stroke-width=\"5\"/><path d=\"M9 6h29q6 0 6 6v15q0 6 -6 6h-29q-6 0 -6 -6v-15q0 -6 6 -6ZM12 33L10 42L23 33M44 24H60V49H52L55 59Q48.73 54.16 41 49H25V34\" stroke-width=\"3.55\"/></g>"],"192":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 17h27\" stroke-width=\"5\"/><path d=\"M4 9H50V50Q53 61 60 51V20H50M55 56H11Q4 56 4 50ZM12 26h14q1 0 1 1v13q0 1 -1 1h-14q-1 0 -1 -1v-13q0 -1 1 -1ZM12 17h30\" stroke-width=\"1.6\"/><path d=\"M33 28h10M33 34h9M33 40h11M11 48h31\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 9H50V50Q53 61 60 51V20H50M55 56H11Q4 56 4 50ZM12 26h14q1 0 1 1v13q0 1 -1 1h-14q-1 0 -1 -1v-13q0 -1 1 -1ZM12 17h30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 17h27\" stroke-width=\"5\"/><path d=\"M4 9H50V50Q53 61 60 51V20H50M55 56H11Q4 56 4 50ZM12 26h14q1 0 1 1v13q0 1 -1 1h-14q-1 0 -1 -1v-13q0 -1 1 -1ZM12 17h30\" stroke-width=\"3.55\"/></g>"],"193":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 11h14\" stroke-width=\"5\"/><path d=\"M18 5h28q8 0 8 8v33q0 8 -8 8h-28q-8 0 -8 -8v-33q0 -8 8 -8ZM18 16h28q3 0 3 3v15q0 3 -3 3h-28q-3 0 -3 -3v-15q0 -3 3 -3ZM32 16V37M16 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM42 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM15 54v6h7v-6M42 54v6h7v-6\" stroke-width=\"1.6\"/><path d=\"M25 11h14M27 46h10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M18 5h28q8 0 8 8v33q0 8 -8 8h-28q-8 0 -8 -8v-33q0 -8 8 -8ZM18 16h28q3 0 3 3v15q0 3 -3 3h-28q-3 0 -3 -3v-15q0 -3 3 -3ZM32 16V37M16 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM42 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM15 54v6h7v-6M42 54v6h7v-6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 11h14\" stroke-width=\"5\"/><path d=\"M18 5h28q8 0 8 8v33q0 8 -8 8h-28q-8 0 -8 -8v-33q0 -8 8 -8ZM18 16h28q3 0 3 3v15q0 3 -3 3h-28q-3 0 -3 -3v-15q0 -3 3 -3ZM32 16V37M16 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM42 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM15 54v6h7v-6M42 54v6h7v-6\" stroke-width=\"3.55\"/></g>"],"194":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M25 23h17\" stroke-width=\"5\"/><path d=\"M2 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM38 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM14 43Q18.36 33.23 24 22L33 43H14M33 43Q38.65 33.88 45 23H24M50 43Q47.37 28.61 43 12H53M24 22L20 16H15H27\" stroke-width=\"1.6\"/><path d=\"M30 43a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM33 46l4 6h5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M2 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM38 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM14 43Q18.36 33.23 24 22L33 43H14M33 43Q38.65 33.88 45 23H24M50 43Q47.37 28.61 43 12H53M24 22L20 16H15H27\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M25 23h17\" stroke-width=\"5\"/><path d=\"M2 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM38 43a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM14 43Q18.36 33.23 24 22L33 43H14M33 43Q38.65 33.88 45 23H24M50 43Q47.37 28.61 43 12H53M24 22L20 16H15H27\" stroke-width=\"3.55\"/></g>"],"195":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M17 49h10\" stroke-width=\"5\"/><path d=\"M3 39Q15.78 35.40 31 32L61 39Q56.21 45.30 51 53H14ZM12 36V21H51V36M24 21V8H39V21M31 32V52\" stroke-width=\"1.6\"/><path d=\"M18 27h5M28 27h6M40 27h5M5 59q7 -5 13 0t13 0t14 0t13 0\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M3 39Q15.78 35.40 31 32L61 39Q56.21 45.30 51 53H14ZM12 36V21H51V36M24 21V8H39V21M31 32V52\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M17 49h10\" stroke-width=\"5\"/><path d=\"M3 39Q15.78 35.40 31 32L61 39Q56.21 45.30 51 53H14ZM12 36V21H51V36M24 21V8H39V21M31 32V52\" stroke-width=\"3.55\"/></g>"],"196":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M27 56h9\" stroke-width=\"5\"/><path d=\"M24 46C-30 -9 94 -9 40 46ZM29 46C3 -9 60 -9 35 46M24 46Q25.61 52.39 27 60H37L40 46M26 52H38\" stroke-width=\"1.6\"/><path d=\"M32 7v34\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M24 46C-30 -9 94 -9 40 46ZM29 46C3 -9 60 -9 35 46M24 46Q25.61 52.39 27 60H37L40 46M26 52H38\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M27 56h9\" stroke-width=\"5\"/><path d=\"M24 46C-30 -9 94 -9 40 46ZM29 46C3 -9 60 -9 35 46M24 46Q25.61 52.39 27 60H37L40 46M26 52H38\" stroke-width=\"3.55\"/></g>"],"197":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M27 49h16\" stroke-width=\"5\"/><path d=\"M15 4h35q4 0 4 4v48q0 4 -4 4h-35q-4 0 -4 -4v-48q0 -4 4 -4ZM17 4V60M22 30a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM29 30a6 13 0 1 0 12 0a6 13 0 1 0 -12 0ZM22 30H48M27 49h16\" stroke-width=\"1.6\"/><path d=\"M24 24h22M24 36h22\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M15 4h35q4 0 4 4v48q0 4 -4 4h-35q-4 0 -4 -4v-48q0 -4 4 -4ZM17 4V60M22 30a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM29 30a6 13 0 1 0 12 0a6 13 0 1 0 -12 0ZM22 30H48M27 49h16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M27 49h16\" stroke-width=\"5\"/><path d=\"M15 4h35q4 0 4 4v48q0 4 -4 4h-35q-4 0 -4 -4v-48q0 -4 4 -4ZM17 4V60M22 30a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM29 30a6 13 0 1 0 12 0a6 13 0 1 0 -12 0ZM22 30H48M27 49h16\" stroke-width=\"3.55\"/></g>"],"198":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M41 18l13 24\" stroke-width=\"5\"/><path d=\"M2 54Q12.06 35.57 24 14L48 54ZM24 14Q33.69 12.81 45 11L62 48Q55.54 50.71 48 54M13 54Q17.61 42.76 24 30L35 54M20 7l4 7 5 -9\" stroke-width=\"1.6\"/><path d=\"M35 24l13 22\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M2 54Q12.06 35.57 24 14L48 54ZM24 14Q33.69 12.81 45 11L62 48Q55.54 50.71 48 54M13 54Q17.61 42.76 24 30L35 54M20 7l4 7 5 -9\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M41 18l13 24\" stroke-width=\"5\"/><path d=\"M2 54Q12.06 35.57 24 14L48 54ZM24 14Q33.69 12.81 45 11L62 48Q55.54 50.71 48 54M13 54Q17.61 42.76 24 30L35 54M20 7l4 7 5 -9\" stroke-width=\"3.55\"/></g>"],"199":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M23 39l18 -5\" stroke-width=\"5\"/><path d=\"M16 57Q19.59 42.36 23 25H41L48 57ZM18 25H46V15L32 4Q25.39 8.84 18 15ZM18 15H46M21 35Q30.55 31.87 42 29M19 47Q31.02 44.01 45 40M27 57V49H36V57\" stroke-width=\"1.6\"/><path d=\"M28 16v8M36 16v8M4 12l10 5M50 17l10 -5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M16 57Q19.59 42.36 23 25H41L48 57ZM18 25H46V15L32 4Q25.39 8.84 18 15ZM18 15H46M21 35Q30.55 31.87 42 29M19 47Q31.02 44.01 45 40M27 57V49H36V57\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M23 39l18 -5\" stroke-width=\"5\"/><path d=\"M16 57Q19.59 42.36 23 25H41L48 57ZM18 25H46V15L32 4Q25.39 8.84 18 15ZM18 15H46M21 35Q30.55 31.87 42 29M19 47Q31.02 44.01 45 40M27 57V49H36V57\" stroke-width=\"3.55\"/></g>"],"200":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M16 10l9 7\" stroke-width=\"5\"/><path d=\"M2 42Q30 53 62 36Q50 60 14 56ZM11 9L18 4L30 16L25 21ZM28 19Q37.77 30.87 49 45L58 49L53 58L46 48Z\" stroke-width=\"1.6\"/><path d=\"M7 60h20M34 60h14\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M2 42Q30 53 62 36Q50 60 14 56ZM11 9L18 4L30 16L25 21ZM28 19Q37.77 30.87 49 45L58 49L53 58L46 48Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M16 10l9 7\" stroke-width=\"5\"/><path d=\"M2 42Q30 53 62 36Q50 60 14 56ZM11 9L18 4L30 16L25 21ZM28 19Q37.77 30.87 49 45L58 49L53 58L46 48Z\" stroke-width=\"3.55\"/></g>"],"201":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M16 51h30\" stroke-width=\"5\"/><path d=\"M2 18Q29.62 11.64 62 4M31 12V23M16 23h32q9 0 9 9v16q0 9 -9 9h-32q-9 0 -9 -9v-16q0 -9 9 -9ZM8 44H56M23 23V44M41 23V44\" stroke-width=\"1.6\"/><path d=\"M26 10a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM16 51h30\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M2 18Q29.62 11.64 62 4M31 12V23M16 23h32q9 0 9 9v16q0 9 -9 9h-32q-9 0 -9 -9v-16q0 -9 9 -9ZM8 44H56M23 23V44M41 23V44\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M16 51h30\" stroke-width=\"5\"/><path d=\"M2 18Q29.62 11.64 62 4M31 12V23M16 23h32q9 0 9 9v16q0 9 -9 9h-32q-9 0 -9 -9v-16q0 -9 9 -9ZM8 44H56M23 23V44M41 23V44\" stroke-width=\"3.55\"/></g>"],"202":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BCEBE9\" d=\"M29 50h6\" stroke-width=\"5\"/><path d=\"M25 3h14q6 0 6 6v45q0 6 -6 6h-14q-6 0 -6 -6v-45q0 -6 6 -6ZM25 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM19 10H9L19 23M45 10H55L45 23M19 29H9L19 42M45 29H55L45 42\" stroke-width=\"1.6\"/><path d=\"M24 6h3M39 56h2\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M25 3h14q6 0 6 6v45q0 6 -6 6h-14q-6 0 -6 -6v-45q0 -6 6 -6ZM25 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM19 10H9L19 23M45 10H55L45 23M19 29H9L19 42M45 29H55L45 42\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BCEBE9\" d=\"M29 50h6\" stroke-width=\"5\"/><path d=\"M25 3h14q6 0 6 6v45q0 6 -6 6h-14q-6 0 -6 -6v-45q0 -6 6 -6ZM25 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM25 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM19 10H9L19 23M45 10H55L45 23M19 29H9L19 42M45 29H55L45 42\" stroke-width=\"3.55\"/></g>"],"203":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M15 45h6\" stroke-width=\"5\"/><path d=\"M13 29h12q8 0 8 8v13q0 8 -8 8h-12q-8 0 -8 -8v-13q0 -8 8 -8ZM17 29Q28.47 16.55 43 3L54 14L47 21L42 17L37 22L41 27L32 36M13 45a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"1.6\"/><path d=\"M25 28l19 -19\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M13 29h12q8 0 8 8v13q0 8 -8 8h-12q-8 0 -8 -8v-13q0 -8 8 -8ZM17 29Q28.47 16.55 43 3L54 14L47 21L42 17L37 22L41 27L32 36M13 45a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M15 45h6\" stroke-width=\"5\"/><path d=\"M13 29h12q8 0 8 8v13q0 8 -8 8h-12q-8 0 -8 -8v-13q0 -8 8 -8ZM17 29Q28.47 16.55 43 3L54 14L47 21L42 17L37 22L41 27L32 36M13 45a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" stroke-width=\"3.55\"/></g>"],"204":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M18 18h24\" stroke-width=\"5\"/><path d=\"M30 4V10M30 27V33M30 49V61M8 10H49L59 19L49 27H8ZM55 33H14L4 41L14 49H55Z\" stroke-width=\"1.6\"/><path d=\"M18 18h24M23 41h20\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M30 4V10M30 27V33M30 49V61M8 10H49L59 19L49 27H8ZM55 33H14L4 41L14 49H55Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M18 18h24\" stroke-width=\"5\"/><path d=\"M30 4V10M30 27V33M30 49V61M8 10H49L59 19L49 27H8ZM55 33H14L4 41L14 49H55Z\" stroke-width=\"3.55\"/></g>"],"205":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M15 23q7 -13 21 -11\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M22 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM5 29Q12 40 17 32M40 32Q51 23 57 34\" stroke-width=\"1.6\"/><path d=\"M19 14l4 3M34 12l-2 5M44 18l6 3M17 43l5 -2M30 49l5 4M46 42l-2 5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M22 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM5 29Q12 40 17 32M40 32Q51 23 57 34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M15 23q7 -13 21 -11\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M22 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM5 29Q12 40 17 32M40 32Q51 23 57 34\" stroke-width=\"3.55\"/></g>"],"206":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M26 9q19 5 28 23\" stroke-width=\"5\"/><path d=\"M6 57Q12.89 32.78 23 5Q51 9 60 34ZM20 14Q41 16 51 38M23 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM33 36a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM16 42a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.6\"/><path d=\"M26 9q18 4 25 15\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 57Q12.89 32.78 23 5Q51 9 60 34ZM20 14Q41 16 51 38M23 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM33 36a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM16 42a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M26 9q19 5 28 23\" stroke-width=\"5\"/><path d=\"M6 57Q12.89 32.78 23 5Q51 9 60 34ZM20 14Q41 16 51 38M23 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM33 36a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM16 42a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"3.55\"/></g>"],"207":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 30h11\" stroke-width=\"5\"/><path d=\"M6 27Q9 5 32 7Q57 6 58 27ZM6 41Q3 57 18 57H48Q60 56 58 41ZM7 32h50q4 0 4 4v1q0 4 -4 4h-50q-4 0 -4 -4v-1q0 -4 4 -4ZM16 27Q21.32 32.28 28 38L41 27\" stroke-width=\"1.6\"/><path d=\"M20 17l4 -2M30 21l4 -2M40 14l3 2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M6 27Q9 5 32 7Q57 6 58 27ZM6 41Q3 57 18 57H48Q60 56 58 41ZM7 32h50q4 0 4 4v1q0 4 -4 4h-50q-4 0 -4 -4v-1q0 -4 4 -4ZM16 27Q21.32 32.28 28 38L41 27\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 30h11\" stroke-width=\"5\"/><path d=\"M6 27Q9 5 32 7Q57 6 58 27ZM6 41Q3 57 18 57H48Q60 56 58 41ZM7 32h50q4 0 4 4v1q0 4 -4 4h-50q-4 0 -4 -4v-1q0 -4 4 -4ZM16 27Q21.32 32.28 28 38L41 27\" stroke-width=\"3.55\"/></g>"],"208":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M26 37v8\" stroke-width=\"5\"/><path d=\"M13 21Q17.41 15.77 23 10V3H47V10L54 22V58H13ZM13 21H39L47 10M39 21V58M23 10H47\" stroke-width=\"1.6\"/><path d=\"M26 30q-15 19 0 19q14 0 0 -19\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M13 21Q17.41 15.77 23 10V3H47V10L54 22V58H13ZM13 21H39L47 10M39 21V58M23 10H47\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M26 37v8\" stroke-width=\"5\"/><path d=\"M13 21Q17.41 15.77 23 10V3H47V10L54 22V58H13ZM13 21H39L47 10M39 21V58M23 10H47\" stroke-width=\"3.55\"/></g>"],"209":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M20 25h24\" stroke-width=\"5\"/><path d=\"M15 5H49Q59 40 32 40Q6 40 15 5M32 40V57M19 58H45M13 20Q22 16 32 20T51 20\" stroke-width=\"1.6\"/><path d=\"M19 25q1 8 9 10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M15 5H49Q59 40 32 40Q6 40 15 5M32 40V57M19 58H45M13 20Q22 16 32 20T51 20\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M20 25h24\" stroke-width=\"5\"/><path d=\"M15 5H49Q59 40 32 40Q6 40 15 5M32 40V57M19 58H45M13 20Q22 16 32 20T51 20\" stroke-width=\"3.55\"/></g>"],"210":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M19 15q6 -9 17 -6\" stroke-width=\"5\"/><path d=\"M15 30Q22.27 44.56 32 61L49 30M15 30Q3 30 12 18C12 -2 52 -2 52 18Q62 32 47 30Q37 38 31 29Q21 37 15 30\" stroke-width=\"1.6\"/><path d=\"M23 36l12 15M41 37l-12 12M19 15l6 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M15 30Q22.27 44.56 32 61L49 30M15 30Q3 30 12 18C12 -2 52 -2 52 18Q62 32 47 30Q37 38 31 29Q21 37 15 30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M19 15q6 -9 17 -6\" stroke-width=\"5\"/><path d=\"M15 30Q22.27 44.56 32 61L49 30M15 30Q3 30 12 18C12 -2 52 -2 52 18Q62 32 47 30Q37 38 31 29Q21 37 15 30\" stroke-width=\"3.55\"/></g>"],"211":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M12 49h40\" stroke-width=\"5\"/><path d=\"M6 29Q30 14 58 29V55H6ZM6 37Q13 48 21 37T37 37T52 37L58 40M29 22V12H35V22M32 11Q24 8 32 1Q41 11 32 11\" stroke-width=\"1.6\"/><path d=\"M12 49h40\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 29Q30 14 58 29V55H6ZM6 37Q13 48 21 37T37 37T52 37L58 40M29 22V12H35V22M32 11Q24 8 32 1Q41 11 32 11\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M12 49h40\" stroke-width=\"5\"/><path d=\"M6 29Q30 14 58 29V55H6ZM6 37Q13 48 21 37T37 37T52 37L58 40M29 22V12H35V22M32 11Q24 8 32 1Q41 11 32 11\" stroke-width=\"3.55\"/></g>"],"212":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 31v22\" stroke-width=\"5\"/><path d=\"M10 26Q13.21 40.64 16 58H48L54 26ZM11 26Q2 12 17 15Q19 2 31 10Q45 -1 47 14Q61 12 53 26M21 26Q21.86 40.77 24 58M43 26Q42.23 40.78 40 58\" stroke-width=\"1.6\"/><path d=\"M23 21q1 -8 8 -3M37 20q4 -6 9 0\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M10 26Q13.21 40.64 16 58H48L54 26ZM11 26Q2 12 17 15Q19 2 31 10Q45 -1 47 14Q61 12 53 26M21 26Q21.86 40.77 24 58M43 26Q42.23 40.78 40 58\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 31v22\" stroke-width=\"5\"/><path d=\"M10 26Q13.21 40.64 16 58H48L54 26ZM11 26Q2 12 17 15Q19 2 31 10Q45 -1 47 14Q61 12 53 26M21 26Q21.86 40.77 24 58M43 26Q42.23 40.78 40 58\" stroke-width=\"3.55\"/></g>"],"213":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M33 12l5 4\" stroke-width=\"5\"/><path d=\"M5 44Q19.51 26.13 35 4L60 21Q45.82 39.12 30 61ZM13 33Q24.29 40.69 38 49M21 23Q32.80 29.89 46 39M28 13Q39.82 20.35 53 30M17 52Q30.82 33.26 48 12\" stroke-width=\"1.6\"/><path d=\"M10 43l6 4M24 52l5 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M5 44Q19.51 26.13 35 4L60 21Q45.82 39.12 30 61ZM13 33Q24.29 40.69 38 49M21 23Q32.80 29.89 46 39M28 13Q39.82 20.35 53 30M17 52Q30.82 33.26 48 12\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M33 12l5 4\" stroke-width=\"5\"/><path d=\"M5 44Q19.51 26.13 35 4L60 21Q45.82 39.12 30 61ZM13 33Q24.29 40.69 38 49M21 23Q32.80 29.89 46 39M28 13Q39.82 20.35 53 30M17 52Q30.82 33.26 48 12\" stroke-width=\"3.55\"/></g>"],"214":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 24h16\" stroke-width=\"5\"/><path d=\"M11 39a20 16 0 1 0 40 0a20 16 0 1 0 -40 0ZM15 29Q9.36 25.51 3 21L11 44L14 47M48 29C65 16 66 48 49 46M16 28Q31 5 46 28ZM27 13a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M17 39q0 8 9 10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M11 39a20 16 0 1 0 40 0a20 16 0 1 0 -40 0ZM15 29Q9.36 25.51 3 21L11 44L14 47M48 29C65 16 66 48 49 46M16 28Q31 5 46 28ZM27 13a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 24h16\" stroke-width=\"5\"/><path d=\"M11 39a20 16 0 1 0 40 0a20 16 0 1 0 -40 0ZM15 29Q9.36 25.51 3 21L11 44L14 47M48 29C65 16 66 48 49 46M16 28Q31 5 46 28ZM27 13a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>"],"215":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M16 43h32\" stroke-width=\"5\"/><path d=\"M3 32H61Q55 57 32 57Q9 56 3 32M21 56v4h22v-4M28 25Q40.68 15.08 56 4M30 29Q43.50 20.65 60 12M13 26q5 -7 12 0\" stroke-width=\"1.6\"/><path d=\"M10 38h44M15 18q-6 -5 0 -11M23 17q-6 -5 0 -11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M3 32H61Q55 57 32 57Q9 56 3 32M21 56v4h22v-4M28 25Q40.68 15.08 56 4M30 29Q43.50 20.65 60 12M13 26q5 -7 12 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M16 43h32\" stroke-width=\"5\"/><path d=\"M3 32H61Q55 57 32 57Q9 56 3 32M21 56v4h22v-4M28 25Q40.68 15.08 56 4M30 29Q43.50 20.65 60 12M13 26q5 -7 12 0\" stroke-width=\"3.55\"/></g>"],"216":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 36q8 6 15 -3\" stroke-width=\"5\"/><path d=\"M7 28C19 19 11 2 31 5Q48 4 49 19C77 37 48 64 35 55C8 64 -4 42 7 28ZM19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z\" stroke-width=\"1.6\"/><path d=\"M24 31q0 -6 7 -7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M7 28C19 19 11 2 31 5Q48 4 49 19C77 37 48 64 35 55C8 64 -4 42 7 28ZM19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 36q8 6 15 -3\" stroke-width=\"5\"/><path d=\"M7 28C19 19 11 2 31 5Q48 4 49 19C77 37 48 64 35 55C8 64 -4 42 7 28ZM19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z\" stroke-width=\"3.55\"/></g>"],"217":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M17 37q2 12 9 13\" stroke-width=\"5\"/><path d=\"M31 19C-10 -3 8 72 32 56C55 71 75 0 31 19Q33 9 25 4M32 15Q36 1 51 4Q48 16 32 15\" stroke-width=\"1.6\"/><path d=\"M15 33q-1 -9 7 -10\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M31 19C-10 -3 8 72 32 56C55 71 75 0 31 19Q33 9 25 4M32 15Q36 1 51 4Q48 16 32 15\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M17 37q2 12 9 13\" stroke-width=\"5\"/><path d=\"M31 19C-10 -3 8 72 32 56C55 71 75 0 31 19Q33 9 25 4M32 15Q36 1 51 4Q48 16 32 15\" stroke-width=\"3.55\"/></g>"],"218":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 48q24 4 33 -16\" stroke-width=\"5\"/><path d=\"M6 44Q39 48 46 11L45 4L54 6L52 13Q65 45 28 55Q10 59 6 44ZM11 49Q43 54 52 21\" stroke-width=\"1.6\"/><path d=\"M5 43l-2 4M45 17l5 -2\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M6 44Q39 48 46 11L45 4L54 6L52 13Q65 45 28 55Q10 59 6 44ZM11 49Q43 54 52 21\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M13 48q24 4 33 -16\" stroke-width=\"5\"/><path d=\"M6 44Q39 48 46 11L45 4L54 6L52 13Q65 45 28 55Q10 59 6 44ZM11 49Q43 54 52 21\" stroke-width=\"3.55\"/></g>"],"219":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M17 30l30 -12\" stroke-width=\"5\"/><path d=\"M3 32Q28.00 21.13 58 10Q71 47 37 55Q12 60 3 32ZM9 30Q20 54 41 46Q58 38 52 13\" stroke-width=\"1.6\"/><path d=\"M22 32l2 3M34 28l2 4M44 23v4M33 40v2\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M3 32Q28.00 21.13 58 10Q71 47 37 55Q12 60 3 32ZM9 30Q20 54 41 46Q58 38 52 13\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M17 30l30 -12\" stroke-width=\"5\"/><path d=\"M3 32Q28.00 21.13 58 10Q71 47 37 55Q12 60 3 32ZM9 30Q20 54 41 46Q58 38 52 13\" stroke-width=\"3.55\"/></g>"],"220":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M41 50q8 5 13 -3\" stroke-width=\"5\"/><path d=\"M4 42a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 44a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM17 29Q34 13 37 4Q36 21 47 31M35 9Q21 2 9 14Q23 23 35 9\" stroke-width=\"1.6\"/><path d=\"M9 41q0 -6 6 -6M39 43q0 -6 6 -6\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 42a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 44a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM17 29Q34 13 37 4Q36 21 47 31M35 9Q21 2 9 14Q23 23 35 9\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M41 50q8 5 13 -3\" stroke-width=\"5\"/><path d=\"M4 42a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 44a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM17 29Q34 13 37 4Q36 21 47 31M35 9Q21 2 9 14Q23 23 35 9\" stroke-width=\"3.55\"/></g>"],"221":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M21 38l10 14\" stroke-width=\"5\"/><path d=\"M31 59C-20 18 18 9 31 16C52 8 78 26 31 59ZM31 15Q24.90 11.04 18 6L28 8L32 2L36 9Q41.91 6.94 49 5L39 15L45 22L31 18Q25.59 20.99 19 24L23 15\" stroke-width=\"1.6\"/><path d=\"M15 29l2 3M26 27l1 4M38 25v4M47 30l-2 3M24 40l2 3M36 39l-2 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M31 59C-20 18 18 9 31 16C52 8 78 26 31 59ZM31 15Q24.90 11.04 18 6L28 8L32 2L36 9Q41.91 6.94 49 5L39 15L45 22L31 18Q25.59 20.99 19 24L23 15\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M21 38l10 14\" stroke-width=\"5\"/><path d=\"M31 59C-20 18 18 9 31 16C52 8 78 26 31 59ZM31 15Q24.90 11.04 18 6L28 8L32 2L36 9Q41.91 6.94 49 5L39 15L45 22L31 18Q25.59 20.99 19 24L23 15\" stroke-width=\"3.55\"/></g>"],"222":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M13 51l17 -26\" stroke-width=\"5\"/><path d=\"M5 59Q21 2 40 23Q62 42 5 59ZM36 19Q33 -2 42 5L44 17Q57 -3 57 9L48 20Q70 19 57 27L45 28\" stroke-width=\"1.6\"/><path d=\"M18 32l8 6M28 49l-5 -5\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M5 59Q21 2 40 23Q62 42 5 59ZM36 19Q33 -2 42 5L44 17Q57 -3 57 9L48 20Q70 19 57 27L45 28\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M13 51l17 -26\" stroke-width=\"5\"/><path d=\"M5 59Q21 2 40 23Q62 42 5 59ZM36 19Q33 -2 42 5L44 17Q57 -3 57 9L48 20Q70 19 57 27L45 28\" stroke-width=\"3.55\"/></g>"],"223":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M31 31v22\" stroke-width=\"5\"/><path d=\"M24 58V42Q5 43 5 23Q9 14 15 23Q14 32 24 32V13Q32 -4 40 13V37Q50 38 50 24Q56 14 60 24Q60 48 40 47V58ZM17 59h30\" stroke-width=\"1.6\"/><path d=\"M30 16v9M35 30v9M29 45v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M24 58V42Q5 43 5 23Q9 14 15 23Q14 32 24 32V13Q32 -4 40 13V37Q50 38 50 24Q56 14 60 24Q60 48 40 47V58ZM17 59h30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M31 31v22\" stroke-width=\"5\"/><path d=\"M24 58V42Q5 43 5 23Q9 14 15 23Q14 32 24 32V13Q32 -4 40 13V37Q50 38 50 24Q56 14 60 24Q60 48 40 47V58ZM17 59h30\" stroke-width=\"3.55\"/></g>"],"224":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M45 15q0 12 -13 14\" stroke-width=\"5\"/><path d=\"M32 60V33Q10 31 16 5L26 14L32 4L39 14L49 6Q53 32 32 33M32 55Q14 55 7 36Q26 36 32 55Q35 37 56 34Q51 53 32 55\" stroke-width=\"1.6\"/><path d=\"M19 11q6 15 13 20\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M32 60V33Q10 31 16 5L26 14L32 4L39 14L49 6Q53 32 32 33M32 55Q14 55 7 36Q26 36 32 55Q35 37 56 34Q51 53 32 55\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M45 15q0 12 -13 14\" stroke-width=\"5\"/><path d=\"M32 60V33Q10 31 16 5L26 14L32 4L39 14L49 6Q53 32 32 33M32 55Q14 55 7 36Q26 36 32 55Q35 37 56 34Q51 53 32 55\" stroke-width=\"3.55\"/></g>"],"225":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 29h42\" stroke-width=\"5\"/><path d=\"M3 32Q12 -10 43 9Q56 16 61 32Q26 40 3 32ZM24 35Q25 43 18 54Q32 64 46 54Q39 44 40 35\" stroke-width=\"1.6\"/><path d=\"M18 20a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM36 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM42 26a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM27 43l-3 9\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M3 32Q12 -10 43 9Q56 16 61 32Q26 40 3 32ZM24 35Q25 43 18 54Q32 64 46 54Q39 44 40 35\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 29h42\" stroke-width=\"5\"/><path d=\"M3 32Q12 -10 43 9Q56 16 61 32Q26 40 3 32ZM24 35Q25 43 18 54Q32 64 46 54Q39 44 40 35\" stroke-width=\"3.55\"/></g>"],"226":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BCEBE9\" d=\"M38 17q13 -2 19 7\" stroke-width=\"5\"/><path d=\"M18 57Q34 39 31 21Q43 42 30 57M31 21Q14 14 3 31Q1 9 26 14Q12 3 9 6Q26 -1 32 13Q47 -2 56 9Q40 11 37 16Q59 10 61 31Q49 18 31 21ZM7 58Q26 54 52 59\" stroke-width=\"1.6\"/><path d=\"M30 32l7 3M27 43l8 3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M18 57Q34 39 31 21Q43 42 30 57M31 21Q14 14 3 31Q1 9 26 14Q12 3 9 6Q26 -1 32 13Q47 -2 56 9Q40 11 37 16Q59 10 61 31Q49 18 31 21ZM7 58Q26 54 52 59\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#BCEBE9\" d=\"M38 17q13 -2 19 7\" stroke-width=\"5\"/><path d=\"M18 57Q34 39 31 21Q43 42 30 57M31 21Q14 14 3 31Q1 9 26 14Q12 3 9 6Q26 -1 32 13Q47 -2 56 9Q40 11 37 16Q59 10 61 31Q49 18 31 21ZM7 58Q26 54 52 59\" stroke-width=\"3.55\"/></g>"],"227":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M32 15v29\" stroke-width=\"5\"/><path d=\"M32 61V27M32 50Q23.31 51.70 13 53L16 45Q9.87 39.17 3 32L12 31L10 20L23 27Q21.88 19.59 20 11L27 15Q29.50 9.56 32 3L38 15L45 11L42 27Q47.45 23.67 54 20L52 31L61 32L48 45L51 53Z\" stroke-width=\"1.6\"/><path d=\"M19 34l13 11 13 -11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M32 61V27M32 50Q23.31 51.70 13 53L16 45Q9.87 39.17 3 32L12 31L10 20L23 27Q21.88 19.59 20 11L27 15Q29.50 9.56 32 3L38 15L45 11L42 27Q47.45 23.67 54 20L52 31L61 32L48 45L51 53Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M32 15v29\" stroke-width=\"5\"/><path d=\"M32 61V27M32 50Q23.31 51.70 13 53L16 45Q9.87 39.17 3 32L12 31L10 20L23 27Q21.88 19.59 20 11L27 15Q29.50 9.56 32 3L38 15L45 11L42 27Q47.45 23.67 54 20L52 31L61 32L48 45L51 53Z\" stroke-width=\"3.55\"/></g>"],"228":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M14 29h36\" stroke-width=\"5\"/><path d=\"M13 33H51L46 58H18ZM11 25h42q2 0 2 2v4q0 2 -2 2h-42q-2 0 -2 -2v-4q0 -2 2 -2ZM32 25Q25 3 6 6Q11 23 32 25Q35 4 57 5Q55 23 32 25\" stroke-width=\"1.6\"/><path d=\"M24 39l2 13\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M13 33H51L46 58H18ZM11 25h42q2 0 2 2v4q0 2 -2 2h-42q-2 0 -2 -2v-4q0 -2 2 -2ZM32 25Q25 3 6 6Q11 23 32 25Q35 4 57 5Q55 23 32 25\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M14 29h36\" stroke-width=\"5\"/><path d=\"M13 33H51L46 58H18ZM11 25h42q2 0 2 2v4q0 2 -2 2h-42q-2 0 -2 -2v-4q0 -2 2 -2ZM32 25Q25 3 6 6Q11 23 32 25Q35 4 57 5Q55 23 32 25\" stroke-width=\"3.55\"/></g>"],"229":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 13l6 6\" stroke-width=\"5\"/><path d=\"M8 26Q7.81 16.33 7 5L23 15Q34 11 42 15L57 5Q56.43 14.69 55 26Q66 56 32 57Q-1 56 8 26ZM20 31v4M44 31v4M28 38h8l-4 4ZM24 44q4 6 8 -2q4 8 9 2\" stroke-width=\"1.6\"/><path d=\"M14 39L2 36M14 43L2 46M50 39l12 -3M50 43l12 3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M8 26Q7.81 16.33 7 5L23 15Q34 11 42 15L57 5Q56.43 14.69 55 26Q66 56 32 57Q-1 56 8 26ZM20 31v4M44 31v4M28 38h8l-4 4ZM24 44q4 6 8 -2q4 8 9 2\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 13l6 6\" stroke-width=\"5\"/><path d=\"M8 26Q7.81 16.33 7 5L23 15Q34 11 42 15L57 5Q56.43 14.69 55 26Q66 56 32 57Q-1 56 8 26ZM20 31v4M44 31v4M28 38h8l-4 4ZM24 44q4 6 8 -2q4 8 9 2\" stroke-width=\"3.55\"/></g>"],"230":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M31 49h3\" stroke-width=\"5\"/><path d=\"M14 18Q32 -2 50 18L53 39Q52 56 32 56Q8 56 11 39ZM14 18Q1 13 3 38L11 39M50 18Q63 13 61 38L53 39M23 28v4M41 28v4M26 37H38Q32 48 26 37ZM25 44q7 5 14 0\" stroke-width=\"1.6\"/><path d=\"M28 47q4 12 8 0\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M14 18Q32 -2 50 18L53 39Q52 56 32 56Q8 56 11 39ZM14 18Q1 13 3 38L11 39M50 18Q63 13 61 38L53 39M23 28v4M41 28v4M26 37H38Q32 48 26 37ZM25 44q7 5 14 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M31 49h3\" stroke-width=\"5\"/><path d=\"M14 18Q32 -2 50 18L53 39Q52 56 32 56Q8 56 11 39ZM14 18Q1 13 3 38L11 39M50 18Q63 13 61 38L53 39M23 28v4M41 28v4M26 37H38Q32 48 26 37ZM25 44q7 5 14 0\" stroke-width=\"3.55\"/></g>"],"231":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M29 39h6\" stroke-width=\"5\"/><path d=\"M8 34a24 24 0 1 0 48 0a24 24 0 1 0 -48 0ZM10 24C-6 13 13 -4 21 12M43 12C51 -4 70 13 54 24M20 42a12 10 0 1 0 24 0a12 10 0 1 0 -24 0ZM22 27v4M42 27v4M28 38h8l-4 5Z\" stroke-width=\"1.6\"/><path d=\"M27 45q5 3 10 0\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M8 34a24 24 0 1 0 48 0a24 24 0 1 0 -48 0ZM10 24C-6 13 13 -4 21 12M43 12C51 -4 70 13 54 24M20 42a12 10 0 1 0 24 0a12 10 0 1 0 -24 0ZM22 27v4M42 27v4M28 38h8l-4 5Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#98DFED\" d=\"M29 39h6\" stroke-width=\"5\"/><path d=\"M8 34a24 24 0 1 0 48 0a24 24 0 1 0 -48 0ZM10 24C-6 13 13 -4 21 12M43 12C51 -4 70 13 54 24M20 42a12 10 0 1 0 24 0a12 10 0 1 0 -24 0ZM22 27v4M42 27v4M28 38h8l-4 5Z\" stroke-width=\"3.55\"/></g>"],"232":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M15 10l7 12\" stroke-width=\"5\"/><path d=\"M10 42a22 17 0 1 0 44 0a22 17 0 1 0 -44 0ZM18 29C-6 -1 26 -11 28 25M36 25C40 -12 69 -1 46 29M23 39v3M41 39v3M27 47q3 6 5 -1q3 7 6 1\" stroke-width=\"1.6\"/><path d=\"M15 10l7 12M50 10l-8 12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M10 42a22 17 0 1 0 44 0a22 17 0 1 0 -44 0ZM18 29C-6 -1 26 -11 28 25M36 25C40 -12 69 -1 46 29M23 39v3M41 39v3M27 47q3 6 5 -1q3 7 6 1\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M15 10l7 12\" stroke-width=\"5\"/><path d=\"M10 42a22 17 0 1 0 44 0a22 17 0 1 0 -44 0ZM18 29C-6 -1 26 -11 28 25M36 25C40 -12 69 -1 46 29M23 39v3M41 39v3M27 47q3 6 5 -1q3 7 6 1\" stroke-width=\"3.55\"/></g>"],"233":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M27 42l12 -4\" stroke-width=\"5\"/><path d=\"M3 31Q20 3 47 27L60 15Q58.83 23.31 57 33L61 49Q54.58 43.91 47 38Q23 63 3 31ZM13 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM22 18Q31 33 21 46\" stroke-width=\"1.6\"/><path d=\"M32 27l8 5 -8 5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M3 31Q20 3 47 27L60 15Q58.83 23.31 57 33L61 49Q54.58 43.91 47 38Q23 63 3 31ZM13 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM22 18Q31 33 21 46\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M27 42l12 -4\" stroke-width=\"5\"/><path d=\"M3 31Q20 3 47 27L60 15Q58.83 23.31 57 33L61 49Q54.58 43.91 47 38Q23 63 3 31ZM13 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM22 18Q31 33 21 46\" stroke-width=\"3.55\"/></g>"],"234":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M13 45q8 6 21 4\" stroke-width=\"5\"/><path d=\"M3 31Q17 5 36 27Q46 38 50 31Q46 25 45 17L54 21L61 14Q65 27 55 34Q48 60 19 52Q4 49 3 31ZM4 38Q14 43 24 38M12 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M21 16q0 -9 -9 -9M24 17q3 -10 10 -10\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M3 31Q17 5 36 27Q46 38 50 31Q46 25 45 17L54 21L61 14Q65 27 55 34Q48 60 19 52Q4 49 3 31ZM4 38Q14 43 24 38M12 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M13 45q8 6 21 4\" stroke-width=\"5\"/><path d=\"M3 31Q17 5 36 27Q46 38 50 31Q46 25 45 17L54 21L61 14Q65 27 55 34Q48 60 19 52Q4 49 3 31ZM4 38Q14 43 24 38M12 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>"],"235":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M20 15l7 -3\" stroke-width=\"5\"/><path d=\"M16 34C-4 -4 69 -5 48 34Q66 43 59 53Q54 57 48 45Q51 68 38 55L34 45Q33 66 24 56L22 45Q12 65 10 49Q-6 49 16 34ZM24 23v4M40 23v4M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M18 19q1 -6 8 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M16 34C-4 -4 69 -5 48 34Q66 43 59 53Q54 57 48 45Q51 68 38 55L34 45Q33 66 24 56L22 45Q12 65 10 49Q-6 49 16 34ZM24 23v4M40 23v4M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M20 15l7 -3\" stroke-width=\"5\"/><path d=\"M16 34C-4 -4 69 -5 48 34Q66 43 59 53Q54 57 48 45Q51 68 38 55L34 45Q33 66 24 56L22 45Q12 65 10 49Q-6 49 16 34ZM24 23v4M40 23v4M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>"],"236":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BCEBE9\" d=\"M23 32h9\" stroke-width=\"5\"/><path d=\"M6 32a21 16 0 1 0 42 0a21 16 0 1 0 -42 0ZM47 27C65 14 67 46 47 37M14 19Q11 4 24 16M35 17Q49 4 44 23M13 44Q11 59 24 48M35 47Q51 60 44 41M16 32L22 23H32L39 32L32 41H22Z\" stroke-width=\"1.6\"/><path d=\"M7 32h9M39 32h9M55 28a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M6 32a21 16 0 1 0 42 0a21 16 0 1 0 -42 0ZM47 27C65 14 67 46 47 37M14 19Q11 4 24 16M35 17Q49 4 44 23M13 44Q11 59 24 48M35 47Q51 60 44 41M16 32L22 23H32L39 32L32 41H22Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BCEBE9\" d=\"M23 32h9\" stroke-width=\"5\"/><path d=\"M6 32a21 16 0 1 0 42 0a21 16 0 1 0 -42 0ZM47 27C65 14 67 46 47 37M14 19Q11 4 24 16M35 17Q49 4 44 23M13 44Q11 59 24 48M35 47Q51 60 44 41M16 32L22 23H32L39 32L32 41H22Z\" stroke-width=\"3.55\"/></g>"],"237":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M46 24h6\" stroke-width=\"5\"/><path d=\"M31 29C-8 -26 -1 40 15 36C-3 56 18 67 31 40C47 68 65 54 49 36C67 39 71 -22 33 29ZM32 21V48M32 22Q31 10 23 8M32 22Q35 10 41 8\" stroke-width=\"1.6\"/><path d=\"M11 24a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM44 24a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM15 36l10 2M49 36l-10 2\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M31 29C-8 -26 -1 40 15 36C-3 56 18 67 31 40C47 68 65 54 49 36C67 39 71 -22 33 29ZM32 21V48M32 22Q31 10 23 8M32 22Q35 10 41 8\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M46 24h6\" stroke-width=\"5\"/><path d=\"M31 29C-8 -26 -1 40 15 36C-3 56 18 67 31 40C47 68 65 54 49 36C67 39 71 -22 33 29ZM32 21V48M32 22Q31 10 23 8M32 22Q35 10 41 8\" stroke-width=\"3.55\"/></g>"],"238":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M31 28q-5 9 0 20\" stroke-width=\"5\"/><path d=\"M9 38a23 15 0 1 0 46 0a23 15 0 1 0 -46 0ZM20 25Q4 4 24 7Q33 8 32 23Q44 -4 52 12Q55 20 42 24M40 24Q31 39 40 52M27 24Q18 39 27 52M9 38H3M44 35a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.6\"/><path d=\"M42 43q4 4 8 0\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M9 38a23 15 0 1 0 46 0a23 15 0 1 0 -46 0ZM20 25Q4 4 24 7Q33 8 32 23Q44 -4 52 12Q55 20 42 24M40 24Q31 39 40 52M27 24Q18 39 27 52M9 38H3M44 35a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M31 28q-5 9 0 20\" stroke-width=\"5\"/><path d=\"M9 38a23 15 0 1 0 46 0a23 15 0 1 0 -46 0ZM20 25Q4 4 24 7Q33 8 32 23Q44 -4 52 12Q55 20 42 24M40 24Q31 39 40 52M27 24Q18 39 27 52M9 38H3M44 35a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"3.55\"/></g>"],"239":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M30 25h4\" stroke-width=\"5\"/><path d=\"M12 31a20 27 0 1 0 40 0a20 27 0 1 0 -40 0ZM18 40a14 17 0 1 0 28 0a14 17 0 1 0 -28 0ZM14 24Q9.23 33.36 3 44L12 40M50 24Q55.39 33.02 61 44L52 40M24 15v3M40 15v3M26 23H38L32 29Z\" stroke-width=\"1.6\"/><path d=\"M13 60h14M37 60h14\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M12 31a20 27 0 1 0 40 0a20 27 0 1 0 -40 0ZM18 40a14 17 0 1 0 28 0a14 17 0 1 0 -28 0ZM14 24Q9.23 33.36 3 44L12 40M50 24Q55.39 33.02 61 44L52 40M24 15v3M40 15v3M26 23H38L32 29Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M30 25h4\" stroke-width=\"5\"/><path d=\"M12 31a20 27 0 1 0 40 0a20 27 0 1 0 -40 0ZM18 40a14 17 0 1 0 28 0a14 17 0 1 0 -28 0ZM14 24Q9.23 33.36 3 44L12 40M50 24Q55.39 33.02 61 44L52 40M24 15v3M40 15v3M26 23H38L32 29Z\" stroke-width=\"3.55\"/></g>"],"240":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 35h4\" stroke-width=\"5\"/><path d=\"M9 27Q7.66 16.92 7 5L23 13H41L57 5Q56.45 15.15 55 27Q58 56 32 56Q6 56 9 27ZM12 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM32 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM19 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM39 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM27 34L32 41L37 34\" stroke-width=\"1.6\"/><path d=\"M15 59h34M22 44l3 3 3 -3M36 44l3 3 3 -3\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M9 27Q7.66 16.92 7 5L23 13H41L57 5Q56.45 15.15 55 27Q58 56 32 56Q6 56 9 27ZM12 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM32 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM19 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM39 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM27 34L32 41L37 34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 35h4\" stroke-width=\"5\"/><path d=\"M9 27Q7.66 16.92 7 5L23 13H41L57 5Q56.45 15.15 55 27Q58 56 32 56Q6 56 9 27ZM12 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM32 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM19 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM39 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM27 34L32 41L37 34\" stroke-width=\"3.55\"/></g>"],"241":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M30 21l13 -10\" stroke-width=\"5\"/><path d=\"M10 34Q21.50 22.95 34 9C48 -5 69 16 54 30L30 55C15 70 -5 49 10 34ZM22 22Q31.28 31.59 42 43\" stroke-width=\"1.6\"/><path d=\"M12 45q0 -6 6 -9M39 12q7 -4 12 2\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M10 34Q21.50 22.95 34 9C48 -5 69 16 54 30L30 55C15 70 -5 49 10 34ZM22 22Q31.28 31.59 42 43\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M30 21l13 -10\" stroke-width=\"5\"/><path d=\"M10 34Q21.50 22.95 34 9C48 -5 69 16 54 30L30 55C15 70 -5 49 10 34ZM22 22Q31.28 31.59 42 43\" stroke-width=\"3.55\"/></g>"],"242":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 27v18M23 36h18\" stroke-width=\"5\"/><path d=\"M9 15h46q5 0 5 5v32q0 5 -5 5h-46q-5 0 -5 -5v-32q0 -5 5 -5ZM21 15V7H43V15M27 23H37V31H45V41H37V49H27V41H19V31H27Z\" stroke-width=\"1.6\"/><path d=\"M10 20v32M54 20v32\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M9 15h46q5 0 5 5v32q0 5 -5 5h-46q-5 0 -5 -5v-32q0 -5 5 -5ZM21 15V7H43V15M27 23H37V31H45V41H37V49H27V41H19V31H27Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 27v18M23 36h18\" stroke-width=\"5\"/><path d=\"M9 15h46q5 0 5 5v32q0 5 -5 5h-46q-5 0 -5 -5v-32q0 -5 5 -5ZM21 15V7H43V15M27 23H37V31H45V41H37V49H27V41H19V31H27Z\" stroke-width=\"3.55\"/></g>"],"243":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M16 24q-3 -10 7 -10\" stroke-width=\"5\"/><path d=\"M32 12C5 -4 4 20 12 31C16 73 23 64 27 44Q32 31 37 44C42 68 52 64 52 31C66 5 44 2 32 12L40 16\" stroke-width=\"1.6\"/><path d=\"M16 24q-3 -10 7 -10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M32 12C5 -4 4 20 12 31C16 73 23 64 27 44Q32 31 37 44C42 68 52 64 52 31C66 5 44 2 32 12L40 16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M16 24q-3 -10 7 -10\" stroke-width=\"5\"/><path d=\"M32 12C5 -4 4 20 12 31C16 73 23 64 27 44Q32 31 37 44C42 68 52 64 52 31C66 5 44 2 32 12L40 16\" stroke-width=\"3.55\"/></g>"],"244":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M40 36l7 -7\" stroke-width=\"5\"/><path d=\"M4 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM30 35Q32 31 34 35M4 35Q7.14 25.45 10 14L17 17M60 35Q57.63 25.23 54 14L47 17\" stroke-width=\"1.6\"/><path d=\"M10 36l7 -7M40 36l7 -7\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M4 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM30 35Q32 31 34 35M4 35Q7.14 25.45 10 14L17 17M60 35Q57.63 25.23 54 14L47 17\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M40 36l7 -7\" stroke-width=\"5\"/><path d=\"M4 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM34 37a13 13 0 1 0 26 0a13 13 0 1 0 -26 0ZM30 35Q32 31 34 35M4 35Q7.14 25.45 10 14L17 17M60 35Q57.63 25.23 54 14L47 17\" stroke-width=\"3.55\"/></g>"],"245":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#d0baf7\" d=\"M13 19v25\" stroke-width=\"5\"/><path d=\"M10 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM47 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM19 28H45V36H19M8 21H2V43H8M56 21H62V43H56\" stroke-width=\"1.6\"/><path d=\"M25 30l-2 4M32 30l-2 4M39 30l-2 4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M10 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM47 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM19 28H45V36H19M8 21H2V43H8M56 21H62V43H56\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#d0baf7\" d=\"M13 19v25\" stroke-width=\"5\"/><path d=\"M10 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM47 13h7q2 0 2 2v34q0 2 -2 2h-7q-2 0 -2 -2v-34q0 -2 2 -2ZM19 28H45V36H19M8 21H2V43H8M56 21H62V43H56\" stroke-width=\"3.55\"/></g>"],"246":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M37 10q17 5 17 17\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M5 32H58M32 5V59M13 13Q38 32 13 51M50 13Q25 32 50 51\" stroke-width=\"1.6\"/><path d=\"M12 25l3 -4M10 29l1 -2\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M5 32H58M32 5V59M13 13Q38 32 13 51M50 13Q25 32 50 51\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M37 10q17 5 17 17\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M5 32H58M32 5V59M13 13Q38 32 13 51M50 13Q25 32 50 51\" stroke-width=\"3.55\"/></g>"],"247":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BCEBE9\" d=\"M26 30h12M28 36h8\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 28Q25.35 23.64 32 19L44 28Q41.54 34.38 39 42H25ZM20 28Q13.57 26.59 6 25M32 19V6M44 28Q49.97 26.56 57 25M25 42Q20.90 47.55 16 54M39 42Q42.84 47.41 47 54\" stroke-width=\"1.6\"/><path d=\"M25 8l7 4 7 -4M6 34l7 11M57 34l-6 11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 28Q25.35 23.64 32 19L44 28Q41.54 34.38 39 42H25ZM20 28Q13.57 26.59 6 25M32 19V6M44 28Q49.97 26.56 57 25M25 42Q20.90 47.55 16 54M39 42Q42.84 47.41 47 54\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BCEBE9\" d=\"M26 30h12M28 36h8\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 28Q25.35 23.64 32 19L44 28Q41.54 34.38 39 42H25ZM20 28Q13.57 26.59 6 25M32 19V6M44 28Q49.97 26.56 57 25M25 42Q20.90 47.55 16 54M39 42Q42.84 47.41 47 54\" stroke-width=\"3.55\"/></g>"],"248":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M34 33l6 -4\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 13Q47 19 38 58M7 42Q20 40 24 58M11 37l-2 9M18 42l-5 6M23 48l-5 5\" stroke-width=\"1.6\"/><path d=\"M11 18l5 -8M17 20l6 -8M25 23l6 -7M31 29l7 -5M35 36l7 -3M36 44l7 -1M35 51l7 1\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 13Q47 19 38 58M7 42Q20 40 24 58M11 37l-2 9M18 42l-5 6M23 48l-5 5\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M34 33l6 -4\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 13Q47 19 38 58M7 42Q20 40 24 58M11 37l-2 9M18 42l-5 6M23 48l-5 5\" stroke-width=\"3.55\"/></g>"],"249":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M11 22q3 -12 14 -13\" stroke-width=\"5\"/><path d=\"M11 44C-15 6 41 -10 47 21Q51 35 41 43L58 54L51 61L33 46Q18 51 11 44ZM16 49Q29.73 39.69 46 29M49 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"1.6\"/><path d=\"M11 22q3 -12 14 -13\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M11 44C-15 6 41 -10 47 21Q51 35 41 43L58 54L51 61L33 46Q18 51 11 44ZM16 49Q29.73 39.69 46 29M49 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M11 22q3 -12 14 -13\" stroke-width=\"5\"/><path d=\"M11 44C-15 6 41 -10 47 21Q51 35 41 43L58 54L51 61L33 46Q18 51 11 44ZM16 49Q29.73 39.69 46 29M49 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" stroke-width=\"3.55\"/></g>"],"250":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M11 47h40\" stroke-width=\"5\"/><path d=\"M5 51Q4.90 37.18 6 21Q15 30 24 14Q35 32 53 35Q63 36 61 51ZM6 43H61M23 27l8 -6M29 32l8 -6M36 36l8 -6\" stroke-width=\"1.6\"/><path d=\"M9 29l10 10M13 47h40\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M5 51Q4.90 37.18 6 21Q15 30 24 14Q35 32 53 35Q63 36 61 51ZM6 43H61M23 27l8 -6M29 32l8 -6M36 36l8 -6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M11 47h40\" stroke-width=\"5\"/><path d=\"M5 51Q4.90 37.18 6 21Q15 30 24 14Q35 32 53 35Q63 36 61 51ZM6 43H61M23 27l8 -6M29 32l8 -6M36 36l8 -6\" stroke-width=\"3.55\"/></g>"],"251":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M27 29l22 -16\" stroke-width=\"5\"/><path d=\"M3 42a11 13 0 1 0 22 0a11 13 0 1 0 -22 0ZM14 29Q28.67 19.46 45 7Q60 2 61 19L25 45M14 55Q27.75 57.19 44 59L61 43Q51.40 40.04 40 37M15 47q-8 -5 -2 -11q8 -3 7 8\" stroke-width=\"1.6\"/><path d=\"M27 29l22 -16M37 54l10 -9\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M3 42a11 13 0 1 0 22 0a11 13 0 1 0 -22 0ZM14 29Q28.67 19.46 45 7Q60 2 61 19L25 45M14 55Q27.75 57.19 44 59L61 43Q51.40 40.04 40 37M15 47q-8 -5 -2 -11q8 -3 7 8\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M27 29l22 -16\" stroke-width=\"5\"/><path d=\"M3 42a11 13 0 1 0 22 0a11 13 0 1 0 -22 0ZM14 29Q28.67 19.46 45 7Q60 2 61 19L25 45M14 55Q27.75 57.19 44 59L61 43Q51.40 40.04 40 37M15 47q-8 -5 -2 -11q8 -3 7 8\" stroke-width=\"3.55\"/></g>"],"252":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 18l3 -10\" stroke-width=\"5\"/><path d=\"M7 22Q-2 60 32 59Q66 60 57 22M4 21Q6.10 13.12 9 4L17 7Q14.60 14.79 12 24ZM52 24Q49.54 16.23 47 7L55 4Q57.14 11.87 60 21Z\" stroke-width=\"1.6\"/><path d=\"M11 36q3 14 14 16\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M7 22Q-2 60 32 59Q66 60 57 22M4 21Q6.10 13.12 9 4L17 7Q14.60 14.79 12 24ZM52 24Q49.54 16.23 47 7L55 4Q57.14 11.87 60 21Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 18l3 -10\" stroke-width=\"5\"/><path d=\"M7 22Q-2 60 32 59Q66 60 57 22M4 21Q6.10 13.12 9 4L17 7Q14.60 14.79 12 24ZM52 24Q49.54 16.23 47 7L55 4Q57.14 11.87 60 21Z\" stroke-width=\"3.55\"/></g>"],"253":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 43h25\" stroke-width=\"5\"/><path d=\"M8 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM54 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM9 28V17Q9 9 20 9H44Q55 9 55 17V28M15 38H49V52H15ZM32 9V38M10 52v6M54 52v6\" stroke-width=\"1.6\"/><path d=\"M19 43h25\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M8 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM54 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM9 28V17Q9 9 20 9H44Q55 9 55 17V28M15 38H49V52H15ZM32 9V38M10 52v6M54 52v6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M19 43h25\" stroke-width=\"5\"/><path d=\"M8 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM54 28h2q5 0 5 5v14q0 5 -5 5h-2q-5 0 -5 -5v-14q0 -5 5 -5ZM9 28V17Q9 9 20 9H44Q55 9 55 17V28M15 38H49V52H15ZM32 9V38M10 52v6M54 52v6\" stroke-width=\"3.55\"/></g>"],"254":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M18 10h27\" stroke-width=\"5\"/><path d=\"M18 4h28q6 0 6 6v13q0 6 -6 6h-28q-6 0 -6 -6v-13q0 -6 6 -6ZM19 29V37M45 29V37M12 37h40q3 0 3 3v2q0 3 -3 3h-40q-3 0 -3 -3v-2q0 -3 3 -3ZM18 45Q15.81 51.94 13 60M46 45Q48.28 51.91 51 60\" stroke-width=\"1.6\"/><path d=\"M18 10h27M18 15h27\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M18 4h28q6 0 6 6v13q0 6 -6 6h-28q-6 0 -6 -6v-13q0 -6 6 -6ZM19 29V37M45 29V37M12 37h40q3 0 3 3v2q0 3 -3 3h-40q-3 0 -3 -3v-2q0 -3 3 -3ZM18 45Q15.81 51.94 13 60M46 45Q48.28 51.91 51 60\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M18 10h27\" stroke-width=\"5\"/><path d=\"M18 4h28q6 0 6 6v13q0 6 -6 6h-28q-6 0 -6 -6v-13q0 -6 6 -6ZM19 29V37M45 29V37M12 37h40q3 0 3 3v2q0 3 -3 3h-40q-3 0 -3 -3v-2q0 -3 3 -3ZM18 45Q15.81 51.94 13 60M46 45Q48.28 51.91 51 60\" stroke-width=\"3.55\"/></g>"],"255":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M30 9h13\" stroke-width=\"5\"/><path d=\"M17 3h30q4 0 4 4v49q0 4 -4 4h-30q-4 0 -4 -4v-49q0 -4 4 -4ZM13 25H51M20 12V20M20 31V44\" stroke-width=\"1.6\"/><path d=\"M18 61h6M41 61h6M30 9h13\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M17 3h30q4 0 4 4v49q0 4 -4 4h-30q-4 0 -4 -4v-49q0 -4 4 -4ZM13 25H51M20 12V20M20 31V44\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#acf0dc\" d=\"M30 9h13\" stroke-width=\"5\"/><path d=\"M17 3h30q4 0 4 4v49q0 4 -4 4h-30q-4 0 -4 -4v-49q0 -4 4 -4ZM13 25H51M20 12V20M20 31V44\" stroke-width=\"3.55\"/></g>"],"256":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M25 42h13\" stroke-width=\"5\"/><path d=\"M12 4h40q3 0 3 3v49q0 3 -3 3h-40q-3 0 -3 -3v-49q0 -3 3 -3ZM9 17H55M15 37a17 17 0 1 0 34 0a17 17 0 1 0 -34 0ZM20 37a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM20 38q6 -6 12 0t12 0\" stroke-width=\"1.6\"/><path d=\"M44 11a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM15 11h12\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M12 4h40q3 0 3 3v49q0 3 -3 3h-40q-3 0 -3 -3v-49q0 -3 3 -3ZM9 17H55M15 37a17 17 0 1 0 34 0a17 17 0 1 0 -34 0ZM20 37a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM20 38q6 -6 12 0t12 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M25 42h13\" stroke-width=\"5\"/><path d=\"M12 4h40q3 0 3 3v49q0 3 -3 3h-40q-3 0 -3 -3v-49q0 -3 3 -3ZM9 17H55M15 37a17 17 0 1 0 34 0a17 17 0 1 0 -34 0ZM20 37a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM20 38q6 -6 12 0t12 0\" stroke-width=\"3.55\"/></g>"],"257":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M21 34l16 -5\" stroke-width=\"5\"/><path d=\"M5 40Q1 30 12 27L37 19Q53 16 58 32Q63 46 51 50L22 58Q9 61 5 40ZM6 34Q9 46 21 44L50 35Q55 34 55 26M8 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM27 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M21 34l16 -5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M5 40Q1 30 12 27L37 19Q53 16 58 32Q63 46 51 50L22 58Q9 61 5 40ZM6 34Q9 46 21 44L50 35Q55 34 55 26M8 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM27 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M21 34l16 -5\" stroke-width=\"5\"/><path d=\"M5 40Q1 30 12 27L37 19Q53 16 58 32Q63 46 51 50L22 58Q9 61 5 40ZM6 34Q9 46 21 44L50 35Q55 34 55 26M8 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM27 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>"],"258":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M13 45h6\" stroke-width=\"5\"/><path d=\"M5 43Q5 17 25 24L35 42Q38 52 25 52H12ZM22 22Q22 -7 43 9Q55 14 45 26L54 50M41 58L43 50H60L62 58ZM8 45a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" stroke-width=\"1.6\"/><path d=\"M12 32l10 -3M47 31l-4 -3\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M5 43Q5 17 25 24L35 42Q38 52 25 52H12ZM22 22Q22 -7 43 9Q55 14 45 26L54 50M41 58L43 50H60L62 58ZM8 45a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#9bd1f9\" d=\"M13 45h6\" stroke-width=\"5\"/><path d=\"M5 43Q5 17 25 24L35 42Q38 52 25 52H12ZM22 22Q22 -7 43 9Q55 14 45 26L54 50M41 58L43 50H60L62 58ZM8 45a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" stroke-width=\"3.55\"/></g>"],"259":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M25 37v8\" stroke-width=\"5\"/><path d=\"M16 17L17 5H34V17Q52 18 54 35V58H9L12 28ZM16 17H34M36 25Q48 25 47 40H36ZM25 29Q10 48 25 49Q39 48 25 29\" stroke-width=\"1.6\"/><path d=\"M20 9h10M14 54h34\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M16 17L17 5H34V17Q52 18 54 35V58H9L12 28ZM16 17H34M36 25Q48 25 47 40H36ZM25 29Q10 48 25 49Q39 48 25 29\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M25 37v8\" stroke-width=\"5\"/><path d=\"M16 17L17 5H34V17Q52 18 54 35V58H9L12 28ZM16 17H34M36 25Q48 25 47 40H36ZM25 29Q10 48 25 49Q39 48 25 29\" stroke-width=\"3.55\"/></g>"],"260":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M16 46q7 7 16 0\" stroke-width=\"5\"/><path d=\"M3 39a21 20 0 1 0 42 0a21 20 0 1 0 -42 0ZM38 24Q46.17 15.58 55 5L62 12Q53.74 21.22 44 32M8 39a16 15 0 1 0 32 0a16 15 0 1 0 -32 0Z\" stroke-width=\"1.6\"/><path d=\"M13 37q3 -10 12 -9M53 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M3 39a21 20 0 1 0 42 0a21 20 0 1 0 -42 0ZM38 24Q46.17 15.58 55 5L62 12Q53.74 21.22 44 32M8 39a16 15 0 1 0 32 0a16 15 0 1 0 -32 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#98DFED\" d=\"M16 46q7 7 16 0\" stroke-width=\"5\"/><path d=\"M3 39a21 20 0 1 0 42 0a21 20 0 1 0 -42 0ZM38 24Q46.17 15.58 55 5L62 12Q53.74 21.22 44 32M8 39a16 15 0 1 0 32 0a16 15 0 1 0 -32 0Z\" stroke-width=\"3.55\"/></g>"],"261":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M12 41h15\" stroke-width=\"5\"/><path d=\"M3 40a18 8 0 1 0 36 0a18 8 0 1 0 -36 0ZM3 40Q20 78 39 40L55 8Q50 1 46 9L32 34\" stroke-width=\"1.6\"/><path d=\"M12 44l15 -6M42 23l7 -13\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M3 40a18 8 0 1 0 36 0a18 8 0 1 0 -36 0ZM3 40Q20 78 39 40L55 8Q50 1 46 9L32 34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M12 41h15\" stroke-width=\"5\"/><path d=\"M3 40a18 8 0 1 0 36 0a18 8 0 1 0 -36 0ZM3 40Q20 78 39 40L55 8Q50 1 46 9L32 34\" stroke-width=\"3.55\"/></g>"],"262":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M16 46h32\" stroke-width=\"5\"/><path d=\"M24 14C24 -2 48 5 36 17L32 21V27L60 46Q65 52 56 52H8Q-1 52 4 46L32 27\" stroke-width=\"1.6\"/><path d=\"M16 46h32\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M24 14C24 -2 48 5 36 17L32 21V27L60 46Q65 52 56 52H8Q-1 52 4 46L32 27\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M16 46h32\" stroke-width=\"5\"/><path d=\"M24 14C24 -2 48 5 36 17L32 21V27L60 46Q65 52 56 52H8Q-1 52 4 46L32 27\" stroke-width=\"3.55\"/></g>"],"263":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M35 30h5\" stroke-width=\"5\"/><path d=\"M20 6Q32 21 44 6L61 19Q56.52 25.07 51 32L46 27V58H18V27L12 32Q8.03 25.90 3 19ZM20 6Q31 30 44 6\" stroke-width=\"1.6\"/><path d=\"M33 26h9v7l-5 3 -4 -3Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M20 6Q32 21 44 6L61 19Q56.52 25.07 51 32L46 27V58H18V27L12 32Q8.03 25.90 3 19ZM20 6Q31 30 44 6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#F3BFE1\" d=\"M35 30h5\" stroke-width=\"5\"/><path d=\"M20 6Q32 21 44 6L61 19Q56.52 25.07 51 32L46 27V58H18V27L12 32Q8.03 25.90 3 19ZM20 6Q31 30 44 6\" stroke-width=\"3.55\"/></g>"],"264":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 10h16\" stroke-width=\"5\"/><path d=\"M25 5H51V42Q51 51 42 53L18 60Q3 61 6 48L25 34ZM25 15H51M36 54Q36 37 51 37M14 42Q18.81 49.08 25 57\" stroke-width=\"1.6\"/><path d=\"M26 21h24\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M25 5H51V42Q51 51 42 53L18 60Q3 61 6 48L25 34ZM25 15H51M36 54Q36 37 51 37M14 42Q18.81 49.08 25 57\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M30 10h16\" stroke-width=\"5\"/><path d=\"M25 5H51V42Q51 51 42 53L18 60Q3 61 6 48L25 34ZM25 15H51M36 54Q36 37 51 37M14 42Q18.81 49.08 25 57\" stroke-width=\"3.55\"/></g>"],"265":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M22 36h6\" stroke-width=\"5\"/><path d=\"M33 19Q39.84 12.04 48 4L59 13Q50.95 21.06 41 30Q49 43 33 44C29 75 -8 54 6 35Q17 18 18 25Q21 12 33 19ZM19 36a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM30 31Q39.73 20.49 52 9M12 42l11 10\" stroke-width=\"1.6\"/><path d=\"M48 4l-3 -3M55 15l4 5M35 20l5 5\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M33 19Q39.84 12.04 48 4L59 13Q50.95 21.06 41 30Q49 43 33 44C29 75 -8 54 6 35Q17 18 18 25Q21 12 33 19ZM19 36a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM30 31Q39.73 20.49 52 9M12 42l11 10\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M22 36h6\" stroke-width=\"5\"/><path d=\"M33 19Q39.84 12.04 48 4L59 13Q50.95 21.06 41 30Q49 43 33 44C29 75 -8 54 6 35Q17 18 18 25Q21 12 33 19ZM19 36a6 6 0 1 0 12 0a6 6 0 1 0 -12 0ZM30 31Q39.73 20.49 52 9M12 42l11 10\" stroke-width=\"3.55\"/></g>"],"266":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 16h44\" stroke-width=\"5\"/><path d=\"M6 12h52q3 0 3 3v34q0 3 -3 3h-52q-3 0 -3 -3v-34q0 -3 3 -3ZM3 21H61M13 21V52M23 21V52M33 21V52M43 21V52M53 21V52\" stroke-width=\"1.6\"/><path d=\"M10 22v15h6V22M20 22v15h6V22M40 22v15h6V22M50 22v15h6V22\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M6 12h52q3 0 3 3v34q0 3 -3 3h-52q-3 0 -3 -3v-34q0 -3 3 -3ZM3 21H61M13 21V52M23 21V52M33 21V52M43 21V52M53 21V52\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M10 16h44\" stroke-width=\"5\"/><path d=\"M6 12h52q3 0 3 3v34q0 3 -3 3h-52q-3 0 -3 -3v-34q0 -3 3 -3ZM3 21H61M13 21V52M23 21V52M33 21V52M43 21V52M53 21V52\" stroke-width=\"3.55\"/></g>"],"267":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 28h14\" stroke-width=\"5\"/><path d=\"M6 26a26 9 0 1 0 52 0a26 9 0 1 0 -52 0ZM6 26V49Q32 64 58 49V26M7 29Q12.28 40.62 19 54L32 35Q38.06 43.69 45 54L57 29M8 4Q21.22 13.20 36 25M57 3Q43.95 11.96 29 23\" stroke-width=\"1.6\"/><path d=\"M11 46l3 4M50 48l4 -7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M6 26a26 9 0 1 0 52 0a26 9 0 1 0 -52 0ZM6 26V49Q32 64 58 49V26M7 29Q12.28 40.62 19 54L32 35Q38.06 43.69 45 54L57 29M8 4Q21.22 13.20 36 25M57 3Q43.95 11.96 29 23\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M25 28h14\" stroke-width=\"5\"/><path d=\"M6 26a26 9 0 1 0 52 0a26 9 0 1 0 -52 0ZM6 26V49Q32 64 58 49V26M7 29Q12.28 40.62 19 54L32 35Q38.06 43.69 45 54L57 29M8 4Q21.22 13.20 36 25M57 3Q43.95 11.96 29 23\" stroke-width=\"3.55\"/></g>"],"268":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M21 16h23\" stroke-width=\"5\"/><path d=\"M7 12h50q4 0 4 4v33q0 4 -4 4h-50q-4 0 -4 -4v-33q0 -4 4 -4ZM18 20h28q7 0 7 7v4q0 7 -7 7h-28q-7 0 -7 -7v-4q0 -7 7 -7ZM16 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM13 53L19 42H45L51 53\" stroke-width=\"1.6\"/><path d=\"M27 27h10M27 31h10M20 49h24\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M7 12h50q4 0 4 4v33q0 4 -4 4h-50q-4 0 -4 -4v-33q0 -4 4 -4ZM18 20h28q7 0 7 7v4q0 7 -7 7h-28q-7 0 -7 -7v-4q0 -7 7 -7ZM16 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM13 53L19 42H45L51 53\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M21 16h23\" stroke-width=\"5\"/><path d=\"M7 12h50q4 0 4 4v33q0 4 -4 4h-50q-4 0 -4 -4v-33q0 -4 4 -4ZM18 20h28q7 0 7 7v4q0 7 -7 7h-28q-7 0 -7 -7v-4q0 -7 7 -7ZM16 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM38 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM13 53L19 42H45L51 53\" stroke-width=\"3.55\"/></g>"],"269":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M14 41h34\" stroke-width=\"5\"/><path d=\"M6 23H58V57H6ZM6 23L3 14L54 3L57 12ZM6 32H58M15 23l7 9M30 23l7 9M45 23l7 9M13 12l8 7M29 9l8 7M44 6l8 7\" stroke-width=\"1.6\"/><path d=\"M14 41h34M14 49h19\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M6 23H58V57H6ZM6 23L3 14L54 3L57 12ZM6 32H58M15 23l7 9M30 23l7 9M45 23l7 9M13 12l8 7M29 9l8 7M44 6l8 7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#BBCDF9\" d=\"M14 41h34\" stroke-width=\"5\"/><path d=\"M6 23H58V57H6ZM6 23L3 14L54 3L57 12ZM6 32H58M15 23l7 9M30 23l7 9M45 23l7 9M13 12l8 7M29 9l8 7M44 6l8 7\" stroke-width=\"3.55\"/></g>"],"270":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M12 43h19\" stroke-width=\"5\"/><path d=\"M9 27h30q4 0 4 4v17q0 4 -4 4h-30q-4 0 -4 -4v-17q0 -4 4 -4ZM5 16a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM25 15a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM43 35Q50.94 31.57 60 27V53L43 45ZM14 52l-5 7M34 52l5 7\" stroke-width=\"1.6\"/><path d=\"M12 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM33 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM12 43h19\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M9 27h30q4 0 4 4v17q0 4 -4 4h-30q-4 0 -4 -4v-17q0 -4 4 -4ZM5 16a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM25 15a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM43 35Q50.94 31.57 60 27V53L43 45ZM14 52l-5 7M34 52l5 7\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#98DFED\" d=\"M12 43h19\" stroke-width=\"5\"/><path d=\"M9 27h30q4 0 4 4v17q0 4 -4 4h-30q-4 0 -4 -4v-17q0 -4 4 -4ZM5 16a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM25 15a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM43 35Q50.94 31.57 60 27V53L43 45ZM14 52l-5 7M34 52l5 7\" stroke-width=\"3.55\"/></g>"],"271":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M40 23h4\" stroke-width=\"5\"/><path d=\"M5 8Q29.85 7.45 59 6L61 55Q34.78 56.30 4 58ZM12 15H52V48H12ZM12 40Q17.96 33.08 25 25L38 42L44 34L52 44M38 23a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M5 8l7 7M52 48l9 7M4 58l8 -10\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M5 8Q29.85 7.45 59 6L61 55Q34.78 56.30 4 58ZM12 15H52V48H12ZM12 40Q17.96 33.08 25 25L38 42L44 34L52 44M38 23a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#BBCDF9\" d=\"M40 23h4\" stroke-width=\"5\"/><path d=\"M5 8Q29.85 7.45 59 6L61 55Q34.78 56.30 4 58ZM12 15H52V48H12ZM12 40Q17.96 33.08 25 25L38 42L44 34L52 44M38 23a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>"],"272":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M22 32l13 -13\" stroke-width=\"5\"/><path d=\"M6 58Q7.97 49.63 11 40L45 5Q50.78 11.18 58 18L24 52ZM11 40Q16.76 45.76 24 52M36 14Q42.22 19.74 49 27M17 34Q22.78 39.73 30 46\" stroke-width=\"1.6\"/><path d=\"M9 50l6 5M22 32l13 -13\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M6 58Q7.97 49.63 11 40L45 5Q50.78 11.18 58 18L24 52ZM11 40Q16.76 45.76 24 52M36 14Q42.22 19.74 49 27M17 34Q22.78 39.73 30 46\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#F3BFE1\" d=\"M22 32l13 -13\" stroke-width=\"5\"/><path d=\"M6 58Q7.97 49.63 11 40L45 5Q50.78 11.18 58 18L24 52ZM11 40Q16.76 45.76 24 52M36 14Q42.22 19.74 49 27M17 34Q22.78 39.73 30 46\" stroke-width=\"3.55\"/></g>"],"273":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M19 21Q19 10 29 8\" stroke-width=\"5\"/><path d=\"M13 23a18 21 0 1 0 36 0a18 21 0 1 0 -36 0ZM31 44L25 50H37ZM31 50q-8 5 2 7t-1 6\" stroke-width=\"1.6\"/><path d=\"M19 21Q19 10 29 8\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M13 23a18 21 0 1 0 36 0a18 21 0 1 0 -36 0ZM31 44L25 50H37ZM31 50q-8 5 2 7t-1 6\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M19 21Q19 10 29 8\" stroke-width=\"5\"/><path d=\"M13 23a18 21 0 1 0 36 0a18 21 0 1 0 -36 0ZM31 44L25 50H37ZM31 50q-8 5 2 7t-1 6\" stroke-width=\"3.55\"/></g>"],"274":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M37 19l9 7\" stroke-width=\"5\"/><path d=\"M8 52Q18.97 36.63 31 18L46 31Q30.86 42.92 14 58ZM31 18Q36 4 60 3Q57 23 46 31M16 40L6 37L15 26L26 25M28 46L32 57L42 47L39 38M43 10l10 10\" stroke-width=\"1.6\"/><path d=\"M6 59l-4 3M4 49l-3 1M18 59v4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M8 52Q18.97 36.63 31 18L46 31Q30.86 42.92 14 58ZM31 18Q36 4 60 3Q57 23 46 31M16 40L6 37L15 26L26 25M28 46L32 57L42 47L39 38M43 10l10 10\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#98DFED\" d=\"M37 19l9 7\" stroke-width=\"5\"/><path d=\"M8 52Q18.97 36.63 31 18L46 31Q30.86 42.92 14 58ZM31 18Q36 4 60 3Q57 23 46 31M16 40L6 37L15 26L26 25M28 46L32 57L42 47L39 38M43 10l10 10\" stroke-width=\"3.55\"/></g>"],"275":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M16 49h32\" stroke-width=\"5\"/><path d=\"M6 20Q12.66 25.26 20 32L32 10Q37.93 19.90 44 32L58 20Q55.08 35.24 51 53H13ZM12 45H52M2 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM28 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM54 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"1.6\"/><path d=\"M32 28l5 6 -5 6 -5 -6Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M6 20Q12.66 25.26 20 32L32 10Q37.93 19.90 44 32L58 20Q55.08 35.24 51 53H13ZM12 45H52M2 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM28 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM54 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M16 49h32\" stroke-width=\"5\"/><path d=\"M6 20Q12.66 25.26 20 32L32 10Q37.93 19.90 44 32L58 20Q55.08 35.24 51 53H13ZM12 45H52M2 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM28 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM54 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" stroke-width=\"3.55\"/></g>"],"276":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M49 20v22\" stroke-width=\"5\"/><path d=\"M4 13H60V24Q45 32 60 40V51H4V40Q18 32 4 24ZM42 14v6m0 6v5m0 6v5m0 5v4\" stroke-width=\"1.6\"/><path d=\"M25 21l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M4 13H60V24Q45 32 60 40V51H4V40Q18 32 4 24ZM42 14v6m0 6v5m0 6v5m0 5v4\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M49 20v22\" stroke-width=\"5\"/><path d=\"M4 13H60V24Q45 32 60 40V51H4V40Q18 32 4 24ZM42 14v6m0 6v5m0 6v5m0 5v4\" stroke-width=\"3.55\"/></g>"],"277":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M22 27h18\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M18 32a13 27 0 1 0 26 0a13 27 0 1 0 -26 0ZM5 32H58M10 16Q31 25 53 16M10 48Q31 39 53 48M31 5V59\" stroke-width=\"1.6\"/><path d=\"M7 26h3M51 39h4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M18 32a13 27 0 1 0 26 0a13 27 0 1 0 -26 0ZM5 32H58M10 16Q31 25 53 16M10 48Q31 39 53 48M31 5V59\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#9bd1f9\" d=\"M22 27h18\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M18 32a13 27 0 1 0 26 0a13 27 0 1 0 -26 0ZM5 32H58M10 16Q31 25 53 16M10 48Q31 39 53 48M31 5V59\" stroke-width=\"3.55\"/></g>"],"278":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M22 40l10 5\" stroke-width=\"5\"/><path d=\"M19 26Q24.13 29.58 30 34L42 31Q39.59 36.47 37 43L43 54Q37.04 52.53 30 51L20 60Q19.45 53.57 19 46L6 40Q12.03 38.34 19 36ZM27 24Q35.36 14.44 46 4M38 25Q47.22 16.28 58 6M47 29Q53.67 23.27 61 16\" stroke-width=\"1.6\"/><path d=\"M12 29l-6 -5M50 43h9\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M19 26Q24.13 29.58 30 34L42 31Q39.59 36.47 37 43L43 54Q37.04 52.53 30 51L20 60Q19.45 53.57 19 46L6 40Q12.03 38.34 19 36ZM27 24Q35.36 14.44 46 4M38 25Q47.22 16.28 58 6M47 29Q53.67 23.27 61 16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M22 40l10 5\" stroke-width=\"5\"/><path d=\"M19 26Q24.13 29.58 30 34L42 31Q39.59 36.47 37 43L43 54Q37.04 52.53 30 51L20 60Q19.45 53.57 19 46L6 40Q12.03 38.34 19 36ZM27 24Q35.36 14.44 46 4M38 25Q47.22 16.28 58 6M47 29Q53.67 23.27 61 16\" stroke-width=\"3.55\"/></g>"],"279":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BCEBE9\" d=\"M24 14h15\" stroke-width=\"5\"/><path d=\"M32 59Q-4 35 12 13Q32 -5 52 13Q68 35 32 59ZM14 24Q28 25 28 38Q14 37 14 24ZM50 24Q36 25 36 38Q50 37 50 24ZM28 47h8\" stroke-width=\"1.6\"/><path d=\"M18 30l6 4M46 30l-6 4\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M32 59Q-4 35 12 13Q32 -5 52 13Q68 35 32 59ZM14 24Q28 25 28 38Q14 37 14 24ZM50 24Q36 25 36 38Q50 37 50 24ZM28 47h8\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#BCEBE9\" d=\"M24 14h15\" stroke-width=\"5\"/><path d=\"M32 59Q-4 35 12 13Q32 -5 52 13Q68 35 32 59ZM14 24Q28 25 28 38Q14 37 14 24ZM50 24Q36 25 36 38Q50 37 50 24ZM28 47h8\" stroke-width=\"3.55\"/></g>"],"280":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M22 19q7 -9 19 -3\" stroke-width=\"5\"/><path d=\"M2 33a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM13 25Q15 -4 49 16L52 25M20 43Q16.26 49.40 12 57M44 43Q47.66 49.45 52 57M32 46V60\" stroke-width=\"1.6\"/><path d=\"M12 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM30 34a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM48 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M2 33a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM13 25Q15 -4 49 16L52 25M20 43Q16.26 49.40 12 57M44 43Q47.66 49.45 52 57M32 46V60\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#d0baf7\" d=\"M22 19q7 -9 19 -3\" stroke-width=\"5\"/><path d=\"M2 33a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM13 25Q15 -4 49 16L52 25M20 43Q16.26 49.40 12 57M44 43Q47.66 49.45 52 57M32 46V60\" stroke-width=\"3.55\"/></g>"],"281":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M22 27l6 -9\" stroke-width=\"5\"/><path d=\"M9 59H57L54 52H13ZM26 52Q61 36 40 19L44 13Q75 37 41 52M14 30Q20.86 18.48 29 5L41 12Q33.22 23.23 25 37ZM8 40H34\" stroke-width=\"1.6\"/><path d=\"M24 13l12 7M17 33l-2 4\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M9 59H57L54 52H13ZM26 52Q61 36 40 19L44 13Q75 37 41 52M14 30Q20.86 18.48 29 5L41 12Q33.22 23.23 25 37ZM8 40H34\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M22 27l6 -9\" stroke-width=\"5\"/><path d=\"M9 59H57L54 52H13ZM26 52Q61 36 40 19L44 13Q75 37 41 52M14 30Q20.86 18.48 29 5L41 12Q33.22 23.23 25 37ZM8 40H34\" stroke-width=\"3.55\"/></g>"],"282":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 38v14\" stroke-width=\"5\"/><path d=\"M20 6H44V13H20ZM24 13V50Q32 67 40 50V13M24 33q4 -4 8 0t8 0\" stroke-width=\"1.6\"/><path d=\"M28 43a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM33 24a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M20 6H44V13H20ZM24 13V50Q32 67 40 50V13M24 33q4 -4 8 0t8 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M32 38v14\" stroke-width=\"5\"/><path d=\"M20 6H44V13H20ZM24 13V50Q32 67 40 50V13M24 33q4 -4 8 0t8 0\" stroke-width=\"3.55\"/></g>"],"283":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M17 54h31\" stroke-width=\"5\"/><path d=\"M20 5H44V12H20ZM25 12V26L6 54Q4 59 13 59H51Q61 59 57 53L39 26V12M16 39Q24 35 32 39T48 39\" stroke-width=\"1.6\"/><path d=\"M21 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM31 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM38 46a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M20 5H44V12H20ZM25 12V26L6 54Q4 59 13 59H51Q61 59 57 53L39 26V12M16 39Q24 35 32 39T48 39\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#d0baf7\" d=\"M17 54h31\" stroke-width=\"5\"/><path d=\"M20 5H44V12H20ZM25 12V26L6 54Q4 59 13 59H51Q61 59 57 53L39 26V12M16 39Q24 35 32 39T48 39\" stroke-width=\"3.55\"/></g>"],"284":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 10v6\" stroke-width=\"5\"/><path d=\"M7 6H22V36Q32 53 42 36V6H57V36C55 67 8 67 7 36ZM7 19H22M42 19H57\" stroke-width=\"1.6\"/><path d=\"M12 33q1 19 19 20\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M7 6H22V36Q32 53 42 36V6H57V36C55 67 8 67 7 36ZM7 19H22M42 19H57\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 10v6\" stroke-width=\"5\"/><path d=\"M7 6H22V36Q32 53 42 36V6H57V36C55 67 8 67 7 36ZM7 19H22M42 19H57\" stroke-width=\"3.55\"/></g>"],"285":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 32h4\" stroke-width=\"5\"/><path d=\"M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM18 6C31 -3 62 52 46 58C30 65 3 14 18 6ZM46 6C60 12 33 64 18 58C2 51 32 -2 46 6Z\" stroke-width=\"1.6\"/><path d=\"M53 26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM28 49a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM18 6C31 -3 62 52 46 58C30 65 3 14 18 6ZM46 6C60 12 33 64 18 58C2 51 32 -2 46 6Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#BBCDF9\" d=\"M30 32h4\" stroke-width=\"5\"/><path d=\"M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM2 32a30 10 0 1 0 60 0a30 10 0 1 0 -60 0ZM18 6C31 -3 62 52 46 58C30 65 3 14 18 6ZM46 6C60 12 33 64 18 58C2 51 32 -2 46 6Z\" stroke-width=\"3.55\"/></g>"],"286":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M10 15l7 7\" stroke-width=\"5\"/><path d=\"M17 32Q23.96 25.16 32 17L47 32Q40.04 38.84 32 47ZM4 15Q8.98 9.86 15 4L28 17Q22.98 22.10 17 28ZM36 47Q41.18 42.06 47 36L60 49Q54.95 54.07 49 60ZM15 38Q20.05 43.07 26 49Q12 54 15 38ZM44 18Q52 18 52 10\" stroke-width=\"1.6\"/><path d=\"M10 21Q14.86 15.74 21 10M43 53Q47.77 48.57 53 43M43 10q3 0 3 -4\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M17 32Q23.96 25.16 32 17L47 32Q40.04 38.84 32 47ZM4 15Q8.98 9.86 15 4L28 17Q22.98 22.10 17 28ZM36 47Q41.18 42.06 47 36L60 49Q54.95 54.07 49 60ZM15 38Q20.05 43.07 26 49Q12 54 15 38ZM44 18Q52 18 52 10\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#9bd1f9\" d=\"M10 15l7 7\" stroke-width=\"5\"/><path d=\"M17 32Q23.96 25.16 32 17L47 32Q40.04 38.84 32 47ZM4 15Q8.98 9.86 15 4L28 17Q22.98 22.10 17 28ZM36 47Q41.18 42.06 47 36L60 49Q54.95 54.07 49 60ZM15 38Q20.05 43.07 26 49Q12 54 15 38ZM44 18Q52 18 52 10\" stroke-width=\"3.55\"/></g>"],"287":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M14 51l15 -16\" stroke-width=\"5\"/><path d=\"M7 51Q19.52 38.68 34 24L42 32Q29.09 44.40 15 60ZM23 14Q27.78 9.58 33 4L55 26Q49.74 30.86 44 37ZM35 6Q52 4 61 21L47 16\" stroke-width=\"1.6\"/><path d=\"M14 51l15 -16M30 14l11 11\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M7 51Q19.52 38.68 34 24L42 32Q29.09 44.40 15 60ZM23 14Q27.78 9.58 33 4L55 26Q49.74 30.86 44 37ZM35 6Q52 4 61 21L47 16\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M14 51l15 -16\" stroke-width=\"5\"/><path d=\"M7 51Q19.52 38.68 34 24L42 32Q29.09 44.40 15 60ZM23 14Q27.78 9.58 33 4L55 26Q49.74 30.86 44 37ZM35 6Q52 4 61 21L47 16\" stroke-width=\"3.55\"/></g>"],"288":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M18 28h28\" stroke-width=\"5\"/><path d=\"M13 21H51V32Q51 48 32 48Q13 48 13 32ZM22 21V5M42 21V5M32 48V54Q32 62 49 58\" stroke-width=\"1.6\"/><path d=\"M18 28h28M19 33h10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M13 21H51V32Q51 48 32 48Q13 48 13 32ZM22 21V5M42 21V5M32 48V54Q32 62 49 58\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#BBCDF9\" d=\"M18 28h28\" stroke-width=\"5\"/><path d=\"M13 21H51V32Q51 48 32 48Q13 48 13 32ZM22 21V5M42 21V5M32 48V54Q32 62 49 58\" stroke-width=\"3.55\"/></g>"],"289":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M25 44h12\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 28q7 -12 13 0M36 28q7 -12 13 0M16 35Q31 42 46 35Q31 64 16 35Z\" stroke-width=\"1.6\"/><path d=\"M9 33l4 -3M49 34l4 -3\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 28q7 -12 13 0M36 28q7 -12 13 0M16 35Q31 42 46 35Q31 64 16 35Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#F3BFE1\" d=\"M25 44h12\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 28q7 -12 13 0M36 28q7 -12 13 0M16 35Q31 42 46 35Q31 64 16 35Z\" stroke-width=\"3.55\"/></g>"],"290":["<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M42 4h9\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 30q7 7 13 0M35 30q7 7 13 0M26 44a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM41 4h11l-10 11h11\" stroke-width=\"1.6\"/><path d=\"M20 22h6M36 22h6\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0.72 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 30q7 7 13 0M35 30q7 7 13 0M26 44a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM41 4h11l-10 11h11\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0.72 32 32)\"><path stroke=\"#d0baf7\" d=\"M42 4h9\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M13 30q7 7 13 0M35 30q7 7 13 0M26 44a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM41 4h11l-10 11h11\" stroke-width=\"3.55\"/></g>"],"291":["<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 21l10 7\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 20l14 9M50 20l-14 9M21 28v5M41 28v5M20 46q11 -14 22 0\" stroke-width=\"1.6\"/><path d=\"M34 10v5h5M43 15h4v-5M34 24v-5h5\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.16 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 20l14 9M50 20l-14 9M21 28v5M41 28v5M20 46q11 -14 22 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.16 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 21l10 7\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 20l14 9M50 20l-14 9M21 28v5M41 28v5M20 46q11 -14 22 0\" stroke-width=\"3.55\"/></g>"],"292":["<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M20 35v5\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 27l13 -6M50 27l-13 -6M20 27Q9 44 20 44Q30 44 20 27M42 27Q32 44 42 44Q52 44 42 27M25 48q6 -8 12 0\" stroke-width=\"1.6\"/><path d=\"M16 16l8 -4\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.88 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 27l13 -6M50 27l-13 -6M20 27Q9 44 20 44Q30 44 20 27M42 27Q32 44 42 44Q52 44 42 27M25 48q6 -8 12 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.88 32 32)\"><path stroke=\"#9bd1f9\" d=\"M20 35v5\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M12 27l13 -6M50 27l-13 -6M20 27Q9 44 20 44Q30 44 20 27M42 27Q32 44 42 44Q52 44 42 27M25 48q6 -8 12 0\" stroke-width=\"3.55\"/></g>"],"293":["<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 22l6 7 6 -7\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 34C-1 18 15 13 20 21C29 11 39 22 20 34ZM43 34C23 18 38 13 43 21C52 11 62 22 43 34ZM20 40q11 16 22 0\" stroke-width=\"1.6\"/><path d=\"M12 38l4 -2M46 36l4 2\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(0 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 34C-1 18 15 13 20 21C29 11 39 22 20 34ZM43 34C23 18 38 13 43 21C52 11 62 22 43 34ZM20 40q11 16 22 0\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(0 32 32)\"><path stroke=\"#F3BFE1\" d=\"M14 22l6 7 6 -7\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M20 34C-1 18 15 13 20 21C29 11 39 22 20 34ZM43 34C23 18 38 13 43 21C52 11 62 22 43 34ZM20 40q11 16 22 0\" stroke-width=\"3.55\"/></g>"],"294":["<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M48 6q9 -8 11 0\" stroke-width=\"5\"/><path d=\"M47 52A27 27 0 1 0 23 58M17 26h8M36 22h8M21 36h12M29 61Q26.58 52.61 23 43Q25 39 29 42L33 49V34Q37 29 39 34V42Q55 39 48 61Z\" stroke-width=\"1.6\"/><path d=\"M48 6q9 -8 11 0q1 4 -5 6v3M54 19v1\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-2.88 32 32)\"><path d=\"M47 52A27 27 0 1 0 23 58M17 26h8M36 22h8M21 36h12M29 61Q26.58 52.61 23 43Q25 39 29 42L33 49V34Q37 29 39 34V42Q55 39 48 61Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-2.88 32 32)\"><path stroke=\"#BBCDF9\" d=\"M48 6q9 -8 11 0\" stroke-width=\"5\"/><path d=\"M47 52A27 27 0 1 0 23 58M17 26h8M36 22h8M21 36h12M29 61Q26.58 52.61 23 43Q25 39 29 42L33 49V34Q37 29 39 34V42Q55 39 48 61Z\" stroke-width=\"3.55\"/></g>"],"295":["<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M21 40h20\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M19 24v5M43 24v5M20 40h22M24 37v6M31 37v6M38 37v6M43 40l5 5\" stroke-width=\"1.6\"/><path d=\"M16 18h7M39 18h7\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(2.16 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M19 24v5M43 24v5M20 40h22M24 37v6M31 37v6M38 37v6M43 40l5 5\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(2.16 32 32)\"><path stroke=\"#98DFED\" d=\"M21 40h20\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M19 24v5M43 24v5M20 40h22M24 37v6M31 37v6M38 37v6M43 40l5 5\" stroke-width=\"3.55\"/></g>"],"296":["<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M14 27h10\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M6 24H56M10 24Q17 46 28 24M34 24Q44 46 53 24M22 43q12 8 20 -2\" stroke-width=\"1.6\"/><path d=\"M13 27l4 4M38 27l5 5\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-0.72 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M6 24H56M10 24Q17 46 28 24M34 24Q44 46 53 24M22 43q12 8 20 -2\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-0.72 32 32)\"><path stroke=\"#9bd1f9\" d=\"M14 27h10\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M6 24H56M10 24Q17 46 28 24M34 24Q44 46 53 24M22 43q12 8 20 -2\" stroke-width=\"3.55\"/></g>"],"297":["<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 44h16\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M10 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM33 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM30 28h3M20 25v6M43 25v6M25 44h13\" stroke-width=\"1.6\"/><path d=\"M4 12L1 6M9 7L8 1M53 8l4 -6\" stroke-width=\"1.12\"/></g><path d=\"M6 67Q17.51 66.18 31 65L18 69Q31.72 66.59 48 65L41 69Q49.76 67.76 60 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M10 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM33 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM30 28h3M20 25v6M43 25v6M25 44h13\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-3.5999999999999996 32 32)\"><path stroke=\"#BBCDF9\" d=\"M23 44h16\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M10 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM33 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM30 28h3M20 25v6M43 25v6M25 44h13\" stroke-width=\"3.55\"/></g>"],"298":["<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M29 12l12 4\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M14 24l11 9M25 24l-11 9M36 24l11 9M47 24l-11 9M19 45l6 -4 6 5 6 -5 6 4\" stroke-width=\"1.6\"/><path d=\"M29 9l14 5 -2 6 -14 -5Z\" stroke-width=\"1.12\"/></g><path d=\"M7 68Q13.96 66.90 22 65L18 68Q33.24 67.24 51 65M38 69Q46.75 68.14 57 67\" stroke-width=\"1.05\"/>","<g transform=\"rotate(1.44 32 32)\"><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M14 24l11 9M25 24l-11 9M36 24l11 9M47 24l-11 9M19 45l6 -4 6 5 6 -5 6 4\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(1.44 32 32)\"><path stroke=\"#F3BFE1\" d=\"M29 12l12 4\" stroke-width=\"5\"/><path d=\"M4 32a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z  M14 24l11 9M25 24l-11 9M36 24l11 9M47 24l-11 9M19 45l6 -4 6 5 6 -5 6 4\" stroke-width=\"3.55\"/></g>"],"299":["<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M28 39h6\" stroke-width=\"5\"/><path d=\"M10 46A27 27 0 1 1 53 46M18 54Q31 63 45 54M13 27l7 -7 6 7M36 27l7 -7 6 7M24 35H38Q31 55 24 35ZM8 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6ZM51 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6Z\" stroke-width=\"1.6\"/><path d=\"M6 38v6M11 38v6M51 38v6M56 38v6\" stroke-width=\"1.12\"/></g><path d=\"M5 67Q13.76 66.25 24 65L17 69Q30.28 67.09 46 66L39 69Q48.22 67.79 59 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(-1.44 32 32)\"><path d=\"M10 46A27 27 0 1 1 53 46M18 54Q31 63 45 54M13 27l7 -7 6 7M36 27l7 -7 6 7M24 35H38Q31 55 24 35ZM8 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6ZM51 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6Z\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(-1.44 32 32)\"><path stroke=\"#98DFED\" d=\"M28 39h6\" stroke-width=\"5\"/><path d=\"M10 46A27 27 0 1 1 53 46M18 54Q31 63 45 54M13 27l7 -7 6 7M36 27l7 -7 6 7M24 35H38Q31 55 24 35ZM8 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6ZM51 37h4q6 0 6 6v5q0 6 -6 6h-4q-6 0 -6 -6v-5q0 -6 6 -6Z\" stroke-width=\"3.55\"/></g>"],"300":["<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M20 38q12 8 23 0\" stroke-width=\"5\"/><path d=\"M3 14Q6.41 34.61 9 59M61 14Q58.29 34.71 55 59M4 21Q30 48 60 21Q35 78 4 21ZM11 22a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM27 29Q39 24 48 30\" stroke-width=\"1.6\"/><path d=\"M15 22q4 4 8 0M37 7h10l-10 10h10\" stroke-width=\"1.12\"/></g><path d=\"M4 67Q18 64 32 65L20 69Q34.79 67.68 52 65M42 68Q50.76 67.22 61 66\" stroke-width=\"1.05\"/>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path d=\"M3 14Q6.41 34.61 9 59M61 14Q58.29 34.71 55 59M4 21Q30 48 60 21Q35 78 4 21ZM11 22a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM27 29Q39 24 48 30\" stroke-width=\"3.55\"/></g>","<g transform=\"rotate(3.5999999999999996 32 32)\"><path stroke=\"#BCEBE9\" d=\"M20 38q12 8 23 0\" stroke-width=\"5\"/><path d=\"M3 14Q6.41 34.61 9 59M61 14Q58.29 34.71 55 59M4 21Q30 48 60 21Q35 78 4 21ZM11 22a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM27 29Q39 24 48 30\" stroke-width=\"3.55\"/></g>"]};
;
const JarooPen=(()=>{const ink='#141e36';function body(r,c=false,mini=false){return mini?JAROO_PEN_VARIANTS[r[0]][c?2:1]:c?JAROO_PEN_VARIANTS[r[0]][0]:r[3]}
function svg(r,c=false,size=300){
 let mini=size<25
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 80 82" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" color="'+ink+'" stroke="currentColor" stroke-width="'+(mini?2.6:1.6)+'" stroke-linecap="round" stroke-linejoin="round">'+body(r,c,mini)+'</svg>'
}
return {svg,body}
})()
;
const JDInk=(()=>{
 function body(id,paint=false){return JarooPen.body(JAROO_ONE_INK[id-1],paint,false)}
 function svg(id,paint=false){return JarooPen.svg(JAROO_ONE_INK[id-1],paint,300).replace('width="300" height="300" aria-hidden="true"','data-art="'+id+'" role="img" aria-label="'+JAROO_ONE_INK[id-1][1]+'"')}
 function prop(id,paint=false){return '<g transform="scale(1.42) translate(-32 -32)" stroke="#141e36" color="#141e36" stroke-width="1.6" fill="none">'+body(({45:169,50:170,150:274})[id]||id,paint)+'</g>'}
 return Object.freeze({body,svg,prop})
})();


    const JarooDuo=(()=>{
const names=Object.freeze(["커피", "타이핑", "요약", "업데이트", "자동차", "회의", "파일", "휴식", "고민", "안경 고쳐 쓰기", "기지개", "담배 한 대", "아이의 설명", "콧수염 장난", "음악 감상", "스케치", "돋보기 검토", "버그 추적", "로켓 발사", "트로피", "종이비행기", "파일 업로드", "독서", "여행 계획", "계산기", "심야 작업", "손 인사", "운전", "모래시계", "아이디어"])
const ink='#141e36',paper='#ffffff',gold='#BCEBE9',mint='#ACF0DC',pink='#F3BFE1',blue='#C8E4FA',pi=Math.PI,si=Math.sin,co=Math.cos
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
const glasses='<g class="spectacles">'+p(metal,'none',4.5)+p(metal,'none',1.6,'#c3c7cc')+p(rim,'none',3.4)+p(rim,'none',1.55,'#b9bdc2')+p('M-54 6l5 -6M-52 11l4 -5M12 9l4 -5','none',2,'#DCD2FB')+'</g>'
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
function pageSheet(j){return p('M-80 -4L53 -17L81 0L-42 17Z',j%5===1?'#BCEBE9':paper,3)+p('M-78 -2L-40 20L67 5M-41 -4L22 -11M-15 2L36 -5','none',1.7)}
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
    let painted=false,rules;
    try{painted=localStorage.getItem('jaroo.calendar.oneInk')==='color'}catch{}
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
        strip=el('div');strip.style.cssText='position:fixed;pointer-events:none;align-items:center;gap:8px;overflow:hidden;color:#141E36;font-size:11px;line-height:15px';
        strip.setAttribute('aria-hidden','true');
        stripPose=el('img');stripPose.style.cssText='height:100%;width:80px;object-fit:contain';
        const body=el('div');body.style.cssText='flex:1;min-width:0;padding:0 8px 0 0';
        stripClock=el('b');stripClock.style.cssText='display:block;white-space:nowrap;font-size:10px';
        stripNote=el('div');stripNote.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600';
        const track=el('div');track.style.cssText='position:relative;margin:3px 0;height:7px;border-radius:3px;background:#d4dcdf;box-shadow:inset 0 1px 2px #141E3640';
        stripFill=el('div');stripFill.style.cssText='height:100%;border-radius:3px;background:linear-gradient(#BCEBE9,#ACF0DC 42%,#25b89d 95%)';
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
      .jdcard{display:block;font:12px/1.4 var(--jd-body,"IBM Plex Mono","Pretendard Variable",Pretendard,sans-serif);color:#141E36;background:linear-gradient(135deg,transparent 46%,#AAB6C424 48% 52%,transparent 54%) 0 0/14px 14px,#eff1f3;border-block:1px solid #596371;padding:9px 12px;box-sizing:border-box;pointer-events:auto;max-width:100%;text-align:left}
      .jdcard[hidden]{display:none!important}.jdtop{display:flex;justify-content:space-between;align-items:center;gap:4px}.jdlabel{background:#30383f;color:white;font-size:11px;font-weight:700;padding:1px 5px;transform:rotate(-1deg)}
      .jdscene{display:flex;position:relative;justify-content:center;align-items:center;height:clamp(94px,13vh,158px)}.jdpose{height:100%;max-width:85%;object-fit:contain}.jdprop{position:absolute;width:18%;right:0;top:9px;animation:jdFloat 3s ease-in-out infinite alternate}
      .jdbar{height:8px;background:#d5dde0;box-shadow:inset 0 2px 3px #16253330;border-radius:3px;position:relative;margin:25px 0 7px}.jdbar:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),#36456638 calc(10% - 1px) 10%)}.jdfill{height:100%;background:linear-gradient(#BCEBE9,#ACF0DC 44%,#37c5af 82%,#1f897a);border-radius:3px}.jdwalk{position:absolute;bottom:6px;width:22px;transform:translateX(-50%);animation:jdStep .5s infinite alternate}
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
      ghost=el('img','jdghost');ghost.hidden=true;ghost.src=image('<svg viewBox="0 0 240 220" fill="none" stroke="#141E36" stroke-width="4">'+JarooDuo.ai(1,120,110,0,1,false,true)+'</svg>');shadow.append(ghost);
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
      walker.src=image('<svg viewBox="-100 -100 200 305" fill="white" stroke="#141E36" stroke-width="12" stroke-linecap="round">'+JarooDuo.face(0,0,0,0,false)+'<path d="M-23 76L-38 146H33L20 76Z"/><path d="M-13 146l-25 45M13 146l25 45">'+(reduce.matches?'':'<animate attributeName="d" values="M-13 146l-25 45M13 146l25 45;M-13 146l26 45M13 146l-26 45;M-13 146l-25 45M13 146l25 45" dur=".65s" repeatCount="indefinite"/>')+'</path></svg>');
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
