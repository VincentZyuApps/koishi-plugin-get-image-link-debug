const assert = require('node:assert/strict')
const { test } = require('node:test')
const { Context, h } = require('koishi')
const { apply, Config } = require('../lib')

const raw = 'https://example.invalid/raw.mp3?a=1&rkey=test'
const wav = 'https://example.invalid/audio.wav?a=2&rkey=test'
const video = 'https://example.invalid/video.mp4'
const audio = h.audio(raw, { wavUrl: wav, asr: '测试语音内容' }).toString()
const bare = h.audio(raw).toString()

// 用 Koishi 解析选项，在平台发送边界记录目标、消息元素和原会话。
async function run(args, {
  platform = 'qq', direct = false, entry = 'quote', media = audio,
  config = {}, rejectMarkdown = false,
} = {}) {
  const ctx = new Context()
  const logs = []
  const sent = []
  const logger = Object.fromEntries(['debug', 'info', 'warn'].map(level =>
    [level, (...args) => logs.push([level, ...args])]))
  apply({ command: ctx.command.bind(ctx), logger }, Config(config))
  const command = ctx.$commander.get('get-link')
  const argv = command.parse(entry === 'inline' ? args + ' ' + media : args)
  assert.equal(argv.error, '')

  const session = {
    platform, isDirect: direct, channelId: direct ? 'private:u' : 'g', messageId: 'mid',
    event: { referrer: 'test' },
    quote: entry === 'quote' ? { content: media } : undefined,
    async prompt(ms) {
      assert.equal(ms, 30000)
      return media
    },
    async send(fragment) {
      return this.bot.sendMessage(this.channelId, fragment, this.event.referrer, { session: this })
    },
    bot: {
      async sendMessage(id, fragment, referrer, options) {
        const nodes = h.normalize(fragment)
        const markdown = nodes.find(el => el.type === 'markdown')
        const text = (markdown?.children ?? nodes).filter(el => el.type === 'text')
          .map(el => el.attrs.content).join('')
        sent.push({ id, text, markdown: !!markdown, sameSession: options?.session === session, referrer })
        if (markdown && rejectMarkdown) throw new Error('模拟失败 ' + raw)
        return ['result']
      },
    },
  }
  try {
    await command.execute({ ...argv, session })
    assert.doesNotMatch(JSON.stringify(logs), /example\.invalid|rkey|测试语音内容/)
    return { sent, logs, text: sent.at(-1)?.text }
  } finally {
    await ctx.stop()
  }
}

for (const [entry, label] of Object.entries({ quote: '引用消息', inline: '随命令附带媒体', prompt: '追问' })) {
  test(label + '时 QQ 默认取 WAV，显式选项覆盖配置', async () => {
    assert.equal((await run('', { entry })).text, wav)
    assert.equal((await run('-w test.wav', { entry })).text,
      '```bash\nwget -O "test.wav" "' + wav + '"\n```')
    const config = { qqVoiceUrlType: 'silk' }
    assert.equal((await run('', { entry, config })).text, raw)
    assert.equal((await run('--wav-url', { entry, config })).text, wav)
    assert.equal((await run('--silk-url', { entry })).text, raw)
  })

  test(label + '时缺少 WAV 不生成错误的下载命令', async () => {
    const result = await run('-w test.wav', { entry, media: bare })
    assert.match(result.text, /--silk-url/)
    assert.doesNotMatch(result.text, /wget|example\.invalid/)
    assert.equal((await run('--silk-url', { entry, media: bare })).text, raw)
  })
}

test('QQ 同时选择两种语音时直接提示，不进入追问', async () => {
  const { sent, text } = await run('--wav-url --silk-url', { entry: 'prompt' })
  assert.equal(sent.length, 1)
  assert.match(text, /只能选择/)
})

test('默认保留混合媒体的提取优先级，显式语音选项不会下载视频', async () => {
  const media = audio + h.video(video)
  assert.equal((await run('', { media })).text, video + '\n' + wav)
  assert.ok((await run('-w v.mp4', { media })).text.includes(video))
  assert.equal((await run('--wav-url', { media })).text, wav)
  assert.match((await run('--wav-url -w a.wav', { media: h.video(video).toString() })).text, /没有可提取的语音/)
  assert.equal((await run('', { media: h('record', { src: raw, wavUrl: wav }).toString() })).text, wav)
})

for (const platform of ['onebot', 'discord']) {
  test(platform + ' 忽略语音配置和两个选项，仅显式传参时记录 debug', async () => {
    const plain = await run('', { platform })
    assert.equal(plain.text, raw)
    assert.equal(plain.logs.length, 0)
    for (const args of ['--wav-url', '--silk-url', '--wav-url --silk-url']) {
      const { sent, logs, text } = await run(args + ' -c a.mp3', { platform })
      assert.equal(text, 'curl -o "a.mp3" "' + raw + '"')
      assert.equal(sent.length, 1)
      assert.deepEqual(logs.map(([level]) => level), ['debug'])
      assert.equal((await run(args, { platform, media: h.video(video).toString() })).text, video)
    }
  })
}

for (const direct of [true, false]) {
  test((direct ? '私聊' : '群聊') + '追问和 Markdown 使用同一回复会话', async () => {
    const { sent } = await run('-w a.wav', { direct, entry: 'prompt' })
    assert.deepEqual(sent.map(m => m.markdown), [false, true])
    for (const m of sent) {
      assert.equal(m.id, direct ? 'private:u' : 'g')
      assert.equal(m.referrer, 'test')
      assert.ok(m.sameSession)
    }
  })
}

test('Markdown 失败时回退一次，日志不包含异常中的 URL', async () => {
  const { sent, text, logs } = await run('--silk-url -c a.silk', { rejectMarkdown: true })
  assert.deepEqual(sent.map(m => m.markdown), [true, false])
  assert.equal(text, 'curl -o "a.silk" "' + raw + '"')
  assert.deepEqual(logs.map(([level]) => level), ['warn'])
})
