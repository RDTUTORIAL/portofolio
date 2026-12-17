import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

for (const mode of ['development', 'production', 'classic', 'entrance', 'sketchbook', 'salah-cetak', 'badung']) {
  test(`Vite mode "${mode}" selects the intended artwork and preloads`, async t => {
    const vite = await createServer({
      mode: mode === 'development' ? undefined : mode,
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
      logLevel: 'error',
    })
    t.after(() => vite.close())
    assert.equal(vite.config.mode, mode)

    const html = await vite.transformIndexHtml('/', template)
    const paper = html.match(/<link rel="preload"[^>]+paper-texture\.webp[^>]*>/)
    assert.equal(Boolean(paper), mode !== 'badung')
    const { getPrintArt, entranceArt, corridorFloor } = await vite.ssrLoadModule('/src/config/sceneArt.js')
    for (const compact of [false, true]) {
      const art = getPrintArt(compact)
      if (!['development', 'production', 'salah-cetak'].includes(mode)) {
        assert.equal(art, null)
        continue
      }
      assert.ok(art.tree.endsWith('/kamboja.webp'))
      assert.equal(art.tree.includes('/compact/'), compact)
      assert.ok(existsSync(new URL('..' + art.tree, import.meta.url)))
      assert.notEqual(art.gate.left, art.gate.right)
      for (const side of ['left', 'right']) {
        const url = art.gate[side]
        assert.equal(art.gate[side + 'Painted'], url)
        assert.equal(url.includes('/compact/'), compact)
        assert.ok(existsSync(new URL('..' + url, import.meta.url)))
      }
      const rooms = ['gallery', 'studio', 'about', 'contact']
      assert.deepEqual(Object.keys(art.doors), rooms)
      for (const id of rooms) {
        assert.ok(art.doors[id].endsWith('/pintu-' + id + '.webp'))
        assert.equal(art.doors[id].includes('/compact/'), compact)
        assert.ok(existsSync(new URL('..' + art.doors[id], import.meta.url)))
      }
      assert.deepEqual(Object.keys(art.rooms), rooms)
      for (const [room, items] of Object.entries(art.rooms)) {
        assert.ok(items.cat.endsWith('/kucing-' + room + '.webp'))
        const atlas = readFileSync(new URL('..' + items.cat, import.meta.url))
        // VP8X stores the canvas dimensions minus one, as 24-bit little-endian integers.
        assert.equal(atlas.toString('ascii', 12, 16), 'VP8X')
        assert.equal(atlas.readUIntLE(24, 3) + 1, 4 * (atlas.readUIntLE(27, 3) + 1))
        assert.ok(items.model.endsWith('.glb?url') || items.model.endsWith('.glb'))
        for (const url of Object.values(items)) {
          assert.ok(existsSync(new URL('..' + url, import.meta.url)), url)
        }
      }
      assert.deepEqual(art.window.grid, [3, 2])
      assert.deepEqual(art.cat.grid, [2, 2])
      assert.match(art.window.url, /jendela\.webp$/)
      assert.match(art.cat.url, /tatap\.webp$/)
      assert.equal(art.window.url.includes('/compact/'), compact)
    }
    // Only the six doors belong in the initial print batch. Scenery and
    // the window gestures must never hold up entry on a slow connection.
    const originalWindow = globalThis.window
    try {
      for (const small of [false, true]) {
        globalThis.window = {
          innerWidth: small ? 390 : 1366,
          matchMedia: query => ({ matches: small ? query.includes('pointer: coarse') : query === '(hover: hover)' }),
        }
        const { initialArtwork, initialTextures, warmupTextures } = await vite.ssrLoadModule('/src/config/texturePreloadList.js?device=' + (small ? 'phone' : 'desktop'))
        const art = getPrintArt(small)
        assert.deepEqual(initialArtwork, art
          ? [art.gate.left, art.gate.right, ...Object.values(art.doors)]
          : [])
        if (art) {
          assert.ok(initialTextures.every(url => !/avatar_window|mouse_hanging|coffee_cup|\/salah-cetak\//.test(url)))
          assert.equal(new Set(initialTextures).size, initialTextures.length)
          for (const file of ['handle_left_sketch', 'handle_right_sketch', 'klamkadodrzwi', 'while_true_loop', 'coffee_debug', 'idea_process']) {
            assert.ok(initialTextures.some(path => path.endsWith('/' + file + '.webp')), file)
          }
          assert.ok(!initialTextures.some(path => /door_back_left_sketch|^\/textures\/doors\/pien\.webp/.test(path)))
          assert.ok(initialTextures.includes('/textures/doors/door_back.webp'))
          assert.ok(initialTextures.includes('/textures/doors/pien_sketch.webp'))
          for (const tiled of ['floor_paper', 'floorboards', 'wall_texture', 'ceiling_texture']) {
            assert.ok(initialTextures.some(path => path.endsWith('/' + tiled + '.webp')))
            assert.ok(!warmupTextures.some(path => path.endsWith('/' + tiled + '.webp')))
          }
          if (small) assert.ok(!warmupTextures.some(path => path.endsWith('_painted.webp')))
          assert.ok(!initialTextures.some(path => /doorrleft|dorright|handle_(left|right)_painted/.test(path)))
        }
      }
    } finally {
      if (originalWindow === undefined) delete globalThis.window
      else globalThis.window = originalWindow
    }

    if (mode === 'badung') return
    assert.doesNotMatch(paper[0], /crossorigin/, 'CSS must reuse the paper preload')

    const refreshed = ['development', 'production', 'salah-cetak', 'sketchbook'].includes(mode)
    for (const path of [...Object.values(entranceArt), corridorFloor]) {
      assert.equal(path.startsWith('/textures/sketchbook/'), refreshed, path)
      assert.ok(existsSync(new URL('../public' + path, import.meta.url)), path)
    }
  })
}
