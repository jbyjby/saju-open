import { expect, test } from '@playwright/test'
import fs from 'node:fs/promises'

async function jpegSize(path) {
  const buffer = await fs.readFile(path)
  for (let offset = 2; offset < buffer.length - 9;) {
    if (buffer[offset] !== 0xff) { offset += 1; continue }
    const marker = buffer[offset + 1]
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return [buffer.readUInt16BE(offset + 7), buffer.readUInt16BE(offset + 5)]
    }
    if (marker === 0xd8 || marker === 0xd9) { offset += 2; continue }
    offset += 2 + buffer.readUInt16BE(offset + 2)
  }
  throw new Error('JPEG dimensions not found')
}

test('홈 화면은 동물과 포즈가 달라지는 귀여운 배경화면 3종을 합성한다', async ({ page }) => {
  await page.goto('/')
  const canvases = page.locator('.intro-gallery canvas[data-home-wallpaper]')
  await expect(canvases).toHaveCount(3)
  await expect.poll(async () => canvases.evaluateAll((items) => items.every((canvas) => canvas.dataset.layerReady === 'true'))).toBe(true)
  const choices = await canvases.evaluateAll((items) => items.map((canvas) => `${canvas.dataset.homeAnimal}-${canvas.dataset.homePose}`))
  expect(new Set(choices).size).toBe(3)
  const animals = await canvases.evaluateAll((items) => items.map((canvas) => canvas.dataset.homeAnimal))
  expect(new Set(animals).size).toBe(3)
  const facings = await canvases.evaluateAll((items) => items.map((canvas) => canvas.dataset.homeFacing))
  expect(new Set(facings)).toEqual(new Set(['right', 'front', 'left']))
})

test('홈 카드 속 동물만 배경과 분리되어 조금씩 움직인다', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('[data-home-card]')
  const animals = page.locator('img[data-home-animal]')
  const motionLayers = page.locator('[data-home-animal-motion]')
  await expect(cards).toHaveCount(3)
  await expect(animals).toHaveCount(3)
  await expect(motionLayers).toHaveCount(3)
  await expect.poll(async () => animals.evaluateAll(items => items.every(image => image.complete && image.naturalWidth > 0))).toBe(true)
  expect(await motionLayers.evaluateAll(items => items.every(layer => getComputedStyle(layer).animationName !== 'none'))).toBe(true)

  const cardsBefore = await cards.evaluateAll(items => items.map(card => card.getBoundingClientRect().toJSON()))
  const motionSamples = []
  for (let index = 0; index < 9; index += 1) {
    motionSamples.push(await motionLayers.evaluateAll(items => items.map(layer => {
      const box = layer.getBoundingClientRect()
      return { left: box.left, top: box.top }
    })))
    await page.waitForTimeout(250)
  }
  const displacement = motionSamples[0].map((_, animalIndex) => {
    const left = motionSamples.map(sample => sample[animalIndex].left)
    const top = motionSamples.map(sample => sample[animalIndex].top)
    return (Math.max(...left) - Math.min(...left)) + (Math.max(...top) - Math.min(...top))
  })
  const cardsAfter = await cards.evaluateAll(items => items.map(card => card.getBoundingClientRect().toJSON()))

  expect(cardsAfter).toEqual(cardsBefore)
  expect(displacement.every(distance => distance >= 14)).toBe(true)
})

test('데스크톱에서 세 홈 카드는 부드럽고 서로 다른 방향으로 입체 회전한다', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', '마우스 hover 전용 효과')
  await page.goto('/')
  const cards = page.locator('[data-home-card]')
  const transforms = []
  for (let index = 0; index < 3; index += 1) {
    const card = cards.nth(index)
    const before = await card.boundingBox()
    await card.hover()
    await page.waitForTimeout(850)
    const after = await card.boundingBox()
    const style = await card.evaluate(element => ({
      transform: getComputedStyle(element).transform,
      transitionDuration: getComputedStyle(element).transitionDuration,
      zIndex: getComputedStyle(element).zIndex,
      shineOpacity: getComputedStyle(element, '::after').opacity,
    }))
    transforms.push(style.transform)
    expect(style.transform).toContain('matrix3d')
    expect(Number.parseFloat(style.transitionDuration)).toBeGreaterThanOrEqual(.7)
    expect(Number(style.zIndex)).toBeGreaterThanOrEqual(5)
    expect(Number(style.shineOpacity)).toBeGreaterThan(0)
    expect(after.y).toBeLessThan(before.y - 4)
  }
  expect(new Set(transforms).size).toBe(3)
})

