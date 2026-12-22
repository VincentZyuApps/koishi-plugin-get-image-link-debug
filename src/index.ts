import { Context, h } from 'koishi'
import { Config } from './config'
import { extractMedia, pickVoiceTarget, VoiceUrlType } from './media'

export const name = 'get-image-link-debug'
export { Config }
export { usage } from './usage'

export function apply(ctx: Context, config: Config) {
  const logger = ctx.logger

  const send = async (session: any, content: string | string[]) => {
    const text = Array.isArray(content) ? content.join('\n') : content
    const isCommand = /^(wget|curl) /.test(text)
    const useQqMarkdown = config.enableQqMarkdownBashCodeBlock && session.platform === 'qq' && isCommand
    const prefix = config.enableQuote && !useQqMarkdown ? h.quote(session.messageId).toString() : ''
    if (useQqMarkdown) {
      const markdown = '```bash\n' + text + '\n```'
      const payload: Record<string, any> = {
        content: ' ',
        msg_type: 2,
        markdown: { content: markdown },
        msg_id: session.messageId,
        msg_seq: (session['qq-seq'] = (session['qq-seq'] || 0) + 1),
      }
      try {
        await session.bot.internal.sendMessage(session.channelId, payload)
        return
      } catch (e) {
        logger.warn('QQ markdown 发送失败，降级为普通文本：', e?.response?.body ?? e)
      }
    }
    await session.send(prefix + text)
  }

  const resolveUrl = (content: string, voiceType?: VoiceUrlType) => {
    const targets = extractMedia(content)
    if (voiceType) {
      // 明确选择语音时优先取语音，其余媒体作为候选
      const picked = pickVoiceTarget(targets, voiceType)
      if (picked.ok) return [picked.target.url]
      if (picked.missingWav) return null
    }
    if (!targets.length) return null
    return targets.map(t => t.url)
  }

  const outputResult = async (session: any, urls: string[], wgetFile?: string, curlFile?: string) => {
    if (wgetFile) {
      await send(session, `wget -O "${wgetFile}" "${urls[0]}"`)
    } else if (curlFile) {
      await send(session, `curl -o "${curlFile}" "${urls[0]}"`)
    } else {
      await send(session, urls)
    }
  }

  const handleInput = async (session: any, content: string, wgetFile?: string, curlFile?: string, voiceType?: VoiceUrlType, emptyHint?: string) => {
    const urls = resolveUrl(content, voiceType)
    if (!urls) {
      const picked = voiceType ? pickVoiceTarget(extractMedia(content), voiceType) : null
      if (picked?.missingWav) {
        await send(session, '🗣️ QQ 未提供 WAV 地址，可用 --silk-url 获取原始语音。')
        return
      }
      await send(session, emptyHint ?? '📛 请回复带有图片、视频或语音的消息。')
      return
    }
    await outputResult(session, urls, wgetFile, curlFile)
  }

  if (config.enableRegisterCommand) {
    ctx.command(`${config.commandName} [媒体]`)
      .alias(config.commandAlias)
      .option('wget', '-w, --wget <filename:string> 输出 wget 下载命令')
      .option('curl', '-c, --curl <filename:string> 输出 curl 下载命令')
      .option('wavUrl', '--wav-url 优先获取语音的 WAV 地址')
      .option('silkUrl', '--silk-url 获取语音的原始地址')
      .action(async ({ session, options }, 图片) => {
        const wgetFile = (options as any).wget as string | undefined
        const curlFile = (options as any).curl as string | undefined
        const wantWav = Boolean((options as any).wavUrl)
        const wantSilk = Boolean((options as any).silkUrl)
        if (wantWav && wantSilk) {
          await send(session, '⚠️ --wav-url 与 --silk-url 只能选择一种地址。')
          return
        }
        const voiceType: VoiceUrlType | undefined = wantWav ? 'wav' : wantSilk ? 'silk' : undefined
        const quoteMessage = session.quote?.content

        if (quoteMessage) {
          logger.info('触发回复的目标消息内容： ', quoteMessage)
          await handleInput(session, quoteMessage, wgetFile, curlFile, voiceType)
        } else if (图片) {
          logger.info('用户直接输入的媒体内容： ', 图片)
          await handleInput(session, 图片, wgetFile, curlFile, voiceType)
        } else {
          await send(session, '🖼️ 请发送图片、视频或语音：')
          const image = await session.prompt(30000)
          logger.info('用户输入： ', image)
          if (!image) {
            await send(session, '❌ 输入超时或内容无效。')
            return
          }
          await handleInput(session, image, wgetFile, curlFile, voiceType, '❌ 输入的内容无效。')
        }
      })
  }
}
