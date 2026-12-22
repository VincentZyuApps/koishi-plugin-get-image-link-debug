# SILK 转 WAV 离线脚本

将 QQ 语音下载得到的 SILK 文件（可能被误命名为 `.mp3`）在本机转换为 WAV，便于播放和编辑。

- 仅读取本地文件，不发起任何网络请求
- 无需 FFmpeg 或 Koishi，Node.js 18+ 即可
- 按文件头识别 SILK V3，兼容 QQ 样本的 `0x02` 和 `0x03` 前缀。脚本只在内存中处理前缀，保留原文件

## 用法

```shell
node scripts/silk-to-wav.mjs audio.silk
node scripts/silk-to-wav.mjs audio.slk output.wav
node scripts/silk-to-wav.mjs misnamed.mp3 output.wav
node scripts/silk-to-wav.mjs misnamed.wav decoded.wav
```

- 省略输出文件时，默认在输入文件同目录生成同名 `.wav`
- 目标文件已存在时拒绝覆盖。若原始 SILK 误存为 `.wav`，请显式指定另一个输出文件名
- 解码失败或非 SILK 文件以非零退出码结束，不会留下伪 WAV

## 获取 SILK 文件

使用 `gl --silk-url -c voice.silk` 获取原始语音地址并用 curl 下载，得到通常为 SILK V3 编码的文件（QQ 官方 Bot 平台）。

## 转换说明

- 解码输出为 24 kHz、单声道、16 位小端 PCM
- WAV 头固定 44 字节，`RIFF` 长度 = 36 + PCM 长度
- 脚本会输出 PCM 字节数、采样率与时长
