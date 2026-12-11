import { calculateSaju, ELEMENTS, ELEMENT_PLAIN_NAMES, getLuckImageGuidance, getSajuVisualProfile, withParticle } from './saju.js'
import { pickHomeGallery } from './home-gallery.js'
import { masterSpeak } from './persona-copy.js'

const form = document.querySelector('#birth-form')
const result = document.querySelector('#result')
const errorBox = document.querySelector('#form-error')
const monthSelect = document.querySelector('#month')
const daySelect = document.querySelector('#day')
const hourSelect = document.querySelector('#hour')
const minuteSelect = document.querySelector('#minute')
const unknownTime = document.querySelector('#unknown-time')
const leapOption = document.querySelector('#leap-option')
let scrollRevealObserver = null
let slideScrollHandler = null
let activeSlideIndex = 0

function slideMasterNote(message, label = '백운 선생의 설명') {
  return `<aside class="slide-master" data-slide-master>
    <img src="${import.meta.env.BASE_URL}fortune-master.jpg" alt="사주를 설명하는 백운 선생의 귀여운 일러스트" width="72" height="72" />
    <div><b>${label}</b><p>${message}</p></div>
  </aside>`
}

function options(select, from, to, selected, pad = false) {
  select.innerHTML = Array.from({ length: to - from + 1 }, (_, index) => {
    const value = index + from
    return `<option value="${value}" ${value === selected ? 'selected' : ''}>${pad ? String(value).padStart(2, '0') : value}</option>`
  }).join('')
}

options(monthSelect, 1, 12, 1)
options(daySelect, 1, 31, 1)
options(hourSelect, 0, 23, 12, true)
options(minuteSelect, 0, 59, 0, true)

function syncDays() {
  const year = Number(form.year.value)
  const month = Number(monthSelect.value)
  const previous = Number(daySelect.value) || 1
  const calendar = new FormData(form).get('calendar')
  const max = calendar === 'lunar' ? 30 : new Date(Date.UTC(year, month, 0)).getUTCDate()
  options(daySelect, 1, max, Math.min(previous, max))
}

form.year.addEventListener('input', syncDays)
monthSelect.addEventListener('change', syncDays)
form.addEventListener('change', event => {
  if (event.target.name === 'calendar') {
    leapOption.hidden = event.target.value !== 'lunar'
    syncDays()
  }
})
unknownTime.addEventListener('change', () => {
  hourSelect.disabled = unknownTime.checked
  minuteSelect.disabled = unknownTime.checked
})

function elementLabel(key) {
  const item = ELEMENTS[key]
  return `${item.ko}<small>${item.hanja}</small>`
}

function pillarCard(pillar, key) {
  const stemElement = Object.keys(ELEMENTS).find(name => ELEMENTS[name].hanja === pillar.wuXing[0])
  const branchElement = Object.keys(ELEMENTS).find(name => ELEMENTS[name].hanja === pillar.wuXing[1])
  return `<article class="pillar">
    <p>${pillar.label}</p>
    <div class="characters"><b class="element-${stemElement}">${pillar.stem}</b><b class="element-${branchElement}">${pillar.branch}</b></div>
    <dl><div><dt>십신</dt><dd>${pillar.tenGod}</dd></div><div><dt>오행</dt><dd>${pillar.wuXing}</dd></div><div><dt>십이운성</dt><dd>${pillar.twelveStage}</dd></div><div><dt>납음</dt><dd>${pillar.naYin}</dd></div></dl>
  </article>`
}

const fortuneAreaLabels = {
  career: '직업·일', wealth: '재물·계약', spouse: '배우자·연애', relationship: '관계·변화', wellbeing: '생활 리듬',
}

const fortuneAreaLeads = {
  career: '일자리와 맡을 역할은 이렇게 보입니다.',
  wealth: '돈의 흐름은 말이지요.',
  spouse: '인연 쪽은 이렇게 보입니다.',
  relationship: '사람과 환경의 변화도 살펴야 합니다.',
  wellbeing: '몸과 마음의 속도는 이렇게 조절하세요.',
}

const masterReadingLeads = {
  personality: '먼저 성정부터 찬찬히 보지요. 겉으로 보이는 모습과 속마음이 어떻게 다른지 함께 짚어야 제대로 알 수 있습니다.',
  career: '자, 이번에는 일복과 직업 자리를 보겠습니다. 무슨 일을 할 때 강점이 살아나고, 어떤 자리에서 답답해지는지가 여기서 드러납니다.',
  wealth: '돈복은 많이 버느냐만 보는 것이 아닙니다. 돈이 들어오는 길, 새는 자리, 끝내 손에 남기는 힘을 함께 보아야 하지요.',
  spouse: '인연 자리는 만남만 따지면 안 됩니다. 어떤 사람에게 마음이 가는지, 함께 살 때 무엇이 부딪히는지도 보겠습니다.',
  family: '가족운은 가까운 사이라 더 말하기 어려운 부분이 있지요. 오래 맡아 온 역할과 앞으로 조절할 책임을 나누어 보겠습니다.',
  children: '자녀운은 아이의 수나 성별을 단정하는 자리가 아닙니다. 아이와 어떤 관계를 맺고, 무엇을 가르치며 함께 크는지를 보는 자리입니다.',
  study: '배움의 복도 따로 있습니다. 머리가 좋다는 한마디보다 어떤 방식으로 익힐 때 실력이 붙는지를 정확히 보겠습니다.',
  relationship: '사람복은 사람이 많다고 생기는 것이 아닙니다. 나를 살리는 관계와 기운을 빼는 관계를 가려내는 힘부터 보아야 합니다.',
  wellbeing: '마지막으로 몸과 마음의 리듬을 보지요. 병을 단정하는 말이 아니라, 무리할 때 먼저 나타나는 신호와 회복 방식을 짚어드리겠습니다.',
}

function masterReadingView(key, reading) {
  return `<div class="master-reading" data-master-reading="${key}">
    ${slideMasterNote(masterReadingLeads[key], '이번 장면은 이렇게 보세요')}
    <p class="master-reading-body">${masterSpeak(reading.body)}</p>
    <div class="master-verdict"><b>내가 딱 짚어드리면</b><ul>${reading.points.map(point => `<li>${masterSpeak(point)}</li>`).join('')}</ul></div>
  </div>`
}

