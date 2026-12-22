const pkg = require('../package.json')

const detailsStyle = 'margin:10px 0;border:1px solid var(--k-color-border, #909399);border-radius:8px;background:var(--k-card-bg, transparent);color:var(--k-text-dark, inherit);overflow:hidden;box-shadow:var(--k-card-shadow, 0 1px 3px rgb(0 0 0 / 12%));transition:var(--color-transition, border-color .2s ease, background-color .2s ease)'
const summaryStyle = 'padding:9px 12px;background:var(--k-hover-bg, rgba(127, 127, 127, .12));color:var(--k-text-dark, inherit);cursor:pointer;user-select:none'
const detailsBodyStyle = 'padding:2px 14px 8px;border-top:1px solid var(--k-color-divider, rgba(127, 127, 127, .28));background:var(--k-card-bg, transparent);color:var(--k-text-dark, inherit)'

export const usage = `
<h2>🖼️ 获取图片链接调试工具</h2>
<h3>📌 插件版本：v${pkg.version}</h3>
<p>
  <a href="https://www.npmjs.com/package/koishi-plugin-get-image-link-debug" target="_blank"><img src="https://img.shields.io/npm/v/koishi-plugin-get-image-link-debug?style=flat-square&amp;logo=npm" alt="npm version"></a>
  <a href="https://npm-stat.com/charts.html?package=koishi-plugin-get-image-link-debug" target="_blank"><img src="https://img.shields.io/npm/dm/koishi-plugin-get-image-link-debug?style=flat-square&amp;logo=npm" alt="npm downloads"></a>
  <br>
  <a href="https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug" target="_blank"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&amp;logo=github&amp;logoColor=white" alt="GitHub"></a>
  <a href="https://gitee.com/vincent-zyu/koishi-plugin-get-image-link-debug" target="_blank"><img src="https://img.shields.io/badge/Gitee-C71D23?style=for-the-badge&amp;logo=gitee&amp;logoColor=white" alt="Gitee"></a>
  <br>
  <a href="https://forum.koishi.xyz/t/topic/13309" target="_blank"><img src="https://img.shields.io/badge/Koishi%20Forum-13309-5546A3?style=for-the-badge&amp;logo=https%3A%2F%2Fupload.wikimedia.org%2Fwikipedia%2Fcommons%2Ff%2Ff3%2FKoishi.js_Logo.png&amp;logoColor=white" alt="Koishi Forum"></a>
  <br>
  <a href="https://qm.qq.com/q/ZN7fxZ3qCq" target="_blank"><img src="https://img.shields.io/badge/QQ群-1085190201-12B7F5?style=flat-square&amp;logo=qq&amp;logoColor=white" alt="QQ群"></a>
</p>

<h2>💬 交流反馈</h2>
<p>🐛 Bug 反馈 / 💡 建议 / 👨‍💻 插件开发交流，欢迎加群：</p>
<p><del>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>259248174</b>（这个群G了）</del></p>
<p>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>1085190201</b> 🎉</p>
<p>💡 在群里直接艾特我，回复得更快哦~ ✨</p>

<p>🔗 从消息中的图片、视频、语音或 <code>mface</code> 元素提取原始链接，也可以生成 wget、curl 下载命令。</p>

<h3>🚀 使用方法</h3>
<details style="${detailsStyle}">
<summary style="${summaryStyle}"><b style="color: #2563eb;">🚀 使用方法</b></summary>
<div style="${detailsBodyStyle}">
<pre style="margin:8px 0;padding:10px 12px;background:var(--k-hover-bg, rgba(127, 127, 127, .12));border-radius:6px;overflow-x:auto;"><code>get-link [媒体]
gl
gl -w image.png
gl --curl image.png</code></pre>
<ul>
  <li>💬 回复一条带图片、视频或语音的消息后发送命令。</li>
  <li>🖼️ 把媒体直接附在命令后发送。</li>
  <li>⏳ 只发送命令，再在 30 秒内按提示发送媒体。</li>
</ul>
<h4>⌨️ 命令选项</h4>
<ul>
  <li>📥 <code>-w, --wget &lt;filename&gt;</code>：生成 wget 下载命令。</li>
  <li>📥 <code>-c, --curl &lt;filename&gt;</code>：生成 curl 下载命令。</li>
</ul>
<h4>🐧 语音选项（仅 QQ 官方机器人生效）</h4>
<ul>
  <li>🎵 <code>--wav-url</code>：只取 QQ 语音的 WAV 地址。</li>
  <li>📦 <code>--silk-url</code>：只取 QQ 语音的原始地址（通常为 SILK）。</li>
</ul>
<p>💡 不传选项时按 <code>qqVoiceUrlType</code> 选择语音地址（默认 WAV）。<code>--wav-url</code> 与 <code>--silk-url</code> 互斥，可临时覆盖配置。文件名不会改变音频格式。</p>
<p>其他平台忽略以上两个参数和语音配置，即使同时传入也只在 debug 日志中提示。</p>
</div>
</details>

<h3>⚙️ 配置说明</h3>
<details style="${detailsStyle}">
<summary style="${summaryStyle}"><b style="color: #16a34a;">⚙️ 配置说明</b></summary>
<div style="${detailsBodyStyle}">
<ul>
  <li>🔧 <code>enableRegisterCommand</code>：是否注册命令。</li>
  <li>⌨️ <code>commandName</code> / <code>commandAlias</code>：修改命令名和别名。</li>
  <li>💬 <code>enableQuote</code>：回复结果时是否引用原消息。</li>
  <li>💬 <code>enableQqMarkdownBashCodeBlock</code>：QQ 平台是否使用 markdown bash 代码块发送指令（启用时 QQ 平台不引用回复）。</li>
  <li>🗣️ <code>qqVoiceUrlType</code>：QQ 平台语音链接类型，<code>wav</code>（腾讯转换地址，默认）或 <code>silk</code>（原始语音）。</li>
</ul>
</div>
</details>

<details style="${detailsStyle}">
<summary style="${summaryStyle}"><b style="color: #d97706;">⚠️ 使用注意与平台说明</b></summary>
<div style="${detailsBodyStyle}">
<p><b>🧾 下载命令：</b>wget 和 curl 选项只生成命令行指令，不会由机器人执行下载。</p>
<p><b>🖼️ 多媒体消息：</b>消息中存在多个媒体时，普通模式会输出全部链接，下载命令使用第一个媒体（提取优先级：图片 → mface 表情 → 视频 → 语音）。</p>
<p><b>⏳ 链接时效：</b>平台提供的临时媒体链接可能会过期（如 QQ 官方的 rkey 链接），请及时使用。</p>
<p><b>💬 QQ 平台 markdown：</b>开启 <code>enableQqMarkdownBashCodeBlock</code> 后，QQ 官方 Bot 平台的下载命令会以 markdown 代码块形式发送（不引用回复）；该行为依赖适配器 <code>koishi-plugin-adapter-qq-crack</code> 的 markdown 支持，其他平台不受影响。</p>
<p><b>🗣️ QQ 语音格式：</b>QQ 官方 Bot 平台的原始语音通常为 SILK 编码（即使扩展名是 .mp3）。需要 WAV 时优先使用 <code>--wav-url</code> 或默认配置；腾讯的 WAV 地址可能缺失，此时会提示改用 <code>--silk-url</code>。已下载的 SILK 文件可在本机用仓库内离线脚本 <code>scripts/silk-to-wav.mjs</code> 转换为 WAV，详见 <a href="https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug/blob/master/scripts/README.md" target="_blank">scripts/README.md</a>。</p>
<p><b>🧪 调试提示：</b>本插件主要面向调试场景，作者只针对 OneBot 和 Discord 平台测试了 PNG 图片、MP3 语音、MP4 视频的下载，其他格式及其他平台不保证有效。遇到问题欢迎提 PR 或 Issue。</p>
</div>
</details>

<h3>🧰 wget 与 curl 安装说明</h3>
<p><a href="https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug#wget-curl-installation" target="_blank">📖 前往 GitHub README 查看安装说明</a><br>
<a href="https://gitee.com/vincent-zyu/koishi-plugin-get-image-link-debug#wget-curl-installation" target="_blank">📖 前往 Gitee README 查看安装说明</a></p>
`
