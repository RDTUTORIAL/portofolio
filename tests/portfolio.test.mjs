import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8')
const origin = 'https://www.daniswara.cv'
const name = 'Kadek Daniswara Bala Pradana'

for (const [path, file] of [['/', 'index.html'], ['/card', 'card/index.html']]) {
  test(`${path} identifies the same developer in the published HTML and share preview`, () => {
    const html = read(file)
    const canonical = origin + path
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`))
    assert.ok(html.includes(`property="og:url" content="${canonical}"`))
    assert.ok(html.includes(`property="og:image" content="${origin}/og-image.webp"`))
    assert.ok(html.includes(`<title>${name}`))
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])
    const person = data['@graph'].find(item => item['@type'] === 'Person')
    assert.equal(person.name, name)
    assert.equal(person['@id'], origin + '/#person')
    for (const alias of ['Kadek Daniswara', 'Daniswara', 'Danis']) {
      assert.ok(person.alternateName.includes(alias))
    }
    const page = data['@graph'].find(item => item.url === canonical && item.mainEntity)
    assert.equal(page.mainEntity['@id'], person['@id'])
    assert.equal(html.match(/<h1[ >]/g)?.length, 1)
    assert.ok(html.split('<body>')[1].includes(name))
  })
}

test('the HTML alternative contains real projects and accessible public destinations', () => {
  const main = read('index.html').split('<body>')[1]
  for (const text of ['Iraga Coffee', 'Clinico', 'CDN Panel', 'Ayo Buat Penjor', 'Laravel', 'React', 'Badung', 'software developer']) {
    assert.ok(main.includes(text), text)
  }
  assert.ok(main.includes('href="https://www.iragacoffee.com/"'))
  assert.ok(main.includes('href="/card"'))
  assert.doesNotMatch(main, /href="#"|MoneTune|TimberKitty|Young Multi/)
  const card = read('card/index.html').split('<body>')[1]
  assert.ok(card.includes('href="https://github.com/RDTUTORIAL"'))
  assert.ok(card.includes('href="/"'))
})

test('robots.txt advertises only the production sitemap and its two canonical pages', () => {
  assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
  const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  assert.deepEqual(urls, [origin + '/', origin + '/card'])
})

test('each gallery and studio entry appears once and has its local artwork', async () => {
  const { UNIQUE_PROJECTS } = await import('../src/data/galleryProjects.js')
  const { CONTENT_DATA } = await import('../src/components/canvas/rooms/Studio/contentData.js')
  const projects = [...UNIQUE_PROJECTS, ...CONTENT_DATA]
  const html = read('index.html')
  const articles = [...html.matchAll(/<article>(.*?)<\/article>/gs)].map(match => match[1])
  assert.equal(articles.length, projects.length)
  for (const project of projects) {
    const title = project.title.replaceAll('&', '&amp;')
    const matches = articles.filter(article => article.includes('>' + title + '<'))
    assert.equal(matches.length, 1, project.title)
    if (project.url === '#') assert.doesNotMatch(matches[0], /href=/)
    else {
      assert.equal(new URL(project.url).protocol, 'https:')
      assert.ok(matches[0].includes('href="' + project.url + '"'))
    }
    for (const image of [project.front || project.frontTexture, project.painted || project.paintedFrontTexture]) {
      assert.ok(readFileSync(new URL('../dist' + image, import.meta.url)).length, image)
    }
  }
})

test('preview serves both public paths directly and returns 404 for unknown paths', async t => {
  const { preview } = await import('vite')
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  for (const path of ['/', '/card', '/card/']) {
    const response = await fetch(base + path + '?ref=demo', { redirect: 'manual' })
    assert.equal(response.status, 200, path)
    const canonical = origin + (path === '/' ? '/' : '/card')
    assert.ok((await response.text()).includes('rel="canonical" href="' + canonical + '"'))
  }
  for (const path of ['/missing-page', '/textures/missing.webp']) {
    const response = await fetch(base + path)
    assert.equal(response.status, 404, path)
  }
})

test('readers can identify Danis, his six services, selected work and contact without scripts', () => {
  const body = read('index.html').split('<body>')[1]
  const intro = body.split('<nav')[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  for (const term of [name, 'Danis', 'software developer', 'Badung, Bali, Indonesia']) {
    assert.ok(intro.includes(term), term)
  }
  const services = body.match(/<section id="services"[^>]*>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(services, 'the service list should be readable in HTML')
  for (const title of [
    'Business websites', 'Custom web applications', 'Operational dashboards',
    'Interactive 3D websites', 'AI integration', 'IoT integration',
  ]) assert.ok(services.includes('>' + title + '</h3>'), title)
  assert.match(services, /Iraga Coffee/)
  assert.match(services, /Mahaputra Sejahtera/)
  assert.match(body, /lang="id".*?layanan/is)
  assert.match(body, /<a href="https:\/\/wa.me\/\d+">WhatsApp<\/a>/)
  for (const [, fragment] of body.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(body.includes('id="' + fragment + '"'), 'missing anchor ' + fragment)
  }
})

test('structured services and work link back to the same person and readable project evidence', () => {
  const html = read('index.html')
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph']
  const person = graph.find(entry => entry['@type'] === 'Person')
  assert.ok(html.includes('<p>' + person.description + '</p>'))
  const services = graph.filter(entry => entry['@type'] === 'Service')
  const projects = graph.filter(entry => entry['@type'] === 'CreativeWork')
  assert.equal(services.length, 6)
  assert.equal(projects.length, 21)
  assert.equal(new Set(graph.map(entry => entry['@id'])).size, graph.length)
  for (const entry of [...services, ...projects]) {
    const author = entry.provider || entry.creator
    assert.equal(author['@id'], person['@id'])
    const id = new URL(entry['@id']).hash.slice(1)
    assert.ok(html.includes('<h3 id="' + id + '">'), id)
    assert.ok(html.includes(entry.description.replaceAll('&', '&amp;').replaceAll("'", '&#x27;')))
  }
  const apps = services.find(entry => entry.name === 'Custom web applications')
  const coffee = projects.find(entry => entry.name === 'Iraga Coffee')
  assert.equal(apps.serviceOutput['@id'], coffee['@id'])
  assert.equal(services.find(entry => entry.name === 'AI integration').serviceOutput, undefined)
  assert.ok(!html.includes('href="javascript:'))
  assert.doesNotMatch(read('card/index.html'), /"@type":"Service"/)
})

test('the plain text profile links to verifiable examples without loading the app', () => {
  const profile = read('llms.txt')
  const html = read('index.html')
  assert.ok(profile.startsWith('# ' + name))
  assert.ok(html.includes('href="/llms.txt"'))
  for (const term of ['Kadek Daniswara', 'Danis', 'Badung, Bali', 'Integrasi', 'Interactive 3D websites',
    'AI integration', 'IoT integration', 'Iraga Coffee', 'Mahaputra Sejahtera', 'Clinico', 'CDN Panel',
    'https://github.com/RDTUTORIAL', origin + '/card']) {
    assert.ok(profile.toLowerCase().includes(term.toLowerCase()), term)
  }
  const anchors = [...profile.matchAll(/\?view=text#([\w-]+)/g)]
  assert.equal(anchors.length, 27)
  for (const [, id] of anchors) assert.ok(html.includes('id="' + id + '"'), id)
  assert.doesNotMatch(profile, /\]\(#\)|<script|localhost|undefined/)
})

test('selected work explains the workflow without exposing private systems', () => {
  const html = read('index.html')
  const text = read('llms.txt')
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph']
  const examples = [
    ['iragacoffe', /staff scan.*members.*rewards/i],
    ['eastlandbalitour', /travellers.*packages.*booking/i],
    ['mahaputra', /internal.*payroll.*purchas.*inventory/i],
  ]
  for (const [id, workflow] of examples) {
    const article = html.split('<h3 id="' + id + '">')[1].split('</article>')[0]
    const project = graph.find(item => item['@id'] === origin + '/#' + id)
    const entry = text.split('?view=text#' + id + ')')[1].split('\n')[0]
    assert.match(project.description, workflow)
    assert.equal(article.split('<p>' + project.description + '</p>').length, 2)
    assert.ok(entry.includes(project.description))
    if (id === 'mahaputra') {
      assert.doesNotMatch(article, /href=|<img/i)
      assert.equal(project.url, undefined)
      assert.doesNotMatch(entry, /Open project/)
    }
  }
})

test('private covers avoid cached operational screenshots and retired public files', async () => {
  const { UNIQUE_PROJECTS } = await import('../src/data/galleryProjects.js')
  const retired = ['textures/about/img/mahaputra.webp']
  for (const id of ['mahaputra', 'managementprint']) {
    const project = UNIQUE_PROJECTS.find(item => item.id === id)
    assert.equal(project.url, '#')
    for (const suffix of ['', '_painted']) {
      const oldPath = 'textures/gallery/' + id + suffix + '.webp'
      retired.push(oldPath)
      assert.notEqual(suffix ? project.painted : project.front, '/' + oldPath)
    }
  }
  for (const path of retired) assert.throws(() => read(path), { code: 'ENOENT' })
})

test('the same career milestones are readable without WebGL in English and Indonesian', () => {
  for (const content of [read('index.html').split('<body>')[1], read('llms.txt')]) {
    for (const milestone of ['grade 6', 'kelas 6', 'LKS Web Technologies', 'Bali', 'SMK']) {
      assert.ok(content.includes(milestone), milestone)
    }
  }
})