function periodMasterNote(kind, body) {
  const lead = kind === 'cycle'
    ? '이 10년의 큰 줄기부터 짚어드리지요. 대운은 하루아침에 운명을 바꾸는 예언이 아니라, 오래 밀고 갈 방향과 맡게 될 역할을 보여줍니다.'
    : '이 해에는 무엇을 보고 움직여야 하는지 말씀드리지요. 세운은 그해에 특히 크게 드러나는 선택과 사건의 자리를 보는 것입니다.'
  return `<div class="period-master-note slide-master" data-slide-master>
    <img src="${import.meta.env.BASE_URL}fortune-master.jpg" alt="대운과 세운을 설명하는 백운 선생의 귀여운 일러스트" width="68" height="68" />
    <p><b>백운 선생의 풀이</b><span>${lead} ${masterSpeak(body)}</span></p>
  </div>`
}

function fortuneAreaCards(areas) {
  return Object.entries(areas).map(([key, body]) => `<article><h5>${fortuneAreaLabels[key]}</h5><p class="fortune-area-lead">${fortuneAreaLeads[key]}</p><p>${masterSpeak(body)}</p></article>`).join('')
}

function fortuneEvidence(evidence) {
  const relations = [...evidence.stemRelations, ...evidence.branchRelations]
  const items = relations.length
    ? relations.map(item => `<li><b>${item.type}</b><span>${item.members.join('·')} · ${item.labels.join(' ↔ ')}${item.result ? ` · ${item.result} 기운 가능성` : ''}</span></li>`).join('')
    : '<li><b>직접 관계</b><span>이번 운과 비교 대상 사이에 판정된 합·충·형·해·파가 없습니다.</span></li>'
  return `<details class="fortune-evidence">
    <summary>자세한 계산 기준 보기</summary>
    <div><p>해석에 사용한 기준</p><h5>현재 흐름 · ${evidence.twelveStage}</h5><span class="stage-meaning">${evidence.twelveStageMeaning}</span></div>
    <ul>${items}</ul>
    <p class="evidence-note">합·삼합·방합은 관계 신호만 표시합니다. 계절·세력·투간 등 합화 조건을 별도로 충족하지 않으면 특정 오행으로 변했다고 단정하지 않습니다.</p>
  </details>`
}

function natalEvidence(evidence) {
  const relations = [...evidence.stemRelations, ...evidence.branchRelations]
  const items = relations.length
    ? relations.map(item => `<li><b>${item.type}</b><span>${item.members.join('·')} · ${item.labels.join(' ↔ ')}${item.result ? ` · ${item.result} 기운 가능성` : ''}</span></li>`).join('')
    : '<li><b>직접 관계</b><span>내 사주의 네 글자 기둥 사이에 바로 맞물리는 관계가 없습니다.</span></li>'
  return `<details class="natal-evidence" data-testid="natal-evidence">
    <summary><span>내 사주의 글자 관계</span><small>서로 돕거나 부딪히는 관계 보기</small></summary>
    <div class="natal-evidence-body"><ul>${items}</ul><p>글자 사이의 관계는 하나만 따로 보지 않고, 태어난 계절과 각 글자의 위치를 함께 살펴 해석합니다.</p></div>
  </details>`
}

function renderAnnualDetail(explorer, annual) {
  explorer.querySelectorAll('[data-annual]').forEach(button => {
    const selected = Number(button.dataset.annual) === annual.year
    button.classList.toggle('active', selected)
    button.setAttribute('aria-selected', String(selected))
  })
  explorer.querySelector('[data-testid="annual-detail"]').innerHTML = `
    <div class="annual-head"><p>${annual.age}세 · ${annual.ganZhi} 세운</p><h4>${annual.reading.title}</h4></div>
    ${periodMasterNote('annual', annual.reading.summary)}
    <details class="advanced-signals"><summary>사주 용어로 자세히 보기</summary><div class="fortune-signals">${annual.reading.signals.map(signal => `<span>${signal}</span>`).join('')}</div></details>
    ${fortuneEvidence(annual.reading.evidence)}
    <div class="fortune-areas annual-areas">${fortuneAreaCards(annual.reading.areas)}</div>`
}

function renderCycleDetail(explorer, data, cycleIndex) {
  const cycle = data.luckCycles[cycleIndex]
  explorer.dataset.cycle = String(cycleIndex)
  explorer.querySelectorAll('[data-cycle]').forEach(button => {
    const selected = Number(button.dataset.cycle) === cycleIndex
    button.classList.toggle('active', selected)
    button.setAttribute('aria-selected', String(selected))
  })
  explorer.querySelector('[data-cycle-panel]').innerHTML = `
    <article class="cycle-detail" data-testid="cycle-detail">
      <header><p>${cycle.startAge}–${cycle.endAge}세 · ${cycle.startYear}–${cycle.endYear}</p><h3>${cycle.ganZhi} 대운 · ${cycle.reading.title}</h3></header>
      ${periodMasterNote('cycle', cycle.reading.body)}
      <details class="advanced-signals"><summary>사주 용어로 자세히 보기</summary><div class="fortune-signals">${cycle.reading.signals.map(signal => `<span>${signal}</span>`).join('')}</div></details>
      ${fortuneEvidence(cycle.reading.evidence)}
      <div class="fortune-areas">${fortuneAreaCards(cycle.reading.areas)}</div>
    </article>`
  explorer.querySelector('[data-annual-tabs]').innerHTML = cycle.annualYears.map(annual => `<button type="button" role="tab" data-annual="${annual.year}" aria-label="${annual.year}년 ${annual.ganZhi} 세운"><b>${annual.year}</b><span>${annual.ganZhi}</span><small>${annual.age}세</small></button>`).join('')
  const currentYear = new Date().getFullYear()
  const initialAnnual = cycle.annualYears.find(annual => annual.year === currentYear) || cycle.annualYears[0]
  renderAnnualDetail(explorer, initialAnnual)
}