test('홈 카드 동물은 원래의 오행 색조를 유지한다', async ({ page }) => {
  await page.goto('/')
  const tints = page.locator('[data-home-animal-tint]')
  await expect(tints).toHaveCount(3)
  expect(await tints.evaluateAll(items => items.every(layer => {
    const style = getComputedStyle(layer)
    const image = layer.previousElementSibling
    return style.backgroundColor !== 'rgba(0, 0, 0, 0)'
      && style.maskImage.includes(image.src)
      && Number(style.opacity) > 0
  }))).toBe(true)
})

test('홈 레이어를 불러오지 못해도 빈 카드 대신 대체 화면을 그린다', async ({ page }) => {
  await page.route('**/generic-layers/environments/**', route => route.abort())
  await page.goto('/')
  const canvases = page.locator('.intro-gallery canvas[data-home-wallpaper]')
  await expect.poll(async () => canvases.evaluateAll((items) => items.map((canvas) => canvas.dataset.layerReady))).toEqual(['error', 'error', 'error'])
  await expect(page.locator('[data-home-card]').first()).toHaveAttribute('aria-label', '행운 배경화면을 불러오지 못했습니다')
})

test('홈 동물 레이어를 불러오지 못해도 카드 전체를 대체 화면으로 바꾼다', async ({ page }) => {
  await page.route('**/generic-layers/protagonists/**', route => route.abort())
  await page.goto('/')
  const canvases = page.locator('.intro-gallery canvas[data-home-wallpaper]')
  await expect.poll(async () => canvases.evaluateAll(items => items.map(canvas => canvas.dataset.layerReady))).toEqual(['error', 'error', 'error'])
  await expect(page.locator('[data-home-card]').first()).toHaveAttribute('aria-label', '행운 배경화면을 불러오지 못했습니다')
  expect(await page.locator('img[data-home-animal]').evaluateAll(items => items.every(image => image.hidden))).toBe(true)
})

test('움직임 줄이기에서는 홈 카드 동물 애니메이션을 완전히 멈춘다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const animals = page.locator('img[data-home-animal]')
  const motionLayers = page.locator('[data-home-animal-motion]')
  await expect(animals).toHaveCount(3)
  await expect(motionLayers).toHaveCount(3)
  await expect.poll(async () => animals.evaluateAll(items => items.every(image => image.complete && image.naturalWidth > 0))).toBe(true)
  expect(await motionLayers.evaluateAll(items => items.every(layer => {
    const style = getComputedStyle(layer)
    return style.animationName === 'none' && style.transform === 'none'
  }))).toBe(true)
})

test('홈 화면에서는 계산 기준과 출처 섹션과 메뉴를 보여 주지 않는다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '계산 기준과 출처' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: '계산 기준' })).toHaveCount(0)
  await expect(page.locator('#method')).toHaveCount(0)
})

test('첫 결과는 왼쪽 사주 요약과 오른쪽 백운 선생 풀이를 분리한다', async ({ page }, testInfo) => {
  await page.goto('/')
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()
  const left = page.locator('.natal-card-column')
  const right = page.locator('.master-reading-column')
  const portrait = right.getByRole('img', { name: '사주를 설명하는 역술인 할아버지의 귀여운 일러스트' })
  await expect(left).toBeVisible()
  await expect(right).toBeVisible()
  await expect(portrait).toBeVisible()
  await expect(left.locator('canvas.layered-wallpaper')).toHaveCount(1)
  await expect(left.locator('#luck-hero-title')).toBeVisible()
  await expect(left.locator('.visual-tags')).toBeVisible()
  await expect(left.locator('.fortune-master-portrait')).toHaveCount(0)
  await expect(right.locator('#luck-hero-title')).toHaveCount(0)
  await expect(right.locator('.fortune-opening')).toBeVisible()
  await expect(right.locator('.hero-overall')).toBeVisible()
  const leftBox = await left.boundingBox()
  const rightBox = await right.boundingBox()
  if (testInfo.project.name === 'desktop') {
    expect(leftBox.x + leftBox.width).toBeLessThanOrEqual(rightBox.x + 1)
  } else {
    expect(rightBox.y).toBeGreaterThanOrEqual(leftBox.y + leftBox.height - 1)
  }
})

