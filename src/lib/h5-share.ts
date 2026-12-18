import { Parser } from 'htmlparser2'

const thumbnailQuery =
  'x-oss-process=image/resize,w_120,m_lfit/format,png/quality,q_80'

function shareImage(html: string, siteOrigin: string) {
  let imageUrl = new URL('/jqW5VZWRkOFTnfh44oRZqVTv2lV9I9.jpg', siteOrigin)
  const parser = new Parser({
    onopentag(tag, attrs) {
      if (
        tag !== 'img' ||
        !attrs.src?.trim() ||
        !URL.canParse(attrs.src, siteOrigin)
      )
        return

      const url = new URL(attrs.src, siteOrigin)
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return

      if (!url.searchParams.has('x-oss-process')) {
        url.search += (url.search ? '&' : '?') + thumbnailQuery
      }
      imageUrl = url
      parser.pause()
    }
  })
  parser.end(html)
  return imageUrl.href
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function renderShareHead(html: string, title: string, pageUrl: string) {
  const imageUrl = shareImage(html, new URL(pageUrl).origin)
  return `<title>${escapeHtml(title || '预览')}</title>
    <meta property="og:title" content="${escapeHtml(title || '分享标题')}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="article" />`
}
