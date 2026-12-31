// Cloudflare Pages Function 中间件：
// 把 Pages 生产别名 pinea-site.pages.dev 永久重定向到自定义域名，避免重复内容。
// 预览部署别名（<hash>.pinea-site.pages.dev）保留直连，用于上线前检查。
//
// 资源缓存不在这里处理：Pages 会覆盖静态资源的 Cache-Control，所以 CSS/JS
// 采用内容哈希文件名（site.<hash>.css / .js），由 scripts/hash-assets.mjs 维护。

const CANONICAL_ORIGIN = 'https://pinea.zhangjh.cn'
const LEGACY_HOSTS = new Set(['pinea-site.pages.dev'])

export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (LEGACY_HOSTS.has(url.hostname)) {
    return Response.redirect(CANONICAL_ORIGIN + url.pathname + url.search, 301)
  }
  return context.next()
}
