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

interface Selection {
  voiceType?: VoiceUrlType
  voiceOnly: boolean
  download: boolean
}

/** 默认配置只替换语音地址，显式选项才从混合消息中单独选一条语音。 */
export function selectMedia(targets: MediaTarget[], { voiceType, voiceOnly, download }: Selection) {
  const urls: string[] = []
  let missingWav = false
  for (const target of targets) {
    const voice = target.type === 'audio' || target.type === 'record'
    if (voiceOnly && !voice) continue
    const url = voice && voiceType === 'wav' ? target.wavUrl?.trim() : target.url
    if (url) {
      urls.push(url)
      if (voiceOnly || download) break
    } else {
      missingWav = true
    }
  }
  return { urls, missingWav }
}
