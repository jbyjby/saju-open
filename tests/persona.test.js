import { describe, expect, test } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

describe('역술인 상담형 결과 화면', () => {
  test('역술인 할아버지 초상과 대면 상담 문구를 결과 첫 화면에 둔다', () => {
    const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
    const style = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
    const portrait = new URL('../public/fortune-master.svg', import.meta.url)

    expect(existsSync(portrait)).toBe(true)
    expect(source).toContain('data-testid="fortune-master"')
    expect(source).toContain('에헴, 자리에 편히 앉으세요.')
    expect(source).toContain('자, 이 그림부터 보시지요.')
    expect(source).toContain('할아버지 설명 더 듣기')
    expect(style).toContain('.fortune-master')
    expect(style).toContain('.fortune-speech')
  })
})