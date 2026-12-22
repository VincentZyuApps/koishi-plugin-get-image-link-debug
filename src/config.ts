import { Schema } from 'koishi'

export interface Config {
  enableRegisterCommand: boolean
  commandName: string
  commandAlias: string
  enableQuote: boolean
  enableQqMarkdownBashCodeBlock: boolean
  qqVoiceUrlType: 'wav' | 'silk'
}

export const Config: Schema<Config> = Schema.object({
  enableRegisterCommand: Schema.boolean().default(true).description('🔧 是否注册指令'),
  commandName: Schema.string().default('get-link').description('⌨️ 获取图片链接的指令名称'),
  commandAlias: Schema.string().default('gl').description('⌨️ 获取图片链接的指令别名'),
  enableQuote: Schema.boolean().default(true).description('💬 是否启用引用回复'),
  enableQqMarkdownBashCodeBlock: Schema.boolean().default(true).description('💬 QQ 平台是否使用 markdown bash 代码块发送指令'),
  qqVoiceUrlType: Schema.union([
    Schema.const('wav').description('🎵 WAV（腾讯提供的转换地址）'),
    Schema.const('silk').description('📦 原始语音（通常为 SILK）'),
  ]).role('radio').default('wav').description('🗣️ QQ 平台语音链接类型，指令可用 --wav-url / --silk-url 临时覆盖'),
})
