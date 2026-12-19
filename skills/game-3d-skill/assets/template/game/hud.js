import { instruments, clock } from './instruments.js'

import {title,series,names,course,dropSites} from './config.js'
const safe = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')
const briefs = [course.length+'-gate slalom',dropSites.length+(dropSites.length===1?' supply drop':' supply drops'),'Runway 36 landing']
const keys = ['<kbd>Shift</kbd> <kbd>Ctrl</kbd> Throttle','<kbd>F</kbd> Drop crate','<kbd>G</kbd> Gear　<kbd>Space</kbd> Brake']
const cream='#fff9e8'
const path=(d,fill=cream)=>`<path fill="${fill}" fill-rule="evenodd" d="${d}"/>`
const wings=`<header><svg viewBox="-58 -30 116 52" aria-hidden="true">
<g fill="#ffc34b">${Array.from({length:9},(_,i)=>`<path transform="rotate(${20*i-80})" d="M-2 -20L0 -30 2 -20Z"/>`).join('')}
<path d="M-18 2A18 18 0 0 1 18 2L10 -4 6 0 -3 -10Z"/></g>
${[1,-1].map(i=>`<path transform="scale(${i} 1)" fill="${cream}" d="M21 -3H58L52 3H20ZM19 5H49L43 10H16ZM14 12H39L31 17H8Z"/>`).join('')}
${path('M-17 6L-3 -6 6 4 10 0 17 6H6L-2 0 -7 6ZM-14 9H14L0 21Z')}
</svg>${safe(series)}</header>`
const logo = title.toLowerCase()!=='sunbreak' ?
  `<h1 class="callsign" style="font-size:${Math.min(8,65/Math.max(1,title.length))}rem">${safe(title)}</h1>` : `<h1><svg role="img" aria-label="Sunbreak" viewBox="0 0 367 57">
<g transform="translate(14 .5) skewX(-13)">
${path('M40 0H8L0 8V27L7 34H26V43H0V56H32L40 48V29L33 22H14V13H40ZM44 0H58V43H70V0H84V48L76 56H52L44 48ZM88 56V0H102L116 28V0H130V56H116L102 28V56Z','#ffc34b')}
${path('M134 0H166L173 7V22L168 27 174 33V48L166 56H134ZM148 12V22H159V12ZM148 33V44H160V33ZM178 0H210L218 8V30L211 36 220 56H204L197 38H192V56H178ZM192 13V26H204V13ZM222 0H258V13H236V22H255V34H236V43H258V56H222ZM259 56L272 0H294L307 56H292L290 46H276L274 56ZM278 34H288L283 11ZM309 0H323V21H326L336 0H352L337 27 352 56H335L326 34H323V56H309Z')}
</g></svg></h1>`
const plane=`<svg viewBox="0 0 32 32" aria-hidden="true">${path('M14 3Q16 -2 18 3L19 12 31 19V22L19 19 18 26 22 29V31L16 30 10 31V29L14 26 13 19 1 22V19L13 12Z')}</svg>`

// Tiny hand-coloured alpine route plates.
function art(i){
  const [sky,haze,ridge,water]=[
    ['#1699cd','#ffecc0','#29638a','#18adc0'],
    ['#ab79aa','#ffceac','#614670','#cd7791'],
    ['#e75e36','#ffe494','#944551','#e68154']
  ][i]
  return `<svg viewBox="0 0 104 80" aria-hidden="true">
  <linearGradient id="sky${i}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".75" stop-color="${haze}"/></linearGradient>
  <path fill="url(#sky${i})" d="M0 0H104V80H0Z"/>
  <circle cx="${i==2?49:76}" cy="${i==2?33:20}" r="${i==2?16:10}" fill="#fff1ad"/>
  ${path('M0 16H27L0 18ZM104 27H58L104 24ZM0 9H13L32 10H0Z',haze)}
  ${path('M0 31L9 35 26 20 57 50 80 29 104 48V66H0Z',ridge)}
  ${path('M6 41L26 20 49 43 31 32 32 37 23 29 22 35 18 33ZM59 48L80 29 94 40 81 35 82 39 76 35Z')}
  ${path('M0 37L45 57 104 43V80H0Z','#113c54')}
  ${path('M0 61L104 56V80H0Z',water)}
  ${path('M0 65L49 64 11 66ZM104 69L49 70 90 67ZM0 78L57 74 22 78Z',haze)}
  ${[
    '<circle cx="46" cy="45" r="22" fill="none" stroke="#ec6325" stroke-width="6"/><circle cx="46" cy="45" r="22" fill="none" stroke="#ffef8f" stroke-width="4"/>',
    '<path fill="none" stroke="white" d="M20 29L43 57 37 29M76 29L53 57 59 29"/>'+path('M20 30C23 -3 73 -3 76 30Q68 25 59 30Q48 25 37 30Q29 25 20 30ZM39 55H57V72H39Z','#ff482a')+path('M29 27Q33 9 45 6Q38 12 37 30ZM67 27Q63 9 51 6Q58 12 59 30ZM46 55H50V72H46ZM39 62H57V65H39Z'),
    path('M42 53H57L92 80H5Z')+path('M44 53H55L84 80H13Z','#222f45')+path('M49 55H50L51 62H48ZM48 67H51L53 77H46ZM31 69L28 72H34L36 69ZM68 69L71 72H65L63 69Z')
  ][i]}
  <path fill="#062436de" d="M0 0H29L23 22H0Z"/>
  <text x="14" y="17" font-family="Dial" font-size="17" fill="${cream}" text-anchor="middle">${i+1}</text>
  </svg>`
}