function setupLuckExplorer(data) {
  const explorer = result.querySelector('[data-luck-explorer]')
  const currentYear = new Date().getFullYear()
  const initialCycle = Math.max(0, data.luckCycles.findIndex(cycle => currentYear >= cycle.startYear && currentYear <= cycle.endYear))
  explorer.addEventListener('click', event => {
    const cycleButton = event.target.closest('button[data-cycle]')
    if (cycleButton) {
      renderCycleDetail(explorer, data, Number(cycleButton.dataset.cycle))
      return
    }
    const annualButton = event.target.closest('[data-annual]')
    if (annualButton) {
      const cycle = data.luckCycles[Number(explorer.dataset.cycle)]
      const annual = cycle.annualYears.find(item => item.year === Number(annualButton.dataset.annual))
      renderAnnualDetail(explorer, annual)
    }
  })
  renderCycleDetail(explorer, data, initialCycle)
}

function strategyItem(item, role, description) {
  if (!item) return ''
  const reason = role === 'priority'
    ? `지금은 ${withParticle(ELEMENT_PLAIN_NAMES[item.element], '이', '가')} 가장 먼저 필요합니다. 생활 속에서 이 힘을 자주 쓸수록 마음과 행동이 한결 편안해집니다.`
    : `${withParticle(ELEMENT_PLAIN_NAMES[item.element], '은', '는')} 먼저 필요한 힘이 오래가도록 옆에서 받쳐 줍니다.`
  return `<article class="strategy-item strategy-${role}">
    <span>${description}</span>
    <h3 class="element-${item.element}">${ELEMENT_PLAIN_NAMES[item.element]}</h3>
    <p>${reason}</p>
  </article>`
}

function imagePresentation(data) {
  const profile = getSajuVisualProfile(data)
  const guidance = getLuckImageGuidance(data.seasonalHarmony, data.balanceStrategy)
  return {
    profile,
    guidance,
    imageUrl: profile
      ? `${import.meta.env.BASE_URL}luck-images/${profile.natalAsset}`
      : `${import.meta.env.BASE_URL}luck-images/${guidance.neededElement}.jpg`,
    luckImageUrl: profile
      ? `${import.meta.env.BASE_URL}luck-images/${profile.luckAsset}`
      : null,
  }
}

const MOTION_COLORS = {
  wood: ['#85d39a', '#d9ff92'],
  fire: ['#ff9b55', '#ffe29a'],
  earth: ['#d8b06f', '#fff0b2'],
  metal: ['#dce8ee', '#ffffff'],
  water: ['#79c9e8', '#b9f2ff'],
}

function sceneMotionOverlay(variant, strategy) {
  const primary = MOTION_COLORS[strategy?.priority?.element] || MOTION_COLORS.fire
  const support = MOTION_COLORS[strategy?.support?.element] || MOTION_COLORS.water
  const prefix = `scene-${variant}`
  return `<svg class="scene-motion scene-motion-${variant}" data-scene-motion="${variant}" viewBox="0 0 768 1376" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <filter id="${prefix}-glow" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="10" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="${prefix}-primary"><stop offset="0" stop-color="${primary[1]}"/><stop offset="1" stop-color="${primary[0]}" stop-opacity=".15"/></radialGradient>
      <radialGradient id="${prefix}-support"><stop offset="0" stop-color="${support[1]}"/><stop offset="1" stop-color="${support[0]}" stop-opacity=".12"/></radialGradient>
    </defs>
    <path id="${prefix}-path-primary" data-motion-path="primary" class="motion-path motion-path-primary" d="M84 1088 C150 910 252 812 352 748 S548 606 664 346"/>
    <path id="${prefix}-path-support" data-motion-path="support" class="motion-path motion-path-support" d="M698 1038 C584 978 518 1052 404 1012 S222 900 108 734"/>
    <circle class="motion-orb motion-orb-primary" r="13" fill="url(#${prefix}-primary)" filter="url(#${prefix}-glow)"><animateMotion dur="12s" repeatCount="indefinite" rotate="auto"><mpath href="#${prefix}-path-primary"/></animateMotion></circle>
    <circle class="motion-orb motion-orb-support" r="11" fill="url(#${prefix}-support)" filter="url(#${prefix}-glow)"><animateMotion dur="16s" begin="-5s" repeatCount="indefinite" rotate="auto"><mpath href="#${prefix}-path-support"/></animateMotion></circle>
    <circle class="motion-orb motion-orb-trail" r="6" fill="${primary[1]}" opacity=".72"><animateMotion dur="12s" begin="-3.4s" repeatCount="indefinite" rotate="auto"><mpath href="#${prefix}-path-primary"/></animateMotion></circle>
  </svg>`
}

function layeredCanvas(profile, variant, fallbackUrl, alt, strategy) {
  const count = profile.layers[variant].length
  return `<canvas class="layered-wallpaper" width="768" height="1376" role="img" aria-label="${alt}" data-layered-canvas="${variant}" data-layer-count="${count}" data-layer-ready="false"></canvas>
    <img class="layered-fallback" src="${fallbackUrl}" alt="${alt}" hidden />
    ${sceneMotionOverlay(variant, strategy)}`
}