test('태블릿 폭에서는 두 영역이 순서대로 쌓이고 가로로 잘리지 않는다', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', '태블릿 가로폭 검증은 데스크톱 브라우저에서 수행')
  await page.goto('/')
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()
  for (const width of [900, 800, 701]) {
    await page.setViewportSize({ width, height: 720 })
    const geometry = await page.locator('[data-testid="luck-hero"]').evaluate(hero => {
      const left = hero.querySelector('.natal-card-column').getBoundingClientRect()
      const right = hero.querySelector('.master-reading-column').getBoundingClientRect()
      const bounds = hero.getBoundingClientRect()
      return {
        leftLeft: left.left,
        leftRight: left.right,
        leftBottom: left.bottom,
        rightLeft: right.left,
        rightRight: right.right,
        rightTop: right.top,
        heroLeft: bounds.left,
        heroRight: bounds.right,
      }
    })
    expect(geometry.leftLeft).toBeGreaterThanOrEqual(geometry.heroLeft)
    expect(geometry.leftRight).toBeLessThanOrEqual(geometry.heroRight)
    expect(geometry.rightLeft).toBeGreaterThanOrEqual(geometry.heroLeft)
    expect(geometry.rightRight).toBeLessThanOrEqual(geometry.heroRight)
    expect(geometry.rightTop).toBeGreaterThanOrEqual(geometry.leftBottom - 1)
  }
})

