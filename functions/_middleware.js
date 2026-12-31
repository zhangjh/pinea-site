// Cloudflare Pages Function 中间件：把 Pages 生产别名 pinea-site.pages.dev
// 永久重定向到自定义域名，避免与 pinea.zhangjh.cn 产生重复内容。
// 预览部署别名（<hash>.pinea-site.pages.dev）保留直连，用于上线前检查。

const CANONICAL_ORIGIN = 'https://pinea.zhangjh.cn'
const LEGACY_HOSTS = new Set(['pinea-site.pages.dev'])

export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (LEGACY_HOSTS.has(url.hostname)) {
    return Response.redirect(CANONICAL_ORIGIN + url.pathname + url.search, 301)
  }
  return context.next()
}
