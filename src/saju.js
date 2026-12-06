import lunarPackage from 'lunar-javascript'

const { Solar, Lunar } = lunarPackage

const STEMS = [...'甲乙丙丁戊己庚辛壬癸']
const BRANCHES = [...'子丑寅卯辰巳午未申酉戌亥']

export const ELEMENTS = {
  wood: { ko: '목', hanja: '木', color: '#3f7d62' },
  fire: { ko: '화', hanja: '火', color: '#c65d45' },
  earth: { ko: '토', hanja: '土', color: '#a87c3f' },
  metal: { ko: '금', hanja: '金', color: '#7a7d82' },
  water: { ko: '수', hanja: '水', color: '#355f78' },
}

const HIDDEN_STEMS = {
  子: ['癸'], 丑: ['己', '癸', '辛'], 寅: ['甲', '丙', '戊'], 卯: ['乙'],
  辰: ['戊', '乙', '癸'], 巳: ['丙', '戊', '庚'], 午: ['丁', '己'], 未: ['己', '丁', '乙'],
  申: ['庚', '壬', '戊'], 酉: ['辛'], 戌: ['戊', '辛', '丁'], 亥: ['壬', '甲'],
}

// 함혜수(2025), <표 1> 월령별 십간의 상생 배합. 각 배열은 선용→후용→보좌 순서다.
const SEASONAL_HARMONY_STEMS = {
  甲: { 寅: ['丙', '癸'], 卯: ['庚', '丁', '戊'], 辰: ['庚', '丁', '壬'], 巳: ['癸', '丁', '庚'], 午: ['癸', '丁', '庚'], 未: ['癸', '庚', '丁'], 申: ['庚', '丁', '壬'], 酉: ['庚', '丁', '丙'], 戌: ['庚', '丁', '癸'], 亥: ['庚', '丁', '戊'], 子: ['丁', '庚', '丙'], 丑: ['丁', '庚', '丙'] },
  乙: { 寅: ['丙', '癸'], 卯: ['丙', '癸'], 辰: ['癸', '丙', '戊'], 巳: ['癸', '辛'], 午: ['癸', '丙'], 未: ['癸', '丙'], 申: ['丙', '癸', '己'], 酉: ['癸', '丙', '丁'], 戌: ['癸', '辛'], 亥: ['丙', '戊'], 子: ['丙', '戊'], 丑: ['丙', '甲'] },
  丙: { 寅: ['壬', '庚'], 卯: ['壬', '己', '庚'], 辰: ['壬', '甲'], 巳: ['壬', '庚', '癸'], 午: ['壬', '庚'], 未: ['壬', '庚'], 申: ['壬', '戊'], 酉: ['壬', '癸'], 戌: ['甲', '壬'], 亥: ['甲', '戊', '庚'], 子: ['壬', '戊', '己'], 丑: ['壬', '甲'] },
  丁: { 寅: ['甲', '庚', '壬'], 卯: ['庚', '甲'], 辰: ['甲', '庚'], 巳: ['甲', '庚'], 午: ['壬', '庚', '癸'], 未: ['甲', '壬', '庚'], 申: ['甲', '丙'], 酉: ['甲', '庚', '丙'], 戌: ['甲', '庚'], 亥: ['甲', '庚'], 子: ['甲', '庚'], 丑: ['甲', '庚'] },
  戊: { 寅: ['丙', '甲', '癸'], 卯: ['丙', '甲', '癸'], 辰: ['甲', '丙', '癸'], 巳: ['甲', '丙', '癸'], 午: ['壬', '甲', '丙'], 未: ['癸', '丙', '甲'], 申: ['丙', '癸', '甲'], 酉: ['丙', '癸'], 戌: ['甲', '丙', '癸'], 亥: ['甲', '丙'], 子: ['丙', '甲'], 丑: ['丙', '甲'] },
  己: { 寅: ['丙', '庚', '甲'], 卯: ['甲', '癸', '丙'], 辰: ['丙', '癸', '甲'], 巳: ['癸', '丙', '辛'], 午: ['癸', '丙', '辛'], 未: ['癸', '丙', '辛'], 申: ['丙', '癸'], 酉: ['丙', '癸'], 戌: ['甲', '丙', '癸'], 亥: ['丙', '甲', '戊'], 子: ['丙', '甲', '戊'], 丑: ['丙', '甲', '戊'] },
  庚: { 寅: ['丙', '甲', '丁'], 卯: ['丁', '甲', '庚'], 辰: ['甲', '丁', '壬'], 巳: ['壬', '戊', '丙'], 午: ['壬', '癸'], 未: ['丁', '甲'], 申: ['丁', '甲'], 酉: ['丁', '甲', '丙'], 戌: ['甲', '壬'], 亥: ['丁', '丙', '甲'], 子: ['丁', '甲', '丙'], 丑: ['丙', '丁', '甲'] },
  辛: { 寅: ['己', '壬', '庚'], 卯: ['壬', '甲'], 辰: ['壬', '甲'], 巳: ['壬', '甲', '癸'], 午: ['壬', '己', '癸'], 未: ['壬', '庚', '甲'], 申: ['壬', '甲', '戊'], 酉: ['壬', '甲'], 戌: ['壬', '甲'], 亥: ['壬', '丙'], 子: ['丙', '戊', '壬'], 丑: ['丙', '壬', '戊'] },
  壬: { 寅: ['庚', '丙', '戊'], 卯: ['戊', '辛', '庚'], 辰: ['甲', '庚'], 巳: ['壬', '辛', '庚'], 午: ['癸', '庚', '辛'], 未: ['辛', '甲'], 申: ['戊', '丁'], 酉: ['甲', '庚'], 戌: ['甲', '丙'], 亥: ['戊', '丙', '庚'], 子: ['戊', '丙'], 丑: ['丙', '丁', '甲'] },
  癸: { 寅: ['辛', '丙'], 卯: ['庚', '辛'], 辰: ['丙', '辛', '甲'], 巳: ['辛', '庚'], 午: ['庚', '辛', '壬'], 未: ['庚', '辛', '壬'], 申: ['丁', '甲'], 酉: ['辛', '丙'], 戌: ['辛', '甲', '癸'], 亥: ['庚', '辛', '丁'], 子: ['丙', '辛'], 丑: ['丙', '丁'] },
}

const MONTH_CLIMATE = {
  寅: '초봄의 남은 찬 기운', 卯: '봄의 생장 기운', 辰: '봄에서 여름으로 넘어가는 습한 전환',
  巳: '초여름의 열기', 午: '한여름의 강한 열기', 未: '여름 끝의 열기와 습기',
  申: '가을로 접어드는 건조한 기운', 酉: '가을의 건조하고 서늘한 기운', 戌: '가을 끝의 건조한 전환',
  亥: '초겨울의 차고 습한 기운', 子: '한겨울의 강한 찬 기운', 丑: '겨울 끝의 차고 습한 기운',
}


const STEM_ELEMENT = {
  甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth',
  庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water',
}
const BRANCH_ELEMENT = {
  寅: 'wood', 卯: 'wood', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth',
  丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal', 亥: 'water', 子: 'water',
}

export function getSeasonalHarmony(dayStem, monthBranch, pillars = null) {
  const stems = SEASONAL_HARMONY_STEMS[dayStem]?.[monthBranch]
  if (!stems) throw new Error('계절 균형을 계산할 일간과 월령을 확인해 주세요.')
  const pillarList = pillars ? Object.values(pillars) : []
  const visibleStems = new Set(pillarList.map(pillar => pillar.stem))
  const hiddenStems = new Set(pillarList.flatMap(pillar => HIDDEN_STEMS[pillar.branch] || []))
  return {
    label: '계절 균형 참고',
    rulesetVersion: 'seasonal-harmony-2025-table1-v1',
    evidenceId: `seasonal-harmony:${dayStem}:${monthBranch}`,
    dayStem, monthBranch, climate: MONTH_CLIMATE[monthBranch],
    candidates: stems.map((stem, index) => {
      const element = STEM_ELEMENT[stem]
      return {
        order: index + 1, role: ['선용', '후용', '보좌'][index], stem,
        evidenceId: `seasonal-harmony:${dayStem}:${monthBranch}:${index + 1}:${stem}`,
        element, elementKo: ELEMENTS[element].ko, elementHanja: ELEMENTS[element].hanja,
        visible: visibleStems.has(stem), hidden: hiddenStems.has(stem),
      }
    }),
    source: '함혜수(2025), 「『난강망』의 새로운 해석, 조화용신론의 이론적 고찰」 <표 1>',
    note: '일간과 월령을 중심으로 본 계절 균형 참고이며, 억부·격국·합화까지 종합한 용신 확정이 아닙니다.',
  }
}


const STEM_YANG = { 甲: true, 乙: false, 丙: true, 丁: false, 戊: true, 己: false, 庚: true, 辛: false, 壬: true, 癸: false }
const GENERATES = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' }
const CONTROLS = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' }

const DAY_MASTER = {
  甲: ['큰 나무', '곧게 성장하며 방향을 세우는 힘'], 乙: ['덩굴과 풀', '환경에 맞추어 유연하게 연결하는 힘'],
  丙: ['태양', '밝게 드러내고 주변에 활력을 주는 힘'], 丁: ['촛불', '세밀하게 살피고 집중해서 밝히는 힘'],
  戊: ['큰 산', '흔들리지 않고 중심을 잡는 힘'], 己: ['논밭', '현실적으로 돌보고 길러 내는 힘'],
  庚: ['원석', '결단하고 구조를 새롭게 다듬는 힘'], 辛: ['보석', '정교하게 구분하고 완성도를 높이는 힘'],
  壬: ['큰 바다', '넓게 받아들이며 흐름을 읽는 힘'], 癸: ['비와 이슬', '섬세하게 관찰하고 조용히 스며드는 힘'],
}

const DAY_MASTER_GUIDANCE = {
  甲: { strength: '방향을 정하면 꾸준히 밀고 나가는 힘이 있습니다.', blindSpot: '계획이 분명한 만큼, 상황이 달라져도 처음 정한 길을 고집하기 쉽습니다.' },
  乙: { strength: '주변을 세심하게 살피고 사람과 일을 자연스럽게 이어 줍니다.', blindSpot: '여러 사정을 맞추다 보면 정작 자신의 뜻을 뒤로 미루기 쉽습니다.' },
  丙: { strength: '분위기를 밝히고 생각을 밖으로 드러내는 힘이 좋습니다.', blindSpot: '속도가 붙으면 세부 조건을 놓치거나 기운을 한꺼번에 써 버리기 쉽습니다.' },
  丁: { strength: '작은 차이를 알아보고 필요한 곳에 집중하는 힘이 있습니다.', blindSpot: '한 가지를 오래 살피다 보면 생각이 예민해지고 시야가 좁아지기 쉽습니다.' },
  戊: { strength: '쉽게 흔들리지 않고 사람과 일을 든든하게 받쳐 줍니다.', blindSpot: '버티는 힘이 좋은 만큼, 혼자 감당하다가 바꿀 때를 늦게 알아차리기 쉽습니다.' },
  己: { strength: '현실을 꼼꼼히 돌보고 작은 성과를 차곡차곡 길러 냅니다.', blindSpot: '챙길 일이 많아지면 자신의 몫까지 떠안고 걱정을 쌓아 두기 쉽습니다.' },
  庚: { strength: '문제의 핵심을 가려 내고 결정을 내리는 힘이 분명합니다.', blindSpot: '판단이 빠른 만큼, 아직 다듬어지는 중인 가능성까지 일찍 잘라 내기 쉽습니다.' },
  辛: { strength: '기준이 섬세하고 결과의 완성도를 높이는 데 능합니다.', blindSpot: '잘하고 싶은 마음이 커지면 작은 흠도 오래 마음에 남기기 쉽습니다.' },
  壬: { strength: '큰 흐름을 읽고 낯선 정보도 폭넓게 받아들이는 힘이 있습니다.', blindSpot: '가능성을 넓게 보는 만큼, 한곳에 힘을 모으기까지 시간이 걸리기 쉽습니다.' },
  癸: { strength: '사람과 상황의 작은 변화를 세심하게 알아차리는 힘이 있습니다.', blindSpot: '생각이 많아지면 결정을 미루거나 주변 분위기를 자기 마음처럼 받아들이기 쉽습니다.' },
}

