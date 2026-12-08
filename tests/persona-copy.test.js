import { describe, expect, it } from 'vitest'
import { masterSpeak } from '../src/persona-copy.js'

const financialSafety = '투자·대출은 실제 소득·부채·감당 가능한 손실을 기준으로 결정해야 합니다.'
const medicalSafety = '몸의 증상은 사주가 아니라 실제 검진과 진료로 확인해야 합니다.'

describe('역술인 할아버지 구어체 변환', () => {
  it('분석 보고서체 문장을 상담하듯 자연스럽게 바꾼다', () => {
    const result = masterSpeak('당신은 방향을 세우는 힘이 강합니다. 사람 앞에서는 웬만한 일을 참고 넘길 수 있습니다. 오래 끌어 온 일은 마무리됩니다.')

    expect(result).toContain('강하지요.')
    expect(result).toContain('참고 넘길 수 있습니다.')
    expect(result).toContain('마무리되는 흐름입니다.')
    expect(result).not.toBe('당신은 방향을 세우는 힘이 강합니다. 사람 앞에서는 웬만한 일을 참고 넘길 수 있습니다. 오래 끌어 온 일은 마무리됩니다.')
  })

  it('동사 어간을 훼손하지 않고 부각·가능 표현을 바꾼다', () => {
    expect(masterSpeak('돈과 관련된 선택이 부각됩니다.')).toBe('돈과 관련된 선택이 눈에 띄는군요.')
    expect(masterSpeak('속도를 조절할 수 있습니다.')).toBe('속도를 조절할 수 있지요.')
  })

  it('부정과 조건의 뜻을 그대로 유지한다', () => {
    expect(masterSpeak('배우자 별이 중심 신호가 아닙니다.')).toBe('배우자 별이 중심 신호가 아니지요.')
    expect(masterSpeak('조건을 충족하지 않으면 단정하지 않습니다.')).toBe('조건을 충족하지 않으면 단정하지 않지요.')
  })

  it('금융과 의료 안전 문구는 원문 그대로 보존한다', () => {
    const result = masterSpeak(`돈이 들어오는 선택이 부각됩니다. ${financialSafety} ${medicalSafety}`)

    expect(result).toContain(financialSafety)
    expect(result).toContain(medicalSafety)
    expect(masterSpeak(financialSafety)).toBe(financialSafety)
    expect(masterSpeak(medicalSafety)).toBe(medicalSafety)
  })

  it('같은 입력에는 항상 같은 문장을 돌려준다', () => {
    const source = '관계에서 기준을 다시 정하는 일이 핵심입니다. 사람과 조직을 연결하는 힘이 있습니다.'
    expect(masterSpeak(source)).toBe(masterSpeak(source))
  })
})