function luckHeroView(data, overall) {
  const strategy = data.balanceStrategy
  const { profile, guidance, imageUrl } = imagePresentation(data)
  const imageAlt = profile
    ? `나의 사주를 풀어낸 그림 — ${profile.title}`
    : `계절 균형 이미지 — ${strategy.priority.label}을 중심으로 ${strategy.support.label}을 함께 담은 휴대폰 배경`
  const visual = profile?.layers
    ? layeredCanvas(profile, 'natal', imageUrl, imageAlt, strategy)
    : `<img src="${imageUrl}" alt="${imageAlt}" />`
  const saveButton = profile?.layers ? '' : '<button class="save-wallpaper" type="button" data-download-wallpaper><span>휴대폰에 이미지 저장</span><b aria-hidden="true">↓</b></button>'
  return `<section class="luck-hero result-slide" data-result-slide data-slide-title="총운과 사주 그림" data-testid="luck-hero" aria-labelledby="luck-hero-title">
    <div class="master-visual-composition">
      <div class="master-visual-stage" aria-label="백운 선생이 보여 주는 사주 그림">
        <figure class="luck-visual fortune-picture-bubble" data-master-picture-bubble>
          ${visual}
        </figure>
      </div>
      <div class="fortune-master-anchor" data-slide-master data-testid="fortune-master" aria-label="백운 선생">
        <img class="fortune-master-portrait" src="${import.meta.env.BASE_URL}fortune-master.jpg" alt="사주를 설명하는 역술인 할아버지의 귀여운 일러스트" />
        <span class="fortune-master-name">백운 선생</span>
      </div>
    </div>
    <div class="luck-hero-copy" data-testid="overall-reading" tabindex="0" aria-label="역술인 할아버지가 설명하는 사주 그림과 핵심 판정">
      <p class="product-kicker">${profile?.layers ? `01 · ${profile.natalLabel}` : '총운에서 고른 개운 이미지'}</p>
      <div class="fortune-opening">
        <small>백운 선생의 첫마디</small>
        <strong>에헴, 자리에 편히 앉으세요.</strong>
        <span>사주를 찬찬히 짚어보았습니다.</span>
      </div>
      <div class="fortune-reading">
        <h2 id="luck-hero-title">${profile?.title || overall.title}</h2>
        ${profile?.layers ? `<div class="visual-tags" aria-label="핵심 해시태그">${profile.tags.map(tag => `<span>${tag}</span>`).join('')}</div>` : ''}
        <p class="hero-overall is-collapsed"><b><em>자, 이 그림부터 보시지요.</em>${profile?.readingLabel || '먼저 읽는 총운'}</b><span>${masterSpeak(profile?.overall || overall.body)}</span></p>
        <button class="overall-toggle" type="button" aria-expanded="false">할아버지 설명 더 듣기</button>
      </div>
      <div class="strategy-chips" aria-label="보완 전략">
        <span><small>먼저 필요한 힘</small>${ELEMENT_PLAIN_NAMES[strategy.priority.element]}</span>
        <span><small>함께 필요한 힘</small>${ELEMENT_PLAIN_NAMES[strategy.support.element]}</span>
      </div>
      ${saveButton}
    </div>
  </section>`
}

function visualStoryView(data) {
  const profile = getSajuVisualProfile(data)
  if (!profile) return ''
  const symbols = [profile.protagonist, profile.environment, profile.existingStrength, profile.neededFunction, profile.support]
  return `<section class="visual-story" data-testid="visual-story" aria-labelledby="visual-story-title">
    <header class="visually-hidden"><h2 id="visual-story-title">그림으로 읽는 나의 사주</h2></header>
    <div class="visual-story-grid">
      ${symbols.map((symbol, index) => `<article class="visual-story-card visual-story-${symbol.focus} result-slide" data-result-slide data-slide-title="그림 해설 ${index + 1} · ${symbol.label}">
        <figure>
          <canvas width="512" height="414" role="img" aria-label="${symbol.alt}" data-story-layer="${index}" data-layer-ready="false"></canvas>
        </figure>
        <div class="visual-story-copy">
          ${slideMasterNote(`자, 그림의 ${index + 1}번째 장면입니다. ${symbol.label}부터 짚어드리지요.`, '그림으로 읽는 나의 사주')}
          <span>0${index + 1} · ${symbol.label}</span>
          <h3>${symbol.title}</h3>
          <p>${symbol.body}</p>
          <p class="visual-cue">그림에서는 ${symbol.visualCue}</p>
          ${index === symbols.length - 1 ? `<div class="visual-flow"><span>그림 속 힘이 이어지는 순서</span><b>${profile.flow}</b></div>` : ''}
        </div>
      </article>`).join('')}
    </div>
  </section>`
}

function seasonalHarmonyView(harmony, strategy) {
  const guidance = getLuckImageGuidance(harmony, strategy)
  const conditional = strategy.conditional.map(item => `<li><b class="element-${item.element}">${ELEMENT_PLAIN_NAMES[item.element]}</b><span>필요한 순간에 이 힘도 함께 꺼내 쓰면 좋습니다.</span></li>`).join('')
  const caution = strategy.caution.map(item => `<li><b class="element-${item.element}">${ELEMENT_PLAIN_NAMES[item.element]}</b><span>이미 충분한 힘입니다. 더 늘리기보다 쓰는 양과 속도를 조절하세요.</span></li>`).join('')
  return `<section class="seasonal-harmony result-slide" data-result-slide data-slide-title="필요한 힘과 생활 전략" data-testid="seasonal-harmony" aria-labelledby="seasonal-harmony-title">
    <header class="strategy-head">
      <p>지금의 나에게 필요한 균형</p>
      <h2 id="seasonal-harmony-title">먼저 채울 힘과 함께 챙길 힘</h2>
      <span>한꺼번에 모든 것을 바꾸지 않아도 됩니다. 먼저 필요한 힘부터 챙기고, 그다음 힘을 곁에 더하면 됩니다.</span>
    </header>
    ${slideMasterNote('지금 가진 힘을 무조건 줄이거나 없는 힘을 전부 채우는 것이 아닙니다. 가장 먼저 필요한 힘과 곁에서 받쳐 줄 힘을 순서대로 보시지요.')}
    <div class="strategy-grid">
      ${strategyItem(strategy.priority, 'priority', '먼저 필요한 힘')}
      ${strategyItem(strategy.support, 'support', '함께 필요한 힘')}
    </div>
    <div class="strategy-secondary">
      <section><p>필요할 때 꺼내 쓸 힘</p><ul>${conditional || '<li><span>지금은 따로 더 챙길 힘이 없습니다.</span></li>'}</ul></section>
      <section><p>이미 충분한 힘</p><ul>${caution || '<li><span>지금은 특별히 줄여야 할 힘이 없습니다.</span></li>'}</ul></section>
    </div>
    <div class="practice-panel">
      <div><p>오늘부터 해볼 일</p><h3>작은 행동 세 가지</h3></div>
      <div><ol>${guidance.practice.map((item, index) => `<li><span>0${index + 1}</span>${item}</li>`).join('')}</ol></div>
    </div>
  </section>`
}