const ELEMENT_LUCK_GUIDANCE = {
  wood: { meaning: '새로 시작하고 방향을 세우는 힘', why: '미뤄 둔 일을 작게라도 시작하도록 돕는 기운', practice: ['오늘 시작할 일 한 가지를 정하기', '해야 할 일을 첫 단계까지 쪼개기', '산책하며 다음 방향을 한 문장으로 정리하기'] },
  fire: { meaning: '따뜻하게 표현하고 움직이는 힘', why: '마음속 생각을 말과 행동으로 꺼내도록 돕는 기운', practice: ['고마움이나 바라는 점을 말로 전하기', '햇빛을 보며 몸을 가볍게 움직이기', '미룬 연락 한 건을 먼저 하기'] },
  earth: { meaning: '흩어진 것을 모으고 생활을 안정시키는 힘', why: '복잡한 생각을 현실의 순서와 습관으로 바꾸도록 돕는 기운', practice: ['책상이나 가방 한 곳을 정리하기', '이번 주 고정 일정을 먼저 적기', '할 수 있는 일과 맡기 어려운 일을 나누기'] },
  metal: { meaning: '기준을 세우고 불필요한 것을 덜어 내는 힘', why: '생각과 감정을 정리해 분명한 선택으로 옮기도록 돕는 기운', practice: ['오늘 하지 않을 일 한 가지를 정하기', '결정 기준을 세 문장 안으로 적기', '필요 없는 알림이나 약속 하나를 정리하기'] },
  water: { meaning: '속도를 낮추고 흐름을 살피는 힘', why: '서두르기 전에 마음과 상황을 충분히 읽도록 돕는 기운', practice: ['답을 정하기 전에 잠깐 멈추기', '잠들기 전 머릿속 생각을 적기', '일정 사이에 아무것도 하지 않는 시간을 두기'] },
}

const ELEMENT_KEYS = ['wood', 'fire', 'earth', 'metal', 'water']
const BRANCH_WEIGHTS = { year: 1.2, month: 2.4, day: 1.5, time: 1.2 }
const HIDDEN_WEIGHTS = [0.45, 0.2, 0.1]

function generatedBy(element) {
  return ELEMENT_KEYS.find(key => GENERATES[key] === element)
}

function controlledBy(element) {
  return ELEMENT_KEYS.find(key => CONTROLS[key] === element)
}

function weightedElementForces(pillars) {
  const forces = Object.fromEntries(ELEMENT_KEYS.map(key => [key, 0]))
  for (const [position, pillar] of Object.entries(pillars)) {
    forces[STEM_ELEMENT[pillar.stem]] += position === 'day' ? 1.3 : 1
    forces[BRANCH_ELEMENT[pillar.branch]] += BRANCH_WEIGHTS[position]
    const hiddenFactor = position === 'month' ? 1.4 : 1
    for (const [index, stem] of (HIDDEN_STEMS[pillar.branch] || []).entries()) {
      forces[STEM_ELEMENT[stem]] += (HIDDEN_WEIGHTS[index] || 0.05) * hiddenFactor
    }
  }
  return forces
}

function elementTermWithParticle(element, consonantForm, vowelForm) {
  const elementName = ELEMENTS[element].ko
  const particle = withParticle(elementName, consonantForm, vowelForm).slice(elementName.length)
  return `${elementName}(${ELEMENTS[element].hanja})${particle}`
}

function strategyReason(element, context) {
  const { dayElement, resourceElement, outputElement, wealthElement, authorityElement, weak, dominantElement, climatePriorityElement, climate } = context
  const subject = elementTermWithParticle(element, '은', '는')
  if (element === climatePriorityElement) return `${subject} ${climate}에서 계절 균형을 먼저 잡는 조후 1순위 작용입니다.`
  if (weak && element === resourceElement) return `${subject} 강한 기운을 받아 ${ELEMENTS[dayElement].ko} 일간으로 이어 주는 생조 통로가 됩니다.`
  if (weak && element === dayElement) return `${subject} 뿌리가 약한 일간의 힘을 직접 보태고 계절의 치우침을 완화합니다.`
  if (weak && element === outputElement) return `${subject} ${ELEMENTS[authorityElement].ko}의 압박을 조절할 수 있지만, 약한 일간의 힘을 먼저 소모하므로 선행 보완이 필요합니다.`
  if (element === dominantElement) return `${subject} 원국에서 이미 두드러져 더 보태기보다 쓰는 방식과 강도를 조절해야 합니다.`
  if (element === wealthElement) return `${subject} 현실의 성과로 연결하지만 일간의 힘을 쓰게 하므로 양을 조절해야 합니다.`
  if (element === authorityElement) return `${subject} 책임과 기준을 세우지만 지나치면 일간을 압박할 수 있습니다.`
  return `${subject} 계절 후보와 원국의 세력을 함께 볼 때 보조적으로 활용할 수 있습니다.`
}

export function getBalanceStrategy(pillars, harmony) {
  const dayElement = STEM_ELEMENT[harmony.dayStem]
  const resourceElement = generatedBy(dayElement)
  const outputElement = GENERATES[dayElement]
  const wealthElement = CONTROLS[dayElement]
  const authorityElement = controlledBy(dayElement)
  const rawForces = weightedElementForces(pillars)
  const branchEntries = Object.entries(pillars).map(([position, pillar]) => ({ label: position, value: pillar.branch }))
  const stemEntries = Object.entries(pillars).map(([position, pillar]) => ({ label: position, value: pillar.stem }))
  const branchRelationships = analyzeBranchSet(branchEntries)
  const stemRelationships = analyzeStemSet(stemEntries)
  const relationPenalties = { 육충: 0.35, 형: 0.2, 삼형: 0.2, 자형: 0.2, 육해: 0.18, 육파: 0.15 }
  const forceAdjustments = Object.fromEntries(ELEMENT_KEYS.map(key => [key, 0]))
  for (const relation of branchRelationships) {
    const penalty = relationPenalties[relation.type] || 0
    for (const branch of relation.members) {
      if (penalty && BRANCH_ELEMENT[branch]) forceAdjustments[BRANCH_ELEMENT[branch]] -= penalty
    }
  }
  const forces = Object.fromEntries(ELEMENT_KEYS.map(key => [key, Math.max(0, rawForces[key] + forceAdjustments[key])]))
  const total = Object.values(forces).reduce((sum, value) => sum + value, 0)
  const supportShare = (forces[dayElement] + forces[resourceElement]) / total
  const level = supportShare < 0.36 ? 'weak' : supportShare > 0.57 ? 'strong' : 'balanced'
  const weak = level === 'weak'
  const strong = level === 'strong'
  const dominantElement = ELEMENT_KEYS.reduce((best, key) => forces[key] > forces[best] ? key : best, ELEMENT_KEYS[0])
  const seasonalOrder = new Map()
  for (const [index, candidate] of harmony.candidates.entries()) {
    const weight = Math.max(1, 3 - index)
    seasonalOrder.set(candidate.element, Math.max(seasonalOrder.get(candidate.element) || 0, weight))
  }
  const drySeason = ['申', '酉', '戌'].includes(harmony.monthBranch)
  const hotSeason = ['巳', '午', '未'].includes(harmony.monthBranch)
  const coldSeason = ['亥', '子', '丑'].includes(harmony.monthBranch)

  const scores = Object.fromEntries(ELEMENT_KEYS.map(element => {
    let score = seasonalOrder.get(element) || 0
    if (weak) {
      if (element === resourceElement) score += 6
      if (element === dayElement) score += 5
      if (element === outputElement) score -= 2.5
      if (element === wealthElement) score -= 4
      if (element === authorityElement) score -= 4
      if (dominantElement === authorityElement && element === resourceElement) score += 2
      if (dominantElement === authorityElement && element === outputElement) score += 1
    } else if (strong) {
      if (element === outputElement) score += 5
      if (element === wealthElement) score += 4
      if (element === authorityElement) score += 4
      if (element === dayElement || element === resourceElement) score -= 3
    } else {
      if (element === outputElement || element === resourceElement) score += 2
      if (element === wealthElement || element === authorityElement) score += 1
    }
    if ((drySeason || hotSeason) && element === 'water') score += 2
    if (coldSeason && element === 'fire') score += 2
    if (forces[element] / total > 0.28) score -= 3
    return [element, score]
  }))

  const climatePriority = harmony.candidates[0]
  const context = {
    dayElement, resourceElement, outputElement, wealthElement, authorityElement, weak, dominantElement,
    climatePriorityElement: climatePriority.element,
    climate: harmony.climate,
  }
  const ranked = ELEMENT_KEYS.map(element => ({
    element,
    label: `${ELEMENTS[element].ko}(${ELEMENTS[element].hanja})`,
    score: Number(scores[element].toFixed(2)),
    force: Number(forces[element].toFixed(2)),
    reason: strategyReason(element, context),
  })).sort((a, b) => b.score - a.score || a.element.localeCompare(b.element))
  const priority = ranked.find(item => item.element === climatePriority.element) || ranked[0]
  const support = ranked.find(item => item.element !== priority.element)
  const caution = ranked.filter(item => item.element !== priority.element && item.element !== support.element && (item.score < 0 || item.element === dominantElement))
  const cautionSet = new Set(caution.map(item => item.element))
  const conditional = ranked.filter(item => item.element !== priority.element && item.element !== support.element && !cautionSet.has(item.element))
  const strengthText = weak
    ? '일간을 돕는 기운보다 소모하거나 압박하는 기운이 더 크게 나타납니다.'
    : strong
      ? '일간을 돕는 기운이 충분해 바깥으로 쓰고 조절하는 방향을 함께 살핍니다.'
      : '일간을 돕는 힘과 밖으로 쓰는 힘이 한쪽으로 크게 치우치지 않습니다.'
  return {
    rulesetVersion: 'balance-strategy-v1',
    evidenceId: `balance-strategy:${harmony.dayStem}:${harmony.monthBranch}`,
    isFinalYongShen: false,
    strength: { level, supportShare: Number(supportShare.toFixed(3)), summary: strengthText },
    rawForces: Object.fromEntries(ELEMENT_KEYS.map(key => [key, Number(rawForces[key].toFixed(2))])),
    forces: Object.fromEntries(ELEMENT_KEYS.map(key => [key, Number(forces[key].toFixed(2))])),
    forceAdjustments: Object.fromEntries(ELEMENT_KEYS.map(key => [key, Number(forceAdjustments[key].toFixed(2))])),
    relationships: { stem: stemRelationships, branch: branchRelationships },
    priority,
    priorityBasis: {
      type: 'seasonal-harmony',
      stem: climatePriority.stem,
      order: climatePriority.order,
      evidenceId: climatePriority.evidenceId,
    },
    support, conditional, caution,
    summary: `${strengthText} 그래서 ${elementTermWithParticle(priority.element, '을', '를')} 먼저 살리고 ${elementTermWithParticle(support.element, '을', '를')} 함께 보완합니다.`,
    note: '월령 후보, 표면 천간·지지, 지장간, 뿌리와 생극 흐름을 함께 비교한 설명용 휴리스틱입니다. 충·형·해·파는 뿌리의 안정성에만 소폭 반영하고, 합은 합화로 확정하지 않습니다. 격국까지 확정한 전통 명리의 최종 용신 판정은 아닙니다.',
  }
}

const BRANCH_VISUALS = {
  子: { key: 'rat', animal: '쥐' }, 丑: { key: 'ox', animal: '소' },
  寅: { key: 'tiger', animal: '호랑이' }, 卯: { key: 'rabbit', animal: '토끼' },
  辰: { key: 'dragon', animal: '용' }, 巳: { key: 'snake', animal: '뱀' },
  午: { key: 'horse', animal: '말' }, 未: { key: 'goat', animal: '양' },
  申: { key: 'monkey', animal: '원숭이' }, 酉: { key: 'rooster', animal: '수탉' },
  戌: { key: 'dog', animal: '개' }, 亥: { key: 'pig', animal: '돼지' },
}

