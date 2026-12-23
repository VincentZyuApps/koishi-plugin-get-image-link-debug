const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { test } = require('node:test')
const { encode } = require('silk-wasm')

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'gl-silk-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function convert(input, output) {
  return spawnSync(process.execPath, [resolve(__dirname, '../scripts/silk-to-wav.mjs'), input, output], {
    encoding: 'utf8', timeout: 10000,
  })
}

test('相同的 0x02 和 0x03 语音生成相同的 PCM WAV，且不覆盖文件', async t => {
  const dir = tempDir(t)
  // 合成 200 毫秒正弦波，避免把真实语音和临时下载地址提交进仓库。
  const pcm = Buffer.alloc(9600)
  for (let i = 0; i < pcm.length / 2; i++) {
    pcm.writeInt16LE(Math.round(8000 * Math.sin(2 * Math.PI * 440 * i / 24000)), i * 2)
  }
  const { data } = await encode(pcm, 24000)
  assert.equal(data[0], 0x02)
  const outputs = []
  for (const prefix of [0x02, 0x03]) {
    const source = Buffer.from(data)
    source[0] = prefix
    const input = join(dir, 'sample-' + prefix + '.mp3')
    const output = join(dir, 'result-' + prefix + '.wav')
    writeFileSync(input, source)
    const result = convert(input, output)
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(readFileSync(input), source)
    const wav = readFileSync(output)
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE')
    assert.equal(wav.readUInt32LE(4), wav.length - 8)
    assert.equal(wav.readUInt16LE(20), 1)
    assert.equal(wav.readUInt16LE(22), 1)
    assert.equal(wav.readUInt32LE(24), 24000)
    assert.equal(wav.readUInt16LE(34), 16)
    assert.equal(wav.readUInt32LE(40), pcm.length)
    assert.ok(wav.subarray(44).some(byte => byte !== 0))
    outputs.push(wav)
    assert.equal(convert(input, output).status, 1)
    assert.deepEqual(readFileSync(output), wav)
  }
  assert.deepEqual(outputs[0], outputs[1])
})

test('无效文件头、缺少音频帧及截断帧均不生成 WAV', t => {
  const dir = tempDir(t)
  const input = join(dir, 'invalid.silk')
  const output = join(dir, 'invalid.wav')
  for (const sample of ['', 'RIFF', '\x03#!SILK_V2', '\x02#!SILK_V3', '\x03#!SILK_V3\x0b\0a']) {
    writeFileSync(input, sample)
    assert.equal(convert(input, output).status, 1)
    assert.equal(existsSync(output), false)
  }
})
