const SAFETY_MARKERS = ['투자·대출', '감당 가능한 손실', '검진', '진료', '질환', '진단할 수는 없습니다']

function isSafetySentence(sentence) {
  return SAFETY_MARKERS.some(marker => sentence.includes(marker))
}

function swapEnding(sentence, ending, replacement) {
  return `${sentence.slice(0, -ending.length)}${replacement}`
}

function conversationalEnding(sentence, index) {
  if (isSafetySentence(sentence)) return sentence

  if (sentence.endsWith('해야 합니다.')) {
    return index % 2 === 0
      ? swapEnding(sentence, '해야 합니다.', '해야 하지요.')
      : sentence
  }
  if (sentence.endsWith('수 있습니다.')) {
    return index % 2 === 0
      ? swapEnding(sentence, '수 있습니다.', '수 있지요.')
      : sentence
  }
  if (sentence.endsWith('강합니다.')) return swapEnding(sentence, '강합니다.', '강하지요.')
  if (sentence.endsWith('부각됩니다.')) return swapEnding(sentence, '부각됩니다.', '눈에 띄는군요.')
  if (sentence.endsWith('보입니다.')) return swapEnding(sentence, '보입니다.', '보이는군요.')
  if (sentence.endsWith('찾아옵니다.')) return swapEnding(sentence, '찾아옵니다.', '찾아오지요.')
  if (sentence.endsWith('됩니다.')) {
    const stem = sentence.slice(0, -'됩니다.'.length)
    return index % 3 === 0 ? `${stem}되지요.` : index % 3 === 1 ? `${stem}되는군요.` : `${stem}되는 흐름입니다.`
  }
  if (sentence.endsWith('있습니다.')) {
    const stem = sentence.slice(0, -'있습니다.'.length)
    return index % 3 === 0 ? `${stem}있지요.` : index % 3 === 1 ? sentence : `${stem}있는 셈입니다.`
  }
  if (sentence.endsWith('없습니다.')) return swapEnding(sentence, '없습니다.', '없지요.')
  if (sentence.endsWith('아닙니다.')) return swapEnding(sentence, '아닙니다.', '아니지요.')
  if (sentence.endsWith('않습니다.')) return swapEnding(sentence, '않습니다.', '않지요.')
  if (sentence.endsWith('입니다.')) {
    const stem = sentence.slice(0, -'입니다.'.length)
    return index % 3 === 0 ? `${stem}이지요.` : index % 3 === 1 ? sentence : `${stem}인 셈입니다.`
  }
  if (sentence.endsWith('합니다.')) {
    const stem = sentence.slice(0, -'합니다.'.length)
    return index % 3 === 0 ? `${stem}하지요.` : index % 3 === 1 ? sentence : `${stem}하는 흐름입니다.`
  }
  return sentence
}

export function masterSpeak(text) {
  if (!text) return ''
  const sentences = text.match(/[^.!?]+[.!?]?/g) || [text]
  return sentences
    .map(sentence => sentence.trim())
    .filter(Boolean)
    .map((sentence, index) => conversationalEnding(sentence, index))
    .join(' ')
}