const MONTH_VISUALS = {
  寅: { key: 'spring', label: '찬 기운이 남은 초봄' }, 卯: { key: 'spring', label: '새싹이 자라는 봄' }, 辰: { key: 'spring', label: '비를 머금은 늦봄' },
  巳: { key: 'summer', label: '빛이 짙어지는 초여름' }, 午: { key: 'summer', label: '햇살이 강한 한여름' }, 未: { key: 'summer', label: '습기를 머금은 늦여름' },
  申: { key: 'autumn', label: '바람이 마르는 초가을' }, 酉: { key: 'autumn', label: '맑고 서늘한 가을' }, 戌: { key: 'autumn', label: '빛이 깊어지는 늦가을' },
  亥: { key: 'winter', label: '안개가 감도는 초겨울' }, 子: { key: 'winter', label: '눈빛이 깊은 한겨울' }, 丑: { key: 'winter', label: '차고 습한 늦겨울' },
}

const ELEMENT_VISUAL_NAMES = {
  wood: '푸른', fire: '붉은', earth: '황금빛', metal: '은빛', water: '물빛',
}

export const ELEMENT_PLAIN_NAMES = {
  wood: '힘차게 자라는 나무',
  fire: '따뜻하게 데우는 불',
  earth: '단단하게 받쳐 주는 땅',
  metal: '분명하게 정리하는 금속',
  water: '차분하게 흐르는 물',
}

const STEM_KO = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' }
const BRANCH_KO = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' }

function ganZhiKo(pillar) {
  return `${STEM_KO[pillar.stem] || pillar.stem}${BRANCH_KO[pillar.branch] || pillar.branch}`
}

function stemTerm(stem) {
  const element = ELEMENTS[STEM_ELEMENT[stem]]
  return `${STEM_KO[stem]}${element.ko}(${element.hanja})`
}

export function withParticle(word, consonantForm, vowelForm) {
  const last = word.charCodeAt(word.length - 1)
  const hasBatchim = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0
  return `${word}${hasBatchim ? consonantForm : vowelForm}`
}

const CHARACTER_POSES = {
  side: { suffix: '', facing: 'right', phrase: '차분히 서 있는' },
  upright: { suffix: '-upright-three-quarter', facing: 'right', phrase: '두 발로 비스듬히 선' },
  front: { suffix: '-upright', facing: 'front', phrase: '정면으로 당당히 선' },
  jump: { suffix: '-jump', facing: 'left', phrase: '힘차게 도약하는' },
}

export function selectCharacterPose(signature) {
  let hash = 2166136261
  for (const character of String(signature)) {
    hash ^= character.codePointAt(0)
    hash = Math.imul(hash, 16777619)
  }
  const poses = Object.keys(CHARACTER_POSES)
  return poses[(hash >>> 0) % poses.length]
}

export function getSajuVisualProfile(data) {
  const signature = ['year', 'month', 'day', 'time'].map(position => data.pillars?.[position]?.ganZhi).join('/')
  if (signature === '丙寅/辛丑/甲戌/癸酉') return {
    kind: 'curated-personal',
    asset: 'personalized/1987-01-25-1830.jpg',
    natalAsset: 'personalized/1987-01-25-1830-natal.jpg',
    luckAsset: 'personalized/1987-01-25-1830-luck.jpg',
    layers: {
      basePath: 'personalized/1987-01-25-1830-layers',
      natal: [
        'layer-01-environment-base.jpg',
        'layer-02-rooted-sun.png',
        'layer-03-clear-water.png',
        'layer-04-blue-dog-base.png',
      ],
      luck: [
        'layer-01-environment-base.jpg',
        'layer-02-rooted-sun.png',
        'layer-03-clear-water.png',
        'layer-06-nearby-warmth.png',
        'layer-05-blue-dog-luck.png',
      ],
    },

    natalLabel: '그림으로 만나는 나의 사주',
    luckLabel: '나만의 개운 이미지',
    luckTitle: '따뜻한 온기와 맑은 물을 받아 힘을 얻는 푸른 개',
    title: '차가운 늦겨울, 따뜻한 빛과 맑은 물을 받는 푸른 개',
    tags: ['#큰나무처럼곧게', '#차가운늦겨울', '#겨울태양', '#맑은물', '#가까운온기'],
    readingLabel: '그림으로 읽는 나의 사주',
    overall: '당신은 차가운 겨울 땅에 서 있는 푸른 개입니다. 이 푸른 개는 큰 나무처럼 곧게 자라고, 한번 정한 방향을 쉽게 놓지 않는 당신을 보여 줍니다. 눈 덮인 땅은 시작하기 전에 몸과 마음을 충분히 데워야 하는 환경입니다. 뒤의 큰 태양은 이미 가진 밝은 추진력이고, 얼지 않은 맑은 물은 생각과 감각을 다시 살리는 힘입니다. 따뜻한 빛이 가까이 오래 머물 때, 당신은 물을 마신 푸른 개처럼 다시 힘을 내서 움직일 수 있습니다.',
    scene: '차가운 환경에서도 이미 가진 밝은 힘을 잘 쓰고, 가까운 온기와 맑은 물을 충분히 받아야 편안하게 성장하는 사람입니다.',
    protagonist: {
      label: '그림 속의 나',
      term: '갑술일주(푸른 개)',
      visual: '갑목(곧게 자라는 큰 나무)의 푸른빛과 곧은 기상은 색과 꼿꼿한 자세에, 술토의 개는 주인공의 모습에 담았습니다.',
      title: '큰 나무처럼 곧게 선 푸른 개',
      body: '이 푸른 개가 바로 당신입니다. 주변이 차갑고 움직이기 어려워도 자기 자리를 지키고, 방향을 정하면 꾸준히 나아가는 힘이 있습니다.',
      visualCue: '푸른빛은 큰 나무의 생명력을, 꼿꼿한 자세는 쉽게 꺾이지 않는 태도를 보여 줍니다.',
      technicalTerm: '갑술일주',
      previewLayers: ['layer-01-environment-base.jpg', 'layer-04-blue-dog-base.png'],
      focus: 'protagonist',
      alt: '눈 덮인 겨울 땅에 꼿꼿하게 서 있는 푸른 개',
    },
    environment: {
      label: '내가 놓인 계절',
      term: '신축월(차갑고 습한 늦겨울)',
      visual: '눈밭과 굳은 겨울 땅은 실제 출생일의 날씨가 아니라 축월의 계절성을 나타냅니다.',
      title: '차갑고 습한 늦겨울 땅',
      body: '당신은 따뜻한 봄이 아니라 아직 땅이 굳어 있는 늦겨울의 환경에서 출발합니다. 무조건 서두르기보다 준비할 시간을 충분히 가질 때 제 힘이 나옵니다.',
      visualCue: '눈밭과 단단한 땅은 약하다는 뜻이 아닙니다. 몸과 마음이 풀린 뒤에 움직여야 오래 간다는 뜻입니다.',
      technicalTerm: '신축월',
      previewLayers: ['layer-01-environment-base.jpg'],
      focus: 'environment',
      alt: '눈이 쌓이고 땅이 단단하게 굳은 늦겨울 들판',
    },
    existingStrength: {
      label: '이미 가진 힘',
      term: '병화(태양)',
      visual: '병인년주의 태양은 인목에 뿌리를 두어 겨울에도 힘 있게 빛나는 원국의 자원입니다.',
      title: '겨울에도 크게 빛나는 태양',
      body: '차가운 환경 속에서도 당신에게는 분위기를 밝히고 다시 시작하게 만드는 힘이 이미 있습니다. 힘든 때에도 해야 할 일을 찾아 움직이는 편입니다.',
      visualCue: '작은 불꽃이 아니라 큰 태양으로 그린 이유는, 이 밝은 힘이 밖에서 빌려 오는 것이 아니라 원래부터 당신 안에 있기 때문입니다.',
      technicalTerm: '병화',
      previewLayers: ['layer-01-environment-base.jpg', 'layer-02-rooted-sun.png'],
      focus: 'sun',
      alt: '차가운 겨울 들판 뒤에서 크고 붉게 빛나는 태양',
    },
    neededFunction: {
      label: '지금 더 필요한 힘',
      term: '정화(가까이 머무는 온기)',
      visual: '불꽃을 하나 더 그리지 않고, 따뜻한 빛이 강아지와 땅과 물 가까이에 지속되는 모습으로 표현했습니다.',
      title: '멀리 비추는 빛보다 가까이 머무는 온기',
      body: '지금 더 필요한 것은 강한 자극이 아니라 몸과 마음을 천천히 녹여 주는 꾸준한 온기입니다. 한 번에 몰아붙이기보다 편안한 리듬을 오래 유지하는 쪽이 잘 맞습니다.',
      visualCue: '별도의 불꽃을 더하지 않고, 땅과 물 가까이에 오래 남는 주황빛으로 표현했습니다.',
      technicalTerm: '정화',
      previewLayers: ['layer-01-environment-base.jpg', 'layer-02-rooted-sun.png', 'layer-06-nearby-warmth.png'],
      focus: 'warmth',
      alt: '겨울 땅과 물 가까이에 부드럽게 머무는 따뜻한 주황빛',
    },
    support: {
      label: '나를 살리는 물',
      term: '계수(이슬과 맑은 물)',
      visual: '차갑게 얼어붙는 물이 아니라 태양의 온기 아래 갑목을 길러 주는 물로 표현했습니다.',
      title: '얼지 않고 흐르는 맑은 물',
      body: '당신은 생각과 감정을 충분히 받아들일 때 다시 자랄 힘을 얻습니다. 혼자 버티기보다 필요한 정보와 도움을 제때 받아들이는 것이 중요합니다.',
      visualCue: '물이 얼어붙지 않고 푸른 개 가까이 이어지는 모습은, 필요한 것이 실제 행동까지 연결되는 장면입니다.',
      technicalTerm: '계수',
      previewLayers: ['layer-01-environment-base.jpg', 'layer-02-rooted-sun.png', 'layer-03-clear-water.png'],
      focus: 'water',
      alt: '태양빛 아래 얼지 않고 푸른 개 가까이 흐르는 맑은 물',
    },
    flow: '큰 태양이 추위를 덜어 주고, 맑은 물이 푸른 개에게 닿습니다. 당신도 충분히 따뜻해지고 필요한 도움을 받아들일 때 가장 힘 있게 움직입니다.',
  }

  const day = data.pillars?.day
  const month = data.pillars?.month
  const year = data.pillars?.year
  const hour = data.pillars?.time
  const animal = BRANCH_VISUALS[day?.branch]
  const environment = MONTH_VISUALS[month?.branch]
  const dayElement = STEM_ELEMENT[day?.stem]
  const priority = data.balanceStrategy?.priority
  const support = data.balanceStrategy?.support
  const yearElement = STEM_ELEMENT[year?.stem]
  const hourElement = STEM_ELEMENT[hour?.stem]
  if (!animal || !environment || !dayElement || !yearElement || !hourElement || !priority || !support) {
    throw new Error('범용 물상 이미지를 만들 명식 정보가 부족합니다.')
  }
  const coloredAnimal = `${ELEMENT_VISUAL_NAMES[dayElement]} ${animal.animal}`
  const environmentLayer = `environments/${environment.key}.jpg`
  const innateEffects = [...new Set([yearElement, hourElement])].map(element => `effects/${element}.png`)
  const luckEffects = [...new Set([yearElement, hourElement, priority.element, support.element])]
    .map(element => `effects/${element}.png`)
  const dayImage = DAY_MASTER[day.stem]
  const yearImage = DAY_MASTER[year.stem]
  const hourImage = DAY_MASTER[hour.stem]
  const dayName = ganZhiKo(day)
  const monthName = ganZhiKo(month)
  const yearName = ganZhiKo(year)
  const hourName = ganZhiKo(hour)
  const poseKey = selectCharacterPose(signature)
  const pose = CHARACTER_POSES[poseKey]
  const protagonistLayer = `protagonists/${animal.key}${pose.suffix}.png`

  return {
    kind: 'generic-layered',
    asset: `${priority.element}.jpg`,
    natalAsset: `${dayElement}.jpg`,
    luckAsset: `${priority.element}.jpg`,
    characterTint: ELEMENTS[dayElement].color,
    characterPose: poseKey,
    characterFacing: pose.facing,
    layers: {
      basePath: 'generic-layers',
      natal: [environmentLayer, ...innateEffects, protagonistLayer],
      luck: [environmentLayer, ...luckEffects, protagonistLayer],
    },

    natalLabel: '그림으로 만나는 나의 사주',
    luckLabel: '나만의 개운 이미지',
    luckTitle: `${withParticle(ELEMENT_PLAIN_NAMES[priority.element], '과', '와')} ${ELEMENT_PLAIN_NAMES[support.element]}의 도움을 받는 ${coloredAnimal}`,
    title: `${environment.label}에서 ${pose.phrase} ${coloredAnimal}`,
    tags: [`#${dayImage[0].replaceAll(' ', '')}처럼`, `#${coloredAnimal.replaceAll(' ', '')}`, `#${environment.label.replaceAll(' ', '')}`, `#${yearImage[0].replaceAll(' ', '')}의힘`, `#${ELEMENT_PLAIN_NAMES[priority.element].replaceAll(' ', '')}`],
    readingLabel: '그림으로 읽는 나의 사주',
    overall: `당신은 ${environment.label}에 서 있는 ${coloredAnimal}입니다. ${dayImage[0]}처럼 자기 방식으로 자라려는 힘이 있고, ${pose.phrase} 모습으로 그 성향을 보여 줍니다. 지금은 ${withParticle(ELEMENT_PLAIN_NAMES[priority.element], '을', '를')} 먼저 챙기고, ${withParticle(ELEMENT_PLAIN_NAMES[support.element], '을', '를')} 함께 더할 때 훨씬 편안하게 힘을 쓸 수 있습니다.`,
    scene: `${environment.label} 속에서 ${coloredAnimal}이 자기 자리를 지키고 있습니다. 주변의 빛과 자연이 주인공에게 닿는 모습으로 지금 필요한 힘을 보여 줍니다.`,
    protagonist: {
      label: '그림 속의 나',
      term: `${dayName}일주(${coloredAnimal})`,
      visual: `${stemTerm(day.stem)}의 ${dayImage[0]} 물상은 색과 자세에, ${BRANCH_KO[day.branch]}의 ${withParticle(animal.animal, '은', '는')} 주인공의 형태에 담았습니다.`,
      title: `${dayImage[0]}처럼 자기 길을 가는 ${coloredAnimal}`,
      body: `이 ${withParticle(coloredAnimal, '이', '가')} 바로 당신입니다. ${dayImage[0]}의 성향을 바탕으로, 익숙한 방식과 자기 속도를 지키며 움직이는 편입니다.`,
      visualCue: `주인공의 ${ELEMENT_VISUAL_NAMES[dayElement]}빛과 ${pose.phrase} 자세를 보면 당신이 힘을 쓰는 방식을 알 수 있습니다.`,
      technicalTerm: `${dayName}일주`,
      previewLayers: [environmentLayer, protagonistLayer],
      focus: 'protagonist',
      alt: `${environment.label}에 ${pose.phrase} ${coloredAnimal}`,
    },
    environment: {
      label: '내가 놓인 계절',
      term: `${monthName}월(${environment.label})`,
      visual: `배경의 계절은 실제 출생일 날씨가 아니라 월령의 온도와 습도를 상징합니다.`,
      title: `내가 출발한 계절, ${environment.label}`,
      body: `당신은 ${environment.label}의 영향을 크게 받습니다. 같은 능력이 있어도 몸과 마음이 편안해지는 조건을 먼저 갖출 때 훨씬 자연스럽게 움직입니다.`,
      visualCue: '하늘의 색, 땅의 상태, 빛의 세기를 보면 당신이 놓인 기본 환경을 알 수 있습니다.',
      technicalTerm: `${monthName}월`,
      previewLayers: [environmentLayer],
      focus: 'environment',
      alt: `${monthName}월을 나타내는 ${environment.label} 풍경`,
    },
    existingStrength: {
      label: '이미 가진 힘',
      term: `${stemTerm(year.stem)}(${yearImage[0]})`,
      visual: `${yearName}년주의 물상을 멀리서 장면 전체에 영향을 주는 빛과 지형의 힘으로 읽었습니다.`,
      title: `이미 가지고 있는 ${yearImage[0]}의 힘`,
      body: `당신에게는 ${yearImage[1]}이 이미 있습니다. 필요할 때 이 힘을 꺼내 쓰면 주변 상황에 끌려가기보다 자기 방향을 다시 잡을 수 있습니다.`,
      visualCue: '배경 전체에 퍼지는 빛과 자연의 효과가 원래부터 가지고 있는 힘을 보여 줍니다.',
      technicalTerm: `${yearName}년주`,
      previewLayers: [environmentLayer, `effects/${yearElement}.png`],
      focus: 'existing',
      alt: `${environment.label} 풍경에 더해진 ${yearImage[0]}의 힘`,
    },
    neededFunction: {
      label: '지금 먼저 필요한 힘',
      term: priority.label,
      visual: `${priority.reason} 개운 이미지에서는 이 작용을 가장 먼저 보이는 자연 효과로 더했습니다.`,
      title: `지금 먼저 챙길 힘, ${ELEMENT_PLAIN_NAMES[priority.element]}`,
      body: `지금은 ${withParticle(ELEMENT_PLAIN_NAMES[priority.element], '이', '가')} 가장 필요합니다. 거창하게 바꾸기보다 생활 속에서 이 힘을 자주 쓰면 답답했던 흐름이 한결 부드러워집니다.`,
      visualCue: `${ELEMENTS[priority.element].ko}의 색과 자연 효과가 주인공 가까이에 닿는 부분을 보세요.`,
      technicalTerm: priority.label,
      previewLayers: [environmentLayer, `effects/${priority.element}.png`],
      focus: 'priority',
      alt: `${environment.label} 풍경에 나타난 ${ELEMENT_PLAIN_NAMES[priority.element]}`,
    },
    support: {
      label: '함께 챙길 힘',
      term: support.label,
      visual: `${support.reason} 주된 보완을 빼앗지 않는 보조 흐름으로 표현했습니다.`,
      title: `함께 받쳐 줄 힘, ${ELEMENT_PLAIN_NAMES[support.element]}`,
      body: `${ELEMENT_PLAIN_NAMES[support.element]}도 함께 필요합니다. 먼저 필요한 힘이 오래 유지되도록 옆에서 받쳐 주는 역할을 합니다.`,
      visualCue: `주인공을 덮지 않고 주변에 이어지는 ${ELEMENTS[support.element].ko}의 색과 움직임을 보세요.`,
      technicalTerm: support.label,
      previewLayers: [environmentLayer, `effects/${support.element}.png`],
      focus: 'support',
      alt: `${environment.label} 풍경에 더해진 ${ELEMENT_PLAIN_NAMES[support.element]}`,
    },
    flow: `${withParticle(ELEMENT_PLAIN_NAMES[priority.element], '이', '가')} 먼저 길을 열고, ${withParticle(ELEMENT_PLAIN_NAMES[support.element], '이', '가')} 그 힘을 받쳐 줍니다. 그 도움을 받은 ${withParticle(animal.animal, '이', '가')} 자기답게 움직이는 그림입니다.`,
  }
}