test('생년월일을 입력하면 사주와 근거가 표시된다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '휴대폰에 저장해 두는 나만의 대박 배경화면' })).toBeVisible()
  await page.getByLabel('태어난 해').fill('1986')
  await page.getByLabel('태어난 달').selectOption('5')
  await page.getByLabel('태어난 날').selectOption('29')
  await page.getByLabel('태어난 시', { exact: true }).selectOption('0')
  await page.getByLabel('태어난 분').selectOption('32')
  await page.getByRole('radio', { name: '남성' }).check()
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()
  const master = page.getByTestId('fortune-master')
  await expect(master).toBeVisible()
  const masterImage = master.getByRole('img', { name: '사주를 설명하는 역술인 할아버지' })
  await expect(masterImage).toBeVisible()
  await expect(masterImage).toHaveAttribute('src', /fortune-master\.jpg$/)
  expect(await masterImage.evaluate(image => image.complete && image.naturalWidth >= 1024)).toBe(true)
  await expect(page.locator('.fortune-opening')).toContainText('에헴, 자리에 편히 앉으세요.')
  await expect(page.locator('.fortune-opening')).toContainText('사주를 찬찬히 짚어보았습니다.')
  await expect(page.getByTestId('pillars')).toContainText('丙寅')
  await expect(page.getByTestId('luck-hero')).toContainText('그림으로 만나는 나의 사주')
  await expect(page.getByTestId('luck-hero')).toContainText('먼저 필요한 힘')
  if (await page.evaluate(() => innerWidth < 700)) {
    const toggle = page.getByRole('button', { name: '할아버지 설명 더 듣기' })
    await expect(toggle).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(page.locator('.overall-toggle')).toHaveAttribute('aria-expanded', 'true')
  }
  const imageFirst = await page.evaluate(() => {
    const hero = document.querySelector('[data-testid="luck-hero"]')
    const pillars = document.querySelector('[data-testid="pillars"]')
    return Boolean(hero && pillars && (hero.compareDocumentPosition(pillars) & Node.DOCUMENT_POSITION_FOLLOWING))
  })
  expect(imageFirst).toBe(true)
  await expect(page.getByTestId('pillars')).toContainText('癸巳')
  await expect(page.getByTestId('pillars')).toContainText('癸酉')
  await expect(page.getByTestId('pillars')).toContainText('십이운성')
  await expect(page.getByTestId('natal-evidence')).toContainText('내 사주의 글자 관계')
  await expect(page.getByTestId('natal-evidence')).toContainText('육해')
  await expect(page.getByTestId('overall-reading')).toContainText('그림으로 읽는 나의 사주')
  const narrativeOrder = await page.evaluate(() => {
    const overall = document.querySelector('[data-testid="overall-reading"]')
    const imageReason = document.querySelector('[data-testid="seasonal-harmony"]')
    return Boolean(overall && imageReason && (overall.compareDocumentPosition(imageReason) & Node.DOCUMENT_POSITION_FOLLOWING))
  })
  expect(narrativeOrder).toBe(true)
  await expect(page.getByTestId('seasonal-harmony')).toContainText('분명하게 정리하는 금속')
  await expect(page.getByTestId('seasonal-harmony')).toContainText('힘차게 자라는 나무')
  await expect(page.getByTestId('seasonal-harmony')).toContainText('오늘부터 해볼 일')
  await expect(page.getByTestId('seasonal-harmony')).toContainText('지금의 나에게 필요한 균형')
  const genericNatalCanvas = page.getByTestId('luck-hero').locator('canvas[data-layered-canvas="natal"]')
  await expect(genericNatalCanvas).toHaveAttribute('data-layer-count', '4')
  await expect(genericNatalCanvas).toHaveAttribute('data-layer-ready', 'true')
  expect(await genericNatalCanvas.evaluate(canvas => [canvas.width, canvas.height])).toEqual([768, 1376])
  const genericLuckImage = page.getByTestId('final-luck-image')
  await expect(genericLuckImage).toContainText('12 · 나만의 개운 이미지')
  await expect(genericLuckImage).toContainText('분명하게 정리하는 금속')
  await expect(genericLuckImage).toContainText('힘차게 자라는 나무')
  await expect(genericLuckImage.locator('canvas[data-layered-canvas="luck"]')).toHaveAttribute('data-layer-count', '6')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '휴대폰에 이미지 저장' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^sai-personal-luck-.*\.jpg$/)
  expect(await jpegSize(await download.path())).toEqual([1536, 2752])
  await expect(page.getByRole('heading', { name: '삶의 여러 장면' })).toBeVisible()
  await expect(page.getByTestId('overall-reading')).toContainText('당신은 빛이 짙어지는 초여름에 서 있는 물빛 수탉이지요.')
  await expect(page.getByTestId('overall-reading')).not.toContainText('계유일주')
  await expect(page.getByTestId('interpretation')).toContainText('직업과 일')
  await expect(page.getByTestId('interpretation')).toContainText('먼저 성정부터 찬찬히 보지요.')
  await expect(page.getByTestId('interpretation')).toContainText('자, 이번에는 일복과 직업 자리를 보겠습니다.')
  await expect(page.getByTestId('interpretation')).toContainText('내가 딱 짚어드리면')
  await expect(page.getByTestId('interpretation').locator('[data-master-reading]')).toHaveCount(9)
  await expect(page.getByTestId('interpretation').locator('[data-master-reading="personality"] .master-reading-body')).toContainText('강하지요.')
  await expect(page.getByTestId('interpretation').locator('[data-master-reading="personality"] .master-reading-body')).not.toContainText('강합니다.')
  expect((await page.locator('#result').innerText()).match(/에헴/g)?.length || 0).toBe(1)
  await expect(page.locator('#result')).not.toContainText('이눈에')
  await expect(page.locator('#result')).not.toContainText('가눈에')
  await expect(page.locator('#result')).not.toContainText('를눈에')
  await expect(page.getByTestId('interpretation')).toContainText('재물과 관리')
  await expect(page.getByTestId('interpretation')).toContainText('배우자와 결혼')
  await expect(page.getByTestId('interpretation')).toContainText('가족과 원가족')
  await expect(page.getByTestId('interpretation')).toContainText('자녀와 후배')
  await expect(page.getByTestId('interpretation')).toContainText('학업과 자격')
  await expect(page.getByTestId('interpretation')).toContainText('관계와 소통')
  await page.getByRole('tab', { name: /甲午.*1989.*1998/ }).click()
  await expect(page.getByTestId('cycle-detail')).toContainText('甲午 대운')
  await expect(page.getByTestId('cycle-detail')).toContainText('이 10년의 큰 줄기부터 짚어드리지요.')
  await expect(page.getByTestId('cycle-detail')).toContainText('돈의 흐름은 말이지요.')
  await page.getByRole('tab', { name: /1989년.*己巳/ }).click()
  await expect(page.getByTestId('annual-detail')).toContainText('1989년')
  await expect(page.getByTestId('annual-detail')).toContainText('이 해에는 무엇을 보고 움직여야 하는지 말씀드리지요.')
  await expect(page.getByTestId('annual-detail')).toContainText('배우자')
  await expect(page.getByTestId('annual-detail')).toContainText('해석에 사용한 기준')
  await expect(page.getByTestId('annual-detail')).toContainText('현재 흐름')
  await expect(page.getByTestId('annual-detail')).not.toContainText('巳巳')
  await page.getByRole('tab', { name: /1990년.*庚午/ }).click()
  await expect(page.getByTestId('annual-detail')).toContainText('1990년')
  await expect(page.getByTestId('annual-detail')).not.toContainText('1989년')
  await expect(page.getByRole('tab', { name: /1990년.*庚午/ })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: '계산 기준과 출처' })).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveCSS('overflow-x', 'scroll')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  expect(overflow).toBe(true)
})

