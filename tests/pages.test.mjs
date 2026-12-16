import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
for (const [path, lang] of [['', 'zh-CN'], ['en/', 'en']]) {
  test(lang + ' has a crawlable localized page and reciprocal language links', () => {
    const html = read(path + 'index.html')
    const canonical = 'https://123.nowdn.com/' + path
    assert.ok(html.includes('<html lang="' + lang + '">'))
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
    assert.equal(html.match(/<h1>/g).length, 1)
    const app = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
    assert.equal(app.inLanguage, lang)
    assert.equal(app.url, canonical)
    assert.ok(html.includes('https://nowdn.com/' + path + 'seller/'))
    for (const [other, href] of [['zh-CN', '/'], ['en', '/en/'], ['x-default', '/']]) {
      const pair = 'hreflang="' + other + '" href="https://123.nowdn.com' + href + '"'
      assert.ok(html.includes(pair))
      assert.equal(read('public/sitemap.xml').split(pair).length, 3)
    }
  })
}
