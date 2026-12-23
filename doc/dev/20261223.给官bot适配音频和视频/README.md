# QQ 官 Bot 音视频适配计划

**2026-12-23 · 待实现**　[详细设计、交互示例与验收表](./index.html)（下载后用浏览器打开）

目标是让 `gl` 能识别引用的 QQ 视频，能选 WAV 或原始语音链接。两个插件均不下载、不转码、不托管媒体。离线解码只放在独立脚本里。

## 先看证据

- 视频：引用视频执行 `gl -w danking.qq.mp4`，官 Bot 提示重新发媒体。用 `video/mp4` 能复现，[正文](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/src/message/decode.ts#L313-L330)和[引用](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/src/message/decode.ts#L179-L204)只匹配 `video`。仅有引用 ID 也会复现，真机仍需确认 QQ 是否附带视频。
- 语音：本地 `tmp/download/fuck.qq.mp3` 实际以 `02 23 21 53 49 4C 4B 5F 56 33` 开头，4,927 B 的 Tencent SILK V3 能解码成 1.1 秒 WAV。改扩展名不会转码。不要提交样本、真实下载链接或 rkey。
- 腾讯定义 `voice_wav_url` 与 `asr_refer_text`，字段可能缺失。[群 @](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/group_at_message_create.html) · [群全量](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/group_message_create.html) · [单聊](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/c2c_message_create.html) · [固定文档行 58–60](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E4%BA%8B%E4%BB%B6/%E7%BE%A4%40%E6%9C%BA%E5%99%A8%E4%BA%BA%E6%B6%88%E6%81%AF.md?plain=1#L58-L60)

## 两个仓库，各开一个 Draft PR

从 `koishi-dev-8/external/` 下的两个独立仓库操作。开始前复查远程、工作区和已有 PR。

| 目录 | 建议分支 | 推送与合并方向 |
| --- | --- | --- |
| `adapter-qq-crack` | `fix/qq-media-attachments` | 推到 `fork`，从 `VincentZyu233` 向 [上游](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack) `main` 提交 |
| `get-image-link-debug` | `feat/qq-voice-urls` | 推到 `github`，向[同仓库](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug) `master` 提交。`origin` 是 Gitee |

本地适配器 `d2f5a85` 落后 `origin/main` 17 个提交，基线为 [1.0.38 · 90019b0](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/package.json#L1-L8)。先 fetch 并快进 main，再建分支。不要改旁边的 `adapter-qq-crack-vincentzyu-fork`。gl 基线为 [eeee15c](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug/blob/eeee15c5187fba0b7e5ac8bfbda98aad04f51fe5/package.json#L1-L8)。

### 适配器 · 三个独立提交

1. `refactor(message)` 抽取普通与引用附件的共用解码，保持图片、群文件、语音、旧视频和元素顺序。
2. `fix(message)` 保留 `video`，增加 `video/*`，覆盖群聊、单聊及引用中的 `video/mp4`。
3. `feat(message)` 补全[顶层](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/src/types.ts#L302-L311)和[引用](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/src/types.ts#L1624-L1642)附件类型。保留 `audio.src = url`，选填 `wavUrl`、`asr`、`filename`、`size`。ASR 不进入指令正文。每步附[回归测试](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/test/qq.test.cjs#L1-L43)。

PR 正文或评论附腾讯文档及[群 @](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E4%BA%8B%E4%BB%B6/%E7%BE%A4%40%E6%9C%BA%E5%99%A8%E4%BA%BA%E6%B6%88%E6%81%AF.md?plain=1#L58-L60)、[全量](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E4%BA%8B%E4%BB%B6/%E7%BE%A4%E6%B6%88%E6%81%AF%EF%BC%88%E5%85%A8%E9%87%8F%E6%A8%A1%E5%BC%8F%EF%BC%89.md?plain=1#L61-L63)、[单聊](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E5%8D%95%E8%81%8A%E6%B6%88%E6%81%AF/%E4%BA%8B%E4%BB%B6/%E5%8D%95%E8%81%8A%E6%B6%88%E6%81%AF%E4%BA%8B%E4%BB%B6.md?plain=1#L55-L57)的固定提交行号。区分模拟复现和实机结果。

### gl · 至少三个独立提交

1. `feat(qq)` 在 [config.ts](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug/blob/eeee15c5187fba0b7e5ac8bfbda98aad04f51fe5/src/config.ts#L3-L17) 增加 `qqVoiceUrlType` 单选框（`wav` 默认、`silk` 原始）。[三个输入入口](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug/blob/eeee15c5187fba0b7e5ac8bfbda98aad04f51fe5/src/index.ts#L56-L130)共用选择逻辑，覆盖引用、直接附带、30 秒追问。补参数测试。
2. `feat(scripts)` 增加 `scripts/silk-to-wav.mjs`，仅开发依赖 [silk-wasm](https://github.com/idranme/silk-wasm)。按文件头识别，解码为 24 kHz 单声道 PCM16，封装 WAV，默认拒绝覆盖。无需 FFmpeg 或 Koishi。
3. `docs` 同步 `readme.md`、`src/usage.ts`、`scripts/README.md`，说明参数、格式限制与离线脚本。勿把脚本打入运行时。

## 指令契约

| 指令 | QQ 语音预期 |
| --- | --- |
| `gl` | 按配置选择，默认 WAV |
| `gl --wav-url -w audio.wav` | 只取 `wavUrl`，生成 wget 命令 |
| `gl --silk-url -c audio.silk` | 只取原始 `src`，生成 curl 命令，实际编码取决于腾讯 |
| `gl --wav-url --silk-url` | 提示互斥，不进入追问 |

两个参数都可单独用或搭配 `-w`、`-c`。显式选择优先于配置。缺 WAV 时明确提示 `gl --silk-url`，禁止静默回退。保留非 QQ 平台和图片、视频的既有行为。不要新增 `--raw`。

## 交付与验证

- 仅用 Yarn 管理工作区。适配器运行 `node --test test/qq.test.cjs`。从工作区根分别运行 `yarn build adapter-qq-crack`、`yarn build get-image-link-debug`。
- 本机 `yarn dev` 直接加载两个 `src/index.ts`，HMR 监听 `external`。首次跨版本同步涉及文件迁移，必要时重启一次，避免启动重复实例。
- 用两条分支联调 QQ 引用视频、语音两种地址与缺字段，回归 OneBot、Discord。保留测试记录，未实测的项标为待验。
- 每边至少三个有效提交，首笔提交后可先开草稿。提交尾注格式见详细版。保留本地分支待用户测试和后续 review，不合并、不发布。