test('데스크톱 첫 결과는 고정 헤더 아래 한 화면 안에 들어온다', async ({ page }) => {
  test.skip((page.viewportSize()?.width || 0) < 1000, '데스크톱 전용 화면 밀도 검증')
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1987')
  await page.getByLabel('태어난 달').selectOption('1')
  await page.getByLabel('태어난 날').selectOption('25')
  await page.getByLabel('태어난 시', { exact: true }).selectOption('18')
  await page.getByLabel('태어난 분').selectOption('30')
  await page.getByRole('radio', { name: '남성' }).check()
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()

  const hero = page.getByTestId('luck-hero')
  const expectHeroFits = async () => {
    await hero.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }))
    const metrics = await page.evaluate(() => {
      const header = document.querySelector('.topbar').getBoundingClientRect()
      const rect = document.querySelector('[data-testid="luck-hero"]').getBoundingClientRect()
      return { headerBottom: header.bottom, top: rect.top, bottom: rect.bottom, height: rect.height, viewportHeight: window.innerHeight }
    })
    expect(metrics.height).toBeLessThanOrEqual(metrics.viewportHeight - metrics.headerBottom - 16)
    expect(metrics.top).toBeGreaterThanOrEqual(metrics.headerBottom + 8)
    expect(metrics.bottom).toBeLessThanOrEqual(metrics.viewportHeight)
    expect(await hero.locator('.natal-card-column').evaluate(node => node.scrollHeight <= node.clientHeight)).toBe(true)
    expect(await hero.locator('.master-reading-column').evaluate(node => node.scrollHeight <= node.clientHeight)).toBe(true)
  }
  await expectHeroFits()
  await page.setViewportSize({ width: 1280, height: 720 })
  await expectHeroFits()
  await expect(hero.locator('.master-reading-column')).toHaveAttribute('tabindex', '0')
  await expect(hero.getByRole('button', { name: '할아버지 설명 더 듣기' })).toBeVisible()
  expect(Number.parseFloat(await hero.locator('h2').evaluate(node => getComputedStyle(node).fontSize))).toBeLessThanOrEqual(54)
})