export function getLuckImageGuidance(harmony, strategy = null) {
  const day = DAY_MASTER_GUIDANCE[harmony.dayStem]
  const primaryCandidate = harmony.candidates[0]
  const primaryElement = strategy?.priority.element || primaryCandidate.element
  const supportElement = strategy?.support.element || null
  const element = ELEMENT_LUCK_GUIDANCE[primaryElement]
  if (!day || !primaryCandidate || !element) throw new Error('개운 이미지 안내를 만들 판정 근거가 부족합니다.')
  const primaryInChart = harmony.candidates.find(candidate => candidate.element === primaryElement)
  const location = primaryInChart?.visible
    ? '이 기운은 원국에 드러나 있으므로 무작정 더하기보다 제 기능을 안정적으로 쓰는 것이 중요합니다.'
    : primaryInChart?.hidden
      ? '이 기운은 원국 안에 숨어 있으므로 필요할 때 의식적으로 꺼내 쓰는 편이 좋습니다.'
      : '이 기운은 원국에서 뚜렷하지 않아 생활의 태도와 환경으로 보완해 볼 만합니다.'
  const supportCopy = supportElement
    ? ` ${ELEMENTS[supportElement].ko} 기운은 ${ELEMENT_LUCK_GUIDANCE[supportElement].meaning}으로 이 흐름을 함께 받칩니다.`
    : ''
  return {
    strength: day.strength,
    blindSpot: day.blindSpot,
    neededElement: primaryElement,
    supportElement,
    neededLabel: strategy?.priority.label || `${primaryCandidate.stem} ${primaryCandidate.elementKo}(${primaryCandidate.elementHanja})`,
    whyNeeded: `${ELEMENTS[primaryElement].ko} 기운이 상징하는 ${element.meaning}은 ${element.why}입니다.${supportCopy} ${location}`,
    practice: element.practice,
    definition: '여기서 개운은 운명을 바꾸는 주문이 아닙니다. 내 사주가 놓치기 쉬운 방향을 알아차리고, 선택과 습관을 조금씩 바꾸는 일입니다.',
    saveReason: '이 이미지를 휴대폰 배경화면에 두는 이유도 같습니다. 하루에 여러 번 화면을 볼 때마다 지금 필요한 태도를 짧게 떠올리는 표지로 쓰세요.',
    claimsGuaranteedEffect: false,
  }
}

const ELEMENT_COPY = {
  wood: { strength: '시작하고 성장시키는 힘', work: ['교육·기획', '콘텐츠 개발', '환경·생명 분야'], caution: '확장만 하기보다 마감 기준을 함께 세워 보세요.' },
  fire: { strength: '표현하고 확산하는 힘', work: ['강의·홍보', '디자인·공연', '고객 경험'], caution: '속도를 낼 때 사실 확인과 휴식도 챙겨 보세요.' },
  earth: { strength: '조율하고 안정시키는 힘', work: ['운영·행정', '상담·돌봄', '부동산·공간'], caution: '책임을 혼자 떠안지 말고 역할을 나누어 보세요.' },
  metal: { strength: '판단하고 정리하는 힘', work: ['법무·품질', '데이터 분석', '기술·재무'], caution: '정확함과 함께 상대가 받아들일 여지도 남겨 보세요.' },
  water: { strength: '탐구하고 연결하는 힘', work: ['연구·개발', '언어·미디어', '유통·여행'], caution: '생각이 길어질 때 작은 실행 단위를 정해 보세요.' },
}

const BRANCH_MAIN_STEM = { 子: '癸', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丙', 午: '丁', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '壬' }

const TEN_GOD_GROUPS = {
  self: {
    names: ['비견', '겁재'], label: '주도성과 동료성',
    strength: '자기 기준으로 시작하고 사람들과 나란히 움직이는 힘',
    caution: '경쟁하거나 혼자 결정하기 전에 목표와 역할을 먼저 합의하는 편이 좋습니다.',
    roles: ['프로젝트 리더', '창업·프리랜스', '커뮤니티 운영'],
  },
  output: {
    names: ['식신', '상관'], label: '표현과 생산성',
    strength: '생각을 말·글·결과물로 바꾸고 기존 방식을 개선하는 힘',
    caution: '아이디어가 많을수록 우선순위와 완료 기준을 숫자로 정하는 편이 좋습니다.',
    roles: ['강의·교육', '콘텐츠 제작', '기획·디자인'],
  },
  wealth: {
    names: ['편재', '정재'], label: '성과와 자원 관리',
    strength: '시간·돈·사람 같은 현실 자원을 살펴 구체적인 성과로 연결하는 힘',
    caution: '기회를 넓게 잡더라도 예산과 약속의 범위를 문서로 확인하는 편이 좋습니다.',
    roles: ['사업개발·영업', '재무·구매', '운영 관리'],
  },
  authority: {
    names: ['편관', '정관'], label: '책임과 기준',
    strength: '규칙과 책임을 받아들이고 복잡한 상황에 질서를 세우는 힘',
    caution: '높은 기준이 자신과 타인에게 과도한 압박이 되지 않도록 중간 점검이 필요합니다.',
    roles: ['행정·공공', '품질·법무', '조직 관리'],
  },
  resource: {
    names: ['편인', '정인'], label: '학습과 통찰',
    strength: '정보를 깊이 받아들이고 의미를 찾아 새로운 관점으로 재구성하는 힘',
    caution: '준비가 충분해질 때까지 미루기보다 작은 실험으로 생각을 검증하는 편이 좋습니다.',
    roles: ['연구·분석', '상담·코칭', '전문 교육'],
  },
}

function tenGodGroup(name) {
  return Object.entries(TEN_GOD_GROUPS).find(([, group]) => group.names.includes(name))?.[0]
}

function assertDateParts(year, month, day, hour, minute) {
  if (![year, month, day, hour, minute].every(Number.isInteger)) throw new Error('날짜와 시간은 정수로 입력해 주세요.')
  if (year < 1900 || year > 2100) throw new Error('지원 연도는 1900년부터 2100년까지입니다.')
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    throw new Error('날짜 또는 시간 범위를 확인해 주세요.')
  }
}