function finalLuckImageView(data) {
  const { profile, luckImageUrl } = imagePresentation(data)
  if (!profile?.layers) return ''
  const imageAlt = `개운 이미지 — ${profile.luckTitle}`
  return `<section class="final-luck-image result-slide" data-result-slide data-slide-title="나만의 개운 이미지" data-testid="final-luck-image" aria-labelledby="final-luck-title">
    <div class="final-luck-copy">
      <p class="product-kicker">12 · ${profile.luckLabel}</p>
      ${slideMasterNote('마지막에는 앞에서 짚은 균형을 한 장면으로 모았습니다. 그림이 어떤 힘을 가까이 두라고 말하는지 다시 확인해 보시지요.', '마지막으로 정리해 드리지요')}
      <h2 id="final-luck-title">${profile.luckTitle}</h2>
      <p>${profile.scene}</p>
      <button class="save-wallpaper" type="button" data-download-wallpaper disabled><span>휴대폰에 이미지 저장</span><b aria-hidden="true">↓</b></button>

    </div>
    <figure class="luck-visual final-luck-visual">
      ${layeredCanvas(profile, 'luck', luckImageUrl, imageAlt, data.balanceStrategy)}

    </figure>
  </section>`
}

function layerUrl(profile, file) {
  return `${import.meta.env.BASE_URL}luck-images/${profile.layers.basePath}/${file}`
}

const layerImageCache = new Map()
const MAX_LAYER_IMAGE_CACHE = 24

function loadLayer(url) {
  if (layerImageCache.has(url)) {
    const cached = layerImageCache.get(url)
    layerImageCache.delete(url)
    layerImageCache.set(url, cached)
    return cached
  }
  const request = new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => {
      if (layerImageCache.get(url) === request) layerImageCache.delete(url)
      reject(new Error(`레이어를 불러오지 못했습니다: ${url}`))
    }
    image.src = url
  })
  layerImageCache.set(url, request)
  while (layerImageCache.size > MAX_LAYER_IMAGE_CACHE) {
    layerImageCache.delete(layerImageCache.keys().next().value)
  }
  return request
}

function drawTintedLayer(context, image, canvas, tint) {
  const scratch = document.createElement('canvas')
  scratch.width = canvas.width
  scratch.height = canvas.height
  try {
    const scratchContext = scratch.getContext('2d')
    scratchContext.drawImage(image, 0, 0, canvas.width, canvas.height)
    scratchContext.globalCompositeOperation = 'source-atop'
    scratchContext.globalAlpha = 0.48
    scratchContext.fillStyle = tint
    scratchContext.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(scratch, 0, 0)
  } finally {
    scratch.width = 0
    scratch.height = 0
  }
}

async function drawLayerStack(canvas, profile, variant) {
  const files = profile.layers[variant]
  const images = await Promise.all(files.map(file => loadLayer(layerUrl(profile, file))))
  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)
  images.forEach((image, index) => {
    if (profile.characterTint && files[index].startsWith('protagonists/')) {
      drawTintedLayer(context, image, canvas, profile.characterTint)
    } else {
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    }
  })
  canvas.dataset.layerReady = 'true'
}

const STORY_CROPS = {
  protagonist: { x: 0.08, y: 0.19, width: 0.84, height: 0.52 },
  environment: { x: 0, y: 0.08, width: 1, height: 0.62 },
  sun: { x: 0, y: 0, width: 1, height: 0.5 },
  existing: { x: 0, y: 0.08, width: 1, height: 0.62 },
  water: { x: 0, y: 0.43, width: 1, height: 0.42 },
  warmth: { x: 0, y: 0.36, width: 1, height: 0.48 },
  priority: { x: 0, y: 0.22, width: 1, height: 0.58 },
  support: { x: 0, y: 0.22, width: 1, height: 0.58 },
}

async function drawStoryLayer(canvas, profile, symbol) {
  const files = symbol.previewLayers
  const images = await Promise.all(files.map(file => loadLayer(layerUrl(profile, file))))
  const crop = STORY_CROPS[symbol.focus] || STORY_CROPS.environment
  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)
  images.forEach((image, index) => {
    let sourceX = image.naturalWidth * crop.x
    let sourceY = image.naturalHeight * crop.y
    let sourceWidth = image.naturalWidth * crop.width
    let sourceHeight = image.naturalHeight * crop.height
    const sourceAspect = sourceWidth / sourceHeight
    const targetAspect = canvas.width / canvas.height
    if (sourceAspect > targetAspect) {
      const coveredWidth = sourceHeight * targetAspect
      sourceX += (sourceWidth - coveredWidth) / 2
      sourceWidth = coveredWidth
    } else if (sourceAspect < targetAspect) {
      const coveredHeight = sourceWidth / targetAspect
      sourceY += (sourceHeight - coveredHeight) / 2
      sourceHeight = coveredHeight
    }
    if (profile.characterTint && files[index].startsWith('protagonists/')) {
      const scratch = document.createElement('canvas')
      scratch.width = canvas.width
      scratch.height = canvas.height
      try {
        const scratchContext = scratch.getContext('2d')
        scratchContext.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height)
        scratchContext.globalCompositeOperation = 'source-atop'
        scratchContext.globalAlpha = 0.48
        scratchContext.fillStyle = profile.characterTint
        scratchContext.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(scratch, 0, 0)
      } finally {
        scratch.width = 0
        scratch.height = 0
      }
    } else {
      context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height)
    }
  })
  canvas.dataset.layerReady = 'true'
}

async function setupStoryCanvases(data) {
  const profile = getSajuVisualProfile(data)
  if (!profile?.layers) return
  const symbols = [profile.protagonist, profile.environment, profile.existingStrength, profile.neededFunction, profile.support]
  const canvases = [...result.querySelectorAll('[data-story-layer]')]
  for (const canvas of canvases) {
    const symbol = symbols[Number(canvas.dataset.storyLayer)]
    try {
      await drawStoryLayer(canvas, profile, symbol)
    } catch (error) {
      canvas.dataset.layerReady = 'error'
      canvas.setAttribute('aria-label', `${symbol.alt} 이미지를 불러오지 못했습니다`)
      console.error(error)
    }
  }
}