test('결과는 세로 스크롤과 이전·다음 슬라이드 이동을 함께 제공한다', async ({ page }) => {
  test.skip((page.viewportSize()?.width || 0) < 1000, '데스크톱 슬라이드 화면 검증')
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1987')
  await page.getByLabel('태어난 달').selectOption('1')
  await page.getByLabel('태어난 날').selectOption('25')
  await page.getByLabel('태어난 시', { exact: true }).selectOption('18')
  await page.getByLabel('태어난 분').selectOption('30')
  await page.getByRole('radio', { name: '남성' }).check()
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()

  const slides = page.locator('[data-result-slide]')
  await expect(slides).toHaveCount(21)
  await expect(slides.locator('[data-slide-master]')).toHaveCount(21)
  await expect(slides.locator('[data-slide-master] > img')).toHaveCount(21)
  await expect(slides.first().locator('[data-slide-master] > img')).toHaveAttribute('alt', /귀여운 일러스트/)
  await expect.poll(async () => slides.first().evaluate(node => {
    const top = node.getBoundingClientRect().top
    const headerBottom = document.querySelector('.topbar').getBoundingClientRect().bottom
    return top >= headerBottom + 6 && top <= headerBottom + 20
  })).toBe(true)
  const slideFits = await slides.evaluateAll(items => items.map(slide => ({
    title: slide.dataset.slideTitle,
    clientHeight: slide.clientHeight,
    scrollHeight: slide.scrollHeight,
    height: slide.getBoundingClientRect().height,
  })))
  expect(slideFits.filter(slide => slide.scrollHeight > slide.clientHeight + 2)).toEqual([])
  expect(slideFits.every(slide => slide.height <= (page.viewportSize()?.height || 720) - 96)).toBe(true)

  const navigation = page.getByRole('navigation', { name: '사주 결과 슬라이드' })
  await expect(navigation).toBeVisible()
  await expect(navigation.getByTestId('slide-counter')).toContainText('1 / 21')
  await navigation.getByRole('button', { name: '다음 슬라이드' }).click()
  await expect(navigation.getByTestId('slide-counter')).toContainText('2 / 21')
  await expect.poll(async () => slides.nth(1).evaluate(node => {
    const top = node.getBoundingClientRect().top
    const headerBottom = document.querySelector('.topbar').getBoundingClientRect().bottom
    return top >= headerBottom + 6 && top <= headerBottom + 20
  })).toBe(true)

  const activeTitle = await navigation.getByTestId('slide-title').innerText()
  expect(activeTitle.length).toBeGreaterThan(2)
  const geometry = await slides.nth(1).evaluate(node => {
    const header = document.querySelector('.topbar').getBoundingClientRect()
    const rect = node.getBoundingClientRect()
    const figure = node.querySelector('figure')?.getBoundingClientRect()
    return {
      top: rect.top,
      bottom: rect.bottom,
      headerBottom: header.bottom,
      viewport: innerHeight,
      figureHeight: figure?.height || 0,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  })
  expect(geometry.top).toBeGreaterThanOrEqual(geometry.headerBottom + 6)
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewport)
  expect(geometry.figureHeight).toBeLessThanOrEqual(geometry.viewport - geometry.headerBottom - 40)
  expect(geometry.overflowX).toBe(0)

  await navigation.getByRole('button', { name: '이전 슬라이드' }).click()
  await expect(navigation.getByTestId('slide-counter')).toContainText('1 / 21')
  await page.mouse.wheel(0, 700)
  await expect(navigation.getByTestId('slide-counter')).toContainText('2 / 21')
})