export function trueSolarTime(year, month, day, hour, minute) {
  assertDateParts(year, month, day, hour, minute)
  const corrected = new Date(Date.UTC(year, month - 1, day, hour, minute - 32))
  return {
    year: corrected.getUTCFullYear(), month: corrected.getUTCMonth() + 1, day: corrected.getUTCDate(),
    hour: corrected.getUTCHours(), minute: corrected.getUTCMinutes(),
  }
}

function gregorianJulianDay(year, month, day) {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4)
    - Math.floor(y / 100) + Math.floor(y / 400) - 32045
}

function mod(value, divisor) {
  return ((value % divisor) + divisor) % divisor
}

export function directDayGanZhi(year, month, day) {
  const daysFromEpoch = gregorianJulianDay(year, month, day) - 2451545
  return STEMS[mod(4 + daysFromEpoch, 10)] + BRANCHES[mod(6 + daysFromEpoch, 12)]
}

export function directTimeGanZhi(dayStem, hour) {
  const dayStemIndex = STEMS.indexOf(dayStem)
  if (dayStemIndex < 0 || !Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error('일간 또는 시간을 확인해 주세요.')
  const branchIndex = Math.floor((hour + 1) / 2) % 12
  const stemIndex = ((dayStemIndex % 5) * 2 + branchIndex) % 10
  return STEMS[stemIndex] + BRANCHES[branchIndex]
}

export function convertLunarToSolar(year, month, day, isLeapMonth = false) {
  const lunar = Lunar.fromYmd(year, isLeapMonth ? -month : month, day)
  const solar = lunar.getSolar()
  return { year: solar.getYear(), month: solar.getMonth(), day: solar.getDay() }
}

export function getElementBalance(pillars) {
  const balance = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }
  for (const pillar of pillars) {
    const [stem, branch] = [...pillar]
    balance[STEM_ELEMENT[stem]] += 1
    balance[BRANCH_ELEMENT[branch]] += 1
  }
  return balance
}

export function getTenGod(dayStem, targetStem) {
  if (!STEM_ELEMENT[dayStem] || !STEM_ELEMENT[targetStem]) throw new Error('올바른 천간을 입력해 주세요.')
  const day = STEM_ELEMENT[dayStem]
  const target = STEM_ELEMENT[targetStem]
  const samePolarity = STEM_YANG[dayStem] === STEM_YANG[targetStem]
  if (day === target) return samePolarity ? '비견' : '겁재'
  if (GENERATES[day] === target) return samePolarity ? '식신' : '상관'
  if (CONTROLS[day] === target) return samePolarity ? '편재' : '정재'
  if (CONTROLS[target] === day) return samePolarity ? '편관' : '정관'
  return samePolarity ? '편인' : '정인'
}

function pillarData(eightChar, prefix, label) {
  const ganZhi = eightChar[`get${prefix}`]()
  const stem = [...ganZhi][0]
  return {
    label, ganZhi, stem, branch: [...ganZhi][1],
    wuXing: eightChar[`get${prefix}WuXing`](),
    naYin: eightChar[`get${prefix}NaYin`](),
    tenGod: prefix === 'Day' ? '일간' : eightChar[`get${prefix}ShiShenGan`](),
  }
}

function directPillarData(ganZhi, label, dayStem, libraryPillar) {
  const [stem, branch] = [...ganZhi]
  return {
    label, ganZhi, stem, branch,
    wuXing: ELEMENTS[STEM_ELEMENT[stem]].hanja + ELEMENTS[BRANCH_ELEMENT[branch]].hanja,
    naYin: libraryPillar.naYin,
    tenGod: label === '일주' ? '일간' : getTenGod(dayStem, stem),
  }
}

const DAY_DESTINY = {
  甲: '남이 닦아 놓은 길보다 내가 길을 만드는 사람입니다',
  乙: '정면으로 밀어붙이기보다 흐름을 읽고 우회로를 찾아 움직이는 사람입니다',
  丙: '숨기기보다 드러내고, 내 기세로 사람과 상황을 움직이는 사람입니다',
  丁: '크게 떠들지 않아도 한곳을 오래 밝혀 결과를 꾸준히 쌓는 사람입니다',
  戊: '한번 맡은 일은 쉽게 놓지 않고 끝까지 판을 지키는 사람입니다',
  己: '흩어진 사람과 일을 정리하고 실속을 꼼꼼히 따지는 사람입니다',
  庚: '애매한 것을 잘라 내고 결론을 만들어야 직성이 풀리는 사람입니다',
  辛: '기준이 높고, 내 이름이 붙는 결과의 완성도를 포기하지 않는 사람입니다',
  壬: '한곳에 묶이기보다 큰 흐름을 읽고 움직여야 사는 사람입니다',
  癸: '앞에 나서기보다 빈틈을 읽어 결정적인 순간에 움직이는 사람입니다',
}

const GROUP_PAST = {
  self: '남의 지시만 따르는 자리에서는 답답함이 쌓이고, 내 방식대로 결정할 때 강점이 드러나는 구조입니다.',
  output: '말·글·기획·결과물로 실력을 드러내며, 머릿속에 둔 생각을 밖으로 꺼낼 때 기회를 찾기 쉬운 구조입니다.',
  wealth: '사람·돈·일정을 한꺼번에 책임지는 역할을 맡는 경향이 강합니다. 성과 책임과 함께 내 몫보다 많은 일까지 떠안을 수 있습니다.',
  authority: '책임과 기준이 엄격한 자리에서 실력이 드러나기 쉬운 구조입니다. 책임 범위와 판단 기준이 분명한 일을 맡을 때 강점이 드러납니다.',
  resource: '오래 관찰하고 준비한 뒤 정확하게 움직이는 구조입니다. 대충 넘긴 일보다 깊이 파고든 일이 전문성으로 남기 쉽습니다.',
}

const FINANCIAL_SAFETY = '투자·대출은 실제 소득·부채·감당 가능한 손실을 기준으로 결정해야 합니다.'

const GROUP_FUTURE = {
  self: '앞으로 부각되는 선택은 내 이름과 결정권이 있는 일을 맡을지입니다',
  output: '앞으로 부각되는 선택은 감춰 둔 실력을 결과물로 내놓을지입니다',
  wealth: '앞으로 부각되는 선택은 사람과 자원을 움직이는 역할을 맡을지입니다',
  authority: '앞으로 부각되는 선택은 판단권과 책임이 큰 자리를 맡을지입니다',
  resource: '앞으로 부각되는 선택은 쌓은 지식과 경험을 자격·전문성으로 만들지입니다',
}

const CAREER_TITLES = {
  self: '조직의 부속품보다 내 이름과 방식이 있는 일에서 강합니다',
  output: '만들고 말하고 보여 주는 일이 직업 강점입니다',
  wealth: '돈·사람·일을 굴리는 역할이 직업 강점입니다',
  authority: '책임과 결정권이 큰 자리에서 실력이 드러납니다',
  resource: '깊이 파고 정확히 판단하는 전문성이 직업 강점입니다',
}