const points=n=>n?n.toLocaleString('en-US'):'—'
const btn=(a,text,hint='')=>`<button class="action" data-act="${a}">${text}${hint?'<kbd>'+hint+'</kbd>':''}</button>`
const back=btn('menu','Missions')
const esc=safe
function menu(s){
  return wings+logo+`<div class="rule">Select mission<span></span>Best</div>
  ${names.map((name,i)=>`<button class="route" data-act="select" data-id="${i}" aria-keyshortcuts="${i+1}">
    ${art(i)}<span><b>${safe(name)}</b>${briefs[i]}</span><output>${points(s.best[i])}</output>
  </button>`).join('')}
  ${btn('start',plane+'Fly mission','Enter ↵')}
  <footer><kbd>WASD</kbd> Steer<span></span><div></div></footer>`
}
const guide=`<h2>Flight controls</h2>
<dl>${[
  ['Climb / dive','W S','↑ ↓'],['Bank left / right','A D','← →'],['Yaw left / right','Q E'],
  ['Steer • up to climb','Left drag'],['Throttle + / −','Shift Ctrl','Wheel'],
  ['Airbrakes','Space'],['Landing gear','G'],['Drop crate','F'],['Chase camera','C'],
  ['Pause / resume','P Esc'],['Sound','M'],['Retry','R'],['Select mission','1 2 3'],['Fly / continue','Enter']
].map(([label,...codes])=>`<dt>${label}</dt><dd>${codes.map(c=>'<kbd>'+c+'</kbd>').join(' ')}</dd>`).join('')}</dl>`+btn('help','Back','H')

function report(s,mode){
  const pause=mode=='paused', win=mode=='complete', i=s.mission
  const medal=win&&s.medal?`<strong class="${s.medal}"><svg aria-hidden="true" viewBox="-17 -16 34 40" fill="currentColor">
    <path d="M-9 7L-14 23 -7 20 -3 24 0 13 3 24 7 20 14 23 9 7Z"/>
    <circle r="14" stroke="currentColor" stroke-width="2" fill="#072638"/>
    <path d="M0 -11L3 -4 11 -3 5 2 7 9 0 5 -7 9 -5 2 -11 -3 -3 -4Z"/>
    </svg>${s.medal}</strong>`:''
  return wings+logo+`<div class="rule">${safe(names[i])}<span></span>${medal}</div>
  <h2>${pause?'Paused':win?'Flight complete':'Flight failed'}</h2>
  <article>${pause?esc(s.objective):'<b>'+esc(s.result)+'</b> '+esc(s.details)}</article>
  <section><div>Time<b>${clock(s.time)}</b></div><div>Score<b>${s.score.toLocaleString('en-US')}</b></div>
  <div>${win&&s.record?'New best':'Best'}<b>${points(Math.max(s.best[i],win?s.score:0))}</b></div></section>
  ${pause?btn('resume','Resume','P'):win?btn('next',i===2?'Fly '+safe(names[0]):'Next mission','Enter ↵'):btn('retry','Retry','R')}
  <aside>${win||pause?btn('retry','Retry','R'):''}${back}</aside>`
}

export function createHUD(actions){
  const get=q=>document.querySelector(q)
  const nav=get('nav'), audio=get('[data-act=sound]'), panel=get('main')
  const canvas=get('#instruments'), pause=get('#pause'), shade=get('#shade')
  const paint=instruments(canvas)
  let mode, mission
  for(const el of [nav,panel,pause]){
    el.onpointerdown=e=>e.stopPropagation()
    el.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      e.stopPropagation()
      const a=b.dataset.act
      if(a=='select')actions.select(+b.dataset.id)
      else if(a=='start'||a=='next')actions.start(a=='next'?(mission+1)%3:mission)
      else actions[a]()
    }
  }
  return {draw(s){
    const m=s.help?'help':s.mode, live=m=='playing', i=s.mission
    if(m!==mode){
      pause.hidden=canvas.hidden=!live
      panel.hidden=shade.hidden=live
      nav.hidden=live||s.help
      panel.innerHTML=live?'':`<div class="rise">${m=='menu'?menu(s):s.help?guide:report(s,m)}</div>`
      mode=m
      mission=-1
    }
    if(audio.ariaPressed!==String(!s.muted))audio.ariaPressed=String(!s.muted)
    if(m=='menu'&&mission!==i){
      panel.querySelectorAll('.route').forEach((b,j)=>b.ariaPressed=String(j===i))
      get('footer div').innerHTML=keys[i]
    }
    mission=i
    paint(s,live,names[i])
  }}
}
