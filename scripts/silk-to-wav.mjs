#!/usr/bin/env node
// 离线 SILK → WAV 转换工具：仅读取本地文件，不发起任何网络请求。
// 用法：
//   node scripts/silk-to-wav.mjs <输入文件> [输出文件]
// 示例：
//   node scripts/silk-to-wav.mjs audio.silk
//   node scripts/silk-to-wav.mjs audio.slk output.wav
//   node scripts/silk-to-wav.mjs misnamed.mp3 output.wav

import { isSilk, decode } from 'silk-wasm'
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

// QQ 样本以 0x02 前缀 + #!SILK_V3 开头，isSilk 已兼容该格式。
let silkBuffer = inputBuffer
if (!(await isSilk(silkBuffer))) {
  // 尝试去掉 0x02 前缀再检测。
  if (inputBuffer[0] === 0x02) {
    const withoutPrefix = inputBuffer.subarray(1)
    if (await isSilk(withoutPrefix)) {
      silkBuffer = withoutPrefix
    } else {
      fail('输入文件不是 SILK 格式（无法识别 #!SILK_V3 文件头）。')
    }
  } else {
    fail('输入文件不是 SILK 格式（无法识别 #!SILK_V3 文件头）。')
  }
}

const SAMPLE_RATE = 24000
let pcm
try {
  const result = await decode(silkBuffer, SAMPLE_RATE)
  // decode 返回的 data 可能来自更大的底层 ArrayBuffer，必须保留有效区间。
  pcm = result.data instanceof Uint8Array
    ? (result.data.byteOffset === 0 && result.data.byteLength === result.data.buffer.byteLength
      ? result.data
      : new Uint8Array(result.data.buffer, result.data.byteOffset, result.data.byteLength))
    : new Uint8Array(result.data)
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
