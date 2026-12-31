// 为无构建步骤的静态站生成带内容哈希的 CSS/JS 文件名，并同步五页的引用。
// 修改 assets/css/site.*.css 或 assets/js/site.*.js 后运行：
//   node scripts/hash-assets.mjs
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PAGES = ['index.html', 'features.html', 'bench.html', 'faq.html', 'download.html']

function hashOf(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)
}

const pages = new Map(PAGES.map((f) => [f, readFileSync(join(root, f), 'utf8')]))

for (const [kind, ext] of [['css', '.css'], ['js', '.js']]) {
  const dir = join(root, 'assets', kind)
  const hashed = new RegExp(`^site\\.[0-9a-f]{8}${ext}$`)
  const names = readdirSync(dir).filter((f) => f === `site${ext}` || hashed.test(f))
  if (names.length !== 1) {
    throw new Error(`assets/${kind}/ 下应只有一个 site${ext} 或 site.<hash>${ext}，实际：${names.join(', ') || '无'}`)
  }
  const current = names[0]
  const target = `site.${hashOf(join(dir, current))}${ext}`
  if (current !== target) {
    renameSync(join(dir, current), join(dir, target))
    console.log(`assets/${kind}/${current} -> ${target}`)
  }
  const refRe = new RegExp(`assets/${kind}/site[^"']*`, 'g')
  const ref = `assets/${kind}/${target}`
  for (const [file, html] of pages) {
    pages.set(file, html.replace(refRe, ref))
  }
}

for (const [file, html] of pages) {
  const path = join(root, file)
  if (readFileSync(path, 'utf8') !== html) {
    writeFileSync(path, html)
    console.log(`updated ${file}`)
  }
}
