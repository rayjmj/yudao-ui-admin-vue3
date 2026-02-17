#!/usr/bin/env node
/**
 * 多语言提取脚本：扫描 src 中的中文文案，生成可合并的 locale 模板
 * 用法: node scripts/i18n-extract.mjs
 * 输出: scripts/i18n-extract-output.json（可参考合并到 zh-CN/en/ja）
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.join(__dirname, '../src')
const outputPath = path.join(__dirname, 'i18n-extract-output.json')

const ZH_REGEX = /[\u4e00-\u9fa5]{2,}/g

// 需要提取的常见属性
const ATTR_PATTERNS = [
  /(?:label|title|placeholder|message|text|tip|hint|btnText|headerTitle)\s*:\s*['"`]([^'"`]+)['"`]/g,
  />\s*([^<]*[\u4e00-\u9fa5]+[^<]*)\s*</g,
  /['"`]([^'"`]*[\u4e00-\u9fa5]{2,}[^'"`]*)['"`]/g
]

const collected = new Map() // key -> { zh, count, files }

function extractFromFile(filePath, content) {
  const relPath = path.relative(srcDir, filePath)
  const matches = []
  for (const pattern of ATTR_PATTERNS) {
    let m
    while ((m = pattern.exec(content)) !== null) {
      const text = m[1].trim()
      if (text.length >= 2 && ZH_REGEX.test(text) && !text.startsWith('sys.') && !text.startsWith('common.')) {
        matches.push(text)
      }
    }
  }
  for (const text of matches) {
    const key = text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '_').slice(0, 40)
    const fullKey = `extracted.${key}`
    if (!collected.has(fullKey)) {
      collected.set(fullKey, { zh: text, count: 0, files: [] })
    }
    const entry = collected.get(fullKey)
    entry.count++
    if (!entry.files.includes(relPath)) entry.files.push(relPath)
  }
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') {
      walkDir(full)
    } else if (e.isFile() && /\.(vue|tsx?|jsx?)$/.test(e.name)) {
      try {
        const content = fs.readFileSync(full, 'utf-8')
        extractFromFile(full, content)
      } catch (_) {}
    }
  }
}

walkDir(srcDir)

const result = {
  _meta: {
    generated: new Date().toISOString(),
    totalKeys: collected.size,
    usage: '将 extracted 下的 key 合并到 src/locales/zh-CN.ts、en.ts、ja.ts'
  },
  extracted: {}
}

for (const [key, { zh, count, files }] of collected) {
  const shortKey = key.replace('extracted.', '')
  result.extracted[shortKey] = { zh, en: zh, ja: zh, count, files: files.slice(0, 2) }
}

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8')
console.log(`[i18n-extract] 已提取 ${collected.size} 条文案 -> ${outputPath}`)
console.log('请打开输出文件，将 extracted 下的条目合并到 zh-CN.ts、en.ts、ja.ts')
console.log('推荐：新增 pages 或 crud 命名空间，按模块分批合并')
