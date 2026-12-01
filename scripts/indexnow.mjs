// Tells Bing (and other IndexNow engines) that the public pages changed.
// Run after a deploy: node scripts/indexnow.mjs
// The key file is public/1efba5d7cb7c4118df853637d1a1d7f5.txt; the key itself is not a secret.
const host = 'time24.pro'
const key = '1efba5d7cb7c4118df853637d1a1d7f5'

const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text()
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
})
console.log(`IndexNow: ${res.status} for ${urlList.length} URLs`)
if (!res.ok && res.status !== 202) process.exit(1)
