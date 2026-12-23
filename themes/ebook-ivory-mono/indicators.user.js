// ==UserScript==
// @name         Jaroo E-book · Role Indicators & Clock Skin
// @namespace    jaroo.theme.ebook.ivory-mono
// @version      0.3.31
// @description  E-book role markers, sidebar presentation, outline and safe composer attachment layout. No editable text mutation; Clock owns its first paint.
// @match        https://chatgpt.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/indicators.user.js
// @downloadURL  https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/indicators.user.js
// ==/UserScript==

(() => {
  'use strict';

  const RUNTIME = '__jarooEbookIvoryMonoV1';
  try { window[RUNTIME]?.dispose?.(); } catch (_) {}
  // Short, low-specificity first-paint bridge while Stylus is being injected.
  // No page hiding, network, periodic polling or durable style override.
  function installFirstPaint(css, readyToken, id) {
    let style=null, wait=null, timer=0, stopped=false;
    function stop(){
      if(stopped)return;
      stopped=true;wait?.disconnect();wait=null;
      if(timer)clearTimeout(timer);timer=0;style?.remove();style=null;
    }
    function check(){
      if(stopped)return true;
      const root=document.documentElement;
      if(!root)return false;
      if(getComputedStyle(root).getPropertyValue(readyToken).trim()){stop();return true;}
      return false;
    }
    function attach(){
      if(stopped||!document.documentElement||check()||style)return;
      style=document.createElement('style');style.id=id;style.textContent=css;
      (document.head||document.documentElement).appendChild(style);
    }
    timer=setTimeout(stop,1600);
    if(document.documentElement)attach();
    else{wait=new MutationObserver(()=>{if(document.documentElement){wait?.disconnect();wait=null;attach();}});wait.observe(document,{childList:true});}
    return {check,dispose:stop};
  }
  const firstPaint=installFirstPaint("@font-face {\n    font-family:\"Jaroo Plex Latin\";\n    src:local(\"IBM Plex Mono Regular\"),local(\"IBMPlexMono-Regular\"),local(\"IBM Plex Mono\");\n    font-weight:400;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Plex Latin\";\n    src:local(\"IBM Plex Mono Medium\"),local(\"IBMPlexMono-Medium\"),local(\"IBM Plex Mono\");\n    font-weight:500;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Plex Latin\";\n    src:local(\"IBM Plex Mono SemiBold\"),local(\"IBMPlexMono-SemiBold\"),local(\"IBM Plex Mono\");\n    font-weight:600;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n  @font-face {\n    font-family:\"Jaroo Plex Latin\";\n    src:local(\"IBM Plex Mono Bold\"),local(\"IBMPlexMono-Bold\"),local(\"IBM Plex Mono\");\n    font-weight:700;\n    font-style:normal;\n    unicode-range:U+0021-007E,U+00A1-024F,U+1E00-1EFF,U+20AC;\n  }\n@media(forced-colors:none){\n:where(html){color-scheme:light!important;--jaroo-boot-font:\"Jaroo Plex Latin\",\"Pretendard Variable\",\"Pretendard\",sans-serif;--font-sans:var(--jaroo-boot-font)!important;--main-surface-primary:#EFF1F2!important;--main-surface-primary-inverse:#292D30!important;--main-surface-secondary:#F5F6F6!important;--main-surface-tertiary:#E4E8EA!important;--sidebar-surface-primary:#E7EAEB!important;--sidebar-surface-secondary:#E4E8EA!important;--sidebar-surface-tertiary:#F5F6F6!important;--bg-primary:#EFF1F2!important;--bg-secondary:#F5F6F6!important;--bg-tertiary:#E4E8EA!important;--text-primary:#292D30!important;--text-secondary:#535B60!important;--border-light:#C5CDD0!important;--border-medium:#89979E!important}\n:where(html,body){background-color:#EFF1F2!important;color:#292D30!important;font-family:var(--jaroo-boot-font)!important}\n:where(#stage-sidebar,#stage-slideover-sidebar,#slate-sidebar,[data-testid=\"sidebar\"]){background-color:#E7EAEB!important;color:#292D30!important}\n:where(#page-header,[data-testid=\"conversation-header\"]){background-color:#EFF1F2!important;color:#292D30!important}\n:where(#thread,[data-testid=\"conversation-panel\"],[data-testid=\"conversation-thread\"],main,[role=\"main\"]){background-color:#EFF1F2!important;background-image:linear-gradient(to right,rgba(85,97,105,.018) 1px,transparent 1px),linear-gradient(to bottom,rgba(85,97,105,.018) 1px,transparent 1px)!important;background-size:22px 22px!important;background-repeat:repeat!important}\n:where(#composer-background:has(:is(#prompt-textarea,[data-testid=\"prompt-textarea\"],.ProseMirror[contenteditable=\"true\"]))){background-color:#F5F6F6!important;border:2.5px solid #303438!important;border-radius:24px!important;box-shadow:none!important}\n:where(#prompt-textarea,[data-testid=\"prompt-textarea\"]){font-family:var(--jaroo-boot-font)!important;color:#292D30!important}\n}",'--ebook-theme-version','jaroo-ebook-first-paint');
  const CLOCK_HOST = 'jaroo-clock-overlay-v25';
  const SIDE_ROOTS = '#stage-sidebar,#stage-slideover-sidebar,#slate-sidebar,[data-testid="sidebar"]';
  const TITLE_SELECTORS = '[data-thread-title="true"],[data-marquee-text],span.truncate,div.truncate,span[dir="auto"]';
  const ROLE_NAMES = Object.freeze({
    '☆': 'master', '★': 'master',
    '▷': 'plan', '▶': 'plan',
    '○': 'manage',
    '●': 'produce',
    '>': 'action', '›': 'action'
  });
  const ROLE_MARKER = /^\s*((?:\[(?:완료|중단|보류)\]\s*)?)([☆★▷▶○●>›])(?=\s|$)/u;
  const CLEANUP_GLYPH = '[data-ebook-glyph="true"]';


  // Clock and Status are independent first-paint E-book modules.

  let disposed = false;
  let frame = 0;
  let recoverTimer = 0;
  let observedRoots = [];
  const PASS={NAV:1,COMPOSER:2,SENT:4,HEADER:8,DIVIDER:32};
  const ALL=47;
  let dirty=0,lastRoute=location.pathname,lastRecovery=0;
  const timings={nav:0,composer:0,sent:0,header:0,divider:0,runs:0};
  const perfPasses={},perfEvents={scheduled:0,coalesced:0,hiddenDeferred:0,scrollDeferred:0,inputDeferred:0};
  let visualScrollAt=-Infinity,visualQueuedAt=-Infinity,visualDelay=0,visualUrgent=false;
  const OWN_NODE='[data-ebook-top-hatch-layer="true"],[data-ebook-project-count-layer="true"],[data-ebook-project-count],[data-ebook-upload-divider="true"],[data-ebook-glyph="true"],.jaroo-native-badge';
  const USER_NODE='[data-message-author-role="user"],[data-user-message-bubble="true"],[data-user-message]';
  const EDITOR_NODE='#prompt-textarea,[data-testid="prompt-textarea"],[data-composer-input] .ProseMirror[contenteditable="true"]';
  const HEADER_NODE='#page-header,[data-testid="conversation-header"],[role="banner"]';
  const PROJECT_ROW='[data-app-action-sidebar-project-row]';
  const isOwnNode=node=>{
    const el=node?.nodeType===1?node:node?.parentElement;
    return !!el?.closest?.(OWN_NODE);
  };
  function ownMutation(m) {
    if(isOwnNode(m.target))return true;
    if(!m.addedNodes.length&&!m.removedNodes.length)return false;
    for(const n of m.addedNodes)if(!isOwnNode(n))return false;
    for(const n of m.removedNodes)if(!isOwnNode(n))return false;
    return true;
  }
  const observer=new MutationObserver(records=>{
    if(document.hidden){dirty|=PASS.NAV|PASS.HEADER;return;}
    if(records.some(m=>!ownMutation(m)))schedule(PASS.NAV|PASS.HEADER);
  });
  let pageObserver=null;
  const touched = new Set();
  const errors = { missingTitle: 0, missingPrefix: 0, wrapped: 0 };

  function sidebarRoots() {
    const all = [...document.querySelectorAll(SIDE_ROOTS)];
    return all.filter(node => !all.some(parent => parent !== node && parent.contains(node)));
  }

  function roleIn(text) {
    if (!text || typeof text !== 'string') return null;
    const match = ROLE_MARKER.exec(text);
    if (!match) return null;
    const role = ROLE_NAMES[match[2]];
    if (!role) return null;
    const index = match[0].length - match[2].length;
    const lifecycle = /^\s*\[(완료|중단|보류)\]/u.exec(text)?.[1];
    return { role, index, symbol: match[2], lifecycle };
  }

  function firstValidText(element) {
    if (!element) return null;
    const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    let checked = 0;
    while ((node = walk.nextNode()) && checked < 40) {
      checked++;
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (node.parentElement?.closest?.(`${CLEANUP_GLYPH},script,style,svg,[aria-hidden="true"]`)) continue;
      const match=roleIn(node.nodeValue);
      if(match)return {node,match};
    }
    return null;
  }

  function titleNode(anchor,candidates) {
    // Prefer the native text container; never process buttons/icons inside the row.
    const options = Array.from(candidates).filter(el => !el.closest('button,[role="button"],svg'));
    for (const el of options) if (el.matches('[data-ebook-role]') || firstValidText(el)) return el;
    return firstValidText(anchor) ? anchor : null;
  }

  // Lifecycle is independent of the optional organizational role glyph.
  const CHAT_LIFECYCLE_ATTR='data-ebook-chat-lifecycle';
  function chatLifecycle(text) {
    const tag=/^\s*\[(완료|중단)\]/u.exec(text||'')?.[1];
    return tag==='완료'?'done':tag==='중단'?'stopped':null;
  }
  function syncChatLifecycle(anchor,candidates) {
    const excluded='button,[role="button"],svg,[aria-hidden="true"],.sr-only,.jaroo-native-badge,[data-jaroo-status-slot]';
    const options=Array.from(candidates).filter(el=>!el.closest(excluded));
    const title=options.find(el=>chatLifecycle(el.textContent))||
      (chatLifecycle(anchor.textContent)?anchor:null);
    for(const el of [anchor,...anchor.querySelectorAll('['+CHAT_LIFECYCLE_ATTR+']')]) {
      if(el!==title&&el.hasAttribute(CHAT_LIFECYCLE_ATTR))el.removeAttribute(CHAT_LIFECYCLE_ATTR);
    }
    if(title) {
      const state=chatLifecycle(title.textContent);
      if(title.getAttribute(CHAT_LIFECYCLE_ATTR)!==state)title.setAttribute(CHAT_LIFECYCLE_ATTR,state);
    }
  }

  function syncRolePresentation(title, info) {
    if(title.getAttribute('data-ebook-role')!==info.role)title.setAttribute('data-ebook-role',info.role);
    const state=info.lifecycle==='완료'?'done':info.lifecycle==='중단'?'stopped':info.lifecycle==='보류'?'paused':null;
    if(state) {
      if(title.getAttribute('data-ebook-life-cycle')!==state)title.setAttribute('data-ebook-life-cycle',state);
    } else if(title.hasAttribute('data-ebook-life-cycle'))title.removeAttribute('data-ebook-life-cycle');
    touched.add(title);
  }

  function decorate(anchor,candidates) {
    if (!anchor?.isConnected || !anchor.matches('a[href*="/c/"]')) return;
    const title = titleNode(anchor,candidates);
    if (!title) { errors.missingTitle++; return; }
    if (title.hasAttribute('data-ebook-role') && title.querySelector(CLEANUP_GLYPH)) {
      // A native rename can reuse the decorated DOM. Re-read the aggregate
      // title on every observed change instead of retaining its old lifecycle.
      const current=roleIn(title.textContent||'');
      if(current) { syncRolePresentation(title,current); return; }
    }
    const match = firstValidText(title);
    if (!match) {
      // Native text replacement may remove the old glyph but keep its element.
      if(!title.querySelector(CLEANUP_GLYPH)){
        title.removeAttribute('data-ebook-role');
        title.removeAttribute('data-ebook-life-cycle');
        touched.delete(title);
      }
      errors.missingPrefix++; return;
    }
    const {node, match: info} = match;
    if (!node.parentNode || !node.nodeValue) return;
    // Use Text.splitText: aggregate textContent and native href/data remain identical.
    // We isolate the source symbol visually without rewriting or persisting the chat title.
    const splitIndex = info.index;
    const markerPart = node.splitText(splitIndex);
    // Also isolate any whitespace immediately following the prefix so layout has no gap.
    const trailing = (/^\s*/u.exec(markerPart.nodeValue.slice(info.symbol.length)) || [''])[0];
    markerPart.splitText(info.symbol.length + trailing.length);
    const hidden = document.createElement('span');
    hidden.setAttribute('data-ebook-glyph', 'true');
    hidden.textContent = markerPart.nodeValue;
    markerPart.replaceWith(hidden);
    syncRolePresentation(title, info);
    errors.wrapped++;
    // Aggregate DOM text remains identical; React source data and attributes are untouched.
  }


  /* Dot unread counter: visual marker only, leaves native content intact.
     Mark the numeric leaf under the exact sidebar 'Dot' link/button. */

  function markDotCounter() {
    // Search the Dot navigation row only. The number can be a sibling of its
    // anchor; previous versions incorrectly searched the anchor alone.
    const marked=new Set();
    for (const root of navigationQueryRoots()) {
      if (!root.isConnected) continue;
      const known=[...root.querySelectorAll('[data-ebook-quick-label="dot"]')];
      const matches=known.length?known:[...root.querySelectorAll('a,button,[role="button"],span,div')].filter(el=>
        el.children.length===0 && (el.textContent||'').trim()==='Dot');
      for (const label of matches) {
        let parent=label;
        for(let level=0;level<5 && parent && parent!==root;level++,parent=parent.parentElement) {
          const aggregate=(parent.textContent||'').replace(/\s+/g,'').trim();
          if(!/^Dot\d{1,3}$/iu.test(aggregate))continue;
          const numeric=[...parent.querySelectorAll('span,div,small')].filter(el=>
            el.children.length===0 && /^\d{1,3}$/u.test((el.textContent||'').trim()));
          const lr=label.getBoundingClientRect();
          const badge=numeric.find(el=>{
            const br=el.getBoundingClientRect();
            return (br.width===0 || Math.abs(br.top-lr.top)<36) &&
              (!br.width || br.left>lr.left);
          })||numeric.at(-1);
          if(badge){marked.add(badge);break;}
        }
      }
    }
    for(const el of document.querySelectorAll('[data-ebook-dot-counter="true"]')) {
      if(!marked.has(el))el.removeAttribute('data-ebook-dot-counter');
    }
    for(const el of marked) {
      if(!el.hasAttribute('data-ebook-dot-counter'))
        el.setAttribute('data-ebook-dot-counter','true');
    }
  }


  /* v0.2.24 — keep the known New Chat detector; find the real Dot text
     even when the native app uses a div/label or an alternate navigation
     wrapper. Only the literal label is styled, never its count or icon.
     Direct reversible inline typography avoids stale native leaf rules. */
  const quickDotOriginal=new Map();
  const quickDotProps=['font-family','font-size','font-weight','line-height',
    'letter-spacing','color','-webkit-text-fill-color'];
  const quickControl='button,a,[role="button"],[role="link"],[data-testid*="dot" i]';
  const quickTextCandidates='span,div,p,label,a,button,[role="link"],[role="button"],[data-d-component="text"]';
  const quickDotExclude='[data-message-author-role],[role="dialog"],[role="menu"],'+
    '[data-sidebar-project-kind="local"],[data-app-action-sidebar-project-row],'+
    '[data-thread-title="true"],a[href*="/c/"],[aria-hidden="true"],.sr-only,[hidden],'+
    'svg,[data-ebook-dot-counter="true"],[data-testid="composer"]';
  function navigationQueryRoots() {
    const all=[...new Set([...sidebarRoots(),...document.querySelectorAll(
      'aside,[role="complementary"],[data-ebook-sidebar-seam="true"],[data-ebook-count-rail="true"],[data-ebook-sidebar-top="overlay"]'
    )])].filter(el=>{
      const r=visibleBox(el);
      return r&&r.left>=-4&&r.left<=180&&r.width>=100&&r.width<=720&&r.height>60;
    });
    return all.filter(el=>!all.some(p=>p!==el&&p.contains(el)));
  }
  function isExactDotText(el) {
    if(!el?.isConnected)return false;
    const direct=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue||'').join('');
    return normalizeLabel(direct)==='Dot'&&normalizeLabel(el.textContent)==='Dot'&&!el.closest(quickDotExclude);
  }
  function collectDotLabels(newChatLabels) {
    const result=new Set(),candidates=new Set();
    const roots=navigationQueryRoots();
    for(const root of roots)for(const el of root.querySelectorAll(quickTextCandidates))candidates.add(el);
    const newBoxes=newChatLabels.map(n=>n.getBoundingClientRect());
    function accept(nodes) {
      for(const el of nodes) {
        if(!isExactDotText(el))continue;
        const r=visibleBox(el);
        if(!r||r.left<0||r.left>410||r.top<0)continue;
        if(getComputedStyle(el).visibility==='hidden')continue;
        const native=el.closest(quickControl);
        const root=el.closest(SIDE_ROOTS+',aside,[role="complementary"],[data-ebook-sidebar-seam="true"],[data-ebook-count-rail="true"]');
        const rootRect=root&&visibleBox(root);
        const inRail=!!(rootRect&&rootRect.left>=-3&&rootRect.left<=180&&rootRect.width>=100&&rootRect.width<=720);
        const nearNewChat=newBoxes.some(q=>Math.abs(r.left-q.left)<100&&r.top>=q.top-8&&r.top-q.top<200);
        if(!inRail&&!(native&&nearNewChat))continue;
        if(!nearNewChat&&r.top>(rootRect?.top||0)+480)continue;
        if(native&&native.getBoundingClientRect().left>400)continue;
        if(el.children.length>0&&[...el.children].some(n=>
          !n.matches('svg,[aria-hidden="true"],.sr-only')||normalizeLabel(n.textContent)!==''))continue;
        result.add(el);
      }
    }
    accept(candidates);
    if(!result.size) {
      const fallback=new Set();
      for(const control of document.querySelectorAll(quickControl)) {
        if(control.closest('[data-message-author-role]'))continue;
        if(!/^Dot(?:\s*\d{1,3})?$/u.test(normalizeLabel(control.textContent)))continue;
        fallback.add(control);
        for(const el of control.querySelectorAll(quickTextCandidates))fallback.add(el);
      }
      accept(fallback);
    }
    return result;
  }
  function restoreQuickDotTypography() {
    for(const [el,previous] of quickDotOriginal)restoreStyle(el,previous);
    quickDotOriginal.clear();
  }
  function syncQuickDotTypography(found) {
    const dotEls=new Set([...found].filter(([,kind])=>kind==='dot').map(([el])=>el));
    for(const [el,previous] of quickDotOriginal) {
      if(dotEls.has(el))continue;
      restoreStyle(el,previous);
      quickDotOriginal.delete(el);
    }
    const ref=[...found].find(([,kind])=>kind==='new-chat')?.[0];
    const reference=ref?getComputedStyle(ref):null;
    const tokens=getComputedStyle(document.documentElement);
    const color=reference?.color||tokens.getPropertyValue('--eb-ink').trim()||'#292D30';
    const values={
      'font-family':reference?.fontFamily||tokens.getPropertyValue('--eb-font').trim()||'"Jaroo Plex Latin","Pretendard Variable","Pretendard",sans-serif',
      'font-size':reference?.fontSize||tokens.getPropertyValue('--eb-project-optical-size').trim()||'16px',
      'font-weight':reference?.fontWeight||'650',
      'line-height':reference?.lineHeight||'1.42',
      'letter-spacing':reference?.letterSpacing||'normal',
      'color':color,
      '-webkit-text-fill-color':reference?.getPropertyValue('-webkit-text-fill-color')||color
    };
    for(const el of dotEls) {
      if(!quickDotOriginal.has(el))quickDotOriginal.set(el,snapshotStyle(el,quickDotProps));
      for(const [p,v] of Object.entries(values))makeImportant(el,p,v);
    }
  }
  function markQuickActionLabels() {
    const found=new Map();
    const selector='button span,a span,[role="button"] span,[role="link"] span,'+
      'button [data-d-component="text"],a [data-d-component="text"]';
    function scan(leaves,rail=null) {
      const railRect=rail&&visibleBox(rail);
      const clockRect=rail&&visibleBox(rail.querySelector('#'+CLOCK_HOST));
      for(const el of leaves) {
        if(el.children.length>0)continue;
        const raw=normalizeLabel(el.textContent);
        if(raw!=='새 채팅'&&raw!=='New chat')continue;
        if(el.closest('main,[role="main"],[role="dialog"],[role="menu"],'+
                      '[data-sidebar-cycle-item],[data-sidebar-project-kind="local"],'+
                      '[data-thread-title="true"],[aria-hidden="true"],.sr-only'))continue;
        const nav=el.closest('button,a,[role="button"],[role="link"]');
        if(!nav)continue;
        const rect=el.getBoundingClientRect(),nrect=nav.getBoundingClientRect();
        // New Chat moves down when the dashboard expands. Only relax the
        // old viewport bound for an exact native action in the verified rail.
        const afterClock=railRect&&clockRect&&clockRect.top>=railRect.top-3&&
          rect.top>=clockRect.bottom-3&&rect.top<=clockRect.bottom+180;
        const topLimit=afterClock?Math.min(railRect.bottom,clockRect.bottom+180):360;
        if(rect.width<=0||rect.height<=0||rect.left<0||rect.left>410||
           rect.top<32||rect.top>topLimit||nrect.left>400)continue;
        found.set(el,'new-chat');
      }
    }
    for(const root of navigationQueryRoots())scan(root.querySelectorAll(selector),root);
    if(!found.size)scan(document.querySelectorAll(selector));
    const newChatLabels=[...found.keys()];
    for(const el of collectDotLabels(newChatLabels))found.set(el,'dot');
    syncPresentationMarks('data-ebook-quick-label',found);
    syncQuickDotTypography(found);
  }

  /* v0.2.23 — presentation only, restricted to known project labels,
     one visible outer sidebar, and a paired native Chat/Work switch. */
  const projectMarkerGroups=new Map([
    ['대표실','exec'],['전략기획본부','strategy'],
    ['영업팀','sales'],['BD팀','bd'],['제안팀','proposal'],
    ['디자인팀','design'],['기술운영팀','tech'],['인재개발팀','people'],
    ['경영관리실','management'],['개인비서실','assistant'],
    ['CEO 경영철학과 판단','philosophy']
  ]);
  const normalizeLabel=s=>(s||'').replace(/\s+/gu,' ').trim();
  const visibleBox=el=>{
    if(!el?.isConnected||el.closest('[aria-hidden="true"],.sr-only,[hidden]'))return null;
    const r=el.getBoundingClientRect();
    return r.width>0&&r.height>0?r:null;
  };
  function syncPresentationMarks(attr,wanted) {
    for(const el of document.querySelectorAll('['+attr+']'))
      if(!wanted.has(el))el.removeAttribute(attr);
    for(const [el,value] of wanted)
      if(el.getAttribute(attr)!==value)el.setAttribute(attr,value);
  }
  function numberedProjectGroup(label) {
    const match=/^(0[0-9]|10)\.\s*\S/u.exec(normalizeLabel(label));
    return match?'number-'+match[1]:null;
  }
  function markProjectTitles() {
    const wanted=new Map();
    for(const row of document.querySelectorAll('[data-app-action-sidebar-project-row]')) {
      const root=row.querySelector('[data-marquee-content="true"]')||
        row.querySelector('[data-marquee-text="true"]');
      if(!root)continue;
      // The actual nested visible text leaf, not the wide row or folder icon.
      const leaves=[...root.querySelectorAll('span,div,[data-d-component="text"]')].filter(el=>
        el.children.length===0&&visibleBox(el)&&
        !el.closest('svg,button,[role="button"],[data-thread-title="true"],a[href*="/c/"]')
      );
      // Classify the whole project label first: a split "00." / "JAROO"
      // is one marker, never a marker on each fragment or a child chat.
      const label=normalizeLabel(root.textContent);
      const numbered=numberedProjectGroup(label);
      if(numbered) {
        const target=leaves.find(el=>normalizeLabel(el.textContent)===label)||
          (visibleBox(root)?root:null);
        if(target)wanted.set(target,numbered);
        continue;
      }
      // Preserve exact-name legacy markers for existing organization projects.
      let matched=false;
      for(const leaf of leaves) {
        const group=projectMarkerGroups.get(normalizeLabel(leaf.textContent));
        if(group){wanted.set(leaf,group);matched=true;}
      }
      if(!matched&&visibleBox(root)) {
        const group=projectMarkerGroups.get(label);
        if(group)wanted.set(root,group);
      }
    }
    syncPresentationMarks('data-ebook-project-marker',wanted);
  }
  function markSidebarSeam() {
    const roots=[...sidebarRoots()];
    // A native sidebar root can be an aside on a newer app-shell layout.
    for(const row of document.querySelectorAll('[data-app-action-sidebar-project-row]')) {
      const aside=row.closest('aside');
      if(aside&&!roots.includes(aside))roots.push(aside);
    }
    const valid=roots.filter(el=>{
      const r=visibleBox(el);
      return r&&r.left>=-2&&r.left<180&&r.width>=130&&r.width<=720&&
        r.height>140&&r.top<180;
    });
    const outer=valid.filter(el=>!valid.some(p=>p!==el&&p.contains(el)));
    syncPresentationMarks('data-ebook-sidebar-seam',new Map(outer.map(el=>[el,'true'])));
  }

  /* v0.2.32: locate the actual sidebar containing the two already-marked
     quick actions and the project list. Paint an independent, hit-test-free
     strip rather than relying on an ancestor background showing through. */
  const topBands=new Map();
  const topBandContent='[data-app-action-sidebar-project-row],[data-sidebar-cycle-item],'+
    '[data-sidebar-archive-chatgpt-id],a[href*="/c/"],[data-app-action-sidebar-section-heading]';
  function topBandHeight(rr,nr,dr,end,cr=null) {
    if(!rr||!nr||!dr||rr.width<130||rr.width>720||rr.height<125||
       nr.top<rr.top-3||dr.top<nr.top-2||
       !Number.isFinite(end)||end<dr.bottom-2||end>dr.bottom+64)return null;
    // A real in-flow dashboard above the two quick actions is part of the
    // fixed header. Reject floating/overlapping clocks instead of covering
    // project rows. Retain the original small-header limits without it.
    const dashboard=!!(cr&&cr.top>=rr.top-3&&cr.bottom<=nr.top+6&&cr.bottom>cr.top);
    if(cr&&cr.top<end&&!dashboard)return null;
    const max=dashboard?rr.height-40:Math.min(340,rr.height-40);
    if(dr.bottom>rr.top+(dashboard?rr.height-40:310))return null;
    const h=end-rr.top;
    return h>=55&&h<=max?Math.round(h*10)/10:null;
  }
  function topBandRail(n,dot) {
    // Reuse the same rail finder as the working project count overlay.
    // New native layouts need not expose the legacy sidebar ID.
    for(let p=dot.parentElement,depth=0;p&&depth<22&&p!==document.body;p=p.parentElement,depth++) {
      if(!p.contains(n)||!validCountRail(p))continue;
      const row=p.querySelector(PROJECT_ROW);
      if(!row)continue;
      const rail=projectRail(row,{dot});
      if(validCountRail(rail)&&rail.contains(n)&&rail.contains(dot)&&rail.contains(row))return rail;
      return p;
    }
    return [...sidebarRoots()].find(p=>validCountRail(p)&&p.contains(n)&&p.contains(dot))||null;
  }
  function findTopBand(root,newChat,dot) {
    const rr=visibleBox(root),nr=visibleBox(newChat),dr=visibleBox(dot);
    const cr=visibleBox(root.querySelector('#'+CLOCK_HOST));
    if(!rr||!nr||!dr)return null;
    if(Math.abs(nr.left-dr.left)>100)return null;
    const first=root.querySelector('[data-app-action-sidebar-section-heading="Projects"]')||
      root.querySelector(PROJECT_ROW)||root.querySelector(topBandContent);
    const scrollEdges=[],wrapperEdges=[];
    if(first)for(let p=first.parentElement;p&&p!==root;p=p.parentElement) {
      const r=visibleBox(p);
      if(!r||r.width<rr.width*.60||r.height<48||p.contains(newChat)||p.contains(dot))continue;
      if(!/^(auto|scroll|overlay)$/u.test(getComputedStyle(p).overflowY))continue;
      if(topBandHeight(rr,nr,dr,r.top,cr)!==null)scrollEdges.push(r.top);
    }
    let rowBottom=dr.bottom;
    // Dot's actual control/row is often a separate sibling from New Chat.
    // Its lower edge gives a reliable bounded fallback if the scrollport
    // has a changing class or is the same native flex wrapper.
    for(let p=dot.parentElement,depth=0;p&&p!==root&&depth<10;p=p.parentElement,depth++) {
      if(p.querySelector(topBandContent)||p.querySelector('#'+CLOCK_HOST))break;
      const r=visibleBox(p);if(!r)continue;
      if(r.width>=rr.width*.50&&r.top>=dr.top-30&&r.bottom<=dr.bottom+30&&
         r.height<=64&&!p.contains(newChat))rowBottom=Math.max(rowBottom,r.bottom);
      if(p.contains(newChat)&&r.width>=rr.width*.70&&r.top<=nr.top+2&&
         topBandHeight(rr,nr,dr,r.bottom,cr)!==null)wrapperEdges.push(r.bottom);
    }
    let edge;
    if(scrollEdges.length)edge=Math.min(...scrollEdges);
    else if(wrapperEdges.length)edge=Math.max(...wrapperEdges);
    else edge=Math.min(rowBottom+6,dr.bottom+35);
    const height=topBandHeight(rr,nr,dr,edge,cr);
    if(height===null)return null;
    return {rr,height,tail:edge-dr.bottom};
  }
  function topBandCoordinates(rr,height,lr,lw,lh) {
    if(!rr||!lr||lr.width<=0||lr.height<=0||lw<=0||lh<=0||!Number.isFinite(height))return null;
    const sx=lw/lr.width,sy=lh/lr.height;
    return {left:(rr.left-lr.left)*sx,top:(rr.top-lr.top)*sy,width:rr.width*sx,height:height*sy};
  }
  function createTopBand(root,n,dot,height) {
    const layer=document.createElement('div'),strip=document.createElement('div');
    layer.setAttribute('data-ebook-top-hatch-layer','true');
    layer.setAttribute('aria-hidden','true');
    strip.setAttribute('data-ebook-top-hatch-strip','true');
    // Explicitly preserve the correction even if Stylus still has the
    // previous CSS cached. The two new nodes are not native controls.
    layer.style.cssText='position:fixed!important;inset:0!important;display:block!important;width:auto!important;height:auto!important;padding:0!important;margin:0!important;border:0!important;background:transparent!important;pointer-events:none!important;z-index:10!important;';
    strip.style.cssText='position:absolute!important;display:block!important;visibility:hidden!important;pointer-events:none!important;box-sizing:border-box!important;border:0!important;border-bottom:1px solid rgba(90,98,105,.12)!important;border-radius:0!important;background-color:rgba(242,244,245,.13)!important;background-image:var(--eb-top-hatch,repeating-linear-gradient(135deg,transparent 0px,transparent 9px,rgba(108,116,124,.09) 9px,rgba(108,116,124,.09) 10px))!important;box-shadow:none!important;';
    layer.appendChild(strip);
    root.appendChild(layer);
    return {root,n,dot,height,layer,strip,prior:root.getAttribute('data-ebook-sidebar-top'),
      previous:snapshotStyle(root,['--eb-sidebar-top-height'])};
  }
  function removeTopBand(root,record) {
    record.layer.remove();
    restoreStyle(root,record.previous);
    if(root.isConnected) {
      if(record.prior===null)root.removeAttribute('data-ebook-sidebar-top');
      else root.setAttribute('data-ebook-sidebar-top',record.prior);
    }
    topBands.delete(root);
  }
  function positionFixedSidebarTop() {
    for(const [root,record] of topBands) {
      const {n,dot,tail,layer,strip}=record;
      if(!root.isConnected||!n.isConnected||!dot.isConnected) {
        makeImportant(strip,'visibility','hidden');continue;
      }
      const rr=visibleBox(root),nr=visibleBox(n),dr=visibleBox(dot);
      const cr=visibleBox(root.querySelector('#'+CLOCK_HOST));
      // During a resize or collapse use the actual Dot position, not the
      // previous band height. The debounced NAV pass rechecks the boundary.
      const height=rr&&nr&&dr&&Number.isFinite(tail)?topBandHeight(rr,nr,dr,dr.bottom+tail,cr):null;
      const p=height!==null&&topBandCoordinates(rr,height,layer.getBoundingClientRect(),layer.offsetWidth,layer.offsetHeight);
      if(!p){makeImportant(strip,'visibility','hidden');continue;}
      record.height=height;
      makeImportant(root,'--eb-sidebar-top-height',height+'px');
      for(const [k,v] of Object.entries(p))makeImportant(strip,k,Math.round(v*10)/10+'px');
      makeImportant(strip,'visibility','visible');
    }
  }
  function markFixedSidebarTop() {
    const news=[...document.querySelectorAll('[data-ebook-quick-label="new-chat"]')];
    const dots=[...document.querySelectorAll('[data-ebook-quick-label="dot"]')];
    const wanted=new Map();
    for(const dot of dots) {
      const dr=visibleBox(dot);if(!dr)continue;
      for(const n of news) {
        const nr=visibleBox(n);
        if(!nr||Math.abs(nr.left-dr.left)>100||dr.top<nr.top-2||dr.top-nr.top>240)continue;
        const root=topBandRail(n,dot);
        if(!root||wanted.has(root))continue;
        const band=findTopBand(root,n,dot);
        if(band){wanted.set(root,{n,dot,height:band.height,tail:band.tail});break;}
      }
    }
    for(const [root,record] of topBands)if(!wanted.has(root)||!root.isConnected)removeTopBand(root,record);
    for(const [root,value] of wanted) {
      let record=topBands.get(root);
      if(!record){record=createTopBand(root,value.n,value.dot,value.height);topBands.set(root,record);}
      Object.assign(record,value);
      if(record.layer.parentElement!==root)root.appendChild(record.layer);
      if(root.getAttribute('data-ebook-sidebar-top')!=='overlay')root.setAttribute('data-ebook-sidebar-top','overlay');
      makeImportant(root,'--eb-sidebar-top-height',value.height+'px');
    }
    positionFixedSidebarTop();
  }
  function restoreFixedSidebarTop() {
    for(const [root,record] of topBands)removeTopBand(root,record);
  }

  const modeControlSelector='button,a[href],[role="button"],[role="tab"],[role="radio"]';
  const modeExclude='[data-message-author-role],[role="dialog"],[role="menu"],'+
    '[data-thread-title="true"],[data-app-action-sidebar-project-row],[data-testid="composer"],'+
    '[data-ebook-quick-label],.sr-only,[aria-hidden="true"]';
  function nativeModeState(el) {
    // Use native semantic state only. Unknown/contradictory state fails open.
    let yes=false,no=false;
    for(const key of ['aria-selected','aria-pressed','aria-checked','data-selected','data-active','data-checked']) {
      const value=el.getAttribute(key);
      if(value==='true')yes=true;
      else if(value==='false')no=true;
    }
    const current=el.getAttribute('aria-current');
    if(current&&current!=='false')yes=true;
    else if(current==='false')no=true;
    const state=el.getAttribute('data-state');
    if(['active','on','checked','selected'].includes(state))yes=true;
    if(['inactive','off','unchecked','unselected'].includes(state))no=true;
    if(['active','selected','is-active','is-selected'].some(c=>el.classList.contains(c)))yes=true;
    return yes===no?null:yes;
  }
  let cachedModePair=null;
  function pairedModeControls() {
    if(cachedModePair) {
      const {host,a,b}=cachedModePair;
      const hr=visibleBox(host),ar=visibleBox(a),br=visibleBox(b);
      if(hr&&ar&&br&&host.contains(a)&&host.contains(b)&&hr.width<=560&&hr.height<=92&&
         ar.top>=-3&&ar.top<=180&&br.top>=-3&&br.top<=180&&
         normalizeLabel(a.textContent).toLowerCase()==='chat'&&normalizeLabel(b.textContent).toLowerCase()==='work'&&
         !a.closest(modeExclude)&&!b.closest(modeExclude))return cachedModePair;
      cachedModePair=null;
    }
    const chat=[],work=[];
    for(const el of document.querySelectorAll(modeControlSelector)) {
      if(el.closest(modeExclude))continue;
      const raw=normalizeLabel(el.textContent).toLowerCase();
      if(raw!=='chat'&&raw!=='work')continue;
      const r=visibleBox(el);
      if(!r||r.top< -3||r.top>180||r.height>80||r.width>280)continue;
      (raw==='chat'?chat:work).push(el);
    }
    let best=null;
    for(const a of chat)for(const b of work) {
      if(a.contains(b)||b.contains(a))continue;
      const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();
      if(Math.abs((ar.top+ar.bottom)-(br.top+br.bottom))>24||
         Math.max(ar.left,br.left)-Math.min(ar.right,br.right)>32)continue;
      let host=a.parentElement;
      for(let depth=0;host&&depth<6;depth++,host=host.parentElement) {
        if(!host.contains(b))continue;
        if(host.matches('body,html,header,main,aside,nav,[role="banner"]'))break;
        const r=visibleBox(host);
        if(!r||r.width>560||r.height>92)break;
        // The paired labels must be the complete mode selector, not a page header.
        const label=normalizeLabel(host.textContent).toLowerCase().replace(/\s+/g,'');
        if(label!=='chatwork'&&label!=='workchat')break;
        const score=r.width*r.height;
        if(!best||score<best.score)best={host,a,b,score};
        break;
      }
    }
    return cachedModePair=best;
  }
  let modeObserved=null;
  const modeObserver=new MutationObserver(()=>schedule(PASS.HEADER));
  function markWorkSwitcher() {
    const pair=pairedModeControls();
    const hosts=new Map(),tabs=new Map();
    if(pair) {
      const {host,a,b}=pair;
      hosts.set(host,'true');
      const sa=nativeModeState(a),sb=nativeModeState(b);
      let active=null;
      if(sa===true&&sb!==true)active=a;
      else if(sb===true&&sa!==true)active=b;
      else if(sa===false&&sb===null)active=b;
      else if(sb===false&&sa===null)active=a;
      // Optional native app-shell page marker, never fabricate selection.
      if(!active&&sa===null&&sb===null) {
        const shell=host.closest('[data-app-shell-active-page]')||
          (document.documentElement.hasAttribute('data-app-shell-active-page')?document.documentElement:null);
        const mode=shell?.getAttribute('data-app-shell-active-page')?.toLowerCase();
        if(mode==='chat')active=a;
        if(mode==='work')active=b;
      }
      tabs.set(a,active?(active===a?'active':'idle'):'unknown');
      tabs.set(b,active?(active===b?'active':'idle'):'unknown');
    }
    syncPresentationMarks('data-ebook-work-switcher',hosts);
    syncPresentationMarks('data-ebook-switch-tab',tabs);
    const next=pair?.host||null;
    if(next!==modeObserved) {
      modeObserver.disconnect();
      modeObserved=next;
      if(next)modeObserver.observe(next,{subtree:true,childList:true,characterData:true,attributes:true,
        attributeFilter:['aria-selected','aria-pressed','aria-checked','aria-current','data-selected','data-active','data-state','data-checked','class']});
    }
  }
  function onModeInteraction(event) {
    if(event.target?.closest?.('[data-ebook-work-switcher="true"]'))schedule(PASS.HEADER);
  }
  function restoreNotebookMarks() {
    modeObserver.disconnect();
    modeObserved=null;
    document.removeEventListener('click',onModeInteraction,true);
    for(const attr of ['data-ebook-project-marker','data-ebook-sidebar-seam','data-ebook-work-switcher','data-ebook-switch-tab'])
      syncPresentationMarks(attr,new Map());
  }


  /* Project counts removed: the collapsed/paginated DOM cannot guarantee a
     current total. Keep the shared scope/key helpers for native chat sorting
     and recent-section identification, not for counting. */
  const countLinkSelector='a[href*="/c/"],[data-sidebar-archive-chatgpt-id]';
  function nativeProjectScope(row) {
    const local=row.closest('[data-sidebar-project-kind="local"]');
    if(!local)return null;
    const exclusive=el=>{
      const headers=[...el.querySelectorAll(PROJECT_ROW)];
      if(el.matches(PROJECT_ROW))headers.unshift(el);
      return headers.length===1&&headers[0]===row;
    };
    if(!exclusive(local))return null;
    if(local.querySelector(countLinkSelector))return local;
    // Support the native layout where the title is a short button and the
    // conversation list is its sibling inside a repeated project group.
    for(let p=local.parentElement,depth=0;p&&depth<4;p=p.parentElement,depth++) {
      if(p.matches(SIDE_ROOTS+',aside,nav,main,[role="navigation"],[role="complementary"],body,html')||
         !exclusive(p)||p.querySelectorAll('[data-sidebar-project-kind="local"]').length!==1)break;
      const list=[...p.querySelectorAll('[role="list"],[role="group"],[data-sidebar-cycle-list],[data-testid*="project-conversation" i]')]
        .find(n=>!n.contains(row)&&n.querySelector(countLinkSelector));
      if(list)return p;
      const peers=[...(p.parentElement?.children||[])].some(n=>n!==p&&n.querySelector(PROJECT_ROW));
      const sibling=[...p.children].find(n=>!n.contains(row)&&!n.querySelector(PROJECT_ROW)&&n.querySelector(countLinkSelector));
      if(peers&&sibling)return p;
    }
    return local;
  }
  function conversationKey(el) {
    const href=el.getAttribute('href')||'';
    const match=href.match(/\/c\/([^/?#]+)/u);
    return match?.[1]||el.getAttribute('data-sidebar-archive-chatgpt-id')||null;
  }
  // Retain the existing rail compatibility marker and native Dot typography.
  const presentationRails=new Set();
  let topPositionFrame=0,legacyCountsCleaned=false;
  function validCountRail(el) {
    const r=visibleBox(el);
    return !!r&&r.width>=110&&r.width<=720&&r.height>=90&&r.left>=-4&&r.left<=180&&
      !el.matches('html,body,main,[role="main"],[role="dialog"],[role="menu"]');
  }
  function findDotCountReference() {
    const dots=[...document.querySelectorAll('[data-ebook-quick-label="dot"]')];
    for(const dot of dots) {
      const dr=visibleBox(dot);if(!dr)continue;
      for(let p=dot.parentElement,depth=0;p&&depth<8;p=p.parentElement,depth++) {
        if(p.querySelector(PROJECT_ROW)||p.matches('body,html,main,[role="main"]'))break;
        const pr=visibleBox(p);if(!pr||pr.height>120)break;
        const candidates=[...p.querySelectorAll('[data-ebook-dot-counter="true"],span,div,small')].filter(el=>{
          if(el.children.length||!/^\d{1,5}$/u.test(normalizeLabel(el.textContent)))return false;
          const r=visibleBox(el);
          return !!r&&r.left>dr.left+20&&Math.abs((r.top+r.bottom-dr.top-dr.bottom)/2)<=18&&r.width<=45;
        });
        if(!candidates.length)continue;
        candidates.sort((a,b)=>b.getBoundingClientRect().right-a.getBoundingClientRect().right);
        const number=candidates[0];let circle=number;
        for(let a=number;a&&a!==p;a=a.parentElement) {
          const r=a.getBoundingClientRect(),s=getComputedStyle(a);
          if(r.width>=12&&r.width<=36&&r.height>=12&&r.height<=36&&Math.abs(r.width-r.height)<=9&&
             (parseFloat(s.borderRadius)>=5||s.borderRadius.includes('%'))) {circle=a;break;}
        }
        return {circle,number,dot};
      }
    }
    return null;
  }
  function projectRail(row,ref=null) {
    const known=row.closest('[data-ebook-sidebar-seam="true"]')||row.closest(SIDE_ROOTS+',aside,[role="complementary"]');
    if(validCountRail(known)&&(!ref||known.contains(ref.dot)))return known;
    let fallback=null;
    for(let p=row.parentElement;p&&p!==document.body;p=p.parentElement) {
      if(!validCountRail(p))continue;
      if(ref&&p.contains(ref.dot))return p;
      if(p.querySelectorAll(PROJECT_ROW).length>1)fallback=p;
    }
    return validCountRail(known)?known:fallback;
  }
  // No project conversation totals, badges, coordinate layers or hover
  // listeners. The old count-rail attribute remains only a compatibility
  // hook for approved sidebar typography, clipping and scrollbars.
  function cleanupLegacyProjectBadges(){
    if(legacyCountsCleaned)return;
    legacyCountsCleaned=true;
    for(const node of document.querySelectorAll('[data-ebook-project-count-layer="true"],[data-ebook-project-count]'))node.remove();
    for(const node of document.querySelectorAll('[data-ebook-count-host]'))node.removeAttribute('data-ebook-count-host');
    for(const node of document.querySelectorAll('[data-ebook-count-rail="true"]'))presentationRails.add(node);
  }
  function markSidebarRailPresentation(){
    cleanupLegacyProjectBadges();
    const ref=findDotCountReference(),next=new Set();
    syncPresentationMarks('data-ebook-count-number',new Map(ref?.number?[[ref.number,'dot']]:[]));
    for(const row of document.querySelectorAll(PROJECT_ROW)){
      const title=row.querySelector('[data-marquee-content="true"]');
      if(!title||!visibleBox(title))continue;
      const rail=projectRail(row,ref);
      if(rail)next.add(rail);
    }
    for(const rail of presentationRails)if(!next.has(rail))rail.removeAttribute('data-ebook-count-rail');
    presentationRails.clear();
    for(const rail of next){
      if(rail.getAttribute('data-ebook-count-rail')!=='true')rail.setAttribute('data-ebook-count-rail','true');
      presentationRails.add(rail);
    }
    syncPositionResizeTargets(ref);
  }
  function queueSidebarTopPosition(event){
    if(disposed||document.hidden||!topBands.size)return;
    const target=event?.target;
    if(event?.type==='scroll'&&target!==document&&target!==document.documentElement&&
       ![...topBands.keys()].some(r=>r.contains(target)))return;
    if(!topPositionFrame)topPositionFrame=requestAnimationFrame(()=>{topPositionFrame=0;refreshPositionNow();});
  }
  function restoreSidebarRailPresentation(){
    if(topPositionFrame)cancelAnimationFrame(topPositionFrame);topPositionFrame=0;
    document.removeEventListener('scroll',queueSidebarTopPosition,true);
    for(const rail of presentationRails)rail.removeAttribute('data-ebook-count-rail');
    presentationRails.clear();
  }

  /* v0.2.37 — recent section hierarchy. Read native sidebar headings only.
     Never infer "recent" merely from missing role glyph/project membership. */
  const RECENT_CHAT_ATTR='data-ebook-recent-chat';
  const RECENT_LABELS=new Set(['최근','최근 채팅','최근 대화','recent','recent chats','recent conversations','your chats','내 채팅','내 대화']);
  function recentHeading(heading) {
    const label=s=>RECENT_LABELS.has(normalizeLabel(s).toLowerCase());
    if(label(heading.getAttribute('aria-label'))||label(heading.getAttribute('data-app-action-sidebar-section-heading'))||label(heading.textContent))return true;
    if(!heading.querySelector('a[href*="/c/"]'))return false;
    return [...heading.querySelectorAll('button,[role="button"],h2,h3,[role="heading"],span')]
      .some(el=>!el.closest('a[href*="/c/"],'+PROJECT_ROW)&&label(el.textContent));
  }
  function markRecentChats() {
    const wanted=new Map(),headingSelector=NATIVE_NAV_SECTIONS;
    const chatSelector='a[href*="/c/"]';
    const knownRail=SIDE_ROOTS+',aside,[role="complementary"],[data-ebook-count-rail="true"],[data-ebook-sidebar-seam="true"]';
    const projectGroups=[...document.querySelectorAll(PROJECT_ROW)].map(nativeProjectScope).filter(Boolean);
    const roots=new Set();
    for(const heading of document.querySelectorAll(headingSelector)) {
      if(!recentHeading(heading))continue;
      const rail=heading.closest(knownRail);
      if(rail&&rail.querySelector(chatSelector)){roots.add(rail);continue;}
      // Native layout variants: find the smallest bounded ancestor with
      // both a native section heading and conversation rows.
      for(let p=heading,depth=0;p&&depth<7;p=p.parentElement,depth++) {
        if(p.matches('body,html,main,[role="main"],header,[role="banner"]'))break;
        if(p.querySelector(chatSelector)){roots.add(p);break;}
      }
    }
    const activeId=location.pathname.match(/\/c\/([^/?#]+)/u)?.[1]||null;
    const projectOrPinned='[data-sidebar-project-kind],'+PROJECT_ROW+',[data-pinned="true"],[data-sidebar-pinned="true"],[data-is-pinned="true"]';
    const selected='[aria-current="page"],[aria-current="true"],[aria-selected="true"],[data-jaroo-selected="true"],[data-selected="true"]';
    for(const root of roots) {
      let inRecent=root.matches(headingSelector)&&recentHeading(root);
      for(const el of root.querySelectorAll(headingSelector+','+chatSelector)) {
        if(el.matches(headingSelector)){inRecent=recentHeading(el);continue;}
        if(!inRecent||el.closest(projectOrPinned)||projectGroups.some(g=>g.contains(el)))continue;
        if(/\/g\//u.test(el.getAttribute('href')||''))continue;
        if(el.hasAttribute(CHAT_LIFECYCLE_ATTR)||el.querySelector('['+CHAT_LIFECYCLE_ATTR+']')||chatLifecycle(el.textContent))continue;
        const isActive=(activeId&&conversationKey(el)===activeId)||!!el.closest(selected);
        wanted.set(el,isActive?'active':'idle');
      }
    }
    syncPresentationMarks(RECENT_CHAT_ATTR,wanted);
  }


  /* Fixed visual sidebar ordering. React DOM order, native data, names,
     hrefs, counters and event handlers are not changed. Only vertical
     flex/grid siblings with independently verified row boundaries are
     eligible; unfamiliar layouts deliberately retain their native order. */
  const SIDEBAR_SORT_PROJECTS=Object.freeze([
    '대표실','전략기획본부','개인비서실','영업팀','BD팀','제안팀','디자인팀',
    '경영관리실','기술운영팀','인재개발팀','CEO 경영철학과 판단'
  ]);
  const sidebarProjectRank=new Map(SIDEBAR_SORT_PROJECTS.map((name,i)=>[name,i]));
  const sidebarRoleRank=Object.freeze({master:0,plan:1,manage:2,produce:3,action:4});
  const sidebarStatusRank=Object.freeze({'보류':1,'완료':2,'중단':3});
  const sidebarTitleCollator=new Intl.Collator('ko-KR',{numeric:true,sensitivity:'base'});
  const sidebarSortSaved=new Map();
  const sidebarSortDiagnostics={projectLists:0,projectRows:0,chatLists:0,chatRows:0,changedLists:0,skippedLayouts:0,error:null};
  const SORT_CHAT_LINK='a[href*="/c/"]';
  const SORT_RAIL=SIDE_ROOTS+',aside,[role="complementary"],[data-ebook-count-rail="true"],[data-ebook-sidebar-seam="true"]';
  const SORT_EXCLUDED='[aria-hidden="true"],[hidden],.sr-only,svg,button,[role="button"],[role="toolbar"],.jaroo-native-badge,[data-jaroo-status-slot]';

  function sidebarCompareTitle(a,b) {
    return sidebarTitleCollator.compare(a,b)||(a<b?-1:a>b?1:0);
  }
  function sidebarProjectKey(label) {
    const name=normalizeLabel(label);
    return {rank:sidebarProjectRank.get(name)??SIDEBAR_SORT_PROJECTS.length,name};
  }
  function sidebarChatKey(label,id) {
    const raw=normalizeLabel(label);
    const tag=/^\[(완료|중단|보류)\]/u.exec(raw)?.[1];
    const role=roleIn(raw)?.role;
    const name=normalizeLabel(raw.replace(ROLE_MARKER,'').replace(/^\[(완료|중단|보류)\]\s*/u,''));
    return {state:sidebarStatusRank[tag]??0,role:sidebarRoleRank[role]??5,name,id:id||''};
  }
  const sidebarCompareProject=(a,b)=>a.rank-b.rank||sidebarCompareTitle(a.name,b.name);
  const sidebarCompareChat=(a,b)=>a.state-b.state||a.role-b.role||
    sidebarCompareTitle(a.name,b.name)||sidebarCompareTitle(a.id,b.id);

  function sidebarProjectLabel(row) {
    const title=row.querySelector('[data-marquee-content="true"]')||
      row.querySelector('[data-marquee-text="true"]');
    return normalizeLabel(title?.textContent||row.getAttribute('aria-label')||'');
  }
  function sidebarChatLabel(anchor) {
    const title=anchor.querySelector('[data-thread-title="true"]')||
      anchor.querySelector('[data-thread-title]')||
      [...anchor.querySelectorAll('[data-ebook-role],[data-marquee-content="true"],[data-marquee-text],span[dir="auto"],span.truncate,div.truncate')]
        .find(n=>!n.closest(SORT_EXCLUDED));
    return normalizeLabel(title?.textContent||anchor.getAttribute('aria-label')||anchor.textContent);
  }

  // Gather common parents by walking upward from an entire native group,
  // never by moving a header away from its associated expanded chat list.
  function sidebarSortCandidates(entries,boundary,maxDepth=12) {
    const parents=new Map();
    for(const entry of entries) {
      for(let child=entry.node,depth=0;child&&child!==boundary&&depth<maxDepth;depth++,child=child.parentElement) {
        const parent=child.parentElement;
        if(!parent||parent.matches('html,body,main,[role="main"],header,[role="banner"]'))break;
        if(boundary&&!boundary.contains(parent))break;
        let byChild=parents.get(parent);
        if(!byChild)parents.set(parent,byChild=new Map());
        let members=byChild.get(child);
        if(!members)byChild.set(child,members=[]);
        members.push(entry);
        if(parent===boundary)break;
      }
    }
    return parents;
  }
  function sidebarHas(el,selector) {
    return el.matches(selector)||!!el.querySelector(selector);
  }
  function sidebarSingleTrack(parent,style) {
    if((style.display==='flex'||style.display==='inline-flex')&&
       style.flexDirection==='column'&&style.flexWrap==='nowrap')return true;
    if(style.display!=='grid'&&style.display!=='inline-grid')return false;
    const tracks=style.gridTemplateColumns.trim();
    return style.gridAutoFlow==='row'&&(tracks==='none'||/^\d+(?:\.\d+)?px$/u.test(tracks));
  }
  function sidebarInlineOrder(el) {
    return {value:el.style.getPropertyValue('order'),priority:el.style.getPropertyPriority('order')};
  }
  function sidebarSortBaseOrder(el,style) {
    const old=sidebarSortSaved.get(el),current=sidebarInlineOrder(el);
    if(old&&current.value===old.applied&&current.priority==='important')return old.base;
    // Do not restore stale values over a new native inline declaration.
    if(old)sidebarSortSaved.delete(el);
    return Number.parseInt(style.order,10)||0;
  }
  function sidebarRestoreOrder(el,old) {
    const current=sidebarInlineOrder(el);
    if(current.value!==old.applied||current.priority!=='important')return;
    if(old.value)el.style.setProperty('order',old.value,old.priority);
    else el.style.removeProperty('order');
  }
  function sidebarApplyOrder(wanted) {
    for(const [el,old] of sidebarSortSaved)if(!wanted.has(el)||!el.isConnected) {
      sidebarRestoreOrder(el,old);sidebarSortSaved.delete(el);
    }
    for(const [el,desired] of wanted) {
      if(!el.isConnected)continue;
      const current=sidebarInlineOrder(el);
      let saved=sidebarSortSaved.get(el);
      if(saved&&(current.value!==saved.applied||current.priority!=='important')) {
        sidebarSortSaved.delete(el);saved=null;
      }
      if(!saved) {
        if(current.value===String(desired.order)&&current.priority==='important')continue;
        saved={...current,base:desired.base,applied:null};
        sidebarSortSaved.set(el,saved);
      }
      const next=String(desired.order);
      if(current.value!==next||current.priority!=='important')el.style.setProperty('order',next,'important');
      saved.applied=next;
    }
  }

  // Preserve all non-target sibling positions (section titles, More buttons,
  // menus, etc.). Only swap target rows into their original visual slots.
  // Do not force display:flex on an unknown or virtualized list.
  function sidebarPlanSiblingOrder(parent,byChild,compare,kind,wanted) {
    const diag=sidebarSortDiagnostics;
    if(byChild.size<2||[...byChild.values()].some(members=>members.length!==1))return;
    const entries=[...byChild.values()].flat();
    const children=[...parent.children];
    if(kind==='project') {
      if(parent.querySelectorAll(PROJECT_ROW).length!==entries.length)return;
      // A separate conversation list sibling indicates an unverified
      // header/list relationship: moving just the headers would be unsafe.
      if(children.some(el=>!byChild.has(el)&&sidebarHas(el,countLinkSelector)))return;
      if(entries.some(e=>!e.node.contains(e.row)))return;
    } else {
      if(children.some(el=>byChild.has(el)&&sidebarHas(el,PROJECT_ROW)))return;
      // Do not sort only part of a sibling list if another conversation
      // wrapper could not be identified.
      if(children.some(el=>!byChild.has(el)&&sidebarHas(el,SORT_CHAT_LINK)))return;
    }
    const style=getComputedStyle(parent);
    if(!sidebarSingleTrack(parent,style)||
       [...parent.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) {
      diag.skippedLayouts++;return;
    }
    for(const pseudo of ['::before','::after']) {
      const p=getComputedStyle(parent,pseudo);
      if(p.content&&p.content!=='none'&&p.content!=='normal'&&p.display!=='none'&&
         p.position!=='absolute'&&p.position!=='fixed') {
        diag.skippedLayouts++;return;
      }
    }
    const flow=[];
    for(let i=0;i<children.length;i++) {
      const el=children[i],s=getComputedStyle(el),target=byChild.get(el)?.[0];
      if(s.display==='none'||s.position==='absolute'||s.position==='fixed') {
        if(target){diag.skippedLayouts++;return;}
        continue;
      }
      if(s.display==='contents'||(target&&s.transform!=='none')||
        ((style.display==='grid'||style.display==='inline-grid')&&
          [s.gridRowStart,s.gridRowEnd,s.gridColumnStart,s.gridColumnEnd].some(v=>v&&v!=='auto'))) {
        diag.skippedLayouts++;return;
      }
      flow.push({el,index:i,base:sidebarSortBaseOrder(el,s),target});
    }
    const native=flow.sort((a,b)=>a.base-b.base||a.index-b.index);
    const targets=native.filter(x=>x.target);
    if(targets.length!==entries.length||targets.length<2)return;
    // Do not overlap another already-planned sibling set.
    if(native.some(x=>wanted.has(x.el)))return;
    diag[kind==='project'?'projectLists':'chatLists']++;
    diag[kind==='project'?'projectRows':'chatRows']+=targets.length;
    const ranked=[...targets].sort((a,b)=>compare(a.target.key,b.target.key)||a.index-b.index);
    if(ranked.every((x,i)=>x===targets[i]))return;
    let next=0;
    const arranged=native.map(x=>x.target?ranked[next++]:x);
    for(let i=0;i<arranged.length;i++) {
      const item=arranged[i];
      wanted.set(item.el,{order:i,base:item.base});
    }
    diag.changedLists++;
  }

  function sortSidebarOrder() {
    const diag=sidebarSortDiagnostics;
    Object.assign(diag,{projectLists:0,projectRows:0,chatLists:0,chatRows:0,changedLists:0,skippedLayouts:0,error:null});
    const wanted=new Map();
    try {
      const projectRows=[...document.querySelectorAll(PROJECT_ROW)]
        .filter(row=>row.closest(SORT_RAIL)||observedRoots.some(root=>root.contains(row)));
      const groups=[];
      for(const row of projectRows) {
        const group=nativeProjectScope(row);
        if(!group||!group.contains(row))continue;
        const name=sidebarProjectLabel(row);
        if(!name)continue;
        groups.push({row,node:group,key:sidebarProjectKey(name)});
      }
      // Scope project lists to a common verified sidebar/section. Starting
      // from the full native project scope prevents header-only movement.
      const byRail=new Map();
      for(const entry of groups) {
        const rail=entry.node.closest(SORT_RAIL)||
          observedRoots.find(root=>root.contains(entry.node));
        if(!rail)continue;
        if(!byRail.has(rail))byRail.set(rail,[]);
        byRail.get(rail).push(entry);
      }
      for(const [rail,entries] of byRail) {
        for(const [parent,byChild] of sidebarSortCandidates(entries,rail)) {
          sidebarPlanSiblingOrder(parent,byChild,sidebarCompareProject,'project',wanted);
        }
      }
      // Project child chats only; pinned and global Recent sections never
      // enter the project-scoped traversal. Do not fetch unloaded rows.
      for(const {node:group,row} of groups) {
        const entries=[],seen=new Set();
        let valid=true;
        for(const anchor of group.querySelectorAll(SORT_CHAT_LINK)) {
          if(row.contains(anchor)||anchor.closest('[aria-hidden="true"],[hidden],.sr-only,[data-pinned="true"],[data-sidebar-pinned="true"],[data-is-pinned="true"]'))continue;
          const id=conversationKey(anchor),name=sidebarChatLabel(anchor);
          if(!id||!name||seen.has(id)){valid=false;break;}
          seen.add(id);entries.push({node:anchor,key:sidebarChatKey(name,id)});
        }
        if(!valid||entries.length<2)continue;
        // All identified native chat rows remain inside this project.
        for(const [parent,byChild] of sidebarSortCandidates(entries,group)) {
          sidebarPlanSiblingOrder(parent,byChild,sidebarCompareChat,'chat',wanted);
        }
      }
      sidebarApplyOrder(wanted);
    } catch(error) {
      diag.error=String(error?.message||error);
      // A failed structure check must never block the existing NAV pass.
      sidebarApplyOrder(new Map());
    }
  }

  /* v0.2.44 — preserve native title text, emphasize only leader job titles
     before the first middle dot. Work with the existing role glyph;
     no new sorting, API, navigation or app-data behavior. */
  const ROLE_COPY='[data-ebook-role-copy="true"]';
  function splitRoleTitle(value) {
    const text=String(value||'');
    if(!text.trim())return null;
    const separator=/\s*·\s*/u.exec(text);
    if(!separator||!text.slice(0,separator.index).trim()||
       !text.slice(separator.index+separator[0].length).trim())
      return {head:text,detail:''};
    return {head:text.slice(0,separator.index),detail:text.slice(separator.index)};
  }
  function isLeaderTitle(head) {
    return /(?:본부장|팀장|실장)$/u.test(String(head||'').trim());
  }
  function markRoleTitleHierarchy() {
    for(const title of touched) {
      if(!title.isConnected){touched.delete(title);continue;}
      const anchor=title.closest('a[href*="/c/"]');
      if(!anchor||!title.hasAttribute('data-ebook-role')||
         anchor.hasAttribute(RECENT_CHAT_ATTR))continue;
      if(title.querySelector(ROLE_COPY))continue;
      const raw=title.textContent||'';
      const info=roleIn(raw);
      if(!info||info.lifecycle||info.role!==title.getAttribute('data-ebook-role'))continue;
      const glyph=title.querySelector(CLEANUP_GLYPH),tail=glyph?.nextSibling;
      if(!tail||tail.nodeType!==Node.TEXT_NODE)continue;
      // Only wrap an unambiguous, single native title text run. If native
      // markup splits the subject across unrelated nodes, keep it intact.
      const original=tail.nodeValue||'';
      if(original.trim()!==raw.slice(info.index+info.symbol.length).trim())continue;
      const parts=splitRoleTitle(original);
      if(!parts)continue;
      const copy=document.createElement('span');
      copy.setAttribute('data-ebook-role-copy','true');
      const head=document.createElement('span');
      head.setAttribute('data-ebook-title-part','head');
      if(isLeaderTitle(parts.head))head.setAttribute('data-ebook-title-leader','true');
      head.textContent=parts.head;
      copy.appendChild(head);
      if(parts.detail){
        const detail=document.createElement('span');
        detail.setAttribute('data-ebook-title-part','detail');
        detail.textContent=parts.detail;copy.appendChild(detail);
      }
      if(copy.textContent!==original)continue;
      tail.replaceWith(copy);
    }
  }
  function restoreRoleTitleHierarchy() {
    for(const copy of document.querySelectorAll(ROLE_COPY))
      copy.replaceWith(document.createTextNode(copy.textContent||''));
  }


  /* v0.2.45 — pixel-snap only the paint of existing role markers.
     No new title nodes, no layout/ordering changes. The CSS slot is 10px
     and the nominal circle diameter is supplied by CSS (8px by default). At fractional DPR, snap the
     diameter to a whole device pixel, and place its bounding box on the
     device-pixel lattice. Read geometry first, then update paint variables.
     Unsupported layouts use the CSS circular-gradient fallback. */
  const roleDotPixelProps=['x','y','inner','outer'].map(key=>'--eb-role-snap-'+key);
  const roleDotPixelMarks=new Set();
  let roleDotPixelFrame=0,roleDotScrollTimer=0,lastRoleDotDpr=0;
  function roleDotPixelGeometry(dpr,left,top,nominal=8) {
    if(!Number.isFinite(dpr)||dpr<0.5||dpr>8||
       !Number.isFinite(left)||!Number.isFinite(top))return null;
    const diameter=Math.max(1,Math.round(nominal*dpr));
    const inner=(diameter-1)/(2*dpr),outer=(diameter+1)/(2*dpr);
    const phase=(diameter%2)/2;
    const center=origin=>{
      const c=(Math.round((origin+5)*dpr-phase)+phase)/dpr-origin;
      return c>=outer&&c<=10-outer?c:5;
    };
    return [center(left),center(top),inner,outer];
  }
  function clearRoleDotPixelMark(el) {
    for(const prop of roleDotPixelProps)el.style.removeProperty(prop);
    roleDotPixelMarks.delete(el);
  }
  function syncRoleDotPixels() {
    roleDotPixelFrame=0;
    if(disposed||document.hidden||!document.documentElement)return;
    const dpr=window.devicePixelRatio||1;
    lastRoleDotDpr=dpr;
    const rootStyle=getComputedStyle(document.documentElement);
    const nominal=parseFloat(rootStyle.getPropertyValue('--eb-role-diameter'))||8;
    if(rootStyle.getPropertyValue('--eb-role-pixel-snap-ready').trim()!=='1'){
      for(const el of roleDotPixelMarks)clearRoleDotPixelMark(el);
      return;
    }
    const pending=[],stale=new Set();
    for(const el of roleDotPixelMarks) {
      if(!el.isConnected||!touched.has(el)||!el.hasAttribute('data-ebook-role')||
         el.closest('a[data-ebook-recent-chat]'))stale.add(el);
    }
    for(const el of touched) {
      if(!el.isConnected||!el.hasAttribute('data-ebook-role')||
         el.closest('a[data-ebook-recent-chat]'))continue;
      const rect=el.getBoundingClientRect();
      if(!rect.width||!rect.height||rect.bottom<=0||rect.top>=window.innerHeight||
         rect.right<=0||rect.left>=window.innerWidth)continue;
      const c=getComputedStyle(el),marker=getComputedStyle(el,'::before');
      // Restrict positional math to the single-row, start-aligned flex
      // layout used by the theme. Avoid guessing scaled/transformed boxes.
      if(marker.getPropertyValue('--eb-role-pixel-snap').trim()!=='1'||
         !['flex','inline-flex'].includes(c.display)||c.flexDirection!=='row'||
         c.flexWrap!=='nowrap'||c.direction!=='ltr'||
         !['normal','start','flex-start','left'].includes(c.justifyContent)||
         Math.abs(rect.width-el.offsetWidth)>1||Math.abs(rect.height-el.offsetHeight)>1){
        if(roleDotPixelMarks.has(el))stale.add(el);
        continue;
      }
      const px=value=>parseFloat(value)||0;
      const left=rect.left+px(c.borderLeftWidth)+px(c.paddingLeft);
      const before=px(c.borderTopWidth)+px(c.paddingTop);
      const after=px(c.borderBottomWidth)+px(c.paddingBottom);
      const top=rect.top+before+(rect.height-before-after-10)/2;
      const geometry=roleDotPixelGeometry(dpr,left,top,nominal);
      if(!geometry){if(roleDotPixelMarks.has(el))stale.add(el);continue;}
      pending.push([el,geometry.map(value=>value.toFixed(4)+'px')]);
    }
    for(const el of stale)clearRoleDotPixelMark(el);
    for(const [el,values] of pending) {
      roleDotPixelProps.forEach((prop,i)=>{
        if(el.style.getPropertyValue(prop)!==values[i])el.style.setProperty(prop,values[i]);
      });
      roleDotPixelMarks.add(el);
    }
  }
  function queueRoleDotPixels() {
    if(disposed||document.hidden||roleDotPixelFrame)return;
    roleDotPixelFrame=requestAnimationFrame(syncRoleDotPixels);
  }
  function onRoleDotScroll(event) {
    if(disposed||document.hidden)return;
    // This existing passive listener also supplies a timestamp for visual
    // scheduling. It never starts a full scan just because of a scroll.
    visualScrollAt=performance.now();
    const target=event.target;
    if(target!==document&&target!==document.documentElement&&
       (target?.nodeType!==1||!observedRoots.some(root=>root.contains(target)||target.contains(root))))return;
    // The default gradient stays circular during scrolling; settle after
    // motion stops instead of measuring all titles on every scroll frame.
    clearTimeout(roleDotScrollTimer);
    roleDotScrollTimer=setTimeout(()=>{roleDotScrollTimer=0;queueRoleDotPixels();},80);
  }
  function disposeRoleDotPixels() {
    if(roleDotPixelFrame)cancelAnimationFrame(roleDotPixelFrame);
    roleDotPixelFrame=0;
    clearTimeout(roleDotScrollTimer);roleDotScrollTimer=0;
    document.removeEventListener('scroll',onRoleDotScroll,true);
    for(const el of roleDotPixelMarks)clearRoleDotPixelMark(el);
  }

  function synchronizeSidebar() {
    if (disposed) return;
    for (const root of observedRoots) {
      if (!root.isConnected) continue;
      const anchors = root.querySelectorAll('a[href*="/c/"]');
      for(const anchor of anchors){
        const candidates=anchor.querySelectorAll(TITLE_SELECTORS);
        decorate(anchor,candidates);syncChatLifecycle(anchor,candidates);
      }
    }
  }

  const NATIVE_NAV_SECTIONS='[data-app-action-sidebar-section-heading]';
  function sidebarObserverRoots() {
    const all=[...new Set([...sidebarRoots(),...document.querySelectorAll(
      '[data-ebook-count-rail="true"],[data-ebook-sidebar-top="overlay"],'+NATIVE_NAV_SECTIONS
    )])];
    return all.filter(node=>node.isConnected&&!all.some(parent=>parent!==node&&parent.contains(node)));
  }
  function attachObservers() {
    const roots = sidebarObserverRoots();
    if (roots.length === observedRoots.length && roots.every((x,i) => x === observedRoots[i] && x.isConnected)) return;
    observer.disconnect();
    observedRoots = roots;
    for (const root of roots) observer.observe(root,{subtree:true,childList:true,characterData:true,
      attributes:true,attributeFilter:['aria-expanded','aria-busy','data-has-more','aria-current','aria-selected','data-selected','data-jaroo-selected','data-pinned','data-sidebar-pinned','data-is-pinned']});
    // Actual geometry targets are reconciled after the project overlays are mounted.
  }


  /* Find effort/model display inside the composer without modifying its state. */

  let composerObserved=null,composerEditor=null;
  let composing=false,composerQuietUntil=0,deferredComposer=0,composerQuietTimer=0;
  function isEditableTarget(target) {
    return !!target?.closest?.(EDITOR_NODE+',[contenteditable="true"],textarea');
  }
  function armComposerQuietTimer() {
    // One wake-up is enough; its callback checks the latest quiet deadline.
    // Do not cancel/recreate a timer for beforeinput + input on every key.
    if(disposed||composing||!deferredComposer||composerQuietTimer)return;
    composerQuietTimer=setTimeout(()=>{
      composerQuietTimer=0;
      if(disposed||composing)return;
      if(performance.now()<composerQuietUntil){armComposerQuietTimer();return;}
      const work=deferredComposer;deferredComposer=0;
      if(work)schedule(work);
    },Math.max(0,composerQuietUntil-performance.now())+16);
  }
  function observeEditing(event) {
    if(!isEditableTarget(event.target))return;
    if(event.type==='compositionstart')composing=true;
    else if(event.type==='compositionend'||event.type==='focusout')composing=false;
    composerQuietUntil=performance.now()+180;
    armComposerQuietTimer();
  }
  function deferComposerLayout(mask) {
    if(composing&&!isEditableTarget(document.activeElement))composing=false;
    const composerMask=mask&(PASS.COMPOSER|PASS.DIVIDER);
    if(composerMask&&(composing||performance.now()<composerQuietUntil)){
      deferredComposer|=composerMask;armComposerQuietTimer();
      return mask&~composerMask;
    }
    return mask;
  }
  // Keep the decoration attached to the *actual* sidebar geometry, not
  // just the legacy sidebar IDs. ResizeObserver runs after layout and before
  // paint. Read/write the existing overlays only; never rescan chat lists
  // during a divider drag. Reconcile structure after the resize settles.
  const navResizeTargets=new Set();
  let resizeReconcileTimer=0;
  function refreshPositionNow() {
    if(disposed||document.hidden||!topBands.size)return;
    if(topPositionFrame){cancelAnimationFrame(topPositionFrame);topPositionFrame=0;}
    timed('position',positionFixedSidebarTop);
  }
  function scheduleResizeReconcile() {
    if(disposed||document.hidden)return;
    clearTimeout(resizeReconcileTimer);
    resizeReconcileTimer=setTimeout(()=>{
      resizeReconcileTimer=0;
      schedule(PASS.NAV|PASS.COMPOSER|PASS.HEADER|PASS.DIVIDER);
    },160);
  }
  function onSidebarGeometryResize() {
    if(disposed||document.hidden)return;
    refreshPositionNow();
    scheduleResizeReconcile();
  }
  const navResizeObserver=typeof ResizeObserver==='function'?
    new ResizeObserver(onSidebarGeometryResize):null;
  function syncPositionResizeTargets(ref=null) {
    if(!navResizeObserver)return;
    const next=new Set([...observedRoots,...presentationRails,...topBands.keys()]);
    for(const [rail,{n,dot}] of topBands){
      const clock=rail.querySelector('#'+CLOCK_HOST);
      if(clock)next.add(clock);
      if(n?.isConnected)next.add(n.closest(quickControl)||n);
      if(dot?.isConnected)next.add(dot.closest(quickControl)||dot);
    }
    // Watch the native Dot row/flex ancestors as well: the badge can move
    // inside a wrapper whose outer sidebar dimensions remain unchanged.
    for(let el=ref?.circle,depth=0;el&&depth<8&&el!==document.body&&el!==document.documentElement;el=el.parentElement,depth++) {
      next.add(el);
      if(presentationRails.has(el)||topBands.has(el)||observedRoots.includes(el))break;
    }
    for(const el of navResizeTargets)if(!next.has(el)||!el.isConnected){
      navResizeObserver.unobserve(el);navResizeTargets.delete(el);
    }
    for(const el of next)if(el?.isConnected&&!navResizeTargets.has(el)){
      navResizeObserver.observe(el,{box:'border-box'});navResizeTargets.add(el);
    }
  }
  const composerResizeObserver=typeof ResizeObserver==='function'?
    new ResizeObserver(()=>schedule(PASS.DIVIDER)):null;
  const composerObserver=new MutationObserver(records=>{
    if(document.hidden){dirty|=PASS.COMPOSER|PASS.DIVIDER;return;}
    for(const m of records){
      if(ownMutation(m))continue;
      const target=m.target.nodeType===1?m.target:m.target.parentElement;
      if(composerEditor?.contains(target)||isEditableTarget(target))continue;
      schedule(PASS.COMPOSER|PASS.DIVIDER);break;
    }
  });
  function activeComposer() {
    const editor=document.querySelector('#prompt-textarea')||
      document.querySelector('[data-testid="prompt-textarea"]')||
      document.querySelector('[data-testid="composer"] [contenteditable="true"][role="textbox"],#composer-background .ProseMirror[contenteditable="true"]');
    if(!editor) return null;
    const shell=editor.closest('#composer-background')||
      document.querySelector('#composer-background')||
      editor.closest('[data-testid="composer"]')||
      editor.closest('form');
    const form=editor.closest('form');
    // A file preview can be outside #composer-background but inside the form.
    return {editor,shell:shell||form,form};
  }
  function watchComposer() {
    const item=activeComposer();
    const root=item?.form||item?.shell;
    if(root===composerObserved&&root?.isConnected&&item?.editor===composerEditor)return;
    composerObserver.disconnect();
    composerResizeObserver?.disconnect();
    composerObserved=root||null;
    composerEditor=item?.editor||null;
    if(root) {
      composerObserver.observe(root,{subtree:true,childList:true,attributes:true,
        attributeFilter:['aria-busy','data-state','data-testid','src','hidden','aria-hidden']});
      composerResizeObserver?.observe(root);
      if(item?.shell&&item.shell!==root)composerResizeObserver?.observe(item.shell);
    }
  }
  function markEffortPicker() {
    // The model picker may be outside the form subtree. Search visible button
    // labels in the lower viewport, then use an exact effort suffix, never
    // modifying onclick/React model state.
    const context=activeComposer();
    const main=context?.form||context?.shell;
    const containers=[main,context?.shell].filter(Boolean);
    const suffix=/(?:^|[\s·|])(?:Extra\s+High|High|Medium|Low|Instant|Auto)$/iu;
    const buttonSelector='button,[role="button"],[aria-haspopup]';
    const buttons=new Set(containers.flatMap(root=>[...root.querySelectorAll(buttonSelector)]));
    const chosen=new Set();
    const eligible=(node)=>{
      const b=node.getBoundingClientRect();
      if(!(b.width>0&&b.height>0)||node.closest('[role="dialog"],[role="menu"],[role="listbox"]'))return false;
      if(containers.some(root=>root?.contains(node)))return true;
      return b.bottom>=window.innerHeight-300 && b.left>=window.innerWidth*.37;
    };
    function inspectButtons(nodes) { for(const btn of nodes){
      if(btn.closest('[data-message-author-role]'))continue;
      const text=[btn.textContent,btn.getAttribute('title'),btn.getAttribute('aria-label')]
        .map(s=>(s||'').replace(/\s+/g,' ').trim()).find(s=>s&&s.length<=80&&suffix.test(s));
      if(!text||!eligible(btn))continue;
      chosen.add(btn);
      for(const node of btn.querySelectorAll('span,small')){
        if(suffix.test((node.textContent||'').replace(/\s+/g,' ').trim()) && node.childElementCount===0)
          chosen.add(node);
      }
    }}
    inspectButtons(buttons);
    if(!chosen.size)inspectButtons(document.querySelectorAll(buttonSelector));
    // The selected effort may be a text span adjacent to a chevron, not a
    // button. If so, mark a short wrapper that contains both label and icon.
    if(!chosen.size&&main){
      for(const span of main.querySelectorAll('span,small,div')){
        if(span.children.length>1)continue;
        const label=(span.textContent||'').replace(/\s+/g,' ').trim();
        if(!suffix.test(label)||label.length>48||!eligible(span))continue;
        const wrapper=span.parentElement;
        if(wrapper && (wrapper.textContent||'').trim().length<=80 &&
           wrapper.querySelector('svg')) chosen.add(wrapper);
        else chosen.add(span);
      }
    }
    for(const el of document.querySelectorAll('[data-ebook-effort-picker="true"]')){
      if(!chosen.has(el))el.removeAttribute('data-ebook-effort-picker');
    }
    for(const el of chosen)if(!el.hasAttribute('data-ebook-effort-picker'))
      el.setAttribute('data-ebook-effort-picker','true');
  }
  // Skip whole message/sidebar subtrees before traversing their leaves.
  function* headerFallbackNodes(main) {
    const excluded=SIDE_ROOTS+', [data-message-author-role]';
    if(main.closest(excluded))return;
    const walker=document.createTreeWalker(main,NodeFilter.SHOW_ELEMENT,{acceptNode:el=>
      el.matches(excluded)?NodeFilter.FILTER_REJECT:
      el.matches('span,h1,h2,button,[role="button"]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP});
    let node;
    while((node=walker.nextNode()))yield node;
  }
  function markCurrentChatTitle() {
    // Infer the active chat from the selected sidebar link and address.
    // Only mark one visible text leaf in the top header/breadcrumb.
    const id=(location.pathname.match(/\/c\/([^/?#]+)/)||[])[1]||'';
    const selected=(id?document.querySelector('a[href*="/c/'+CSS.escape(id)+'"]'):null)||
      document.querySelector('[data-jaroo-selected="true"] a[href*="/c/"],a[aria-current="page"][href*="/c/"]');
    const normalize=s=>(s||'').replace(/^\[(?:RUN|DONE)[^\]]*\]\s*/iu,'')
      .replace(/^[☆★▷▶○●>›]\s*/u,'').replace(/\s+/g,'').trim();
    const names=[normalize(selected?.getAttribute('aria-label')),normalize(selected?.textContent),
      normalize(document.title.replace(/\s*[-|]\s*ChatGPT\s*$/iu,''))]
      .filter(s=>s.length>=7&&s.length<=80);
    const headers=[...document.querySelectorAll('#page-header,[data-testid="conversation-header"],header,[role="banner"]')]
      .filter(h=>!h.closest(SIDE_ROOTS+', [data-message-author-role]')&&h.getBoundingClientRect().top<180);
    const candidates=[];
    for(const header of headers){
      for(const el of header.querySelectorAll('span,h1,h2,button,[role="button"],div')){
        if(el.closest(SIDE_ROOTS))continue;
        const title=normalize(el.textContent);
        if(title.length<7||title.length>95)continue;
        if(!names.some(n=>title===n||n.endsWith(title)&&title.length>=10))continue;
        const rect=el.getBoundingClientRect();
        if(rect.width<=0||rect.top<0||rect.top>=180)continue;
        candidates.push({el,length:title.length,depth:el.querySelectorAll('*').length});
      }
    }
    // Newer ChatGPT may render the breadcrumb in a non-header container.
    // As a fallback, inspect only visible nodes at the very top of main.
    if(!candidates.length&&names.length){
      const main=document.querySelector('main,[role="main"]');
      if(main)for(const el of headerFallbackNodes(main)){
        const title=normalize(el.textContent);
        if(title.length<7||title.length>95||!names.some(n=>title===n||n.endsWith(title)&&title.length>=10))continue;
        const rect=el.getBoundingClientRect();
        if(rect.width<=0||rect.top<0||rect.top>=140)continue;
        candidates.push({el,length:title.length,depth:el.querySelectorAll('*').length});
      }
    }
    candidates.sort((x,y)=>x.length-y.length||x.depth-y.depth);
    const winner=candidates[0]?.el;
    for(const node of document.querySelectorAll('[data-ebook-active-title="true"]')){
      if(node!==winner)node.removeAttribute('data-ebook-active-title');
    }
    if(winner&&!winner.hasAttribute('data-ebook-active-title'))
      winner.setAttribute('data-ebook-active-title','true');
  }
  let uploadIntentUntil=0,uploadIntentTimer=0;
  const attachmentCandidates='[data-testid*="attachment-preview" i],[data-testid*="file-preview" i],'+
    '[data-testid*="upload-preview" i],[data-testid*="attachment" i],[data-testid*="uploading" i],'+
    '[data-testid*="file-thumbnail" i],[data-testid*="file-card" i],[data-attachment-id],'+
    '[data-file-id],[data-upload-id],[aria-label*="업로드 중"],[aria-label*="uploading" i],'+
    '[role="progressbar"],img';
  function onUploadIntent(event) {
    const c=activeComposer();
    if(!c?.editor)return;
    let hasFiles=false;
    if(event.type==='change') {
      const t=event.target;
      hasFiles=t?.matches?.('input[type="file"]')&&t.files?.length>0&&
        (!t.closest('[role="dialog"],[data-message-author-role]')||c.form?.contains(t));
    } else {
      const transfer=event.clipboardData||event.dataTransfer;
      hasFiles=!!(transfer?.files?.length||[...(transfer?.items||[])].some(i=>i.kind==='file'))&&
        (!!c.form?.contains(event.target)||!!c.shell?.contains(event.target)||!!c.editor.contains(event.target));
    }
    if(!hasFiles)return;
    // Observe intent only, never read files, change upload events or initiate
    // uploads. Show early only after native space actually exists.
    uploadIntentUntil=performance.now()+12000;
    clearTimeout(uploadIntentTimer);
    uploadIntentTimer=setTimeout(()=>schedule(PASS.DIVIDER),12050);
    schedule(PASS.COMPOSER|PASS.DIVIDER);
  }
  function onComposerImageLoad(event) {
    if(event.target?.tagName==='IMG'&&composerObserved?.contains(event.target))
      schedule(PASS.DIVIDER);
  }
  /* v0.2.28 — measure the entire attachment's painted footprint, including
     the filename/footer, rather than a decoded image or spinner alone.
     Position a single line in the real clear gap before the first text line.
     Never clamp a line into a file card or rely on z-index to hide a collision. */
  const uploadResizeTargets=new Set();
  const uploadResizeObserver=typeof ResizeObserver==='function'?
    new ResizeObserver(()=>schedule(PASS.DIVIDER)):null;
  function syncUploadResizeTargets(next) {
    if(!uploadResizeObserver)return;
    for(const el of uploadResizeTargets)if(!next.has(el)||!el.isConnected) {
      uploadResizeObserver.unobserve(el);uploadResizeTargets.delete(el);
    }
    for(const el of next)if(el.isConnected&&!uploadResizeTargets.has(el)) {
      uploadResizeObserver.observe(el);uploadResizeTargets.add(el);
    }
  }
  function clearUploadDivider(resetWatch=true) {
    for(const line of document.querySelectorAll('[data-ebook-upload-divider="true"]'))line.remove();
    for(const host of document.querySelectorAll('[data-ebook-composer-root="true"]'))
      host.removeAttribute('data-ebook-composer-root');
    if(resetWatch)syncUploadResizeTargets(new Set());
  }
  const px=v=>Number.parseFloat(v)||0;
  function visibleUploadRect(el) {
    if(!el?.isConnected||el.closest('[hidden],[role="menu"],[role="dialog"],[data-message-author-role]'))return null;
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'?r:null;
  }
  function editorFirstLineTop(editor,er) {
    const s=getComputedStyle(editor);
    const contentTop=er.top+px(s.borderTopWidth)+px(s.paddingTop);
    // A contenteditable may include its internal padding/blank paragraph
    // within the editor box; use the actual first visible text run when possible.
    const walk=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);
    let node,checked=0;
    while((node=walk.nextNode())&&checked++<32) {
      if(!node.nodeValue?.trim())continue;
      const range=document.createRange();range.selectNodeContents(node);
      for(const r of range.getClientRects())if(r.width>0&&r.height>0&&r.bottom>contentTop&&r.top<er.bottom) {
        return Math.max(contentTop,Math.min(r.top,contentTop+Math.max(px(s.lineHeight),24)));
      }
    }
    const p=editor.querySelector('p,li,[data-d-text-flow]');
    const pr=p&&visibleUploadRect(p),ps=p&&getComputedStyle(p);
    const leading=Math.max(0,(px(ps?.lineHeight||s.lineHeight)-px(ps?.fontSize||s.fontSize))/2);
    return Math.max(contentTop,Math.min(er.bottom-1,Math.max(contentTop,pr?.top||contentTop)+Math.min(leading,8)));
  }
  function inUploadZone(r,sr,textTop) {
    return !!r&&r.width>=3&&r.height>=3&&r.top>=sr.top-5&&
      r.top<textTop-1&&r.right>sr.left+2&&r.left<sr.right-2&&
      r.bottom<=sr.bottom+3;
  }
  function hasVisibleBackground(s) {
    return s.backgroundImage!=='none'||!['transparent','rgba(0, 0, 0, 0)'].includes(s.backgroundColor);
  }
  function attachmentBranches(root,editor,sr,textTop) {
    const branches=new Set(),seeds=new Set();
    for(const el of root.querySelectorAll(attachmentCandidates)) {
      if(editor.contains(el)||el.contains(editor)||el.closest('[data-ebook-upload-divider="true"]'))continue;
      const r=visibleUploadRect(el);
      if(!inUploadZone(r,sr,textTop))continue;
      if(el.tagName==='IMG'&&r.width<22&&r.height<22)continue;
      seeds.add(el);
      let branch=el;
      // Stop at the attachment-side branch of the common editor/card parent.
      // This includes file names, footers and adjacent cards in the same row.
      for(let p=el.parentElement;p&&p!==root&&!p.contains(editor);p=p.parentElement) {
        const pr=visibleUploadRect(p);
        if(!inUploadZone(pr,sr,textTop))break;
        branch=p;
      }
      branches.add(branch);
    }
    return {seeds,branches:new Set([...branches].filter(el=>![...branches].some(p=>p!==el&&p.contains(el))))};
  }
  function measureAttachmentPaint(branches,seeds,sr,textTop) {
    let bottom=-Infinity;
    const watch=new Set([...seeds,...branches]);
    for(const branch of branches) {
      // Scope the scan to the upload row only. A transparent full-width
      // wrapper's padding is not painted card content; its children are.
      for(const el of [branch,...branch.querySelectorAll('div,span,p,small,button,a,img,[role="button"],[role="progressbar"],[data-attachment-id],[data-file-id],[data-testid]')]) {
        if(el.closest('[data-ebook-upload-divider="true"]'))continue;
        const r=visibleUploadRect(el);
        if(!inUploadZone(r,sr,textTop))continue;
        const s=getComputedStyle(el);
        const directText=[...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.nodeValue?.trim());
        const narrow=r.width<sr.width*.90;
        const control=el.matches('button,a,img,[role="button"],[role="progressbar"]');
        const painted=hasVisibleBackground(s)||px(s.borderTopWidth)>0||px(s.borderBottomWidth)>0||
          (s.boxShadow&&s.boxShadow!=='none');
        // Full-width attachment-list wrappers can include the reserved gap.
        // Explicit card surfaces, preview seeds, filename labels and buttons
        // count as occupied. Wide transparent layout wrappers do not.
        const fullRowSeed=seeds.has(el)&&!narrow&&!control&&el.children.length>0;
        if(control||directText||(narrow&&(painted||seeds.has(el)))||
           (seeds.has(el)&&!fullRowSeed)) {
          bottom=Math.max(bottom,r.bottom);
          if(watch.size<80)watch.add(el);
        }
      }
    }
    return {bottom:Number.isFinite(bottom)?bottom:null,watch};
  }
  function pendingUploadBranches(root,editor,sr,textTop) {
    const branches=new Set();
    // During the short file-selection intent window, also recognize
    // native placeholder rows that have not yet received their upload ID.
    for(let part=editor;part&&part!==root;part=part.parentElement) {
      for(let n=part.previousElementSibling;n;n=n.previousElementSibling) {
        if(n.matches('script,style,input,[data-ebook-upload-divider="true"]'))continue;
        const r=visibleUploadRect(n);
        if(inUploadZone(r,sr,textTop)&&r.height>=8)branches.add(n);
      }
    }
    return branches;
  }
  function clearGapLineY(cardBottom,textTop) {
    // Leave a real gap at both edges, even while the file footer grows.
    // If the native layout briefly has no room, wait for its next resize.
    if(!Number.isFinite(cardBottom)||!Number.isFinite(textTop)||textTop-cardBottom<7)return null;
    return cardBottom+(textTop-cardBottom)/2;
  }
  function lineOffset(y,sr,borderTop,scrollTop) {
    return Math.round((y-sr.top-borderTop+scrollTop)*10)/10;
  }
  function markUploadDivider() {
    const c=activeComposer();
    if(!c?.shell||!c.editor){clearUploadDivider();return;}
    const roots=[...new Set([c.shell,c.form].filter(el=>el?.isConnected&&el!==c.editor&&el.contains(c.editor)&&!isEditableTarget(el)))];
    const intent=performance.now()<uploadIntentUntil;
    if(!intent&&!roots.some(root=>root.querySelector(attachmentCandidates))){clearUploadDivider();return;}
    const er=c.editor.getBoundingClientRect();
    if(!er.width||!er.height){clearUploadDivider();return;}
    const textTop=editorFirstLineTop(c.editor,er);
    let chosen=null,pending=null;
    for(const shell of roots) {
      const sr=visibleUploadRect(shell);
      if(!sr||sr.width<40||textTop-sr.top<12)continue;
      const {seeds,branches}=attachmentBranches(shell,c.editor,sr,textTop);
      if(seeds.size) {
        const measured=measureAttachmentPaint(branches,seeds,sr,textTop);
        chosen={shell,sr,...measured};
        // Prefer the smallest real painted composer frame containing the
        // attachment strip; the form is a fallback for external previews.
        break;
      }
      if(intent&&!pending&&textTop-sr.top>=30) {
        const branches=pendingUploadBranches(shell,c.editor,sr,textTop);
        const measured=measureAttachmentPaint(branches,new Set(),sr,textTop);
        if(measured.bottom!==null)pending={shell,sr,...measured};
      }
    }
    if(chosen)uploadIntentUntil=0;
    const found=chosen||pending;
    if(!found){clearUploadDivider();return;}
    const {shell,sr,bottom,watch}=found;
    syncUploadResizeTargets(watch);
    const y=clearGapLineY(bottom,textTop);
    if(y===null||y<sr.top+8||y>=sr.bottom-2) {
      clearUploadDivider(false);return;
    }
    const prior=document.querySelector('[data-ebook-upload-divider="true"]');
    const priorHost=document.querySelector('[data-ebook-composer-root="true"]');
    if(prior&&prior.parentElement!==shell)prior.remove();
    if(priorHost&&priorHost!==shell)priorHost.removeAttribute('data-ebook-composer-root');
    let line=[...shell.children].find(el=>el.matches('[data-ebook-upload-divider="true"]'));
    if(!line) {
      line=document.createElement('div');
      line.setAttribute('data-ebook-upload-divider','true');
      line.setAttribute('aria-hidden','true');
      shell.appendChild(line);
    }
    if(!shell.hasAttribute('data-ebook-composer-root'))shell.setAttribute('data-ebook-composer-root','true');
    // CSS absolute top is measured from the padding edge, not the outer
    // border box. Correct for the existing 2.5px outline and scroll offset.
    const top=lineOffset(y,sr,px(getComputedStyle(shell).borderTopWidth),shell.scrollTop||0)+'px';
    if(line.style.top!==top)line.style.top=top;
  }

  /* Applies a reversible inline size only to genuine title text. A user's
     DevTools screenshots showed 14px at the leaf while outer selectors had
     requested 19.33px. This presentation-only fallback survives React redraws
     without altering any title content, href, click handler or app data. */
  const opticalFontOriginal=new Map();
  const projectWeightOriginal=new Map();
  // CSS owns initial nav typography. The helper's reversible inline
  // override is needed only for a genuine conflicting inline !important,
  // or for compatibility while an older Stylus version is installed.
  function needsNavInline(el,prop,target,cssReady,previous) {
    return !cssReady||previous.has(el)||(el.style.getPropertyPriority(prop)==='important'&&
      el.style.getPropertyValue(prop)!==target);
  }
  function enforceOpticalSidebarText() {
    const tokens=getComputedStyle(document.documentElement);
    const cssReady=tokens.getPropertyValue('--eb-first-paint-nav').trim()==='1';
    const projectSize=tokens.getPropertyValue('--eb-project-optical-size').trim()||'16px';
    const chatSize=tokens.getPropertyValue('--eb-chat-corrected-size').trim()||'15.333px';
    const targets=new Map(),projectLeaves=new Set();
    const navScope=SIDE_ROOTS+','+NATIVE_NAV_SECTIONS+', [data-ebook-count-rail="true"],[data-sidebar-cycle-item],[data-sidebar-archive-chatgpt-id],aside,[role="complementary"]';
    const excluded='[data-ebook-glyph="true"],[data-ebook-project-count],[aria-hidden="true"],.sr-only,svg,.jaroo-native-badge,[data-jaroo-status-slot],[role="toolbar"]';
    function add(el,project) {
      if(!el?.isConnected||el.closest(excluded))return;
      const size=project?projectSize:chatSize;
      if(needsNavInline(el,'font-size',size,cssReady,opticalFontOriginal))targets.set(el,size);
      if(project&&needsNavInline(el,'font-weight','650',cssReady,projectWeightOriginal))projectLeaves.add(el);
    }
    if(cssReady) {
      // Only inspect nodes that actually have inline styles, not every
      // text node in every project on every sidebar mutation.
      const candidates='[data-thread-title="true"][style],[data-thread-title="true"] [style],'+
        '[data-app-action-sidebar-project-row] [data-marquee-content="true"][style],'+
        '[data-app-action-sidebar-project-row] [data-marquee-content="true"] [style],'+
        '[data-app-action-sidebar-project-row] [data-marquee-text="true"][style],'+
        '[data-app-action-sidebar-project-row] [data-marquee-text="true"] [style],'+
        'a[href*="/c/"][style],a[href*="/c/"] [style]';
      for(const el of document.querySelectorAll(candidates)) {
        if(!el.matches('a,span,div,p,[data-d-component="text"]'))continue;
        if(el.style.getPropertyPriority('font-size')!=='important'&&el.style.getPropertyPriority('font-weight')!=='important'&&
           !opticalFontOriginal.has(el)&&!projectWeightOriginal.has(el))continue;
        const project=el.closest('[data-marquee-content="true"],[data-marquee-text="true"]')?.closest(PROJECT_ROW);
        if(project){add(el,true);continue;}
        if(el.closest(navScope)&&el.closest('a[href*="/c/"],[data-thread-title="true"]')&&!el.closest('button'))add(el,false);
      }
    } else {
      for(const title of document.querySelectorAll('[data-thread-title="true"]')) {
        if(!title.closest(navScope))continue;
        add(title,false);
        for(const el of title.querySelectorAll('span,div,[data-d-component="text"]'))add(el,false);
      }
      for(const title of document.querySelectorAll('[data-sidebar-project-kind="local"] [data-app-action-sidebar-project-row] [data-marquee-content="true"]')) {
        add(title,true);
        for(const el of title.querySelectorAll('span,div,[data-d-component="text"]'))add(el,true);
      }
    }
    for(const [el,original] of opticalFontOriginal)if(!el.isConnected||!targets.has(el)){
      if(el.isConnected){if(original.value)el.style.setProperty('font-size',original.value,original.priority);else el.style.removeProperty('font-size');}
      opticalFontOriginal.delete(el);
    }
    for(const [el,original] of projectWeightOriginal)if(!el.isConnected||!projectLeaves.has(el)){
      if(el.isConnected){if(original.value)el.style.setProperty('font-weight',original.value,original.priority);else el.style.removeProperty('font-weight');}
      projectWeightOriginal.delete(el);
    }
    for(const [el,targetSize] of targets) {
      if(!opticalFontOriginal.has(el))opticalFontOriginal.set(el,{
        value:el.style.getPropertyValue('font-size'),priority:el.style.getPropertyPriority('font-size')});
      makeImportant(el,'font-size',targetSize);
    }
    for(const el of projectLeaves) {
      if(!projectWeightOriginal.has(el))projectWeightOriginal.set(el,{
        value:el.style.getPropertyValue('font-weight'),priority:el.style.getPropertyPriority('font-weight')});
      makeImportant(el,'font-weight','650');
    }
  }

  function restoreOpticalSidebarText() {
    for(const [el,original] of opticalFontOriginal) {
      if(!el.isConnected)continue;
      if(original.value)
        el.style.setProperty('font-size',original.value,original.priority);
      else el.style.removeProperty('font-size');
    }
    opticalFontOriginal.clear();
    for(const [el,original] of projectWeightOriginal){
      if(!el.isConnected)continue;
      if(original.value)
        el.style.setProperty('font-weight',original.value,original.priority);
      else el.style.removeProperty('font-weight');
    }
    projectWeightOriginal.clear();
  }


  /* Decorate the actual outer input-card surface, never the text editor.
     The form can wrap a distinct #composer-background node. Measure the
     candidate geometry and only decorate an element enclosing the editor. */

  /* Single-frame composer restoration.
     Prefer the first truly bordered, rounded ancestor of the editor, i.e.
     the inner light-gray line indicated in the user's screenshot. Replace its
     stroke with charcoal, and mute the outer ancestor rings completely.
     Original inline values are restored on disable/theme swap. */
  function snapshotStyle(el,properties){
    const prev={};
    for(const p of properties)prev[p]={
      value:el.style.getPropertyValue(p),
      priority:el.style.getPropertyPriority(p)
    };
    return prev;
  }
  function restoreStyle(el,previous){
    if(!el.isConnected)return;
    for(const [p,saved] of Object.entries(previous)){
      if(saved.value)el.style.setProperty(p,saved.value,saved.priority);
      else el.style.removeProperty(p);
    }
  }
  const importantValues=new WeakMap();
  function makeImportant(el,property,value){
    if(isEditableTarget(el))return; // never write an editable node or its descendants
    const actual=el.style.getPropertyValue(property),priority=el.style.getPropertyPriority(property);
    if(actual===value&&priority==='important')return;
    const previous=importantValues.get(el)?.get(property);
    if(priority==='important'&&previous?.requested===value&&previous.actual===actual)return;
    el.style.setProperty(property,value,'important');
    let values=importantValues.get(el);
    if(!values){values=new Map();importantValues.set(el,values);}
    values.set(property,{requested:value,actual:el.style.getPropertyValue(property)});
  }
  /* v0.2.16 — user prompt typography on the exact text-bearing elements.
     Earlier CSS reached the user bubble/editor shell but not its nested DIL
     leaves; this is why font-size looked unchanged. Original inline values
     are restored on disable or script update. */
  const promptTypeOriginal=new Map();
  const promptTypeProps=['font-family','font-size','font-weight','font-synthesis-weight','letter-spacing','color','-webkit-text-fill-color','line-height'];
  function markSentPromptTypography() {
    const chosen=new Map();
    const tokens=getComputedStyle(document.documentElement);
    // Fixed sent-message values prevent a stale Stylus CSS token (14px / 700)
    // from silently overriding this newer userscript's 15px / 650 target.
    // Keep composer, assistant and sidebar typography unchanged.
    const sentReading=tokens.getPropertyValue('--eb-user-sent-optical-size').trim()||'16.067px';
    const ink=tokens.getPropertyValue('--eb-prompt-sent-ink').trim()||'#292D30';
    const sentWeight=tokens.getPropertyValue('--eb-prompt-sent-weight').trim()||'572';
    // Stylus owns the reading font; retain the old behavior with older CSS.
    const readingFamily=tokens.getPropertyValue('--eb-reading-font').trim();
    const readingLine=tokens.getPropertyValue('--eb-reading-line').trim()||'1.55';
    const readingTracking=tokens.getPropertyValue('--eb-reading-tracking').trim()||'-0.01em';
    const hasDirectText=el=>{
      for(const node of el.childNodes)
        if(node.nodeType===Node.TEXT_NODE&&(node.nodeValue||'').trim().length>0)return true;
      return false;
    };
    const add=(el,kind)=>{
      if(isEditableTarget(el))return;
      if(el.closest('button,[role="button"],[role="toolbar"],svg,pre,code,kbd,samp,table,[role="table"],[data-d-component="math"],[data-d-component="table"],[data-d-component="code-block"],[data-testid="code-block"],[data-d-component="card"],[data-d-component="chart"],[data-d-component="button"],[data-d-component="badge"],[role="img"],[role="heading"],[data-d-component="title"],h1,h2,h3,h4,h5,h6,strong,b,.font-bold,.font-semibold,[data-d-weight="bold"],[data-d-weight="semibold"],[data-d-text-weight="bold"],[data-d-text-weight="semibold"],[data-testid*="attachment" i],[data-testid*="file" i],[data-testid*="upload" i]'))return;
      if(el.closest('[aria-hidden="true"],.sr-only'))return;
      chosen.set(el,kind);
    };
    {
      const targets=new Map();
      for(const message of document.querySelectorAll(
        '[data-message-author-role="user"],[data-user-message],[data-user-message-bubble="true"],.bg-user-message'
      )) {
        const bubble=message.matches('[data-user-message],[data-user-message-bubble="true"],.bg-user-message')
          ? message : message.querySelector('[data-user-message],[data-user-message-bubble="true"],.bg-user-message');
        const target=bubble||message;
        targets.set(target,!!bubble||hasDirectText(message)||!!targets.get(target));
      }
      // The native outer turn and nested bubble often identify the same
      // target. Scan and apply its text descendants only once per pass.
      for(const [target,include] of targets) {
        if(include)add(target,'sent');
        for(const el of target.querySelectorAll('p,li,span,div,[data-d-component="text"],[data-d-text-flow],.whitespace-pre-wrap'))
          if(hasDirectText(el))add(el,'sent');
      }
    }
    for(const [el,record] of promptTypeOriginal){
      if(chosen.has(el)||isEditableTarget(el))continue;
      if(el.isConnected){
        for(const [property,saved] of Object.entries(record.previous)){
          if(saved.value)el.style.setProperty(property,saved.value,saved.priority);
          else el.style.removeProperty(property);
        }
        el.removeAttribute('data-ebook-prompt-text');
      }
      promptTypeOriginal.delete(el);
    }
    const baseRequired=Object.entries({'font-size':sentReading,'line-height':readingLine});
    if(readingFamily)baseRequired.push(['font-family',readingFamily]);
    const sentRequired=[...baseRequired,...Object.entries({
      'font-weight':sentWeight,'font-synthesis-weight':'none','letter-spacing':readingTracking,
      color:ink,'-webkit-text-fill-color':ink
    })];
    for(const [el,kind] of chosen){
      if(!promptTypeOriginal.has(el)){
        const previous={};
        for(const property of promptTypeProps)previous[property]={
          value:el.style.getPropertyValue(property),
          priority:el.style.getPropertyPriority(property)
        };
        promptTypeOriginal.set(el,{kind,previous});
      }
      if(el.getAttribute('data-ebook-prompt-text')!==kind)
        el.setAttribute('data-ebook-prompt-text',kind);
      for(const [p,v] of kind==='sent'?sentRequired:baseRequired)makeImportant(el,p,v);
    }
    for(const el of promptTypeOriginal.keys())if(!el.isConnected)
      promptTypeOriginal.delete(el);
  }
  function restorePromptTypography(){
    for(const [el,record] of promptTypeOriginal){
      if(!el.isConnected||isEditableTarget(el))continue;
      for(const [p,saved] of Object.entries(record.previous)){
        if(saved.value)el.style.setProperty(p,saved.value,saved.priority);
        else el.style.removeProperty(p);
      }
      el.removeAttribute('data-ebook-prompt-text');
    }
    promptTypeOriginal.clear();
  }


  // Local, explicit diagnostics only; no content, IDs, network or background collector.
  let perfSample=null;
  function beginPerformanceSample(){
    if(disposed)return false;
    perfSample={at:performance.now(),passes:Object.create(null)};
    return true;
  }
  function addPerformanceSample(key,ms){
    if(!perfSample)return;
    const item=perfSample.passes[key]||(perfSample.passes[key]={runs:0,totalMs:0,peakMs:0});
    item.runs++;item.totalMs+=ms;item.peakMs=Math.max(item.peakMs,ms);
  }
  function endPerformanceSample(){
    const current=perfSample;perfSample=null;
    return current?{durationMs:Math.round(performance.now()-current.at),passes:current.passes}:null;
  }
  function timed(key,fn) {
    const started=performance.now();
    fn();
    const ms=performance.now()-started;
    timings[key]=Math.round(ms*100)/100;
    const p=perfPasses[key]||(perfPasses[key]={runs:0,totalMs:0,peakMs:0});
    p.runs++;p.totalMs+=ms;p.peakMs=Math.max(p.peakMs,ms);
    if(perfSample)addPerformanceSample(key,ms);
  }

  /* Conversation Outline — isolated, local-only, opt-in navigation.
     Read only currently mounted message DOM while the panel is open.
     No new API, storage, external request, title mutation or history fetch. */
  // Prefer native role/turn markers; fall back to the same user bubble
  // markers as the working prompt typography code. Do not require <main>.
  const OUTLINE_USER='[data-message-author-role="user"],[data-turn="user"],[data-author-role="user"],[data-message-role="user"],[data-user-message],[data-user-message-bubble="true"],.bg-user-message,[data-testid="user-message"]';
  const OUTLINE_ASSISTANT='[data-message-author-role="assistant"],[data-turn="assistant"],[data-author-role="assistant"],[data-message-role="assistant"],[data-assistant-message],[data-assistant-message-bubble="true"],[data-testid="assistant-message"]';
  const OUTLINE_MSG=OUTLINE_USER+','+OUTLINE_ASSISTANT;
  const OUTLINE_SENT='[data-ebook-prompt-text="sent"]';
  const OUTLINE_TURN='[data-testid^="conversation-turn-"],[data-turn-id],[data-message-id]';
  const OUTLINE_REGION='#thread,[data-testid="conversation-panel"],[data-testid="conversation-thread"],[data-testid="conversation"],main,[role="main"]';
  const OUTLINE_CONTENT='.markdown,.prose,[data-d-component="markdown"],[data-assistant-message-content]';
  const OUTLINE_HEAD='h1,h2,h3,h4,h5,h6,[role="heading"],[data-d-component="title"]';
  const OUTLINE_AREA_SKIP=SIDE_ROOTS+', [data-ebook-sidebar-seam="true"],[data-ebook-outline-host],[role="dialog"],[role="menu"],[role="toolbar"],[hidden],[aria-hidden="true"],.sr-only,#prompt-textarea,[data-testid="composer"],[contenteditable="true"]';
  const OUTLINE_TEXT_SKIP='button,[role="button"],nav,aside,[role="toolbar"],[role="menu"],[role="dialog"],[hidden],[aria-hidden="true"],.sr-only,svg,script,style,pre';
  let conversationOutline=null;
  const READING_KEY='jaroo-ebook-reading-v1';
  const READING_SIZES=new Set(['default','compact','large','xlarge']);
  const READING_WIDTHS=new Set(['default','narrow','wide']);
  function normalizeReading(value){
    return {size:READING_SIZES.has(value?.size)?value.size:'default',
      width:READING_WIDTHS.has(value?.width)?value.width:'default'};
  }
  function readReading(){
    try{return normalizeReading(JSON.parse(localStorage.getItem(READING_KEY)||'null'));}
    catch(_){return normalizeReading(null);}
  }
  let readingPrefs=readReading(),readingRoot=null;
  function applyReading(force=false){
    const root=document.documentElement;
    if(!root||(!force&&root===readingRoot))return;
    readingRoot=root;
    for(const key of ['size','width']){
      const attr='data-ebook-reading-'+key,value=readingPrefs[key];
      if(value==='default')root.removeAttribute(attr);
      else if(root.getAttribute(attr)!==value)root.setAttribute(attr,value);
    }
  }
  function changeReading(value){
    readingPrefs=normalizeReading(value);applyReading(true);
    let saved=true;
    try{localStorage.setItem(READING_KEY,JSON.stringify(readingPrefs));}catch(_){saved=false;}
    schedule(PASS.SENT,true);
    return saved;
  }
  function onReadingStorage(event){
    if(event.key!==READING_KEY&&event.key!==null)return;
    readingPrefs=readReading();applyReading(true);schedule(PASS.SENT,true);
    conversationOutline?.syncPreferences();
  }
  function disposeReading(){
    for(const attr of ['data-ebook-reading-size','data-ebook-reading-width'])
      readingRoot?.removeAttribute(attr);
    readingRoot=null;
  }
  // Match literal substrings, not caller-provided regex/markup. The UI renders
  // these parts with textContent; no message DOM is changed.
  function outlineHighlightParts(label,query){
    label=String(label||'');const q=String(query||'').trim();
    if(!q)return [{value:label,hit:false}];
    const escaped=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const re=new RegExp(escaped,'giu'),parts=[];let last=0;
    for(const m of label.matchAll(re)){
      if(m.index>last)parts.push({value:label.slice(last,m.index),hit:false});
      parts.push({value:m[0],hit:true});last=m.index+m[0].length;
    }
    if(last<label.length)parts.push({value:label.slice(last),hit:false});
    return parts.length?parts:[{value:label,hit:false}];
  }
  function isOutlineShortcut(event){
    return !!event&&event.altKey&&event.shiftKey&&!event.ctrlKey&&!event.metaKey&&
      event.code==='KeyF'&&!event.repeat&&!event.isComposing&&event.keyCode!==229&&!event.defaultPrevented;
  }
  // Targets are in DOM order; the last top above the reading line is the
  // current section. At most logarithmic reads plus a small validity check.
  function outlineReadingIndex(entries,line,rectFor){
    if(!entries.length)return -1;
    let lo=0,hi=entries.length;
    while(lo<hi){
      const mid=(lo+hi)>>1,r=rectFor(entries[mid]);
      if(!r||!Number.isFinite(r.top))return -1;
      if(r.top<=line)lo=mid+1;else hi=mid;
    }
    const candidate=Math.max(0,lo-1);
    const r=rectFor(entries[candidate]);
    return r&&r.width>0&&r.height>0?candidate:-1;
  }
  function samplePercentile(values,p){
    if(!values.length)return null;
    const sorted=values.slice().sort((a,b)=>a-b);
    return Math.round(sorted[Math.max(0,Math.ceil(sorted.length*p)-1)]*10)/10;
  }
  function performanceReport(sample){
    const fmt=n=>Number.isFinite(n)?Number(n).toFixed(1):'—';
    const lines=['측정 '+fmt(sample.durationMs/1000)+'초'+(sample.partial?' (중단)':''),
      '입력 → 다음 프레임: '+sample.input.length+'회 / p95 '+fmt(samplePercentile(sample.input,.95))+'ms',
      '브라우저 Long Task: '+(sample.longSupported?sample.long.length+'회 / 최대 '+fmt(Math.max(0,...sample.long))+'ms':'미지원'),
      '', '모듈별 동기 작업 시간 (횟수 · 평균 / 최대 ms)'];
    for(const [name,result] of Object.entries(sample.modules)){
      if(!result){lines.push(name+': 미설치 또는 미지원');continue;}
      const pairs=Object.entries(result.passes||{});
      if(!pairs.length){lines.push(name+': 실행 없음');continue;}
      for(const [key,row] of pairs)
        lines.push(name+' / '+key+': '+row.runs+'회 · '+fmt(row.totalMs/Math.max(1,row.runs))+' / '+fmt(row.peakMs));
    }
    lines.push('','프레임 콜백 지연은 실제 화면 출력 지연과 다릅니다.','브라우저·확장 프로그램 전체 부하는 Long Task 참고.');
    return lines.join('\n');
  }
  function outlineRoute(pathname) {
    return /^\/(?:g\/[^/]+\/)?c\/([^/]+)\/?$/u.exec(pathname)?.[1]||null;
  }
  function outlineShort(value,limit=92) {
    const clean=String(value||'').replace(/\s+/gu,' ').trim();
    const points=Array.from(clean);
    return points.length>limit?points.slice(0,limit-1).join('')+'…':clean;
  }
  // Exclude controls *inside* the message, not an unrelated outer app wrapper.
  function outlineLocalSkip(el,boundary,selector=OUTLINE_TEXT_SKIP) {
    for(let p=el;p&&p!==boundary;p=p.parentElement)if(p.matches(selector))return true;
    return false;
  }
  function outlineText(el,limit=92) {
    if(!el)return '';
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let text='',part,checked=0;
    while((part=walker.nextNode())&&checked++<240&&text.length<limit*3) {
      if(!outlineLocalSkip(part.parentElement,el))text+=String(part.nodeValue||'')+' ';
    }
    return outlineShort(text,limit);
  }
  function outlineRole(el) {
    return el?.matches(OUTLINE_USER)?'user':el?.matches(OUTLINE_ASSISTANT)?'assistant':null;
  }
  function outlineAllowed(el) {
    if(!el)return false;
    const blocker=el.closest(OUTLINE_AREA_SKIP);
    if(!blocker)return true;
    if(blocker.matches('[data-ebook-sidebar-seam="true"]')&&
       !el.closest(OUTLINE_AREA_SKIP.replace('[data-ebook-sidebar-seam="true"],',''))&&
       el.closest(OUTLINE_REGION))return true;
    return false;
  }
  function outlineMain() {
    // The new app shell may mount the conversation outside semantic main.
    // Only select a native region if it contains all recognized mounted messages.
    const body=document.body;
    if(!body)return null;
    const visible=[...body.querySelectorAll(OUTLINE_MSG+','+OUTLINE_SENT)].filter(outlineAllowed);
    const regions=[...body.querySelectorAll(OUTLINE_REGION)].filter(outlineAllowed);
    const complete=visible.length?regions.filter(r=>visible.every(el=>r.contains(el))):[];
    if(complete.length)return complete.find(r=>!complete.some(p=>p!==r&&r.contains(p)))||complete[0];
    return body;
  }
  function outlineCandidates(root) {
    if(!root)return [];
    const found=new Map();
    const put=(el,role)=>{if(outlineAllowed(el)&&!found.has(el))found.set(el,role);};
    // An outer role-marked turn owns its nested role markers and bubbles.
    for(const el of [...(root.matches(OUTLINE_MSG)?[root]:[]),...root.querySelectorAll(OUTLINE_MSG)]) {
      if(!outlineAllowed(el))continue;
      const parent=el.parentElement?.closest(OUTLINE_MSG);
      if(parent&&root.contains(parent)&&outlineAllowed(parent))continue;
      put(el,outlineRole(el));
    }
    // Our existing sent-text markers can supply a question even if the
    // native role attribute is absent. Group leaves only by verified turns.
    for(const el of root.querySelectorAll(OUTLINE_SENT)) {
      if(!outlineAllowed(el)||el.closest(OUTLINE_MSG))continue;
      const turn=el.closest(OUTLINE_TURN);
      const marked=el.parentElement?.closest(OUTLINE_SENT);
      if(marked&&root.contains(marked))continue;
      put(turn&&root.contains(turn)?turn:el,'user');
    }
    const userAnchors=[...found].filter(([,role])=>role==='user').map(([el])=>el);
    // Markdown fallback is allowed only in an actual conversation turn or
    // a native conversation region with mounted user messages. No page-wide
    // guessing from arbitrary paragraph text.
    for(const el of root.querySelectorAll(OUTLINE_CONTENT)) {
      if(!outlineAllowed(el)||el.closest(OUTLINE_MSG)||el.closest(OUTLINE_SENT))continue;
      const turn=el.closest(OUTLINE_TURN);
      const region=el.closest(OUTLINE_REGION);
      if(!turn&&!(region&&userAnchors.some(u=>region.contains(u))))continue;
      if(turn&&userAnchors.some(u=>turn.contains(u)))continue;
      if(userAnchors.some(u=>u.contains(el)))continue;
      const outer=el.parentElement?.closest(OUTLINE_CONTENT);
      if(outer&&root.contains(outer)&&outlineAllowed(outer)&&
         ((turn&&turn.contains(outer))||(!turn&&region?.contains(outer))))continue;
      const target=turn&&root.contains(turn)?turn:el;
      // Do not create a second answer inside an already detected answer.
      if([...found.keys()].some(n=>n.contains(target)||target.contains(n)))continue;
      put(target,'assistant');
    }
    return [...found].filter(([,role])=>role).sort(([a],[b])=>a===b?0:(a.compareDocumentPosition(b)&4)?-1:1);
  }
  function outlineEntries(root) {
    const entries=[];if(!root)return entries;
    const seen=new Set();let group=0;
    for(const [msg,role] of outlineCandidates(root)) {
      const id=msg.getAttribute('data-message-id')||msg.closest(OUTLINE_TURN)?.getAttribute('data-message-id');
      const key=id?role+':'+id:null;
      if(key&&seen.has(key))continue;if(key)seen.add(key);
      if(role==='user') {
        group++;
        const body=msg.querySelector('[data-user-message-bubble="true"],[data-user-message],.bg-user-message,.whitespace-pre-wrap')||msg;
        entries.push({type:'question',group,label:outlineText(body)||'첨부 또는 텍스트 없는 질문',target:msg});
      } else {
        const content=msg.querySelector(OUTLINE_CONTENT)||msg;
        entries.push({type:'answer',group,label:outlineText(content,72)||'답변',target:msg});
        for(const h of msg.querySelectorAll(OUTLINE_HEAD)) {
          if(outlineLocalSkip(h,msg)||!outlineAllowed(h)||h.parentElement?.closest(OUTLINE_HEAD))continue;
          const label=outlineText(h);
          if(label)entries.push({type:'heading',group,label,target:h});
        }
      }
    }
    return entries;
  }
  // No chat text, conversation IDs, URLs, or account data in this report.
  function outlineDiagnostic(root=null) {
    const selectors={user:OUTLINE_USER,assistant:OUTLINE_ASSISTANT,sent:OUTLINE_SENT,turn:OUTLINE_TURN,content:OUTLINE_CONTENT,region:OUTLINE_REGION};
    const counts={},allowed={},excluded={};
    for(const [key,selector] of Object.entries(selectors)){
      const nodes=[...document.querySelectorAll(selector)];
      counts[key]=nodes.length;allowed[key]=nodes.filter(outlineAllowed).length;
      for(const n of nodes){
        const blocker=n.closest(OUTLINE_AREA_SKIP);
        if(!blocker)continue;
        // Report matching exclusion selectors only, not element attributes or content.
        const reasons=OUTLINE_AREA_SKIP.split(',').map(s=>s.trim()).filter(s=>blocker.matches(s)).join(' / ');
        excluded[reasons]=(excluded[reasons]||0)+1;
      }
    }
    const probe=root||outlineMain();
    let recognized=0,error=null;
    try{recognized=outlineEntries(probe).length;}catch(e){error=e?.name||'Error';}
    return {version:window[RUNTIME]?.version||'starting',conversationRoute:!!outlineRoute(location.pathname),
      cssOwner:getComputedStyle(document.documentElement).getPropertyValue('--eb-css-owner').trim()||'none',
      mounted:!!document.querySelector('[data-ebook-outline-host]'),
      root:probe===document.body?'body':probe?.tagName?.toLowerCase()||'none',
      counts,allowed,excluded,recognized,error};
  }
  function outlineMatches(entries,query) {
    const q=String(query||'').trim().toLocaleLowerCase('ko-KR');
    if(!q)return entries;
    const questionGroups=new Set(entries.filter(e=>e.type==='question'&&e.label.toLocaleLowerCase('ko-KR').includes(q)).map(e=>e.group));
    const hits=new Set(entries.filter(e=>e.label.toLocaleLowerCase('ko-KR').includes(q)).map(e=>e.group));
    return entries.filter(e=>questionGroups.has(e.group)||e.label.toLocaleLowerCase('ko-KR').includes(q)||(e.type==='question'&&hits.has(e.group)));
  }
  function createConversationOutline(route) {
    const host=document.createElement('div');
    host.setAttribute('data-ebook-outline-host','true');
    const shadow=host.attachShadow({mode:'open'});
    const style=document.createElement('style');
    style.textContent=
      ':host{all:initial;position:fixed!important;right:16px!important;top:94px!important;z-index:40!important;display:block!important;font-family:var(--eb-font,"IBM Plex Mono","Pretendard Variable","Pretendard",sans-serif);color:var(--eb-ink,#292D30);font-size:13px;line-height:1.5;}' +
      '*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{cursor:pointer}' +
      '.toggle{display:flex;align-items:center;gap:7px;margin-left:auto;background:#DFE3E5;border:3px solid #2B2F32;padding:4px 8px;border-radius:999px;color:var(--eb-ink,#292D30);font-weight:500;box-shadow:0 3px 8px rgba(39,47,54,.16),0 1px 2px rgba(39,47,54,.10);white-space:nowrap}' +
      '.toggle .outline-menu-icon{display:block;width:15px;height:15px;flex:0 0 15px;align-self:center;pointer-events:none}' +
      '.toggle .toggle-label{display:block;align-self:center;height:24px;line-height:24px;font-size:16px;font-weight:650;letter-spacing:-.025em}' +
      '.toggle:hover{background:#DFE3E5}.toggle[aria-expanded="true"]{background:#DFE3E5;color:#292D30;border-color:#2B2F32}' +
      '.panel{width:min(340px,calc(100vw - 32px));max-height:min(72vh,calc(100vh - 145px));margin-top:8px;background:var(--eb-panel,#F5F6F6);border:1px solid var(--eb-line,#C5CDD0);border-radius:10px;display:flex;flex-direction:column;box-shadow:0 8px 24px rgba(39,47,54,.12);overflow:hidden}' +
      '[hidden]{display:none!important}.head{padding:14px 14px 11px;border-bottom:1px solid var(--eb-line,#C5CDD0)}' +
      '.title{display:block;font-size:24px;font-weight:650;letter-spacing:-.025em}.meta{display:block;color:var(--eb-secondary,#535B60);font-size:11px;margin-top:4px}' +
      '.search{width:100%;margin-top:10px;border:1px solid var(--eb-line,#C5CDD0);background:var(--eb-paper,#EFF1F2);border-radius:6px;padding:8px 10px;outline:none}' +
      '.search:focus,button:focus-visible{outline:2px solid var(--eb-quiet-focus,#7B898F);outline-offset:1px}' +
      '.list{overflow:auto;overscroll-behavior:contain;min-height:0;padding:7px 8px;scrollbar-width:thin}' +
      '.entry{width:100%;display:flex;align-items:baseline;gap:8px;text-align:left;border:0;background:transparent;border-radius:4px;padding:6px 7px;line-height:1.45;overflow-wrap:anywhere}' +
      '.entry:hover,.entry:focus-visible{background:#E7EAEB}.question:is(:hover,:focus-visible) .label{color:#252A2E;-webkit-text-stroke:.28px currentColor}.question:is(:hover,:focus-visible) .index{color:#5A646A;-webkit-text-stroke:.20px currentColor}.entry[aria-current="location"]{background:#E7EAEB;color:#1F2427;box-shadow:inset 0 0 0 1px #B9C1C5}.entry[aria-current="location"] .label{color:#1F2427;-webkit-text-stroke:.36px currentColor}.entry[aria-current="location"] .index{color:#566066;-webkit-text-stroke:.26px currentColor}' +
      '.question{font-weight:420;margin-top:5px;border-top:1px solid var(--eb-line,#C5CDD0);border-radius:0 0 4px 4px;padding-top:9px}.question:first-child{border-top:0;margin-top:0}' +
      '.answer{color:var(--eb-secondary,#535B60);padding-left:17px}.heading{padding-left:26px;color:var(--eb-secondary,#535B60);font-size:12px}' +
      '.index{color:var(--eb-muted,#737D83);flex:none;font-size:10px;font-family:var(--eb-mono,"IBM Plex Mono",monospace);font-weight:500}.question .index{font-weight:350}.label{min-width:0}.empty{padding:14px 8px;color:var(--eb-muted,#737D83)}' +
      " .foot{border-top:1px solid var(--eb-line,#C5CDD0);padding:9px 14px;font-size:10px;color:var(--eb-secondary,#535B60);display:flex;align-items:center;gap:6px;justify-content:space-between}.rescan{border:0;background:transparent;padding:3px 4px;white-space:nowrap;text-decoration:underline;text-underline-offset:2px}.rescan:hover{color:#292D30;background:#DFE3E5}.foot-actions{display:flex;gap:4px}.diagnostic{margin:0;padding:10px 12px;border-top:1px solid var(--eb-line,#C5CDD0);max-height:200px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px;background:var(--eb-paper,#EFF1F2)}" +
      '.position{width:100%;text-align:left;border:0;background:transparent;padding:4px 0 0;color:var(--eb-secondary,#535B60);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.position:disabled{cursor:default}.label mark{background:#F2D778;color:#292D30;padding:0;border-radius:2px}.settings{flex:none;border-top:1px solid var(--eb-line,#C5CDD0);font-size:11px;max-height:min(42vh,280px);overflow:auto}.settings summary{padding:9px 14px;cursor:pointer;font-weight:650;list-style-position:inside}.settings-body{padding:0 14px 10px;display:grid;gap:7px}.setting-row{display:flex;align-items:center;justify-content:space-between;gap:8px}.setting-row select{font:inherit;color:inherit;background:var(--eb-paper,#EFF1F2);border:1px solid var(--eb-line,#C5CDD0);border-radius:5px;padding:4px;max-width:170px}.setting-note{font-size:10px;color:var(--eb-secondary,#535B60);margin:0}.setting-actions{display:flex;justify-content:space-between;gap:8px}.perf{margin:0;padding:8px;border:1px solid var(--eb-line,#C5CDD0);border-radius:5px;max-height:145px;background:var(--eb-paper,#EFF1F2);font-size:10px;line-height:1.5;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}' +
      '@media(max-width:600px){:host{right:8px!important;top:90px!important}.panel{width:min(320px,calc(100vw - 16px));max-height:65vh}}';
    function node(tag,cls,value) {
      const n=document.createElement(tag);
      if(cls)n.className=cls;if(value!=null)n.textContent=value;
      return n;
    }
    const toggle=node('button','toggle');
    const menuIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [key,value] of Object.entries({class:'outline-menu-icon',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2.8','stroke-linecap':'round','aria-hidden':'true',focusable:'false'}))menuIcon.setAttribute(key,value);
    const menuPath=document.createElementNS('http://www.w3.org/2000/svg','path');
    menuPath.setAttribute('d','M15.5 9.5a6 6 0 1 1-12 0a6 6 0 1 1 12 0 M13.75 13.75L20.5 20.5');
    menuIcon.append(menuPath);
    toggle.append(menuIcon,node('span','toggle-label','Search'));
    toggle.type='button';toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls','jaroo-outline-panel');toggle.setAttribute('aria-label','대화 검색 열기');
    toggle.setAttribute('aria-keyshortcuts','Alt+Shift+F');toggle.title='대화 검색 · Alt+Shift+F';
    const panel=node('section','panel');panel.id='jaroo-outline-panel';panel.hidden=true;
    panel.setAttribute('aria-label','Conversation. Search');
    const head=node('div','head'),title=node('strong','title','Conversation. Search');
    const meta=node('span','meta',''),search=node('input','search');
    search.type='search';search.placeholder='질문·답변 미리보기·제목 검색';search.setAttribute('aria-label','현재 대화 항목 검색');search.autocomplete='off';
    const position=node('button','position','현재 위치 확인 중');position.type='button';position.disabled=true;
    position.setAttribute('aria-label','현재 읽는 위치의 검색 항목으로 이동');
    const list=node('div','list');list.setAttribute('role','group');list.setAttribute('aria-label','대화 항목');
    const foot=node('div','foot');
    const footText=node('span',null,'불러온 대화의 미리보기 · 원문 이동');
    const rescan=node('button','rescan','다시 읽기');rescan.type='button';
    rescan.setAttribute('aria-label','현재 대화 검색 항목 다시 읽기');
    const diag=node('button','rescan','진단');diag.type='button';
    diag.setAttribute('aria-label','대화 검색 인식 상태 진단');
    const report=node('pre','diagnostic');report.hidden=true;report.setAttribute('aria-label','대화 검색 진단 결과');
    diag.addEventListener('click',()=>{
      report.hidden=!report.hidden;
      if(!report.hidden)report.textContent=JSON.stringify(outlineDiagnostic(root),null,2);
    });
    const footActions=node('div','foot-actions');footActions.append(rescan,diag);
    foot.append(footText,footActions);
    rescan.addEventListener('click',()=>{refresh();rescan.focus({preventScroll:true});});
    const settings=node('details','settings'),summary=node('summary',null,'읽기 설정 · 성능 진단');
    const settingsBody=node('div','settings-body'),settingNote=node('p','setting-note','기본값은 현재 디자인입니다. 넓게는 네이티브 대화 폭 구조가 지원하는 경우 적용됩니다.');
    const preferenceStatus=node('p','setting-note','');
    function choice(label,options){
      const row=node('label','setting-row'),caption=node('span',null,label),select=node('select');
      for(const [value,text] of options){const option=node('option',null,text);option.value=value;select.append(option);}
      row.append(caption,select);settingsBody.append(row);return select;
    }
    const sizeSelect=choice('본문 글자 크기',[['default','기본 · 15.5px'],['compact','작게 · 14px'],['large','크게 · 17px'],['xlarge','더 크게 · 19px']]);
    const widthSelect=choice('본문 폭',[['default','기본 · 현재 폭'],['narrow','좁게 · 최대 640px'],['wide','넓게 · 최대 1040px']]);
    const actions=node('div','setting-actions'),reset=node('button','rescan','기본값 복원'),measure=node('button','rescan','8초 성능 측정');
    reset.type=measure.type='button';
    const perfReport=node('pre','perf');perfReport.hidden=true;perfReport.setAttribute('aria-live','polite');
    actions.append(reset,measure);settingsBody.append(settingNote,preferenceStatus,actions,perfReport);
    settings.append(summary,settingsBody);
    function syncPreferences(){
      sizeSelect.value=readingPrefs.size;widthSelect.value=readingPrefs.width;
      const ready=getComputedStyle(document.documentElement).getPropertyValue('--eb-reading-settings-version').trim()==='1';
      sizeSelect.disabled=widthSelect.disabled=reset.disabled=!ready;
      preferenceStatus.textContent=ready?'이 브라우저에 저장 · 입력창·표·코드 글자 유지':'Theme CSS 0.3.11 업데이트가 필요합니다.';
    }
    function savePreferences(value){
      const saved=changeReading(value);syncPreferences();
      if(!saved)preferenceStatus.textContent='저장소를 사용할 수 없어 현재 탭에서만 적용됩니다.';
    }
    sizeSelect.addEventListener('change',()=>savePreferences({size:sizeSelect.value,width:readingPrefs.width}));
    widthSelect.addEventListener('change',()=>savePreferences({size:readingPrefs.size,width:widthSelect.value}));
    reset.addEventListener('click',()=>savePreferences({size:'default',width:'default'}));
    settings.addEventListener('toggle',()=>{if(settings.open)syncPreferences();});
    head.append(title,meta,position,search);panel.append(head,list,settings,foot,report);shadow.append(style,toggle,panel);
    document.body.appendChild(host);
    let open=false,root=null,entries=[],timer=0,active=null,rendered=[];
    let positionTimer=0,positionListening=false,activeButton=null,renderedButtons=new Map(),searchComposing=false,sample=null,lastSample=null;
    function setCurrent(entry){
      const target=entry?.target||null;active=target;
      const next=target?renderedButtons.get(target)||null:null;
      if(activeButton!==next){
        activeButton?.removeAttribute('aria-current');activeButton=next;
        activeButton?.setAttribute('aria-current','location');
      }
      position.disabled=!activeButton;
      const tag=entry?.group?'Q'+String(entry.group).padStart(2,'0'):'';
      const kind=entry?.type==='question'?'질문':entry?.type==='answer'?'답변':entry?.type==='heading'?'제목':'';
      const label=entry?('현재 위치 '+tag+' · '+kind+' · '+entry.label):'현재 위치를 확인할 수 없습니다.';
      if(position.textContent!==label){position.textContent=label;position.title=label;}
    }
    function updatePosition(){
      if(!open||document.hidden||!entries.length){setCurrent(null);return;}
      const line=Math.round(window.innerHeight*.32);
      const index=outlineReadingIndex(entries,line,entry=>entry.target?.isConnected?entry.target.getBoundingClientRect():null);
      setCurrent(entries[index]||null);
    }
    function queuePosition(){
      if(!open||document.hidden||positionTimer)return;
      positionTimer=setTimeout(()=>{positionTimer=0;updatePosition();},120);
    }
    function onPositionScroll(event){
      const target=event.target;
      if(target?.closest?.(SIDE_ROOTS+','+EDITOR_NODE+',#composer-background,[data-testid="composer"]'))return;
      if(target===document||target===document.documentElement||target===document.body||
        (target?.nodeType===1&&root&&(target.contains(root)||root.contains(target))))queuePosition();
    }
    function watchPosition(){
      if(positionListening)return;positionListening=true;
      document.addEventListener('scroll',onPositionScroll,{capture:true,passive:true});
      window.addEventListener('resize',queuePosition,{passive:true});
    }
    function unwatchPosition(){
      if(positionListening){
        document.removeEventListener('scroll',onPositionScroll,true);
        window.removeEventListener('resize',queuePosition);
        positionListening=false;
      }
      clearTimeout(positionTimer);positionTimer=0;
    }
    position.addEventListener('click',()=>activeButton?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'}));
    function onSampleInput(event){
      const run=sample;
      if(!run||run.frame||event.target?.nodeType!==1)return;
      if(!composerEditor?.contains(event.target)&&!event.target.closest?.(EDITOR_NODE+',[data-testid="composer-input"][contenteditable="true"]'))return;
      const at=performance.now();
      run.frame=requestAnimationFrame(()=>{run.frame=0;if(sample===run)run.input.push(performance.now()-at);});
    }
    function showSample(){
      measure.disabled=!!sample;
      measure.textContent=sample?'측정 중…':'8초 성능 측정';
      perfReport.hidden=!sample&&!lastSample;
      perfReport.textContent=sample?'8초간 평소처럼 입력·스크롤해 주세요. 입력 내용은 수집하지 않습니다.':lastSample?performanceReport(lastSample):'';
    }
    function stopSample(partial=false){
      const run=sample;if(!run)return;
      sample=null;clearTimeout(run.timer);
      if(run.frame)cancelAnimationFrame(run.frame);
      document.removeEventListener('input',onSampleInput,true);
      try{
        for(const entry of run.observer?.takeRecords?.()||[])run.long.push(entry.duration);
        run.observer?.disconnect();
      }catch(_){}
      const modules={Indicators:endPerformanceSample()};
      for(const [name,runtime] of Object.entries(run.runtimes)){
        try{modules[name]=runtime?.endPerformanceSample?.()||null;}catch(_){modules[name]=null;}
      }
      lastSample={durationMs:performance.now()-run.at,input:run.input,long:run.long,longSupported:run.longSupported,modules,partial};
      showSample();
    }
    function startSample(){
      if(sample||document.hidden)return;
      const runtimes={Clock:window.__jarooCompanyClockRuntime,Status:window.__jarooCommandCenterRuntimeV4};
      beginPerformanceSample();
      for(const [name,runtime] of Object.entries(runtimes)){
        try{if(!runtime?.beginPerformanceSample?.())runtimes[name]=null;}catch(_){runtimes[name]=null;}
      }
      const run={at:performance.now(),input:[],long:[],longSupported:false,frame:0,timer:0,observer:null,runtimes};
      sample=run;
      if(typeof PerformanceObserver==='function'){
        try{
          if(PerformanceObserver.supportedEntryTypes?.includes('longtask')){
            run.observer=new PerformanceObserver(items=>{
              if(sample===run)for(const item of items.getEntries())run.long.push(item.duration);
            });
            run.observer.observe({type:'longtask'});run.longSupported=true;
          }
        }catch(_){run.observer?.disconnect();run.observer=null;}
      }
      document.addEventListener('input',onSampleInput,true);
      run.timer=setTimeout(()=>stopSample(false),8000);showSample();
    }
    measure.addEventListener('click',startSample);
    function onOutlineShortcut(event){
      if(outlineRoute(location.pathname)!==route||!isOutlineShortcut(event))return;
      event.preventDefault();event.stopPropagation();
      if(open)search.focus({preventScroll:true});else setOpen(true);
    }
    document.addEventListener('keydown',onOutlineShortcut,true);
    const observer=new MutationObserver(records=>{
      if(root!==document.body){queue();return;}
      const relevant=OUTLINE_MSG+','+OUTLINE_SENT+','+OUTLINE_CONTENT+','+OUTLINE_TURN+','+OUTLINE_REGION;
      if(records.some(m=>{
        const el=m.target.nodeType===1?m.target:m.target.parentElement;
        if(el?.closest(OUTLINE_AREA_SKIP))return false;
        if(el?.closest(OUTLINE_MSG+','+OUTLINE_SENT+','+OUTLINE_CONTENT+','+OUTLINE_TURN))return true;
        return [...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.matches(relevant)||n.querySelector(relevant)));
      }))queue();
    });
    function queue() {
      if(!open||timer||document.hidden)return;
      // Throttle during streaming; one scoped refresh per 700ms maximum.
      timer=setTimeout(()=>{timer=0;if(open)refresh();},700);
    }
    function bindRoot() {
      const next=outlineMain();if(root===next)return;
      observer.disconnect();root=next;
      if(open&&root)observer.observe(root,{subtree:true,childList:true,characterData:true});
    }
    function jump(entry,button) {
      if(outlineRoute(location.pathname)!==route||!entry.target.isConnected){refresh();return;}
      const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      entry.target.scrollIntoView({behavior:reduce?'instant':'smooth',block:'center',inline:'nearest'});
      setCurrent(entry);queuePosition();
    }
    function render(force=false) {
      const filtered=outlineMatches(entries,search.value);
      const same=filtered.length===rendered.length&&filtered.every((e,i)=>e.target===rendered[i].target&&e.type===rendered[i].type&&e.label===rendered[i].label&&e.group===rendered[i].group);
      const count=entries.filter(e=>e.type==='question').length;
      meta.textContent='질문 '+count+'개 · '+filtered.length+'개 항목';
      if(same&&!force&&list.querySelector('.entry,.empty[data-rendered]'))return;
      const y=list.scrollTop,oldFocus=shadow.activeElement;
      const focusTarget=oldFocus?.__jarooOutlineTarget;
      const fragment=document.createDocumentFragment();renderedButtons=new Map();activeButton=null;
      if(!filtered.length){
        const empty=node('div','empty',search.value.trim()?'검색 결과가 없습니다.':'대화 구조를 인식하지 못했습니다. 진단을 확인해 주세요.');
        empty.setAttribute('data-rendered','true');fragment.append(empty);
      }
      for(const entry of filtered) {
        const b=node('button','entry '+entry.type);b.type='button';
        const tag=entry.type==='question'?'Q'+String(entry.group).padStart(2,'0'):entry.type==='answer'?'A':'·';
        const label=node('span','label');
        for(const part of outlineHighlightParts(entry.label,search.value)){
          if(part.hit)label.append(node('mark',null,part.value));
          else label.append(document.createTextNode(part.value));
        }
        b.append(node('span','index',tag),label);
        b.__jarooOutlineTarget=entry.target;renderedButtons.set(entry.target,b);
        if(active===entry.target){b.setAttribute('aria-current','location');activeButton=b;}
        b.addEventListener('click',()=>jump(entry,b));
        fragment.append(b);
      }
      list.replaceChildren(fragment);list.scrollTop=y;rendered=filtered;queuePosition();
      if(focusTarget){const next=[...list.querySelectorAll('button')].find(b=>b.__jarooOutlineTarget===focusTarget);next?.focus({preventScroll:true});}
    }
    function refresh() {
      if(!open||document.hidden||outlineRoute(location.pathname)!==route)return;
      try{
        bindRoot();entries=outlineEntries(root);
        // Retry from the document if a native region was too narrow.
        if(!entries.length&&root!==document.body)entries=outlineEntries(document.body);
        render();queuePosition();
        if(!report.hidden)report.textContent=JSON.stringify(outlineDiagnostic(root),null,2);
      }catch(e){
        entries=[];rendered=[];meta.textContent='검색 항목 인식 오류';
        list.replaceChildren(node('div','empty','인식 중 오류가 발생했습니다. 하단 진단을 확인해 주세요.'));
        report.hidden=false;report.textContent=JSON.stringify({...outlineDiagnostic(root),error:e?.name||'Error'},null,2);
      }
    }
    function setOpen(value,focus=true) {
      open=value;panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'대화 검색 닫기':'대화 검색 열기');
      if(open){rendered=[];list.replaceChildren(node('div','empty','대화를 읽는 중…'));syncPreferences();showSample();watchPosition();refresh();if(focus)search.focus({preventScroll:true});}
      else{observer.disconnect();unwatchPosition();clearTimeout(timer);timer=0;root=null;entries=[];rendered=[];active=null;activeButton=null;renderedButtons.clear();search.value='';searchComposing=false;list.replaceChildren();report.hidden=true;report.textContent='';if(focus)toggle.focus({preventScroll:true});}
    }
    toggle.addEventListener('click',()=>setOpen(!open));
    search.addEventListener('compositionstart',()=>{searchComposing=true;});
    search.addEventListener('compositionend',()=>{searchComposing=false;render(true);});
    search.addEventListener('input',event=>{if(!searchComposing&&!event.isComposing)render(true);});
    shadow.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&open){event.stopPropagation();event.preventDefault();setOpen(false);}
      else if(event.target===search)event.stopPropagation();
    });
    return {route,host,syncPreferences,sync(){if(open&&(!root||!root.isConnected||!entries.length))queue();},
      suspend(){observer.disconnect();unwatchPosition();clearTimeout(timer);timer=0;root=null;stopSample(true);},
      resume(){if(open){watchPosition();queue();}},
      dispose(){stopSample(true);setOpen(false,false);document.removeEventListener('keydown',onOutlineShortcut,true);host.remove();}};
  }
  function syncConversationOutline() {
    const route=outlineRoute(location.pathname);
    if(conversationOutline&&(conversationOutline.route!==route||!conversationOutline.host.isConnected)){
      conversationOutline.dispose();conversationOutline=null;
    }
    if(!route)return;
    if(!conversationOutline)conversationOutline=createConversationOutline(route);
    else conversationOutline.sync();
  }
  function disposeConversationOutline() {
    conversationOutline?.dispose();conversationOutline=null;
  }

  function update(mask) {
    if(disposed||!document.body||!document.documentElement)return;
    applyReading();
    mask=deferComposerLayout(mask);
    if(!mask)return;
    // Outline owns its Shadow DOM styles, independent of the beta CSS gate.
    // An outline failure must never block core sidebar/composer behavior.
    try{syncConversationOutline();}catch(e){console.warn('[Jaroo] Outline initialization:',e?.name||'Error');}
    timings.runs++;
    if(mask&PASS.NAV)timed('nav',()=>{
      attachObservers();
      synchronizeSidebar();
      markRecentChats();
      markRoleTitleHierarchy();
      enforceOpticalSidebarText();
      markQuickActionLabels();
      markDotCounter();
      markSidebarSeam();
      sortSidebarOrder();
      markFixedSidebarTop();
      markProjectTitles();
      markSidebarRailPresentation();
      attachObservers();
      queueRoleDotPixels();
    });
    if(mask&PASS.COMPOSER)timed('composer',()=>{
      watchComposer();
      markEffortPicker();
    });
    if(mask&PASS.SENT)timed('sent',markSentPromptTypography);
    if(mask&PASS.DIVIDER)timed('divider',markUploadDivider);
    if(mask&PASS.HEADER)timed('header',()=>{
      markWorkSwitcher();
      markCurrentChatTitle();
    });
  }
  // Nonurgent presentation work can wait up to 180ms for a scroll gap or
  // 500ms for an input burst. Explicit navigation bypasses the gate.
  // Status evidence uses its independent scheduler; native editing is untouched.
  function visualWorkDelay(now,lastScroll,queued,urgent,mask,editQuietUntil=composerQuietUntil,ime=composing){
    if(urgent)return 0;
    // Keep expensive read-only sidebar, sent typography and header passes
    // out of the active writing burst. The native editor, attachment events
    // and Status evidence remain independent. Bound the extra visual wait.
    const visualMask=mask&(PASS.NAV|PASS.SENT|PASS.HEADER);
    const editDelay=visualMask?Math.max(0,Math.min(
      Math.max(ime?180:0,editQuietUntil-now),500-(now-queued)
    )):0;
    const scrollDelay=mask&(PASS.COMPOSER|PASS.DIVIDER)?0:
      Math.max(0,Math.min(110-(now-lastScroll),180-(now-queued)));
    return Math.max(editDelay,scrollDelay);
  }
  function cancelVisualDelay(){
    clearTimeout(visualDelay);visualDelay=0;
    visualQueuedAt=-Infinity;visualUrgent=false;
  }
  function queueVisualFrame(){
    if(frame||disposed||document.hidden)return;
    frame=window.requestAnimationFrame(()=>{
      frame=0;
      if(disposed||document.hidden)return;
      const wait=visualWorkDelay(performance.now(),visualScrollAt,visualQueuedAt,visualUrgent,dirty);
      if(wait>0){
        if((dirty&(PASS.NAV|PASS.SENT|PASS.HEADER))&&(composing||performance.now()<composerQuietUntil))
          perfEvents.inputDeferred++;
        else perfEvents.scrollDeferred++;
        visualDelay=setTimeout(()=>{visualDelay=0;queueVisualFrame();},Math.ceil(wait));
        return;
      }
      firstPaint.check();
      const work=dirty;dirty=0;visualQueuedAt=-Infinity;visualUrgent=false;
      if(document.body&&document.documentElement)update(work);
      else dirty|=work;
    });
  }
  function schedule(mask=ALL,urgent=false) {
    if(disposed)return;
    if(typeof mask!=='number'){mask=ALL;urgent=true;}
    dirty|=mask;
    perfEvents.scheduled++;
    if(document.hidden){perfEvents.hiddenDeferred++;return;}
    if(urgent)visualUrgent=true;
    if(!Number.isFinite(visualQueuedAt))visualQueuedAt=performance.now();
    if(frame){perfEvents.coalesced++;return;}
    if(visualDelay){
      if(!visualUrgent&&(!(dirty&(PASS.COMPOSER|PASS.DIVIDER))||
        visualWorkDelay(performance.now(),visualScrollAt,visualQueuedAt,false,dirty)>0)){
        perfEvents.coalesced++;return;
      }
      clearTimeout(visualDelay);visualDelay=0;
    }
    queueVisualFrame();
  }
  function matchesOrContains(el,selector) {
    return el?.nodeType===1&&(el.matches(selector)||!!el.querySelector(selector));
  }
  function onPageMutation(records) {
    if(!document.body)return;
    if(document.hidden){dirty|=ALL;return;}
    if(location.pathname!==lastRoute){lastRoute=location.pathname;schedule(ALL,true);return;}
    let mask=0;
    const structure=SIDE_ROOTS+','+NATIVE_NAV_SECTIONS+','+PROJECT_ROW+','+EDITOR_NODE+',#composer-background,[data-testid="composer"],'+USER_NODE+','+HEADER_NODE+',#'+CLOCK_HOST;
    for(const m of records) {
      if(mask===ALL)break;
      const target=m.target.nodeType===1?m.target:m.target.parentElement;
      // Streaming assistant output and ordinary editor/sidebar mutations
      // have their own scoped observers or require no helper processing.
      if(target?.closest?.('[data-message-author-role="assistant"]'))continue;
      if(composerObserved?.contains(target)||isEditableTarget(target))continue;
      if(observedRoots.some(root=>root.contains(target)))continue;
      if(ownMutation(m))continue;
      if(target?.closest?.(NATIVE_NAV_SECTIONS)){mask|=PASS.NAV|PASS.HEADER;continue;}
      if(target?.closest?.(USER_NODE)){mask|=PASS.SENT;continue;}
      if(target?.closest?.(HEADER_NODE)){mask|=PASS.HEADER;continue;}
      for(const nodes of [m.addedNodes,m.removedNodes]) {
        for(const n of nodes) {
          if(mask===ALL)break;
          if(n.nodeType!==1||isOwnNode(n)||!matchesOrContains(n,structure))continue;
          if((mask&(PASS.NAV|PASS.HEADER))!==(PASS.NAV|PASS.HEADER)&&
             matchesOrContains(n,SIDE_ROOTS+','+NATIVE_NAV_SECTIONS+','+PROJECT_ROW))mask|=PASS.NAV|PASS.HEADER;
          if((mask&(PASS.COMPOSER|PASS.DIVIDER))!==(PASS.COMPOSER|PASS.DIVIDER)&&
             matchesOrContains(n,EDITOR_NODE+',#composer-background,[data-testid="composer"]'))
            mask|=PASS.COMPOSER|PASS.DIVIDER;
          if(!(mask&PASS.SENT)&&matchesOrContains(n,USER_NODE))mask|=PASS.SENT;
          if(!(mask&PASS.HEADER)&&matchesOrContains(n,HEADER_NODE))mask|=PASS.HEADER;
          if(!(mask&PASS.NAV)&&matchesOrContains(n,'#'+CLOCK_HOST))mask|=PASS.NAV;
        }
        if(mask===ALL)break;
      }
    }
    if(mask)schedule(mask);
  }
  function onNavigationEntry() {
    if(location.pathname===lastRoute)return;
    lastRoute=location.pathname;schedule(ALL,true);
  }
  function onRouteOrResize(event) {
    if(event?.type==='resize') {
      queueRoleDotPixels();
      queueSidebarTopPosition(event);
      scheduleResizeReconcile();
    } else {
      clearTimeout(resizeReconcileTimer);resizeReconcileTimer=0;
      schedule(ALL,true);
    }
  }
  function recoverLightly() {
    if(document.hidden||disposed||!document.body)return;
    if(location.pathname!==lastRoute){lastRoute=location.pathname;schedule(ALL,true);return;}
    let mask=0;
    if((window.devicePixelRatio||1)!==lastRoleDotDpr)queueRoleDotPixels();
    const roots=sidebarObserverRoots();
    if(roots.length!==observedRoots.length||roots.some((r,i)=>r!==observedRoots[i]))mask|=PASS.NAV|PASS.HEADER;
    const c=activeComposer();
    if((c?.editor||null)!==composerEditor||(c?.form||c?.shell||null)!==composerObserved)
      mask|=PASS.COMPOSER|PASS.DIVIDER;
    const now=performance.now();
    // Low-frequency safety net for native changes not emitted as DOM
    // child mutations; no full scan every four seconds.
    if(now-lastRecovery>60000){lastRecovery=now;mask|=ALL;}
    if(mask)schedule(mask);
  }

  function restore() {
    sidebarApplyOrder(new Map());
    restoreRoleTitleHierarchy();
    // Best-effort cleanup of visual wrappers. Title content remains untouched.
    const list = [...document.querySelectorAll(CLEANUP_GLYPH)];
    for (const hidden of list) hidden.replaceWith(document.createTextNode(hidden.textContent || ''));
    for (const el of touched) if (el.isConnected) {
      el.removeAttribute('data-ebook-role');
      el.removeAttribute('data-ebook-life-cycle');
    }
    touched.clear();
    document.querySelectorAll('['+CHAT_LIFECYCLE_ATTR+']').forEach(el=>el.removeAttribute(CHAT_LIFECYCLE_ATTR));
    syncPresentationMarks(RECENT_CHAT_ATTR,new Map());
    syncPresentationMarks('data-ebook-count-number',new Map());
    for (const badge of document.querySelectorAll('[data-ebook-dot-counter="true"]'))
      badge.removeAttribute('data-ebook-dot-counter');
  }

  function dispose() {
    disposed = true;
    cancelVisualDelay();
    firstPaint.dispose();
    disposeRoleDotPixels();
    disposeConversationOutline();disposeReading();perfSample=null;
    window.removeEventListener('storage',onReadingStorage);
    observer.disconnect();
    composerObserver.disconnect();
    pageObserver?.disconnect();
    navResizeObserver?.disconnect();navResizeTargets.clear();
    clearTimeout(resizeReconcileTimer);resizeReconcileTimer=0;
    composerResizeObserver?.disconnect();
    uploadResizeObserver?.disconnect();
    uploadResizeTargets.clear();
    clearTimeout(uploadIntentTimer);
    clearInterval(recoverTimer);
    if (frame) cancelAnimationFrame(frame);
    restore();
    restoreOpticalSidebarText();
    restorePromptTypography();
    restoreQuickDotTypography();
    restoreSidebarRailPresentation();
    restoreFixedSidebarTop();
    restoreNotebookMarks();
    document.querySelectorAll('[data-ebook-quick-label]').forEach(n=>n.removeAttribute('data-ebook-quick-label'));
    document.querySelectorAll('[data-ebook-effort-picker="true"]').forEach(n=>n.removeAttribute('data-ebook-effort-picker'));
    document.querySelectorAll('[data-ebook-active-title="true"]').forEach(n=>n.removeAttribute('data-ebook-active-title'));
    document.querySelectorAll('[data-ebook-upload-divider="true"]').forEach(n=>n.remove());
    document.querySelectorAll('[data-ebook-composer-root="true"]').forEach(n=>n.removeAttribute('data-ebook-composer-root'));
    clearTimeout(composerQuietTimer);composerQuietTimer=0;deferredComposer=0;composing=false;
    for(const type of ['compositionstart','compositionend','beforeinput','input','focusout'])document.removeEventListener(type,observeEditing,true);
    document.removeEventListener('visibilitychange', onVisibility);
    for(const type of ['change','drop','paste'])document.removeEventListener(type,onUploadIntent,true);
    document.removeEventListener('load',onComposerImageLoad,true);
    document.removeEventListener('DOMContentLoaded',onRouteOrResize);
    window.removeEventListener('popstate',onRouteOrResize);
    window.navigation?.removeEventListener('currententrychange',onNavigationEntry);
    window.removeEventListener('resize',onRouteOrResize);
    window.visualViewport?.removeEventListener('resize',onRouteOrResize);
    window.removeEventListener('focus', schedule);
    if (window[RUNTIME]?.dispose === dispose) delete window[RUNTIME];
  }

  function syncIndicatorVisibility() {
    if(disposed)return;
    if(document.hidden){
      // UI-only; Status retains its independent evidence observers.
      pageObserver?.disconnect();
      observer.disconnect();observedRoots=[];
      composerObserver.disconnect();composerObserved=null;composerEditor=null;
      modeObserver.disconnect();modeObserved=null;
      navResizeObserver?.disconnect();navResizeTargets.clear();
      composerResizeObserver?.disconnect();
      uploadResizeObserver?.disconnect();uploadResizeTargets.clear();
      conversationOutline?.suspend();
      clearInterval(recoverTimer);recoverTimer=0;
      clearTimeout(resizeReconcileTimer);resizeReconcileTimer=0;
      clearTimeout(roleDotScrollTimer);roleDotScrollTimer=0;
      cancelVisualDelay();visualScrollAt=-Infinity;
      clearTimeout(composerQuietTimer);composerQuietTimer=0;
      composing=false;composerQuietUntil=0;deferredComposer=0;
      if(frame){cancelAnimationFrame(frame);frame=0;}
      if(topPositionFrame){cancelAnimationFrame(topPositionFrame);topPositionFrame=0;}
      if(roleDotPixelFrame){cancelAnimationFrame(roleDotPixelFrame);roleDotPixelFrame=0;}
      dirty|=ALL;
      return;
    }
    pageObserver?.observe(document,{childList:true,subtree:true});
    if(!recoverTimer)recoverTimer=setInterval(recoverLightly,5000);
    conversationOutline?.resume();
    schedule(ALL,true);
  }
  function onVisibility() { syncIndicatorVisibility(); }

  // document-start: CSS handles first paint, this observer catches native
  // elements as they appear. The helper does not block app hydration.
  pageObserver=new MutationObserver(onPageMutation);
  document.addEventListener('DOMContentLoaded',onRouteOrResize,{once:true});
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('click',onModeInteraction,true);
  document.addEventListener('scroll',queueSidebarTopPosition,{capture:true,passive:true});
  for(const type of ['change','drop','paste'])document.addEventListener(type,onUploadIntent,true);
  document.addEventListener('load',onComposerImageLoad,true);
  for(const type of ['compositionstart','compositionend','beforeinput','input','focusout'])document.addEventListener(type,observeEditing,true);
  document.addEventListener('scroll',onRoleDotScroll,{capture:true,passive:true});
  window.addEventListener('focus',schedule);
  window.addEventListener('storage',onReadingStorage);
  window.addEventListener('popstate',onRouteOrResize);
  window.navigation?.addEventListener('currententrychange',onNavigationEntry);
  window.addEventListener('resize',onRouteOrResize);
  window.visualViewport?.addEventListener('resize',onRouteOrResize,{passive:true});
  syncIndicatorVisibility();

  /* On-demand read-only font audit. Gives the actual computed CSS pixel size
     and family without collecting or returning private chat text. */
  function fontAudit() {
    const sidebar=document.querySelector(
      '#stage-sidebar,#stage-slideover-sidebar,#slate-sidebar,[data-testid="sidebar"]'
    )||document.querySelector('aside');
    const sample=selector=>document.querySelector(selector);
    const pick=(el)=>{
      if(!el)return {found:false};
      const s=getComputedStyle(el);
      return {found:true,fontFamily:s.fontFamily,fontSize:s.fontSize,
        fontWeight:s.fontWeight,letterSpacing:s.letterSpacing};
    };
    const reply=sample('[data-message-author-role="assistant"] p[data-d-text-flow]')||
      sample('[data-message-author-role="assistant"] .markdown p')||
      sample('[data-message-author-role="assistant"] p');
    const user=sample('[data-message-author-role="user"] [data-user-message-bubble="true"] p')||
      sample('[data-message-author-role="user"] [data-d-text-flow]');
    const project=sidebar?.querySelector(
      '[data-sidebar-project-kind="local"] [data-app-action-sidebar-project-row] [data-marquee-content="true"]'
    );
    const chat=sidebar?.querySelector(
      'a[href*="/c/"] [data-ebook-role], a[href*="/c/"] [data-thread-title="true"], a[href*="/c/"]'
    );
    const prompt=sample('#prompt-textarea,[data-testid="prompt-textarea"],[contenteditable="true"][role="textbox"]');
    const composer=sample('#composer-background,[data-testid="composer"]');
    const composerStyle=composer?getComputedStyle(composer):null;
    return {project:pick(project),chat:pick(chat),reply:pick(reply),user:pick(user),
      prompt:pick(prompt),composer:composerStyle?
      {border:composerStyle.borderTopWidth+' '+composerStyle.borderTopStyle+' '+composerStyle.borderTopColor,
       boxShadow:composerStyle.boxShadow}: {found:false}};
  }

  window[RUNTIME] = {
    version:'0.3.30',dispose,refresh:schedule,outlineDiagnostic,
    diagnostics:() => ({...errors,sorting:{...sidebarSortDiagnostics,styledRows:sidebarSortSaved.size},roots:observedRoots.length,clockSkinned:document.getElementById(CLOCK_HOST)?.getAttribute('data-ebook-clock-ready')==='true',dotMarkers:document.querySelectorAll('[data-ebook-dot-counter="true"]').length,quickNavMarkers:[...document.querySelectorAll('[data-ebook-quick-label]')].map(n=>({kind:n.getAttribute('data-ebook-quick-label'),font:getComputedStyle(n).fontSize,weight:getComputedStyle(n).fontWeight,color:getComputedStyle(n).color,background:getComputedStyle(n).backgroundImage})),effortMarkers:document.querySelectorAll('[data-ebook-effort-picker="true"]').length,headerMarkers:document.querySelectorAll('[data-ebook-active-title="true"]').length,uploadDivider:!!document.querySelector('[data-ebook-upload-divider="true"]'),firstPaintNav:getComputedStyle(document.documentElement).getPropertyValue('--eb-first-paint-nav').trim()==='1',opticalLeaves:opticalFontOriginal.size,opticalProjectTarget:getComputedStyle(document.documentElement).getPropertyValue('--eb-project-optical-size').trim(),opticalChatTarget:'15.333px',projectWeightLeaves:projectWeightOriginal.size,composerFrames:'css-only',mutedComposerFrames:0,promptTextLeaves:promptTypeOriginal.size,promptOpticalTarget:getComputedStyle(document.documentElement).getPropertyValue('--eb-prompt-optical-size').trim(),sentPromptTarget:getComputedStyle(document.documentElement).getPropertyValue('--eb-user-sent-optical-size').trim(),projectMarkers:[...document.querySelectorAll('[data-ebook-project-marker]')].map(n=>n.getAttribute('data-ebook-project-marker')),sidebarSeams:document.querySelectorAll('[data-ebook-sidebar-seam="true"]').length,workSwitcher: [...document.querySelectorAll('[data-ebook-switch-tab]')].map(n=>n.getAttribute('data-ebook-switch-tab')),projectCounterEnabled:false,projectCounts:[],lastPassMs:{...timings},performance:{events:{...perfEvents},passes:Object.fromEntries(Object.entries(perfPasses).map(([k,v])=>[k,{runs:v.runs,averageMs:Math.round(v.totalMs/v.runs*100)/100,peakMs:Math.round(v.peakMs*100)/100}]))},fixedSidebarTop:[...topBands.values()].map(n=>({height:n.height,visible:getComputedStyle(n.strip).visibility==='visible',pattern:getComputedStyle(n.strip).backgroundImage})),projectCountBorders:[],projectCountLayers:0,positionResizeTargets:navResizeTargets.size,visibleProjectCounts:0,projectCountAxis:null,fontAudit:fontAudit()})
  };
})();