async function setupHomeGallery() {
  const canvases = [...document.querySelectorAll('[data-home-wallpaper]')]
  const choices = pickHomeGallery()
  await Promise.all(canvases.map(async (canvas, index) => {
    const choice = choices[index]
    const card = canvas.closest('[data-home-card]')
    const motionLayer = card?.querySelector('[data-home-animal-motion]')
    const animal = card?.querySelector('[data-home-animal]')
    const tintLayer = card?.querySelector('[data-home-animal-tint]')
    canvas.dataset.homeAnimal = choice.animal
    canvas.dataset.homePose = choice.pose
    canvas.dataset.homeFacing = choice.facing
    canvas.dataset.layerReady = 'false'
    card?.setAttribute('aria-label', choice.alt)
    if (card) card.dataset.homePose = choice.pose
    let animalReady = Promise.resolve(true)
    if (animal) {
      const animalUrl = new URL(`./luck-images/generic-layers/${choice.layers[2]}`, document.baseURI).href
      animal.dataset.homeAnimal = choice.animal
      animal.dataset.homePose = choice.pose
      if (motionLayer) motionLayer.dataset.homePose = choice.pose
      if (tintLayer) {
        tintLayer.style.setProperty('--home-animal-tint', choice.tint)
        tintLayer.style.setProperty('--home-animal-mask', `url("${animalUrl}")`)
      }
      animalReady = new Promise((resolve) => {
        animal.addEventListener('load', () => resolve(true), { once: true })
        animal.addEventListener('error', () => resolve(false), { once: true })
      })
      animal.src = animalUrl
    }
    try {
      await drawLayerStack(canvas, {
        characterTint: choice.tint,
        layers: { basePath: 'generic-layers', home: choice.layers.slice(0, 2) },
      }, 'home')
      canvas.dataset.layerReady = 'false'
      if (!await animalReady) throw new Error('동물 이미지를 불러오지 못했습니다.')
      canvas.dataset.layerReady = 'true'
    } catch (error) {
      const context = canvas.getContext('2d')
      const gradient = context.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#dfe8ff')
      gradient.addColorStop(1, '#f5e9df')
      context.fillStyle = gradient
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.fillStyle = 'rgba(255, 255, 255, 0.74)'
      context.beginPath()
      context.arc(canvas.width * 0.5, canvas.height * 0.42, canvas.width * 0.22, 0, Math.PI * 2)
      context.fill()
      card?.setAttribute('aria-label', '행운 배경화면을 불러오지 못했습니다')
      if (animal) animal.hidden = true
      if (motionLayer) motionLayer.hidden = true
      canvas.dataset.layerReady = 'error'
      console.error(error)
    }
  }))
}

async function setupLayeredCanvases(data) {
  const profile = getSajuVisualProfile(data)
  if (!profile?.layers) return
  const canvases = [...result.querySelectorAll('[data-layered-canvas]')]
  await Promise.all(canvases.map(async canvas => {
    try {
      await drawLayerStack(canvas, profile, canvas.dataset.layeredCanvas)
    } catch (error) {
      canvas.dataset.layerReady = 'error'
      canvas.hidden = true
      const fallback = canvas.nextElementSibling
      if (fallback?.classList.contains('layered-fallback')) fallback.hidden = false
      console.error(error)
    }
  }))
  const button = result.querySelector('[data-download-wallpaper]')
  if (button) button.disabled = false
}

async function downloadWallpaper(imageUrl, harmony) {
  const response = await fetch(imageUrl)
  if (!response.ok) throw new Error('이미지를 불러오지 못했습니다.')
  const targetUrl = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = targetUrl
  link.download = `sai-seasonal-balance-${harmony.dayStem}-${harmony.monthBranch}.jpg`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(targetUrl), 1000)
}

async function downloadCanvas(canvas, harmony) {
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(value => value ? resolve(value) : reject(new Error('이미지를 저장할 수 없습니다.')), 'image/jpeg', 0.94)
  })
  const targetUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = targetUrl
  link.download = `sai-personal-luck-${harmony.dayStem}-${harmony.monthBranch}.jpg`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(targetUrl), 1000)
}

async function downloadLayerStack(profile, variant, harmony) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 2752
  try {
    await drawLayerStack(canvas, profile, variant)
    await downloadCanvas(canvas, harmony)
  } finally {
    canvas.width = 0
    canvas.height = 0
  }
}

function setupWallpaper(data) {
  const button = result.querySelector('[data-download-wallpaper]')
  if (!button) return
  const { profile, imageUrl, luckImageUrl } = imagePresentation(data)
  button.addEventListener('click', async () => {
    button.disabled = true
    button.textContent = '저장하는 중…'
    try {
      if (profile?.layers) {
        await downloadLayerStack(profile, 'luck', data.seasonalHarmony)
      } else {
        await downloadWallpaper(profile ? luckImageUrl : imageUrl, data.seasonalHarmony)
      }
      button.textContent = '저장 완료'
    } catch (error) {
      button.textContent = error.message
    } finally {
      window.setTimeout(() => {
        button.disabled = false
        button.innerHTML = '<span>휴대폰에 이미지 저장</span><b aria-hidden="true">↓</b>'
      }, 1500)
    }
  })
}

function setupOverallToggle() {
  const button = result.querySelector('.overall-toggle')
  const copy = result.querySelector('.hero-overall')
  if (!button || !copy) return
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!expanded))
    button.textContent = expanded ? '할아버지 설명 더 듣기' : '할아버지 설명 접기'
    copy.classList.toggle('is-collapsed', expanded)
  })
}

function setupScrollReveals() {
  const cards = [...result.querySelectorAll('.visual-story-card')]
  if (!cards.length) return
  cards.forEach((card, index) => {
    card.classList.add('motion-reveal')
    card.style.setProperty('--reveal-delay', `${Math.min(index * 70, 210)}ms`)
  })
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    cards.forEach(card => card.classList.add('is-visible'))
    return
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 })
  scrollRevealObserver = observer
  cards.forEach(card => observer.observe(card))
}

