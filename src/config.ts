import { Schema } from 'koishi'

export interface Config {
  enableRegisterCommand: boolean
  commandName: string
  commandAlias: string
  enableQuote: boolean
  enableQqMarkdownBashCodeBlock: boolean
}

export const Config: Schema<Config> = Schema.object({
  enableRegisterCommand: Schema.boolean().default(true).description('🔧 是否注册指令'),
  commandName: Schema.string().default('get-link').description('⌨️ 获取图片链接的指令名称'),
  commandAlias: Schema.string().default('gl').description('⌨️ 获取图片链接的指令别名'),
  enableQuote: Schema.boolean().default(true).description('💬 是否启用引用回复'),
  enableQqMarkdownBashCodeBlock: Schema.boolean().default(true).description('💬 QQ 平台是否使用 markdown bash 代码块发送指令'),
})
