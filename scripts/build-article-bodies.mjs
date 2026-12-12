// Inlines content/articles/*.mdx into src/generated/articleBodies.json so the
// site never reads the filesystem at request time. Cloudflare Workers have no
// project files on disk; Vercel did. Runs as part of `prebuild`.
import fs from 'node:fs'
import path from 'node:path'

const dir = path.join(process.cwd(), 'content', 'articles')
const out = path.join(process.cwd(), 'src', 'generated', 'articleBodies.json')

const bodies = {}
for (const file of fs.readdirSync(dir).sort()) {
  if (!file.endsWith('.mdx')) continue
  bodies[file.slice(0, -4)] = fs.readFileSync(path.join(dir, file), 'utf8')
}

fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(bodies))
console.log(`build-article-bodies: ${Object.keys(bodies).length} articles`)