test('예시 명식은 개인 물상 이미지와 쉬운 명리 설명을 보여 준다', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1987')
  await page.getByLabel('태어난 달').selectOption('1')
  await page.getByLabel('태어난 날').selectOption('25')
  await page.getByLabel('태어난 시', { exact: true }).selectOption('18')
  await page.getByLabel('태어난 분').selectOption('30')
  await page.getByRole('radio', { name: '남성' }).check()
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()

  await expect(page.getByTestId('pillars')).toContainText('丙寅')
  await expect(page.getByTestId('pillars')).toContainText('辛丑')
  await expect(page.getByTestId('pillars')).toContainText('甲戌')
  await expect(page.getByTestId('pillars')).toContainText('癸酉')
  const hero = page.getByTestId('luck-hero')
  const natalCanvas = hero.locator('canvas[data-layered-canvas="natal"]')
  await expect(natalCanvas).toHaveAttribute('data-layer-count', '4')
  await expect(natalCanvas).toHaveAttribute('data-layer-ready', 'true')
  await expect(hero).toContainText('그림으로 만나는 나의 사주')
  await expect(hero).toContainText('차가운 늦겨울, 따뜻한 빛과 맑은 물을 받는 푸른 개')
  const strategyChips = hero.locator('.strategy-chips')
  await expect(strategyChips.locator('span').nth(0)).toContainText('먼저 필요한 힘따뜻하게 데우는 불')
  await expect(strategyChips.locator('span').nth(1)).toContainText('함께 필요한 힘차분하게 흐르는 물')
  await expect(hero.locator('.visual-tags span')).toHaveCount(5)
  await expect(hero).toContainText('#큰나무처럼곧게')
  await expect(hero).not.toContainText('#갑술푸른개')
  await expect(hero).toContainText('그림으로 읽는 나의 사주')
  await expect(hero).toContainText('당신은 차가운 겨울 땅에 서 있는 푸른 개이지요.')
  await expect(hero).not.toContainText('왜 이 장면인가요?')
  await expect(hero).not.toContainText('검수된 레이어 합성')
  await expect(hero).not.toContainText('저장만으로 운의 변화나 특정 결과를 보장하지 않습니다')
  await expect(hero.getByRole('button', { name: '휴대폰에 이미지 저장' })).toHaveCount(0)

  const story = page.getByTestId('visual-story')
  await expect(story).toContainText('그림으로 읽는 나의 사주')
  await expect(story).toContainText('큰 나무처럼 곧게 선 푸른 개')
  await expect(story).toContainText('차갑고 습한 늦겨울 땅')
  await expect(story).toContainText('겨울에도 크게 빛나는 태양')
  await expect(story).toContainText('얼지 않고 흐르는 맑은 물')
  await expect(story).toContainText('멀리 비추는 빛보다 가까이 머무는 온기')
  await expect(story).not.toContainText('전문 용어는 처음 나올 때')
  await expect(story).not.toContainText('검수 시안')
  const storyCanvases = story.locator('canvas[data-story-layer]')
  await expect(storyCanvases).toHaveCount(5)
  await expect.poll(async () => storyCanvases.evaluateAll(items => items.every(canvas => canvas.dataset.layerReady === 'true'))).toBe(true)
  expect(await storyCanvases.evaluateAll(items => items.map(canvas => [canvas.width, canvas.height]))).toEqual(Array(5).fill([512, 414]))
  await expect(page.getByTestId('seasonal-harmony')).not.toContainText('판정 근거와 한계')

  const luckImage = page.getByTestId('final-luck-image')
  const luckCanvas = luckImage.locator('canvas[data-layered-canvas="luck"]')
  await expect(luckImage).toContainText('12 · 나만의 개운 이미지')
  await expect(luckImage).toContainText('따뜻한 온기와 맑은 물을 받아 힘을 얻는 푸른 개')
  await expect(luckImage.locator('.layer-formula')).toHaveCount(0)
  await expect(luckImage).not.toContainText('레이어 구성')
  await expect(luckCanvas).toHaveAttribute('data-layer-count', '5')
  await expect(luckCanvas).toHaveAttribute('data-layer-ready', 'true')
  const visualDifference = await page.evaluate(() => {
    const natal = document.querySelector('canvas[data-layered-canvas="natal"]')
    const luck = document.querySelector('canvas[data-layered-canvas="luck"]')
    const width = 192
    const height = 344
    const sample = (source) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      context.drawImage(source, 0, 0, width, height)
      return context.getImageData(0, 0, width, height).data
    }
    const natalPixels = sample(natal)
    const luckPixels = sample(luck)
    let strongDifferenceCount = 0
    for (let index = 0; index < natalPixels.length; index += 4) {
      const meanDelta = (
        Math.abs(natalPixels[index] - luckPixels[index])
        + Math.abs(natalPixels[index + 1] - luckPixels[index + 1])
        + Math.abs(natalPixels[index + 2] - luckPixels[index + 2])
      ) / 3
      if (meanDelta > 32) strongDifferenceCount += 1
    }
    return strongDifferenceCount / (natalPixels.length / 4)
  })
  expect(visualDifference).toBeGreaterThanOrEqual(0.08)
  await expect(luckImage.getByRole('button', { name: '휴대폰에 이미지 저장' })).toBeVisible()
  const luckIsTwelfth = await page.evaluate(() => {
    const cycles = document.querySelector('[data-testid="luck-explorer"]')
    const finalImage = document.querySelector('[data-testid="final-luck-image"]')
    return Boolean(cycles && finalImage && (cycles.compareDocumentPosition(finalImage) & Node.DOCUMENT_POSITION_FOLLOWING))
  })
  expect(luckIsTwelfth).toBe(true)
})

