#!/usr/bin/env node
// 离线 SILK → WAV 转换工具：仅读取本地文件，不发起任何网络请求。
// 用法：
//   node scripts/silk-to-wav.mjs <输入文件> [输出文件]
// 示例：
//   node scripts/silk-to-wav.mjs audio.silk
//   node scripts/silk-to-wav.mjs audio.slk output.wav
//   node scripts/silk-to-wav.mjs misnamed.mp3 output.wav

import { decode } from 'silk-wasm'
import { readFileSync, writeFileSync, openSync, closeSync, mkdirSync } from 'node:fs'
import { parse, dirname, join } from 'node:path'

function fail(message) {
  console.error(`✗ ${message}`)
  process.exit(1)
}

const input = process.argv[2]
if (!input) fail('用法：node scripts/silk-to-wav.mjs <输入文件> [输出文件]')

let inputBuffer
try {
  inputBuffer = readFileSync(input)
} catch (e) {
  fail(`无法读取输入文件：${e.message}`)
}
if (!inputBuffer.length) fail('输入文件为空。')

const magic = Buffer.from('#!SILK_V3')
const offset = inputBuffer[0] === 0x02 || inputBuffer[0] === 0x03 ? 1 : 0
if (!inputBuffer.subarray(offset, offset + magic.length).equals(magic)) {
  fail('输入文件不是 SILK 格式（无法识别 #!SILK_V3 文件头）。')
}

// 解码库对只有文件头或帧被截断的输入也可能输出 PCM。先逐帧校验长度。
let hasAudio = false
for (let pos = offset + magic.length; pos < inputBuffer.length;) {
  if (pos + 2 > inputBuffer.length) fail('SILK 帧长度字段不完整。')
  const size = inputBuffer.readInt16LE(pos)
  pos += 2
  if (size === -1 && pos === inputBuffer.length) break // 标准 SILK 文件可带结束标记
  if (size < 0 || pos + size > inputBuffer.length) fail('SILK 帧长度无效或文件已截断。')
  if (size > 0) hasAudio = true
  pos += size
}
if (!hasAudio) fail('SILK 文件没有音频帧。')

// silk-wasm 3.7.1 能识别 0x03 文件头，但解码时需要 QQ 的 0x02 前缀。
// 仅修改通过完整文件头校验的内存缓冲区，保留源文件及全部帧数据。
if (inputBuffer[0] === 0x03) inputBuffer[0] = 0x02

const SAMPLE_RATE = 24000
let pcm
try {
  pcm = (await decode(inputBuffer, SAMPLE_RATE)).data
} catch (e) {
  fail(`SILK 解码失败：${e?.message ?? e}`)
}
if (!pcm.length) fail('SILK 解码结果为空。')

// 封装单声道 PCM16 小端 RIFF/WAVE 头（44 字节）。
const wavHeader = Buffer.alloc(44)
wavHeader.write('RIFF', 0)
wavHeader.writeUInt32LE(36 + pcm.length, 4)
wavHeader.write('WAVE', 8)
wavHeader.write('fmt ', 12)
wavHeader.writeUInt32LE(16, 16)          // fmt 块长度
wavHeader.writeUInt16LE(1, 20)           // PCM
wavHeader.writeUInt16LE(1, 22)           // 单声道
wavHeader.writeUInt32LE(SAMPLE_RATE, 24) // 采样率
wavHeader.writeUInt32LE(SAMPLE_RATE * 2, 28) // 字节率 = 采样率 × 2 B
wavHeader.writeUInt16LE(2, 32)           // 每帧 2 B
wavHeader.writeUInt16LE(16, 34)          // 位深
wavHeader.write('data', 36)
wavHeader.writeUInt32LE(pcm.length, 40)

const defaultOutput = join(dirname(input), parse(input).name.replace(/\.(silk|slk|mp3|wav)$/i, '') + '.wav')
const output = process.argv[3] || defaultOutput

// 默认拒绝覆盖：目标存在时以独占模式写入会直接抛错。
try {
  mkdirSync(dirname(output), { recursive: true })
  const fd = openSync(output, 'wx')
  try {
    writeFileSync(fd, Buffer.concat([wavHeader, pcm]))
  } finally {
    closeSync(fd)
  }
} catch (e) {
  if (e.code === 'EEXIST') fail(`目标文件已存在，拒绝覆盖：${output}`)
  fail(`写入失败：${e.message}`)
}

const durationSeconds = (pcm.length / (SAMPLE_RATE * 2)).toFixed(2)
console.log(`✓ 已生成 ${output}`)
console.log(`  PCM ${pcm.length} B · ${SAMPLE_RATE} Hz · 单声道 PCM16 · 约 ${durationSeconds} 秒`)