function setupSlideNavigation() {
  if (slideScrollHandler) window.removeEventListener('scroll', slideScrollHandler)
  const slides = [...result.querySelectorAll('[data-result-slide]')]
  if (!slides.length) return
  activeSlideIndex = 0
  result.insertAdjacentHTML('afterbegin', `<nav class="result-slide-nav" aria-label="사주 결과 슬라이드">
    <button type="button" data-slide-previous aria-label="이전 슬라이드">←</button>
    <div class="slide-nav-status"><span data-testid="slide-title"></span><b data-testid="slide-counter"></b></div>
    <button type="button" data-slide-next aria-label="다음 슬라이드">→</button>
  </nav>`)
  const navigation = result.querySelector('.result-slide-nav')
  const previous = navigation.querySelector('[data-slide-previous]')
  const next = navigation.querySelector('[data-slide-next]')
  const counter = navigation.querySelector('[data-testid="slide-counter"]')
  const title = navigation.querySelector('[data-testid="slide-title"]')

  const showIndex = (index) => {
    activeSlideIndex = Math.max(0, Math.min(index, slides.length - 1))
    slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active-slide', slideIndex === activeSlideIndex))
    title.textContent = slides[activeSlideIndex].dataset.slideTitle || `결과 ${activeSlideIndex + 1}`
    counter.textContent = `${activeSlideIndex + 1} / ${slides.length}`
    previous.disabled = activeSlideIndex === 0
    next.disabled = activeSlideIndex === slides.length - 1
  }
  const scrollToSlide = (slide) => {
    const headerBottom = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0
    const top = slide.getBoundingClientRect().top + window.scrollY - headerBottom - 11
    window.scrollTo({ top, behavior: 'instant' })
  }
  const moveTo = (index) => {
    const targetIndex = Math.max(0, Math.min(index, slides.length - 1))
    slides[targetIndex].classList.add('is-visible', 'is-slide-target')
    showIndex(targetIndex)
    scrollToSlide(slides[targetIndex])
  }
  previous.addEventListener('click', () => moveTo(activeSlideIndex - 1))
  next.addEventListener('click', () => moveTo(activeSlideIndex + 1))

  let scrollFrame = 0
  slideScrollHandler = () => {
    if (scrollFrame) return
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0
      const headerBottom = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0
      let nearestIndex = activeSlideIndex
      let nearestDistance = Number.POSITIVE_INFINITY
      slides.forEach((slide, index) => {
        const rect = slide.getBoundingClientRect()
        const distance = Math.abs(rect.top - headerBottom - 8)
        if (distance < nearestDistance) {
          nearestDistance = distance
          nearestIndex = index
        }
      })
      if (nearestIndex !== activeSlideIndex) showIndex(nearestIndex)
    })
  }
  window.addEventListener('scroll', slideScrollHandler, { passive: true })
  showIndex(0)
  scrollToSlide(slides[0])
}

