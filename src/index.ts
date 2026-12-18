import { Context, h } from 'koishi'
import { Config } from './config'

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

  const extractUrl = (content: string) => {
    const urls = h.select(content, 'img').map(item => item.attrs.src)
    if (urls?.length > 0) {
      return urls
    }
    const mfaceUrls = h.select(content, 'mface').map(item => item.attrs.url)
    if (mfaceUrls?.length > 0) {
      return mfaceUrls
    }
    const videoUrls = h.select(content, 'video').map(item => item.attrs.src)
    if (videoUrls?.length > 0) {
      return videoUrls
    }
    const audioUrls = h.select(content, 'audio').map(item => item.attrs.src)
    if (audioUrls?.length > 0) {
      return audioUrls
    }
    const recordUrls = h.select(content, 'record').map(item => item.attrs.src)
    return recordUrls?.length > 0 ? recordUrls : null
  }

  if (config.enableRegisterCommand) {
    ctx.command(`${config.commandName} [媒体]`)
      .alias(config.commandAlias)
      .option('wget', '-w, --wget <filename:string> 输出 wget 下载命令')
      .option('curl', '-c, --curl <filename:string> 输出 curl 下载命令')
      .action(async ({ session, options }, 图片) => {
        const wgetFile = (options as any).wget as string | undefined
        const curlFile = (options as any).curl as string | undefined
        const quoteMessage = session.quote?.content
        let urlSelect

        if (quoteMessage) {
          urlSelect = extractUrl(quoteMessage)
          logger.info('触发回复的目标消息内容： ', quoteMessage)
          if (!urlSelect) {
            await send(session, '📛 请回复带有图片、视频或语音的消息。')
            return
          } else {
            if (wgetFile) {
              const wgetCommandStr = `wget -O "${wgetFile}" "${urlSelect[0]}"`
              const output = wgetCommandStr
              await send(session, output)
            } else if (curlFile) {
              const curlCommandStr = `curl -o "${curlFile}" "${urlSelect[0]}"`
              const output = curlCommandStr
              await send(session, output)
            } else {
              await send(session, urlSelect)
            }
            return
          }
        } else if (图片) {
          urlSelect = extractUrl(图片)
          logger.info('用户直接输入的图片内容为： ', urlSelect)
          if (!urlSelect) {
            await send(session, '📛 请回复带有图片、视频或语音的消息。')
            return
          } else {
            if (wgetFile) {
              const wgetCommandStr = `wget -O "${wgetFile}" "${urlSelect[0]}"`
              const output = wgetCommandStr
              await send(session, output)
            } else if (curlFile) {
              const curlCommandStr = `curl -o "${curlFile}" "${urlSelect[0]}"`
              const output = curlCommandStr
              await send(session, output)
            } else {
              await send(session, urlSelect)
            }
            return
          }
        } else {
          await send(session, '🖼️ 请发送图片、视频或语音：')
          const image = await session.prompt(30000)
          urlSelect = extractUrl(image)
          logger.info('用户输入： ', image)
          if (!urlSelect) {
            await send(session, '❌ 输入的内容无效。')
            return
          } else {
            if (wgetFile) {
              const wgetCommandStr = `wget -O "${wgetFile}" "${urlSelect[0]}"`
              const output = wgetCommandStr
              await send(session, output)
            } else if (curlFile) {
              const curlCommandStr = `curl -o "${curlFile}" "${urlSelect[0]}"`
              const output = curlCommandStr
              await send(session, output)
            } else {
              await send(session, urlSelect)
            }
            return
          }
        }
      })
  }
}