function buildInterpretation(pillars, balance, gender, evidence = { branchRelations: [] }) {
  const dayStem = pillars.day.stem
  const dayElement = STEM_ELEMENT[dayStem]
  const sorted = Object.entries(balance).sort((a, b) => b[1] - a[1])
  const dominant = sorted[0][0]
  const missing = sorted.filter(([, count]) => count === 0).map(([key]) => key)
  const targets = Object.values(pillars).flatMap(pillar => [pillar.stem, BRANCH_MAIN_STEM[pillar.branch]])
  targets.splice(4, 1) // 일간 자신은 십신 분포에서 제외한다.
  const tenGodBalance = Object.fromEntries(['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'].map(name => [name, 0]))
  for (const target of targets) tenGodBalance[getTenGod(dayStem, target)] += 1
  const groupBalance = { self: 0, output: 0, wealth: 0, authority: 0, resource: 0 }
  for (const [name, count] of Object.entries(tenGodBalance)) groupBalance[tenGodGroup(name)] += count
  const groupOrder = Object.entries(groupBalance).sort((a, b) => b[1] - a[1])
  const primaryGroupKey = groupOrder[0][0]
  const secondaryGroupKey = groupOrder[1][0]
  const primaryGroup = TEN_GOD_GROUPS[primaryGroupKey]
  const secondaryGroup = TEN_GOD_GROUPS[secondaryGroupKey]
  const day = DAY_MASTER[dayStem]
  const dominantCopy = ELEMENT_COPY[dominant]
  const missingLabel = missing.length ? missing.map(key => `${ELEMENTS[key].ko}(${ELEMENTS[key].hanja})`).join('·') : '뚜렷하게 비어 있는 오행 없음'
  const careerRoles = [...new Set([...primaryGroup.roles, ...dominantCopy.work, ...secondaryGroup.roles])]
  const wealthCount = groupBalance.wealth
  const selfCount = groupBalance.self
  const authorityCount = groupBalance.authority
  const resourceCount = groupBalance.resource
  const outputCount = groupBalance.output
  const spouseGroupKey = gender === 'male' ? 'wealth' : 'authority'
  const spouseCount = groupBalance[spouseGroupKey]
  const spouseGroup = TEN_GOD_GROUPS[spouseGroupKey]
  const hasFriction = evidence.branchRelations.some(item => ['육충', '형', '삼형', '자형', '육해', '육파'].includes(item.type))
  const hasConnection = evidence.branchRelations.some(item => ['육합', '삼합', '방합'].includes(item.type))
  const hasBranchSignal = hasFriction || hasConnection
  const relationHistory = hasFriction
    ? '가까운 사람과 일할수록 처음에는 맞춰 주다가 한계를 넘으면 단호하게 선을 긋는 경향이 분명합니다.'
    : hasConnection
      ? '혼자 밀어붙이기보다 사람과 힘을 합칠 때 더 큰 결과를 만드는 경향이 분명합니다.'
      : '뚜렷한 합·충 신호가 없어 관계 방식은 이 명식만으로 단정하지 않습니다.'
  const relationSignalPoint = hasFriction
    ? '관계에서 강한 패턴: 생활 방식과 책임 기준의 충돌'
    : hasConnection
      ? '관계에서 강한 패턴: 역할을 나누고 협력하는 흐름'
      : '지지 관계 신호: 합·충이 뚜렷하지 않음'
  const wealthTitle = wealthCount >= 2
    ? '돈이 되는 기회를 알아보는 감각이 강한 사주입니다'
    : wealthCount === 1
      ? '한 번의 큰돈보다 실력으로 꾸준히 쌓는 재물운입니다'
      : '돈복이 없는 것이 아니라, 돈보다 의미와 사람을 먼저 잡는 사주입니다'
  const spouseTitle = spouseCount >= 2
    ? gender === 'female'
      ? '배우자 인연이 강하게 부각되고, 관계의 책임이 핵심이 됩니다'
      : '인연이 삶의 방향에 큰 영향을 주고, 생활 기준이 관계의 핵심이 됩니다'
    : spouseCount === 1
      ? '인연은 삶의 한 축이지만 내 생활 전체를 좌우하지는 않습니다'
      : '배우자 별보다 내 기준과 생활이 먼저 부각됩니다'

  const readings = {
    overall: {
      title: DAY_DESTINY[dayStem],
      body: `당신의 중심에는 ${day[1]}이 있습니다. ${GROUP_PAST[primaryGroupKey]} ${relationHistory} ${GROUP_FUTURE[primaryGroupKey]}. 이 사주는 남에게 끌려갈 때보다 스스로 기준을 세우고 결과를 책임질 때 강점이 가장 선명하게 드러납니다.`,
      points: [`타고난 중심: ${day[1]}`, `강하게 나타나는 패턴: ${primaryGroup.strength}`, `함께 살릴 강점: ${secondaryGroup.strength}`],
    },
    personality: {
      title: hasFriction ? '겉으로는 버티지만, 속에서는 이미 결론을 내리고 선을 긋습니다' : `${primaryGroup.label}, ${dominantCopy.strength}이 성향의 중심입니다`,
      body: hasFriction
        ? `당신은 ${day[1]}을 타고났고 ${dominantCopy.strength}이 강합니다. 사람들 앞에서는 웬만한 일을 참고 넘기지만, 같은 문제가 반복되면 미련 없이 태도를 바꿉니다. 남이 정한 답을 그대로 따르기보다 직접 확인해야 움직이고, 납득되지 않는 지시에는 겉으로 따르더라도 속으로 오래 저항하는 구조입니다.`
        : hasConnection
          ? `당신은 ${day[1]}을 타고났고 ${dominantCopy.strength}이 강합니다. 혼자 결론을 밀어붙이기보다 역할이 맞는 사람과 힘을 합칠 때 ${primaryGroup.strength}이 더 분명하게 드러납니다.`
          : `당신은 ${day[1]}을 타고났고 ${dominantCopy.strength}이 강합니다. 뚜렷한 합·충 신호보다 ${primaryGroup.label}이 성향을 설명하는 핵심 근거입니다. 남이 정한 답을 그대로 따르기보다 직접 확인한 뒤 움직이는 편입니다.`,
      points: [`겉으로 보이는 모습: ${dominantCopy.strength}`, `속마음의 기준: ${day[1]}`, relationSignalPoint],
    },
    career: {
      title: CAREER_TITLES[primaryGroupKey],
      body: `${GROUP_PAST[primaryGroupKey]} 직업에서는 ${primaryGroup.strength}을 맡을 때 존재감이 커집니다. ${careerRoles.slice(0, 4).join('·')}처럼 결과와 책임 범위가 분명한 분야에서 강합니다. 단순 보조 역할에 오래 머물수록 답답함이 커지므로, 직접 결정하거나 판을 바꾸는 역할이 더 맞습니다.`,
      points: [`돈이 되는 역할: ${careerRoles.slice(0, 3).join(' · ')}`, `두 번째 강점: ${secondaryGroup.strength}`, `직업 운의 결론: ${GROUP_FUTURE[primaryGroupKey]}`],
    },
    wealth: {
      title: wealthTitle,
      body: `${wealthCount >= 2 ? '돈이 되는 기회와 사람을 알아보는 감각이 빠릅니다. 한 가지 수입만 바라보기보다 여러 일과 가능성을 함께 굴리는 재물 구조입니다. 문제는 버는 능력만큼 벌이는 일과 지출도 커진다는 점입니다. 이 사주의 재물 핵심은 수입의 크기보다 남길 몫을 먼저 정하는 것입니다.' : wealthCount === 1 ? '재물운은 한 번에 터지는 모양보다 실력과 경력을 돈으로 바꾸는 방식에 맞습니다. 한 분야에서 신뢰를 쌓아 단가와 선택권을 높이는 전략이 잘 맞습니다. 남의 제안에 흔들려 자주 방향을 바꾸기보다 내 이름으로 반복해서 팔 수 있는 능력을 만드는 것이 재물 핵심입니다.' : '돈보다 의미와 사람을 먼저 두는 재물 구조입니다. 돈을 못 버는 사람이 아니라, 내 실력에 값을 매기고 요구하는 순간이 늦습니다. 잘해 주는 것과 공짜로 해 주는 일을 분리하고 실력의 가격을 직접 정하는 것이 재물 핵심입니다.'} ${FINANCIAL_SAFETY}`,
      points: [`재성의 힘: ${wealthCount}점`, wealthCount >= 2 ? '강하게 나타나는 패턴: 기회와 함께 지출·책임도 커짐' : '강하게 나타나는 패턴: 실력에 비해 값을 늦게 매김', wealthCount ? '재물의 핵심: 버는 힘과 남기는 구조를 함께 갖추기' : '재물의 핵심: 실력의 가격을 직접 정하기'],
    },
    spouse: {
      title: spouseTitle,
      body: spouseCount >= 2 ? `배우자 별이 강해 연애와 결혼의 선택이 삶의 방향에 큰 영향을 주기 쉽습니다. 관계에서는 감정뿐 아니라 일, 돈, 사는 곳을 함께 판단하는 경향이 강합니다. ${hasFriction ? '생활 방식과 책임 기준의 차이가 관계의 핵심 변수입니다.' : hasConnection ? '서로의 역할을 나누고 협력하는 방식이 관계의 핵심 변수입니다.' : '지지의 합·충만으로 관계 방식을 단정하기 어려우므로 실제 약속과 생활 기준을 확인해야 합니다.'} 강한 끌림보다 약속과 생활 기준이 맞는지가 더 중요합니다.` : spouseCount === 1 ? `배우자 별이 한 축을 이루지만 다른 삶의 선택보다 압도적으로 강하지는 않습니다. 관계를 정할 때 감정과 생활 기준을 함께 판단하는 경향이 있습니다. ${hasFriction ? '생활 방식과 책임 기준의 차이를 초기에 확인해야 합니다.' : hasConnection ? '역할을 나누고 협력하는 방식이 관계를 안정시키기 쉽습니다.' : '지지의 합·충이 뚜렷하지 않아 실제 대화와 약속이 관계 판단의 기준입니다.'}` : `배우자 별이 약하게 드러나 연애·결혼보다 내 생활 기준과 다른 선택이 먼저 부각됩니다. 관계를 서두르기보다 실제 약속과 생활 조건이 맞는지 판단하는 것이 중요합니다.`,
      points: [`배우자 별의 힘: ${spouseCount}점`, relationSignalPoint, spouseGroup ? `인연에서 중요한 힘: ${spouseGroup.strength}` : '인연에서 중요한 힘: 내 생활과 기준의 안정'],
    },
    family: {
      title: resourceCount >= selfCount ? '가족의 기대를 내 책임처럼 받아들이는 사람입니다' : '가족에게 기대기보다 내가 해결하는 사람입니다',
      body: `${resourceCount >= selfCount ? '가족의 말과 기대를 내 책임처럼 받아들이는 사주입니다. 인정받기 위해 설명하고 증명하려는 힘이 강하고, 가족 사이의 기준을 정리하는 역할까지 떠안을 수 있습니다.' : '힘든 일이 생겨도 가족에게 먼저 기대기보다 혼자 해결하려는 사주입니다. 도움을 받아도 빚처럼 느끼기 쉬워 실제 형편보다 더 강한 사람으로 보입니다.'} 이 관계의 핵심 과제는 가족의 문제와 내 인생의 책임을 분리하는 것입니다.`,
      points: [`가족의 영향: 인성 ${resourceCount}점`, resourceCount >= selfCount ? '강하게 나타나는 패턴: 기대를 먼저 의식함' : '강하게 나타나는 패턴: 혼자 해결하려 함', '관계의 핵심: 가족의 몫과 내 몫을 분리하기'],
    },
    children: {
      title: outputCount >= 2 ? '사람을 키우고 결과를 끌어내는 힘이 강합니다' : outputCount === 1 ? '가르치고 설명할 때 숨은 실력이 드러납니다' : '말보다 책임지는 모습으로 사람을 키웁니다',
      body: `${outputCount ? '자녀·학생·후배에게 내가 아는 것을 설명하고 성장시키는 역할에 강합니다. 상대가 막히는 지점을 빨리 알아보고 결과가 나올 때까지 붙잡아 주는 힘이 있습니다.' : '말로 세세하게 가르치기보다 내가 먼저 책임지는 모습을 보여 주는 사람입니다. 상대도 같은 기준으로 따라오길 바라기 때문에 표현이 부족하면 무심하다는 오해를 받을 수 있습니다.'} 내 기대를 강요하지만 않으면 다른 사람의 성장을 돕는 힘이 내 장점으로 남습니다.`,
      points: [`표현과 자녀 별의 힘: ${outputCount}점`, outputCount ? '타고난 역할: 설명하고 결과를 만들게 함' : '타고난 역할: 말보다 행동과 책임으로 보여 줌', '운의 결론: 사람을 가르치고 이끄는 강점이 오래 드러남'],
    },
    study: {
      title: resourceCount >= 2 ? '깊이 파고 자격과 전문성으로 남기는 공부운입니다' : resourceCount === 1 ? '공부는 오래 붙잡기보다 써먹을 때 실력이 됩니다' : '책보다 현장에서 부딪치며 배우는 사람입니다',
      body: `${resourceCount >= 2 ? '남들이 대충 넘기는 부분을 끝까지 확인하는 힘이 있습니다. 시험과 자격, 연구처럼 기준이 분명한 공부에서 강하고 배운 내용을 오래 붙잡는 타입입니다.' : resourceCount === 1 ? '읽기만 할 때보다 설명하고 적용할 때 이해가 빠릅니다. 짧게 배운 뒤 바로 써먹는 방식과 필요가 분명한 공부가 잘 맞습니다.' : '처음부터 이론을 오래 붙잡으면 답답해집니다. 현장에서 부딪친 문제를 해결하려고 지식을 찾고, 경험 뒤에 이론을 붙이는 방식이 잘 맞습니다.'} 학력 자체보다 배운 것을 실제 결과로 바꾸는 힘이 공부의 핵심입니다.`,
      points: [`인성의 힘: ${resourceCount}점`, resourceCount >= 2 ? '강한 공부: 시험·자격·연구·전문 과정' : '강한 공부: 실습·프로젝트·현장 적용', '공부의 핵심: 배운 것을 실제 결과로 바꾸기'],
    },
    relationship: {
      title: hasBranchSignal
        ? selfCount >= authorityCount ? '관계에서도 내 기준과 결정권을 중요하게 여깁니다' : '관계에서 기준과 책임을 맡는 힘이 강합니다'
        : '지지에 뚜렷한 관계 신호가 없어 특정 관계 패턴을 단정하지 않습니다',
      body: hasBranchSignal
        ? `${selfCount >= authorityCount ? '자기 힘이 책임 힘보다 강해 관계에서도 내 속도와 기준을 먼저 확인하는 경향이 있습니다.' : '책임 힘이 자기 힘보다 강해 관계에서 약속과 역할을 먼저 확인하는 경향이 있습니다.'} ${relationHistory} 실제 관계는 서로의 경계와 약속을 함께 확인해야 합니다.`
        : `자기 힘 ${selfCount}점, 책임 힘 ${authorityCount}점이지만 이 비중만으로 실제 관계 행동을 확정할 수 없습니다. 관계에서는 실제 대화와 약속, 서로의 경계를 기준으로 판단해야 합니다.`,
      points: [`자기 힘 ${selfCount}점 · 책임 힘 ${authorityCount}점`, relationSignalPoint, hasBranchSignal ? '관계 판단 기준: 실제 경계와 약속을 함께 확인하기' : '관계 판단 기준: 실제 대화와 약속으로 확인하기'],
    },
    wellbeing: {
      title: resourceCount > outputCount ? '머리로 버티는 힘이 강해서, 몸이 지친 뒤에야 멈춥니다' : '움직일 때는 끝을 보지만, 쉬는 시점을 자주 놓칩니다',
      body: `${resourceCount > outputCount ? '생각과 준비로 불안을 버티는 사람입니다. 일이 꼬이면 정보를 더 찾고 혼자 정리하려 하지만, 실제 한계는 머리보다 몸에서 먼저 나타납니다.' : '해야 할 일이 보이면 몸 상태보다 결과를 먼저 챙깁니다. 집중할 때는 강하지만 끝난 뒤 한꺼번에 기운이 빠지는 패턴이 반복됩니다.'} 이 사주의 약점은 약해서 무너지는 것이 아니라 오래 버틴 뒤 갑자기 멈춘다는 점입니다. 몸의 증상은 사주로 단정하지 말고 실제 검진과 진료로 확인해야 합니다.`,
      points: [resourceCount > outputCount ? '소진 패턴: 생각이 길어지고 몸이 늦게 멈춤' : '소진 패턴: 끝을 본 뒤 기운이 한꺼번에 빠짐', `회복에 필요한 힘: ${missingLabel}`, '건강 운의 원칙: 증상은 실제 검진과 진료로 확인함'],
    },
  }

  return {
    dayMaster: { stem: dayStem, image: day[0], summary: day[1], element: dayElement },
    dominant: { key: dominant, ...dominantCopy },
    missing: missing.map(key => ({ key, ...ELEMENT_COPY[key] })),
    tenGodBalance, groupBalance, careerRoles, readings,
    note: '일간·오행·십신·천간과 지지의 관계·십이운성으로 핵심 흐름을 판정했습니다. 지장간 전체·강약·격국·용신까지 종합한 전문 감정은 아니며, 제목은 흐름을 단정형으로 요약한 것이지 실제 사건의 확정 예언은 아닙니다.',
  }
}