function renderResult(data, timeUnknown) {
  scrollRevealObserver?.disconnect()
  scrollRevealObserver = null
  const pillars = Object.entries(data.pillars).map(([key, value]) => pillarCard(value, key)).join('')
  const balance = Object.entries(data.balance).map(([key, count]) => `<div class="balance-item"><div class="balance-label"><span>${elementLabel(key)}</span><b>${count}</b></div><div class="bar"><i class="element-bg-${key}" style="width:${count * 12.5}%"></i></div></div>`).join('')
  const missing = data.interpretation.missing.length
    ? data.interpretation.missing.map(item => `${ELEMENTS[item.key].ko}(${ELEMENTS[item.key].hanja})`).join(', ')
    : '없음'
  const cycleTabs = data.luckCycles.map((cycle, index) => `<button type="button" role="tab" data-cycle="${index}" aria-label="${cycle.ganZhi} 대운 ${cycle.startYear}년부터 ${cycle.endYear}년"><b>${cycle.ganZhi}</b><span>${cycle.startYear}–${cycle.endYear}</span><small>${cycle.startAge}–${cycle.endAge}세</small></button>`).join('')
  const readingLabels = {
    overall: ['전체 흐름', '總運'], personality: ['성향과 강점', '性向'], career: ['직업과 일', '職業'],
    wealth: ['재물과 관리', '財物'], spouse: ['배우자와 결혼', '配偶'], family: ['가족과 원가족', '家族'],
    children: ['자녀와 후배', '子女'], study: ['학업과 자격', '學業'],
    relationship: ['관계와 소통', '關係'], wellbeing: ['생활 리듬', '健康'],
  }
  const overall = data.interpretation.readings.overall
  const deepReadings = Object.entries(data.interpretation.readings).filter(([key]) => key !== 'overall').map(([key, reading], index) => `
    <article class="deep-reading result-slide" data-result-slide data-slide-title="${readingLabels[key][0]}">
      <div class="deep-reading-label"><span>${String(index + 2).padStart(2, '0')}</span><p>${readingLabels[key][0]}<small>${readingLabels[key][1]}</small></p></div>
      <div class="deep-reading-copy"><h3>${reading.title}</h3>${masterReadingView(key, reading)}</div>
    </article>`).join('')
  const corrected = data.corrected
  const solar = data.solarDate
  result.innerHTML = `
    <div class="result-head">
      <p>당신의 네 기둥</p>
      <h2><span>${data.pillars.day.stem}</span> 일간의 명식입니다</h2>
      <div class="result-meta"><span>양력 ${solar.year}.${solar.month}.${solar.day}</span><span>평균태양시 ${String(corrected.hour).padStart(2, '0')}:${String(corrected.minute).padStart(2, '0')}</span><span>${data.timeZone.zone}</span></div>
      ${timeUnknown ? '<p class="time-warning">태어난 시간을 몰라 낮 12시로 임시 계산했습니다. 시주와 대운 시작 시점은 달라질 수 있습니다.</p>' : ''}
    </div>
    ${luckHeroView(data, overall)}
    ${visualStoryView(data)}
    <section class="pillars-slide result-slide" data-result-slide data-slide-title="네 기둥 한눈에 보기">
      <div class="compact-section-head"><p>이미지를 고른 명식</p><h2>네 기둥 한눈에 보기</h2></div>
      ${slideMasterNote('이 네 기둥은 따로 떨어진 표가 아닙니다. 태어난 계절과 나를 나타내는 글자, 바깥에서 들어오는 힘이 어떻게 맞물리는지 한눈에 보시지요.')}
      <div class="pillars" data-testid="pillars">${pillars}</div>
    </section>
    ${seasonalHarmonyView(data.seasonalHarmony, data.balanceStrategy)}
    <section class="interpretation" data-testid="interpretation" aria-labelledby="interpretation-title">
      <header class="interpretation-head">
        <p>총운 다음에 분야별로 살펴봅니다</p>
        <h2 id="interpretation-title">삶의 여러 장면</h2>
        <p>${data.interpretation.note}</p>
      </header>
      <div class="deep-readings">${deepReadings}</div>
    </section>
    <section class="reading-basis-slide result-slide" data-result-slide data-slide-title="오행과 일간의 근거">
      <div class="reading-basis"><p>왜 이렇게 풀이했는지 살펴봅니다</p><h2>오행과 일간</h2></div>
      ${slideMasterNote('앞의 풀이는 느낌으로 한 말이 아닙니다. 나를 나타내는 글자와 다섯 힘의 분포, 글자 사이의 관계를 근거로 삼았으니 여기서 확인해 보세요.')}
      <div class="reading-grid">
      <article class="reading-card day-master">
        <p>나를 나타내는 일간</p>
        <h3>${data.interpretation.dayMaster.stem} · ${data.interpretation.dayMaster.image}</h3>
        <p>이 사주의 바탕에는 ${data.interpretation.dayMaster.summary}이 있습니다. 다만 일간 하나만으로 성격 전체를 정할 수는 없습니다.</p>
      </article>
      <article class="reading-card">
        <p>오행의 표면 분포</p>
        <div class="balance">${balance}</div>
        <p class="balance-note">없는 오행: <b>${missing}</b></p>
      </article>
      <article class="reading-card dominant">
        <p>두드러진 흐름</p>
        <h3>${ELEMENTS[data.interpretation.dominant.key].ko}(${ELEMENTS[data.interpretation.dominant.key].hanja}) · ${data.interpretation.dominant.strength}</h3>
        <p>연결해 볼 분야: ${data.interpretation.dominant.work.join(' · ')}</p>
        <p>${data.interpretation.dominant.caution}</p>
      </article>
      </div>
      ${natalEvidence(data.evidence)}
      <p class="interpretation-note">${data.interpretation.note}</p>
    </section>
    <section class="luck-explorer" data-luck-explorer data-testid="luck-explorer" aria-labelledby="luck-title">
      <section class="luck-period-slide result-slide" data-result-slide data-slide-title="10년 대운 상세 풀이">
        <header class="luck-explorer-head"><p>10년과 1년의 흐름</p><h2 id="luck-title">대운 상세 풀이</h2><span>대운을 고르면 그 10년에 크게 드러나는 역할과 선택을 볼 수 있습니다.</span></header>
        <div class="cycle-tabs" role="tablist" aria-label="대운 선택">${cycleTabs}</div>
        <div data-cycle-panel></div>
      </section>
      <section class="annual-section result-slide" data-result-slide data-slide-title="해마다 달라지는 세운">
        <div class="annual-title"><p>해마다 달라지는 흐름</p><h4>세운을 선택하세요</h4></div>
        <div class="annual-tabs" data-annual-tabs role="tablist" aria-label="세운 선택"></div>
        <div class="annual-detail" data-testid="annual-detail"></div>
      </section>
    </section>
    ${finalLuckImageView(data)}
    <div class="calculation-receipt">
      <h3>계산에 사용한 기준</h3>
      <dl>
        <div><dt>입력 달력</dt><dd>${data.entered.calendar === 'solar' ? '양력' : `음력${data.entered.isLeapMonth ? ' 윤달' : ''}`}</dd></div>
        <div><dt>양력 변환</dt><dd>${solar.year}-${String(solar.month).padStart(2, '0')}-${String(solar.day).padStart(2, '0')}</dd></div>
        <div><dt>서울 평균태양시</dt><dd>입력 시각 −32분 → ${corrected.year}-${String(corrected.month).padStart(2, '0')}-${String(corrected.day).padStart(2, '0')} ${String(corrected.hour).padStart(2, '0')}:${String(corrected.minute).padStart(2, '0')}</dd></div>
        <div><dt>IANA 시간대 확인</dt><dd>${data.timeZone.zone} · Asia/Seoul</dd></div>
        <div><dt>계산 라이브러리</dt><dd>lunar-javascript 1.7.7</dd></div>
      </dl>
    </div>`
  result.hidden = false
  setupLuckExplorer(data)
  setupWallpaper(data)
  setupLayeredCanvases(data)
  setupStoryCanvases(data)
  setupOverallToggle()
  setupScrollReveals()
  setupSlideNavigation()
}

setupHomeGallery()

form.addEventListener('submit', event => {
  event.preventDefault()
  errorBox.textContent = ''
  if (!document.querySelector('#consent').checked) {
    errorBox.textContent = '브라우저 안에서 계산하는 것에 동의해 주세요.'
    return
  }
  const values = new FormData(form)
  try {
    const data = calculateSaju({
      calendar: values.get('calendar'), gender: values.get('gender'),
      year: Number(values.get('year')), month: Number(values.get('month')), day: Number(values.get('day')),
      hour: unknownTime.checked ? 12 : Number(values.get('hour')),
      minute: unknownTime.checked ? 0 : Number(values.get('minute')),
      isLeapMonth: values.get('isLeapMonth') === 'on',
    })
    renderResult(data, unknownTime.checked)
  } catch (error) {
    errorBox.textContent = `계산할 수 없습니다. ${error.message}`
  }
})
