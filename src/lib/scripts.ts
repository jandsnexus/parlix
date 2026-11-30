/* Zeichen aus vielen Schriften für den Eingang in die Sprachen */

export const SCRIPT_SETS: Record<string, { chars: string[]; words: string[] }> = {
  arabisch: {
    chars: 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي ء ة بَ كُ لِ مّ سْ ڭ گ ڤ'.split(' '),
    words: 'سلام مرحبا كتاب لغة حرف كلمة نور علم واخا بزاف'.split(' '),
  },
  devanagari: {
    chars: 'अ आ इ ई उ ऊ ए ओ क ख ग घ च छ ज झ ट ठ ड ढ त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष ज्ञ ॐ'.split(' '),
    words: 'नमस्ते भाषा शब्द प्रेम ज्ञान धन्यवाद'.split(' '),
  },
  bengali_tamil: {
    chars: 'অ আ ক খ গ ঘ চ জ ত দ ন প ম য র ল স হ அ ஆ இ க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ'.split(' '),
    words: 'ভাষা নমস্কার வணக்கம் மொழி'.split(' '),
  },
  thai: {
    chars: 'ก ข ค ง จ ฉ ช ซ ญ ด ต ถ ท น บ ป ผ พ ฟ ภ ม ย ร ล ว ศ ส ห อ ฮ'.split(' '),
    words: 'สวัสดี ภาษา ขอบคุณ ความรัก'.split(' '),
  },
  vietnamesisch: {
    chars: 'ă â đ ê ô ơ ư ạ ả ấ ầ ẩ ắ ế ề ệ ỉ ộ ố ồ ớ ợ ụ ủ ứ ừ ữ ỳ'.split(' '),
    words: 'xin chào tiếng việt cảm ơn ngôn ngữ'.split(' ').filter((w) => w.length > 2),
  },
  chinesisch: {
    chars: '你 好 语 言 字 学 中 文 爱 心 光 天 水 火 山 月 日 人 和 梦 书 道 风 云 龙 福'.split(' '),
    words: '你好 汉字 语言 谢谢 世界'.split(' '),
  },
  japanisch: {
    chars: 'あ い う え お か き く さ し す せ そ た ち つ な に の は ひ ふ ま み む や よ ら り わ を ん ア イ ウ カ キ サ シ ス ナ ハ マ ヤ ラ ワ ン 語 愛 桜 夢'.split(' '),
    words: 'こんにちは 日本語 ありがとう ことば'.split(' '),
  },
}

const sets = Object.values(SCRIPT_SETS)

/** gemischte Liste: viele Einzelzeichen, ein paar Wörter */
export const WORLD_GLYPHS: string[] = sets.flatMap((s) => s.chars)
export const WORLD_WORDS: string[] = sets.flatMap((s) => s.words)

/** passende Schriftart je nach Zeichen */
export function fontFor(ch: string, px: number, weight = 600): string {
  if (/[؀-ۿ]/.test(ch)) return `${weight} ${px}px "Noto Naskh Arabic", "Geeza Pro", serif`
  if (/[ऀ-ॿ]/.test(ch)) return `${weight} ${px}px "Kohinoor Devanagari", "Noto Sans Devanagari", "Devanagari Sangam MN", sans-serif`
  if (/[ঀ-৿]/.test(ch)) return `${weight} ${px}px "Kohinoor Bangla", "Noto Sans Bengali", sans-serif`
  if (/[஀-௿]/.test(ch)) return `${weight} ${px}px "Tamil Sangam MN", "Noto Sans Tamil", sans-serif`
  if (/[฀-๿]/.test(ch)) return `${weight} ${px}px Thonburi, "Noto Sans Thai", Loma, sans-serif`
  if (/[぀-ヿ]/.test(ch)) return `${weight} ${px}px "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", sans-serif`
  if (/[一-鿿]/.test(ch)) return `${weight} ${px}px "PingFang SC", "Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`
  return `${weight} ${px}px Inter, system-ui, sans-serif`
}

export const isRtl = (ch: string) => /[؀-ۿ]/.test(ch)