const TWELVE_STAGES = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양']
const TWELVE_STAGE_MEANINGS = {
  장생: '새로운 흐름이 시작되고 성장의 기반을 만드는 단계',
  목욕: '경험과 변화가 늘어 경계를 다시 익히는 단계',
  관대: '사회적 역할과 형식을 갖추며 밖으로 드러나는 단계',
  건록: '자기 기준으로 서고 실행력을 안정시키는 단계',
  제왕: '활동성과 추진력이 정점에 이르러 조절이 필요한 단계',
  쇠: '확장보다 조정과 역할 분담으로 힘을 배분하는 단계',
  병: '속도를 낮추고 취약한 부분을 점검·정비하는 단계',
  사: '하나의 흐름을 마무리하고 다음 방향을 준비하는 단계',
  묘: '경험과 자원을 안으로 모아 보관·축적하는 단계',
  절: '기존 연결을 정리하고 새로운 전환을 설계하는 단계',
  태: '새 가능성을 구상하고 아직 보이지 않는 기반을 준비하는 단계',
  양: '가능성을 보호하고 시간을 들여 길러 내는 단계',
}
const TWELVE_STAGE_OFFSETS = { 甲: 1, 丙: 10, 戊: 10, 庚: 7, 壬: 4, 乙: 6, 丁: 9, 己: 9, 辛: 0, 癸: 3 }

export function getTwelveStage(dayStem, branch) {
  const offset = TWELVE_STAGE_OFFSETS[dayStem]
  const branchIndex = BRANCHES.indexOf(branch)
  const stemIndex = STEMS.indexOf(dayStem)
  if (offset === undefined || branchIndex < 0) throw new Error('십이운성을 계산할 일간과 지지를 확인해 주세요.')
  return TWELVE_STAGES[mod(offset + (stemIndex % 2 === 0 ? branchIndex : -branchIndex), 12)]
}

const STEM_COMBINES = [
  { members: ['甲', '己'], result: '토' }, { members: ['乙', '庚'], result: '금' },
  { members: ['丙', '辛'], result: '수' }, { members: ['丁', '壬'], result: '목' },
  { members: ['戊', '癸'], result: '화' },
]
const BRANCH_PAIR_RULES = [
  { type: '육합', pairs: [['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未']] },
  { type: '육충', pairs: [['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']] },
  { type: '육해', pairs: [['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']] },
  { type: '육파', pairs: [['子', '酉'], ['丑', '辰'], ['寅', '亥'], ['卯', '午'], ['巳', '申'], ['未', '戌']] },
  { type: '형', pairs: [['寅', '巳'], ['巳', '申'], ['申', '寅'], ['丑', '戌'], ['戌', '未'], ['未', '丑'], ['子', '卯']] },
]
const BRANCH_GROUP_RULES = [
  { type: '삼합', members: ['申', '子', '辰'], result: '수' },
  { type: '삼합', members: ['亥', '卯', '未'], result: '목' },
  { type: '삼합', members: ['寅', '午', '戌'], result: '화' },
  { type: '삼합', members: ['巳', '酉', '丑'], result: '금' },
  { type: '방합', members: ['寅', '卯', '辰'], result: '목' },
  { type: '방합', members: ['巳', '午', '未'], result: '화' },
  { type: '방합', members: ['申', '酉', '戌'], result: '금' },
  { type: '방합', members: ['亥', '子', '丑'], result: '수' },
  { type: '삼형', members: ['寅', '巳', '申'] },
  { type: '삼형', members: ['丑', '戌', '未'] },
]
const SELF_PUNISHMENT = new Set(['辰', '午', '酉', '亥'])

function isPair(a, b, pair) {
  return a !== b && ((a === pair[0] && b === pair[1]) || (a === pair[1] && b === pair[0]))
}

export function analyzeStemSet(entries) {
  const relations = []
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const rule = STEM_COMBINES.find(item => isPair(entries[i].value, entries[j].value, item.members))
      if (rule) relations.push({
        type: '천간합', members: rule.members, labels: [entries[i].label, entries[j].label],
        result: rule.result, transformed: false,
      })
    }
  }
  return relations
}

export function analyzeBranchSet(entries) {
  const relations = []
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = entries[i]
      const b = entries[j]
      for (const rule of BRANCH_PAIR_RULES) {
        const pair = rule.pairs.find(candidate => isPair(a.value, b.value, candidate))
        if (pair) relations.push({ type: rule.type, members: pair, labels: [a.label, b.label] })
      }
      if (a.value === b.value && SELF_PUNISHMENT.has(a.value)) {
        relations.push({ type: '자형', members: [a.value, b.value], labels: [a.label, b.label] })
      }
    }
  }
  for (const rule of BRANCH_GROUP_RULES) {
    if (rule.members.every(member => entries.some(entry => entry.value === member))) {
      relations.push({
        type: rule.type, members: rule.members,
        labels: rule.members.map(member => entries.find(entry => entry.value === member).label),
        ...(rule.result ? { result: rule.result, transformed: false } : {}),
      })
    }
  }
  return relations
}

function relationSentence(relations, branch) {
  if (!relations.length) return `${branch}와 내 사주의 글자 사이에는 바로 맞물리는 관계가 없습니다`
  return relations.map(item => `${item.members.join('')} ${item.type}${item.result ? `(${item.result} 기운 가능성)` : ''}`).join(', ')
}

function fortuneSignals(pillars, ganZhi, gender, contextLabel = '운', extraGanZhi = []) {
  const [stem, branch] = [...ganZhi]
  const dayStem = pillars.day.stem
  const stemGod = getTenGod(dayStem, stem)
  const branchGod = getTenGod(dayStem, BRANCH_MAIN_STEM[branch])
  const mainGroupKey = tenGodGroup(stemGod)
  const branchGroupKey = tenGodGroup(branchGod)
  const spouseGroupKey = gender === 'male' ? 'wealth' : 'authority'
  const pillarLabels = { year: '내 사주 첫째 기둥', month: '내 사주 둘째 기둥', day: '내 사주 셋째 기둥', time: '내 사주 넷째 기둥' }
  const natalStems = Object.entries(pillars).map(([key, pillar]) => ({ label: `${pillarLabels[key]} 천간`, value: pillar.stem }))
  const natalBranches = Object.entries(pillars).map(([key, pillar]) => ({ label: `${pillarLabels[key]} 지지`, value: pillar.branch }))
  const extraStems = extraGanZhi.map(item => ({ label: `${item.label} 천간`, value: [...item.ganZhi][0] }))
  const extraBranches = extraGanZhi.map(item => ({ label: `${item.label} 지지`, value: [...item.ganZhi][1] }))
  const stemLabel = `${contextLabel} 천간`
  const branchLabel = `${contextLabel} 지지`
  const stemRelations = analyzeStemSet([...natalStems, ...extraStems, { label: stemLabel, value: stem }])
    .filter(item => item.labels.includes(stemLabel))
  const branchRelations = analyzeBranchSet([...natalBranches, ...extraBranches, { label: branchLabel, value: branch }])
    .filter(item => item.labels.includes(branchLabel))
  const twelveStage = getTwelveStage(dayStem, branch)
  return {
    stem, branch, stemGod, branchGod, mainGroupKey, branchGroupKey, spouseGroupKey,
    mainGroup: TEN_GOD_GROUPS[mainGroupKey], branchGroup: TEN_GOD_GROUPS[branchGroupKey],
    twelveStage, twelveStageMeaning: TWELVE_STAGE_MEANINGS[twelveStage],
    stemRelations, branchRelations,
    relation: relationSentence([...stemRelations, ...branchRelations], branch),
    spouseActive: mainGroupKey === spouseGroupKey || branchGroupKey === spouseGroupKey,
  }
}

function relationGuidance(signal) {
  const types = new Set([...signal.stemRelations, ...signal.branchRelations].map(item => item.type))
  const guidance = []
  if (types.has('천간합')) guidance.push('천간합은 역할이나 의제가 서로 얽혀 조율 지점이 생기는 신호입니다.')
  if (['육합', '삼합', '방합'].some(type => types.has(type))) guidance.push('합 계열은 연결과 결집 가능성을 보이지만 합화나 좋은 결과를 자동으로 뜻하지 않습니다.')
  if (types.has('육충')) guidance.push('충은 기존 배치가 움직이거나 맞서는 지점이므로 변경 범위와 대응 순서를 확인해야 합니다.')
  if (['형', '삼형', '자형'].some(type => types.has(type))) guidance.push('형 계열은 같은 문제를 반복하거나 기준이 압박으로 작동하는 양상을 점검하게 합니다.')
  if (types.has('육해')) guidance.push('해는 겉으로 드러난 충돌보다 기대와 실제가 어긋남으로써 생기는 불편을 살피게 합니다.')
  if (types.has('육파')) guidance.push('파는 이미 합의한 방식이나 구조에 작은 균열이 생겨 다시 조정할 필요를 보여 줍니다.')
  return guidance.length ? guidance.join(' ') : '직접 판정된 관계가 없을 때는 십신과 십이운성의 흐름을 중심으로 실제 상황을 점검합니다.'
}

const CYCLE_TITLES = {
  self: startYear => `${startYear}년부터 10년, 남 밑에 있기보다 내 판을 키우는 운입니다`,
  output: startYear => `${startYear}년부터 10년, 숨겨 둔 실력을 밖으로 꺼내 이름을 알리는 운입니다`,
  wealth: startYear => `${startYear}년부터 10년, 재물과 사업 선택이 중심이 되는 운입니다`,
  authority: startYear => `${startYear}년부터 10년, 책임과 지위 문제가 중심이 되는 운입니다`,
  resource: startYear => `${startYear}년부터 10년, 전문성과 자격이 중심이 되는 운입니다`,
}

const ANNUAL_TITLES = {
  self: year => `${year}년, 내가 결정하고 앞에 서는 운이 강합니다`,
  output: year => `${year}년, 말·기획·콘텐츠를 세상에 내놓는 해입니다`,
  wealth: year => `${year}년, 재물과 계약 조건을 점검하는 해입니다`,
  authority: year => `${year}년, 책임과 평가 문제가 부각되는 해입니다`,
  resource: year => `${year}년, 배움·자격·문서가 중심이 되는 해입니다`,
}

const PERIOD_ACTIONS = {
  self: '내가 결정권을 쥐고 독립적으로 움직이는 운이 강합니다',
  output: '올해는 준비만 하던 것을 밖으로 내놓는 선택이 중심이 됩니다',
  wealth: '재물·계약·수입 구조를 다시 정하는 선택이 중심이 됩니다',
  authority: '실력 평가와 책임 범위를 다시 정하는 선택이 중심이 됩니다',
  resource: '공부·자격·문서·전문성을 어떻게 활용할지가 중심이 됩니다',
}

const CYCLE_ACTIONS = {
  self: '내가 결정권을 쥐고 독립적으로 움직이는 흐름이 강해집니다',
  output: '준비해 온 실력과 결과물을 세상에 내놓고 이름을 알리는 흐름이 강해집니다',
  wealth: '제안·계약·수입 조건을 검토하고 선택하는 흐름이 강해집니다',
  authority: '실력 평가와 책임 범위, 직함의 조건을 검토하고 선택하는 흐름이 강해집니다',
  resource: '공부·자격·문서·전문성이 다음 기회를 연결하는 흐름이 강해집니다',
}

