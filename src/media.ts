import { h } from 'koishi'

export type VoiceUrlType = 'wav' | 'silk'

export interface MediaTarget {
  /** 直接下载地址（audio.src） */
  url: string
  /** 语音的 WAV 转换地址（可能缺失） */
  wavUrl?: string
  /** 元素类型，用于日志与提示 */
  type: string
}

/** 从消息内容提取全部媒体目标，保持图片 → mface → 视频 → 音频的默认优先级 */
export function extractMedia(content: string): MediaTarget[] {
  const targets: MediaTarget[] = []
  for (const item of h.select(content, 'img')) {
    if (item.attrs.src) targets.push({ url: item.attrs.src, type: 'image' })
  }
  for (const item of h.select(content, 'mface')) {
    if (item.attrs.url) targets.push({ url: item.attrs.url, type: 'mface' })
  }
  for (const item of h.select(content, 'video')) {
    if (item.attrs.src) targets.push({ url: item.attrs.src, type: 'video' })
  }
  for (const item of h.select(content, 'audio')) {
    if (item.attrs.src) targets.push({ url: item.attrs.src, wavUrl: item.attrs.wavUrl, type: 'audio' })
  }
  for (const item of h.select(content, 'record')) {
    if (item.attrs.src) targets.push({ url: item.attrs.src, wavUrl: item.attrs.wavUrl, type: 'record' })
  }
  return targets
}

export interface VoicePickResult {
  ok: boolean
  target?: MediaTarget
  /** 缺少 WAV 时提示用户使用 --silk-url */
  missingWav?: boolean
}

/**
 * 按选择类型从媒体列表中取语音目标。
 * - 显式 wav：优先取有 wavUrl 的语音；没有时返回 missingWav
 * - 显式 silk：取原始 src；旧适配器只有 src 时也可用
 */
export function pickVoiceTarget(targets: MediaTarget[], type: VoiceUrlType): VoicePickResult {
  const voices = targets.filter(t => t.type === 'audio' || t.type === 'record')
  if (!voices.length) return { ok: false }
  if (type === 'wav') {
    const found = voices.find(v => v.wavUrl)
    if (!found) return { ok: false, missingWav: true, target: voices[0] }
    return { ok: true, target: { ...found, url: found.wavUrl } }
  }
  return { ok: true, target: voices[0] }
}
