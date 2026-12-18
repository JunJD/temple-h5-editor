import assert from 'node:assert/strict'
import test from 'node:test'
import { DomUtils, parseDocument } from 'htmlparser2'
import { renderShareHead } from './h5-share'

const pageUrl = 'https://kls.wxkltx.cn/h5/example'
const resize = 'x-oss-process=image/resize,w_120,m_lfit/format,png/quality,q_80'

function readShareHead(content: string, title = '测试', link = pageUrl) {
  const { children } = parseDocument(renderShareHead(content, title, link))
  const titles = DomUtils.getElementsByTagName('title', children)
  assert.equal(titles.length, 1)
  const metas = DomUtils.getElementsByTagName('meta', children)
  return {
    title: DomUtils.textContent(titles[0]),
    og: Object.fromEntries(
      metas.map(({ attribs }) => [attribs.property, attribs.content])
    )
  }
}

test('uses the first real cover image from a saved page', () => {
  const html = `
    <!-- <img src="/comment.jpg"> -->
    <script>const markup = '<img src="/product.jpg">'</script>
    <img src="data:image/png;base64,AA==">
    <img class="cover" src='/uploads/cover.jpg'>
    <img src="https://example.org/second.jpg">`

  assert.equal(
    readShareHead(html).og['og:image'],
    `https://kls.wxkltx.cn/uploads/cover.jpg?${resize}`
  )
})

test('uses the default image for an editor page with only dynamic product images', () => {
  const html = `
    <script>const markup = '<img src="'.concat(e.image || e.defaultImage, '">')</script>
    <img src="data:image/png;base64,AA==">`

  assert.equal(
    readShareHead(html).og['og:image'],
    'https://kls.wxkltx.cn/jqW5VZWRkOFTnfh44oRZqVTv2lV9I9.jpg'
  )
})

test('round-trips the page title and share link through the rendered markup', () => {
  const title = `祈福 "迎新" & 家人的 '心愿'\n<登记>`
  const link = pageUrl + `?title="迎新"&name=O'Neil`
  const head = readShareHead('', title, link)

  assert.equal(head.title, title)
  assert.equal(head.og['og:title'], title)
  assert.equal(head.og['og:url'], link)
  assert.equal(head.og['og:type'], 'article')
})