const STAGE_FORECASTS = {
  장생: '새로운 일과 관계를 시작하고 앞으로 키울 기반을 만드는 흐름입니다.',
  목욕: '사람과 환경의 변화가 커져 이전 방식을 다시 고치는 흐름입니다.',
  관대: '사회적 역할이 커지고 이름과 결과가 밖으로 드러나는 흐름입니다.',
  건록: '남의 도움보다 내 실력과 결정으로 자리를 굳히는 흐름입니다.',
  제왕: '추진력과 성과 운이 강해지지만 경쟁과 과로도 함께 커지는 흐름입니다.',
  쇠: '무작정 넓히기보다 남길 일과 정리할 일을 가르는 흐름입니다.',
  병: '속도를 낮추고 일과 생활의 약한 부분을 다시 고치는 흐름입니다.',
  사: '오래 끌어 온 일을 마무리하고 다음 방향으로 넘어가는 흐름입니다.',
  묘: '밖으로 벌이기보다 돈·경험·사람을 내 것으로 쌓는 흐름입니다.',
  절: '익숙한 관계나 일의 방식을 정리하고 새로운 판으로 전환하는 흐름입니다.',
  태: '아직 보이지 않던 계획을 구체화하고 새 출발을 준비하는 흐름입니다.',
  양: '당장 크게 터뜨리기보다 가능성 있는 일과 관계를 오래 키우는 흐름입니다.',
}

function periodRelationForecast(signal) {
  const relationTypes = new Set([...signal.stemRelations, ...signal.branchRelations].map(item => item.type))
  if (['육충', '형', '삼형', '자형', '육해', '육파'].some(type => relationTypes.has(type))) {
    return '기존 관계·직장·생활 방식 가운데 맞지 않는 부분을 재편하는 압력이 강해집니다.'
  }
  if (['천간합', '육합', '삼합', '방합'].some(type => relationTypes.has(type))) {
    return '사람과 조직을 연결해 협업할지 판단하는 선택이 부각됩니다.'
  }
  return '외부 사건보다 내가 내리는 선택이 다음 방향을 결정하는 시기입니다.'
}

function luckAreas(signal, periodLabel) {
  const relationTypes = new Set([...signal.stemRelations, ...signal.branchRelations].map(item => item.type))
  const hasFriction = ['육충', '형', '삼형', '자형', '육해', '육파'].some(type => relationTypes.has(type))
  const hasConnection = ['천간합', '육합', '삼합', '방합'].some(type => relationTypes.has(type))
  const careerText = {
    self: `${periodLabel}에는 내 방식대로 결정하고 책임지는 역할이 부각됩니다. 남의 보조로 남을지, 내 이름을 걸고 독립된 영역을 맡을지가 핵심 선택입니다.`,
    output: `${periodLabel}에는 내 결과물을 평가받는 장면이 부각되고 말·글·기획·콘텐츠를 밖으로 내놓는 선택이 중심이 됩니다. 감춰 둔 실력보다 공개한 결과가 직업 선택에 더 큰 영향을 줍니다.`,
    wealth: `${periodLabel}에는 사람·예산·일정을 움직여 성과를 만드는 역할이 부각됩니다. 매출·계약·운영처럼 숫자로 결과를 판단하는 자리가 핵심 선택지입니다.`,
    authority: `${periodLabel}에는 책임 있는 자리와 평가 문제가 부각됩니다. 책임 범위와 직함, 결정권을 어디까지 맡을지가 핵심 선택입니다.`,
    resource: `${periodLabel}에는 오래 쌓은 지식과 경험을 자격·문서·전문 직무로 바꾸는 선택이 부각됩니다. 깊이 아는 한 분야가 직업 방향을 정하는 기준입니다.`,
  }[signal.mainGroupKey]
  const spouseText = signal.spouseActive
    ? `${periodLabel}에는 인연과 배우자 문제가 삶의 앞줄로 들어오는 운입니다. 새 관계나 기존 관계를 공식화할지, 유지할지, 정리할지를 판단하는 문제가 부각됩니다.`
    : `${periodLabel}에는 배우자 별이 중심 신호가 아닙니다. 관계 사건을 단정하기보다 실제 대화와 생활 조건을 기준으로 판단해야 합니다.`
  return {
    career: careerText,
    wealth: signal.mainGroupKey === 'wealth' || signal.branchGroupKey === 'wealth'
      ? `${periodLabel}에는 계약·거래·부업·성과급처럼 돈과 관련된 선택이 부각됩니다. 예상 수입뿐 아니라 함께 늘어날 일과 지출을 따져 남길 금액을 먼저 정해야 합니다. ${FINANCIAL_SAFETY}`
      : `${periodLabel}에는 당장의 큰돈보다 경력과 결과물을 만드는 선택이 앞섭니다. 지금 만든 실력과 신뢰를 다음 수입의 단가에 어떻게 반영할지가 핵심입니다. ${FINANCIAL_SAFETY}`,
    spouse: spouseText,
    relationship: hasFriction
      ? `${periodLabel}에는 참아 온 관계의 문제를 밖으로 드러내고 정리하는 압력이 강합니다. 서로의 책임을 말로 확인하고 관계의 기준을 다시 정하는 일이 핵심입니다.`
      : hasConnection
        ? `${periodLabel}에는 사람과 조직을 연결해 협업할지 판단하는 선택이 부각됩니다. 역할과 책임을 어떻게 나눌지가 핵심입니다.`
        : `${periodLabel}에는 관계에서 뚜렷한 합·충 신호가 없습니다. 사람 문제보다 ${signal.mainGroup.strength}을 어떻게 쓸지가 핵심입니다.`,
    wellbeing: `${STAGE_FORECASTS[signal.twelveStage]} ${['건록', '제왕', '관대'].includes(signal.twelveStage) ? '기운이 강한 만큼 과로가 한꺼번에 찾아올 수 있습니다.' : '멈추라는 신호를 무시하면 회복이 길어집니다.'} 몸의 증상은 사주가 아니라 실제 검진과 진료로 확인해야 합니다.`,
  }
}

function buildCycleReading(pillars, ganZhi, startYear, endYear, gender) {
  const signal = fortuneSignals(pillars, ganZhi, gender, '대운')
  const periodLabel = `${startYear}~${endYear}년 ${ganZhi} 대운`
  return {
    title: CYCLE_TITLES[signal.mainGroupKey](startYear),
    body: `${startYear}년부터 ${endYear}년까지 ${CYCLE_ACTIONS[signal.mainGroupKey]}. ${STAGE_FORECASTS[signal.twelveStage]} ${periodRelationForecast(signal)} 이 10년의 핵심은 이전과 같은 역할에 머물지 않고 ${signal.mainGroup.strength}을 내 이름으로 증명하는 것입니다.`,
    signals: [`천간 ${signal.stem} · ${signal.stemGod}`, `지지 ${signal.branch} · ${signal.branchGod}`, `십이운성 · ${signal.twelveStage}`, signal.relation],
    evidence: { twelveStage: signal.twelveStage, twelveStageMeaning: signal.twelveStageMeaning, stemRelations: signal.stemRelations, branchRelations: signal.branchRelations },
    areas: luckAreas(signal, periodLabel),
  }
}

function buildAnnualReading(pillars, cycleGanZhi, year, age, ganZhi, gender) {
  const signal = fortuneSignals(pillars, ganZhi, gender, '세운', [{ label: '대운', ganZhi: cycleGanZhi }])
  const cycleSignal = fortuneSignals(pillars, cycleGanZhi, gender, '대운')
  const cycleLink = signal.mainGroupKey === cycleSignal.mainGroupKey
    ? `10년의 큰 흐름과 올해 흐름이 겹쳐 ${signal.mainGroup.strength}이 더 선명하게 부각됩니다.`
    : `10년 동안 이어지는 ${cycleSignal.mainGroup.strength} 위에서 올해는 ${signal.mainGroup.strength} 쪽으로 방향이 움직입니다.`
  const periodLabel = `${year}년 ${ganZhi} 세운`
  return {
    title: ANNUAL_TITLES[signal.mainGroupKey](year),
    summary: `${PERIOD_ACTIONS[signal.mainGroupKey]}. ${STAGE_FORECASTS[signal.twelveStage]} ${cycleLink} ${periodRelationForecast(signal)}`,
    signals: [`나이 ${age}세`, `세운 ${ganZhi}`, `대운 ${cycleGanZhi}`, `십이운성 ${signal.twelveStage}`, `${signal.stemGod}·${signal.branchGod}`],
    evidence: { twelveStage: signal.twelveStage, twelveStageMeaning: signal.twelveStageMeaning, stemRelations: signal.stemRelations, branchRelations: signal.branchRelations },
    areas: luckAreas(signal, periodLabel),
  }
}

function getKoreanOffsetLabel(year, month, day, hour, minute) {
  // IANA Asia/Seoul의 역사적 시차를 브라우저/Node Intl 데이터로 확인한다.
  const targetWall = Date.UTC(year, month - 1, day, hour, minute)
  let utcGuess = targetWall - 9 * 60 * 60 * 1000
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'longOffset',
  })
  for (let i = 0; i < 3; i += 1) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(utcGuess)).map(p => [p.type, p.value]))
    const renderedWall = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute)
    utcGuess += targetWall - renderedWall
  }
  const zone = formatter.formatToParts(new Date(utcGuess)).find(p => p.type === 'timeZoneName')?.value || 'GMT+09:00'
  return { zone, utcIso: new Date(utcGuess).toISOString() }
}

export function calculateSaju(input) {
  const { calendar = 'solar', gender = 'female', isLeapMonth = false } = input
  let { year, month, day, hour = 12, minute = 0 } = input
  assertDateParts(year, month, day, hour, minute)
  const entered = { year, month, day, hour, minute, calendar, isLeapMonth }
  if (calendar === 'lunar') ({ year, month, day } = convertLunarToSolar(year, month, day, isLeapMonth))
  const solarDate = { year, month, day }
  const corrected = trueSolarTime(year, month, day, hour, minute)
  const solar = Solar.fromYmdHms(corrected.year, corrected.month, corrected.day, corrected.hour, corrected.minute, 0)
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()
  const libraryDay = pillarData(eightChar, 'Day', '일주')
  const libraryTime = pillarData(eightChar, 'Time', '시주')
  const directDay = directDayGanZhi(corrected.year, corrected.month, corrected.day)
  const directTime = directTimeGanZhi([...directDay][0], corrected.hour)
  const pillars = {
    year: pillarData(eightChar, 'Year', '년주'), month: pillarData(eightChar, 'Month', '월주'),
    day: directPillarData(directDay, '일주', [...directDay][0], libraryDay),
    time: directPillarData(directTime, '시주', [...directDay][0], libraryTime),
  }
  for (const pillar of Object.values(pillars)) pillar.twelveStage = getTwelveStage(pillars.day.stem, pillar.branch)
  const seasonalHarmony = getSeasonalHarmony(pillars.day.stem, pillars.month.branch, pillars)
  const pillarLabels = { year: '년주', month: '월주', day: '일주', time: '시주' }
  const evidence = {
    stemRelations: analyzeStemSet(Object.entries(pillars).map(([key, pillar]) => ({ label: `${pillarLabels[key]} 천간`, value: pillar.stem }))),
    branchRelations: analyzeBranchSet(Object.entries(pillars).map(([key, pillar]) => ({ label: `${pillarLabels[key]} 지지`, value: pillar.branch }))),
  }
  const balance = getElementBalance(Object.values(pillars).map(p => p.ganZhi))
  const balanceStrategy = getBalanceStrategy(pillars, seasonalHarmony)
  const yun = eightChar.getYun(gender === 'male' ? 1 : 0)
  const luckCycles = yun.getDaYun(9).slice(1).map(item => {
    const ganZhi = item.getGanZhi()
    const startYear = item.getStartYear()
    const endYear = item.getEndYear()
    const annualYears = item.getLiuNian(10).map(annual => {
      const annualGanZhi = annual.getGanZhi()
      const annualYear = annual.getYear()
      const age = annual.getAge()
      return {
        year: annualYear, age, ganZhi: annualGanZhi,
        reading: buildAnnualReading(pillars, ganZhi, annualYear, age, annualGanZhi, gender),
      }
    })
    return {
      ganZhi, startYear, endYear, startAge: item.getStartAge(), endAge: item.getEndAge(),
      reading: buildCycleReading(pillars, ganZhi, startYear, endYear, gender), annualYears,
    }
  })
  return {
    entered, solarDate, corrected, timeZone: getKoreanOffsetLabel(year, month, day, hour, minute),
    lunarText: lunar.toString(), pillars, evidence, balance, seasonalHarmony, balanceStrategy, luckCycles,
    interpretation: buildInterpretation(pillars, balance, gender, evidence),
  }
}
