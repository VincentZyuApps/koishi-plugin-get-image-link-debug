import { Context, h } from 'koishi'
import { Config } from './config'
import { extractMedia, selectMedia, VoiceUrlType } from './media'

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

  if (config.enableRegisterCommand) {
    ctx.command(`${config.commandName} [媒体]`)
      .alias(config.commandAlias)
      .option('wget', '-w, --wget <filename:string> 输出 wget 下载命令')
      .option('curl', '-c, --curl <filename:string> 输出 curl 下载命令')
      .option('wavUrl', '--wav-url 只取 QQ 语音的 WAV 地址')
      .option('silkUrl', '--silk-url 只取 QQ 语音的原始地址')
      .action(async ({ session, options }, media) => {
        const { wget, curl, wavUrl, silkUrl } = options
        const explicit = Boolean(wavUrl || silkUrl)
        const isQq = session.platform === 'qq'
        let voiceType: VoiceUrlType | undefined
        if (isQq) {
          if (wavUrl && silkUrl) {
            await send(session, '⚠️ --wav-url 与 --silk-url 只能选择一种地址。')
            return
          }
          voiceType = wavUrl ? 'wav' : silkUrl ? 'silk' : config.qqVoiceUrlType
        } else if (explicit) {
          logger.debug('当前平台 %s 不支持 QQ 语音地址选择，已忽略 --wav-url / --silk-url 参数。', session.platform)
        }

        let content = session.quote?.content || media
        const prompted = !content
        if (prompted) {
          await send(session, '🖼️ 请发送图片、视频或语音：')
          content = await session.prompt(30000)
          if (!content) {
            await send(session, '❌ 输入超时或内容无效。')
            return
          }
        }
        logger.info('提取媒体内容：', content)
        const voiceOnly = isQq && explicit
        const { urls, missingWav } = selectMedia(extractMedia(content), {
          voiceType, voiceOnly, download: Boolean(wget || curl),
        })
        const wavHint = '🗣️ QQ 未提供 WAV 地址，可用 --silk-url 获取原始语音。'
        if (!urls.length) {
          if (missingWav) await send(session, wavHint)
          else if (voiceOnly) await send(session, '🗣️ 消息中没有可提取的语音。')
          else await send(session, prompted ? '❌ 输入的内容无效。' : '📛 请回复带有图片、视频或语音的消息。')
        } else if (wget) {
          await send(session, `wget -O "${wget}" "${urls[0]}"`)
        } else if (curl) {
          await send(session, `curl -o "${curl}" "${urls[0]}"`)
        } else {
          if (missingWav && !voiceOnly) urls.push(wavHint)
          await send(session, urls)
        }
      })
  }
}
