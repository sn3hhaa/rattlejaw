// One continuous run of the real game: normal camera, normal HUD, key presses and camera turns only.
// node play.mjs test   -> fast check, a picture every 2 s      node play.mjs film -> 1080p60
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; import { spawn } from 'child_process'
const film = process.argv[2] === 'film', out = film ? 'out' : 'ptest'; mkdirSync(out, { recursive: true })
const { chromium } = createRequire(process.env.RJ_ROOT + '/package.json')('playwright')
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--force_high_performance_gpu', '--disable-renderer-backgrounding'] })
const p = await b.newPage({ viewport: film ? { width: 1920, height: 1080 } : { width: 960, height: 540 } })
p.on('pageerror', e => console.log('ERR', e.message))
await p.addInitScript(() => {
  let now = 1000, q = [], id = 0
  performance.now = () => now
  window.requestAnimationFrame = f => { q.push([++id, f]); return id }
  window.cancelAnimationFrame = i => { q = q.filter(x => x[0] !== i) }
  window.stepFrame = () => { now += 1000 / 60; const a = q; q = []; for (const [, f] of a) f(now)
    // HUD flashes follow game time too
    for (const x of document.getAnimations()) { x.pause(); const end = x.effect.getComputedTiming().endTime, t = (+x.currentTime || 0) + 1000 / 60; t >= end ? x.finish() : x.currentTime = t } }
})
await p.goto('http://127.0.0.1:5273')
for (let i = 0; i < 400; i++) { if (await p.evaluate(() => { stepFrame(); return !!(window.city && document.querySelector('#status main')) })) break; await p.waitForTimeout(50) }
await p.evaluate(async () => {
  const R = await import('/src/city/run.ts'), { audio } = await import('/src/core/audio.ts')
  window.LOG = []; window.WAY = []; window.FR = 0; window.DONE = false
  const o = audio.play; audio.play = id => { LOG.push([FR, id]) }
  const K = (c, d) => window.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c }))
  const hold = function* (n) { for (let i = 0; i < n; i++) yield }
  const tap = function* (c, n = 4) { K(c, true); yield* hold(n); K(c, false) }
  const turn = d => Math.atan2(Math.sin(d), Math.cos(d))
  // Run to a point, turning the camera smoothly like a hand on the mouse, jumping what is in the way.
  const go = function* (x, z, o = {}) {
    K('KeyW', true); if (o.run !== false) K('ShiftLeft', true)
    let hop = 0, n = 0, v = 0
    for (; n < 420; n++) {
      const P = motor.pos, dx = x - P.x, dz = z - P.z, l = Math.hypot(dx, dz)
      if (l < (o.near || 1.3) || city.run.over) break
      const d = turn(Math.atan2(-dx, -dz) - orbit.yaw), want = Math.max(-.06, Math.min(.06, d * .13)); v += (want - v) * .25; orbit.yaw += v
      if (o.slide && n === 45) K('KeyC', true); if (o.slide && n === 80) K('KeyC', false)
      if (hop && --hop === 0) K('Space', false)
      const ax = P.x - Math.sin(orbit.yaw) * 2.1, az = P.z - Math.cos(orbit.yaw) * 2.1
      if (!hop && !o.nojump && motor.grounded && [...R.grids, ...R.vents].some(g => Math.abs(P.y - g.p.y) < .4 && Math.abs(ax - g.p.x) < g.w / 2 + .1 && Math.abs(az - g.p.z) < g.d / 2 + .1)) { K('Space', true); hop = 28 }
      yield
    }
    if (hop) K('Space', false)
    if (!o.keep) { K('KeyW', false); K('ShiftLeft', false) }
    WAY.push([FR, 'to', x, z, n >= 420 ? 'STUCK' : 'ok', ...motor.pos.toArray().map(v => +v.toFixed(1)), 'cubes', city.run.count, 'hp', city.run.hp]); if (n >= 420) window.BAD = 1
  }
  const look = function* (by, n) { for (let i = 0; i < n; i++) { orbit.yaw += by / n * (1 - Math.cos(2 * Math.PI * (i + .5) / n)); yield } }
  const k = { keep: true }, path = function* (list, o) { for (const [x, z, e] of list) yield* go(x, z, { ...k, ...o, ...e }) }
  const stop = () => { K('KeyW', false); K('ShiftLeft', false) }
  const lift = function* () { yield* go(0, -38.2, { nojump: true, run: false, near: .6 }); yield* go(0, -41.7, { nojump: true, run: false, near: .5 }); yield* hold(14); yield* tap('KeyE'); yield* hold(345) }
  window.RUN = (function* () {
    yield* hold(150); yield* tap('Enter'); yield* hold(100)
    yield* look(.7, 60); yield* look(-1.4, 95); yield* look(.7, 60)
    yield* tap('KeyM'); yield* hold(70); yield* tap('KeyM'); yield* hold(15)
    yield* path([[0, 11.5, { run: false }], [0, 1], [-20, 0], [-34, 0], [-44.5, 0], [-46.6, 6], [-49, 14], [-50, 33], [-49.5, 38]])
    yield* path([[-46.5, 39], [-34, 39], [0, 39], [34, 39, { slide: true }], [48, 39], [50, 55]])
    yield* path([[46, 57], [18, 57], [1, 56], [0, 40]]); 
    yield* path([[0, 23.7], [0, 12], [0, 4]]); yield* path([[1.5, -4.8], [5, -5.4], [16, -5.4]], { nojump: true }); yield* go(17, -9.2, { near: .6, nojump: true })
    yield* hold(12); yield* tap('KeyE'); do yield; while (city.shot); yield* hold(20)
    WAY.push([FR, 'power', city.run.online])
    yield* path([[17, -14], [17, -30], [17, -36.5], [12, -37.5], [4, -37.5]], { nojump: true }); stop()
    yield* lift(); WAY.push([FR, 'roof', ...motor.pos.toArray()])
    yield* look(Math.PI, 150); yield* hold(40); yield* look(Math.PI, 150)
    yield* tap('Space'); yield* hold(100)
    K('KeyD', true); yield* hold(9); K('KeyD', false); yield* hold(50); K('KeyA', true); yield* hold(18); K('KeyA', false); yield* hold(50); K('KeyD', true); yield* hold(9); K('KeyD', false)
    let n = 0; while (!motor.grounded && n++ < 1500) yield
    WAY.push([FR, 'landed', ...motor.pos.toArray().map(v => +v.toFixed(1)), 'hp', city.run.hp, 'cubes', city.run.count]); yield* hold(20)
    yield* path([[-4, 56], [0, 51], [0, 36], [0, 31, { near: 1 }]]); K('Space', true); yield* go(0, 27, k); K('Space', false)
    yield* path([[4, 24.5], [12, 21.5], [28, 21], [47, 21], [50, 17], [50, 3], [46, 0], [22, 0], [4, -1.5]])
    yield* path([[2.5, -4.8], [5.5, -5.4], [15.5, -5.4], [17, -10], [22, -12], [34, -12], [39.5, -15], [39.5, -27], [34, -30], [22, -30], [17, -32], [16.5, -36.8], [12, -37.5], [4, -37.5]], { nojump: true })
    yield* path([[-6, -39], [-26, -39], [-28, -36], [-28, -24], [-31, -21], [-47, -21, { slide: true }], [-50, -24], [-50, -36], [-47, -39], [-30, -39], [-5, -39]])
    stop(); yield* lift(); yield* hold(20); yield* go(0, -47.8, { run: false, nojump: true, near: .5 }); yield* hold(330)
  })()
})
await p.addStyleTag({ content: 'html{cursor:none}' })
if (!film) await p.evaluate(() => { window.DRAW = renderer.render; window.NOP = () => {} })
const ff = film ? spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '60', '-i', '-', '-c:v', 'libx264', '-threads', '2', '-preset', 'fast', '-crf', '13', '-pix_fmt', 'yuv420p', 'out/gameplay.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }) : null
const t0 = Date.now()
for (let f = 0; f < 20000;) {
  const end = await p.evaluate(([film]) => { const n = film ? 1 : 120; let d = false; for (let i = 0; i < n && !d; i++) { if (!film) renderer.render = i >= n - 2 ? DRAW : NOP; d = RUN.next().done || window.BAD; stepFrame(); FR++ } return d }, [film])
  const buf = await p.screenshot({ type: 'jpeg', quality: film ? 94 : 80, animations: 'allow' })
  if (film) { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); await new Promise(r => setTimeout(r, 20)) } else writeFileSync(`${out}/${String(f / 120).padStart(3, '0')}.jpg`, buf)
  f += film ? 1 : 120
  if (end) break
}
const res = await p.evaluate('({n:FR,log:LOG,way:WAY,won:city.run.won,hp:city.run.hp,cause:city.run.cause,cubes:city.run.count,score:city.run.score})')
writeFileSync('out/gameplay_' + (film ? 'film' : 'test') + '.json', JSON.stringify(res))
for (const w of res.way) console.log(w.join(' '))
console.log('frames', res.n, (res.n / 60).toFixed(1) + 's', 'won', res.won, 'hp', res.hp, res.cause, 'cubes', res.cubes, 'took', ((Date.now() - t0) / 1000).toFixed(0) + 's')
if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)) }
await b.close()