test('2026년 계미일 명식은 금 우선·수 보조 이미지를 보여 준다', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('2026')
  await page.getByLabel('태어난 달').selectOption('11')
  await page.getByLabel('태어난 날').selectOption('5')
  await page.getByLabel('태어난 시', { exact: true }).selectOption('18')
  await page.getByLabel('태어난 분').selectOption('55')
  await page.getByRole('radio', { name: '여성' }).check()
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()
  const hero = page.getByTestId('luck-hero')
  await expect(hero).toContainText('먼저 필요한 힘분명하게 정리하는 금속')
  await expect(hero).toContainText('함께 필요한 힘차분하게 흐르는 물')
  await expect(hero).not.toContainText('금(金)')
  await expect(hero).not.toContainText('수(水)')
  await expect(hero).not.toContainText('하고으로')
  const natalCanvas = hero.locator('canvas[data-layered-canvas="natal"]')
  await expect(natalCanvas).toHaveAttribute('data-layer-count', '4')
  await expect(natalCanvas).toHaveAttribute('data-layer-ready', 'true')
  const luckCanvas = page.getByTestId('final-luck-image').locator('canvas[data-layered-canvas="luck"]')
  await expect(luckCanvas).toHaveAttribute('data-layer-count', '5')
  await expect(luckCanvas).toHaveAttribute('data-layer-ready', 'true')
  await expect(page.getByTestId('seasonal-harmony')).toContainText('필요할 때 꺼내 쓸 힘')
  await expect(page.getByTestId('seasonal-harmony')).toContainText('이미 충분한 힘')
})

test('사주 이미지의 빛이 실제 SVG 경로를 따라 움직인다', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1990')
  await page.getByLabel('태어난 달').selectOption('1')
  await page.getByLabel('태어난 날').selectOption('1')
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()

  const motionScenes = page.locator('svg[data-scene-motion]')
  await expect(motionScenes).toHaveCount(2)
  await expect(motionScenes.first()).toHaveAttribute('aria-hidden', 'true')
  await expect(motionScenes.first().locator('path[data-motion-path]')).toHaveCount(2)
  await expect(motionScenes.first().locator('animateMotion')).toHaveCount(3)
  const orb = motionScenes.first().locator('.motion-orb-primary')
  const start = await orb.boundingBox()
  await page.waitForTimeout(900)
  const end = await orb.boundingBox()
  expect(Math.abs(end.x - start.x) + Math.abs(end.y - start.y)).toBeGreaterThan(1)
})

test('그림 해설 카드는 스크롤 위치에 맞춰 차례로 나타난다', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1990')
  await page.getByLabel('태어난 달').selectOption('1')
  await page.getByLabel('태어난 날').selectOption('1')
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()

  const cards = page.locator('.visual-story-card')
  await expect(cards).toHaveCount(5)
  await expect(cards.first()).toHaveClass(/motion-reveal/)
  await expect(cards.last()).not.toHaveClass(/is-visible/)
  await cards.last().scrollIntoViewIfNeeded()
  await expect(cards.last()).toHaveClass(/is-visible/)
})

test('다시 계산하면 이전 카드 관찰자를 해제한다', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeObserver = window.IntersectionObserver
    window.__observerDisconnects = 0
    window.IntersectionObserver = class extends NativeObserver {
      disconnect() {
        window.__observerDisconnects += 1
        return super.disconnect()
      }
    }
  })
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1990')
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()
  await expect(page.locator('.visual-story-card')).toHaveCount(5)
  await page.getByLabel('태어난 해').fill('1991')
  await page.locator('#birth-form').evaluate(form => form.requestSubmit())
  await expect(page.locator('.visual-story-card')).toHaveCount(5)
  expect(await page.evaluate(() => window.__observerDisconnects)).toBeGreaterThan(0)
})

test('움직임 줄이기를 선택하면 경로의 움직이는 빛을 숨긴다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByLabel('태어난 해').fill('1990')
  await page.getByLabel('태어난 달').selectOption('1')
  await page.getByLabel('태어난 날').selectOption('1')
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()

  await expect(page.locator('.motion-orb')).toHaveCount(6)
  expect(await page.locator('.motion-orb').evaluateAll(orbs => orbs.every(orb => getComputedStyle(orb).display === 'none'))).toBe(true)
  await expect(page.locator('.visual-story-card.is-visible')).toHaveCount(5)
})

test('필수 동의 없이 계산하지 않는다', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('개인정보 처리 안내에 동의').uncheck()
  await page.getByRole('button', { name: '내 대박 배경화면 받기' }).click()
  await expect(page.getByRole('alert')).toContainText('동의')
})
