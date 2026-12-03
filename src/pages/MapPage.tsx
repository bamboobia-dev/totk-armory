import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { useSearchParams } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLang } from '../i18n'
import {
  KOROKS,
  NotASaveError,
  SHRINES,
  gameCoords,
  lightrootOpen,
  parseSave,
  pickFlags,
  savedDone,
  shrineState,
  tally,
  zeldaDungeonUrl,
  type Flags,
  type Spot,
} from '../lib/progress'
import { deleteBlob, getBlob, putBlob, readJson, writeJson } from '../lib/localStore'

type Mode = 'korok' | 'shrine'
type Filter = 'missing' | 'done' | 'all'
interface Bounds { x0: number; x1: number; z0: number; z1: number }

// Zelda Dungeon's full surface map (9209×7492), matched against their tiles: 1,427 shared features.
const ZD_BOUNDS: Bounds = { x0: -5180.9, x1: 4979.7, z0: -3942.8, z1: 4322.7 }
const FULL_BOUNDS: Bounds = { x0: -6000, x1: 6000, z0: -5000, z1: 5000 }
const C = { gold: '#f5b83d', ember: '#ff8a5c', blue: '#59c7ff', leaf: '#7fd35a', ground: '#10241a' }
const K_FLAGS = 'totk-map-flags'
const K_MARKS = 'totk-map-marks'
const K_SAVE = 'totk-map-save'

export function MapPage() {
  const { t } = useLang()
  const m = t.map
  usePageTitle(t.nav.map)
  const [params, setParams] = useSearchParams()
  const mode: Mode = params.get('t') === 'shrine' ? 'shrine' : 'korok'
  const setMode = (v: Mode) => {
    setSel(null)
    setParams((p) => {
      if (v === 'shrine') p.set('t', 'shrine')
      else p.delete('t')
      return p
    }, { replace: true })
  }

  const [flags, setFlags] = useState<Flags>(() => new Map(readJson<[number, number][]>(K_FLAGS, [])))
  const [marks, setMarks] = useState<Set<number>>(() => new Set(readJson<number[]>(K_MARKS, [])))
  const [saveMsg, setSaveMsg] = useState<string>(() => (readJson<string>(K_SAVE, '') ? m.remembered : m.noSave))
  const [filter, setFilter] = useState<Filter>('missing')
  const [showHidden, setShowHidden] = useState(true)
  const [showCarry, setShowCarry] = useState(true)
  const [minHeight, setMinHeight] = useState(-200)
  const [showSurface, setShowSurface] = useState(true)
  const [showSky, setShowSky] = useState(true)
  const [sel, setSel] = useState<Spot | null>(null)
  const [bg, setBg] = useState<{ img: HTMLCanvasElement; b: Bounds } | null>(null)
  const [bgMsg, setBgMsg] = useState(m.mapNote)
  const [opacity, setOpacity] = useState(0.75)
  const [icon, setIcon] = useState<ImageBitmap | null>(null)
  const [over, setOver] = useState(false)

  const isDone = useCallback((s: Spot) => savedDone(s, flags) || marks.has(s.key), [flags, marks])
  const visible = useCallback(
    (s: Spot) => {
      if (mode === 'korok') {
        if (s.type === 'shrine') return false
        if (s.type === 'hidden' && !showHidden) return false
        if (s.type === 'carry' && !showCarry) return false
        if (minHeight > -200 && s.elevation < minHeight) return false
      } else {
        if (s.type !== 'shrine') return false
        if (s.sky ? !showSky : !showSurface) return false
      }
      const d = isDone(s)
      return filter === 'all' || (filter === 'done' ? d : !d)
    },
    [mode, showHidden, showCarry, minHeight, showSurface, showSky, filter, isDone],
  )
  const colorOf = useCallback(
    (s: Spot) => {
      if (isDone(s)) return C.leaf
      if (s.type === 'carry') return C.ember
      if (s.type === 'shrine') {
        const st = shrineState(s, flags)
        if (flags.get(s.key) === 1 || st === 'Open' || st === 'Enter') return C.ember
        return st === 'Appear' ? C.blue : C.gold
      }
      return C.gold
    },
    [flags, isDone],
  )

  const spots = useMemo<Spot[]>(() => [...KOROKS, ...SHRINES], [])
  const shown = useMemo(() => spots.filter(visible), [spots, visible])
  const counts = useMemo(() => tally(flags, marks), [flags, marks])

  // ---- canvas: view state lives in a ref so panning doesn't re-render React
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const view = useRef({ cx: 0, cz: 0, s: 0.1, w: 0, h: 0, dpr: 1 })
  const [viewTick, setViewTick] = useState(0) // bumps when the view settles, for the "nearest" list
  const scene = useRef({ shown, sel, bg, opacity, icon, colorOf })
  scene.current = { shown, sel, bg, opacity, icon, colorOf }

  const draw = useCallback(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')!
    const v = view.current
    const { shown, sel, bg, opacity, icon, colorOf } = scene.current
    const toScr = (x: number, z: number): [number, number] => [v.w / 2 + (x - v.cx) * v.s, v.h / 2 + (z - v.cz) * v.s]
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0)
    ctx.fillStyle = C.ground
    ctx.fillRect(0, 0, v.w, v.h)
    if (bg) {
      const [ix, iy] = toScr(bg.b.x0, bg.b.z0)
      ctx.globalAlpha = opacity
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(bg.img, ix, iy, (bg.b.x1 - bg.b.x0) * v.s, (bg.b.z1 - bg.b.z0) * v.s)
      ctx.globalAlpha = 1
    }
    ctx.strokeStyle = 'rgba(90,140,105,.35)'
    ctx.lineWidth = 1
    ctx.fillStyle = '#8fae98'
    ctx.font = '12px system-ui, sans-serif'
    for (let g = -6000; g <= 6000; g += 1000) {
      const [x] = toScr(g, 0)
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, v.h); ctx.stroke()
      if (x > 20 && x < v.w - 40) ctx.fillText(String(g), x + 3, 14)
      const [, y] = toScr(0, g)
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(v.w, y); ctx.stroke()
      if (y > 24 && y < v.h - 8) ctx.fillText(String(-g), 4, y - 3)
    }
    const r = Math.max(3, Math.min(7, v.s * 40))
    for (const s of shown) {
      const [x, y] = toScr(s.x, s.z)
      if (x < -20 || y < -20 || x > v.w + 20 || y > v.h + 20) continue
      ctx.fillStyle = colorOf(s)
      ctx.beginPath()
      if (s.type === 'shrine' && icon) {
        const w = Math.max(18, Math.min(34, v.s * 110)), h = (w * icon.height) / icon.width, l = x - w / 2, top = y - h / 2
        if (s.sky) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, w * 0.62, 0, 7); ctx.stroke(); ctx.beginPath() }
        ctx.moveTo(x, top + h * 0.04); ctx.lineTo(l + w * 0.96, top + h * 0.55); ctx.lineTo(x, top + h * 0.97); ctx.lineTo(l + w * 0.04, top + h * 0.55)
        ctx.closePath(); ctx.fill()
        ctx.drawImage(icon, l, top, w, h)
        continue
      }
      if (s.type === 'carry') { ctx.moveTo(x, y - r - 1); ctx.lineTo(x + r + 1, y + r); ctx.lineTo(x - r - 1, y + r); ctx.closePath() }
      else if (s.type === 'shrine') { const q = r + 2; ctx.moveTo(x, y - q); ctx.lineTo(x + q, y); ctx.lineTo(x, y + q); ctx.lineTo(x - q, y); ctx.closePath() }
      else ctx.arc(x, y, r, 0, 7)
      ctx.fill()
      ctx.strokeStyle = s.type === 'shrine' && s.sky ? '#fff' : C.ground
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    if (sel) {
      const [x, y] = toScr(sel.x, sel.z)
      if (sel.type !== 'shrine' && sel.target) {
        const [tx, ty] = toScr(sel.target.x, sel.target.z)
        ctx.setLineDash([6, 5]); ctx.strokeStyle = C.ember; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([])
        ctx.fillStyle = C.ember; ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.fill()
      }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7); ctx.stroke()
    }
  }, [])

  useEffect(draw, [draw, shown, sel, bg, opacity, icon, colorOf])

  const fit = useCallback(() => {
    const v = view.current
    Object.assign(v, { cx: 0, cz: 0, s: Math.min(v.w / 10400, v.h / 8400) })
    draw(); setViewTick((n) => n + 1)
  }, [draw])

  useEffect(() => {
    const wrap = wrapRef.current, cv = canvasRef.current
    if (!wrap || !cv) return
    let first = true
    const ro = new ResizeObserver(() => {
      const b = wrap.getBoundingClientRect(), v = view.current
      v.dpr = window.devicePixelRatio || 1; v.w = b.width; v.h = b.height
      cv.width = v.w * v.dpr; cv.height = v.h * v.dpr
      if (first) { first = false; fit() } else draw()
    })
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [draw, fit])

  const zoomAt = useCallback((f: number, px?: number, py?: number) => {
    const v = view.current
    px ??= v.w / 2; py ??= v.h / 2
    const wx = v.cx + (px - v.w / 2) / v.s, wz = v.cz + (py - v.h / 2) / v.s
    v.s = Math.min(4, Math.max(0.03, v.s * f))
    v.cx = wx - (px - v.w / 2) / v.s; v.cz = wz - (py - v.h / 2) / v.s
    draw()
  }, [draw])

  // Pointer: drag to pan, pinch / wheel to zoom, tap to pick.
  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ptrs = new Map<number, [number, number]>()
    let moved = 0, pinch = 0
    const local = (e: { clientX: number; clientY: number }) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const }
    const wheel = (e: WheelEvent) => { e.preventDefault(); const [x, y] = local(e); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, x, y) }
    const down = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) }
    }
    const move = (e: PointerEvent) => {
      const p = ptrs.get(e.pointerId)
      if (!p) return
      const dx = e.clientX - p[0], dy = e.clientY - p[1]
      ptrs.set(e.pointerId, [e.clientX, e.clientY])
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt(d / pinch); pinch = d; moved += 5; return }
      moved += Math.abs(dx) + Math.abs(dy)
      const v = view.current
      v.cx -= dx / v.s; v.cz -= dy / v.s
      draw()
    }
    const up = (e: PointerEvent) => {
      ptrs.delete(e.pointerId)
      if (ptrs.size < 2) pinch = 0
      if (ptrs.size) return
      if (e.type === 'pointerup' && moved < 6) {
        const [px, py] = local(e), v = view.current
        let best: Spot | null = null, bd = 18
        for (const s of scene.current.shown) {
          const d = Math.hypot(v.w / 2 + (s.x - v.cx) * v.s - px, v.h / 2 + (s.z - v.cz) * v.s - py)
          if (d < bd) { bd = d; best = s }
        }
        if (best) setSel(best)
      } else setViewTick((n) => n + 1)
    }
    cv.addEventListener('wheel', wheel, { passive: false })
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)
    return () => {
      cv.removeEventListener('wheel', wheel)
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointercancel', up)
    }
  }, [draw, zoomAt])

  const focus = (s: Spot) => {
    const v = view.current
    Object.assign(v, { cx: s.x, cz: s.z, s: Math.max(v.s, 0.25) })
    setSel(s); draw(); setViewTick((n) => n + 1)
  }

  const nearest = useMemo(() => {
    void viewTick
    const c = sel ?? { x: view.current.cx, z: view.current.cz }
    return shown
      .filter((s) => s !== sel)
      .map((s) => [s, Math.hypot(s.x - c.x, s.z - c.z)] as const)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 8)
  }, [shown, sel, viewTick])

  // ---- save file
  const openSave = async (f: File | undefined) => {
    if (!f) return
    try {
      const all = parseSave(await f.arrayBuffer())
      const picked = pickFlags(all)
      setFlags(new Map(picked)); writeJson(K_FLAGS, picked); writeJson(K_SAVE, f.name)
      setSaveMsg(m.read(f.name, all.size))
    } catch (e) {
      setSaveMsg(e instanceof NotASaveError ? m.notSave(f.name) : String(e))
    }
  }
  const forget = () => {
    setFlags(new Map()); writeJson(K_FLAGS, []); writeJson(K_SAVE, ''); setSaveMsg(m.noSave)
  }
  const toggleMark = (s: Spot) => {
    const next = new Set(marks)
    if (next.has(s.key)) next.delete(s.key)
    else next.add(s.key)
    setMarks(next); writeJson(K_MARKS, [...next])
  }

  // ---- map picture and shrine icon, from the player's own files
  const loadBg = useCallback(async (blob: Blob, remember: boolean) => {
    try {
      const src = await createImageBitmap(blob)
      const b = Math.abs(src.width / src.height - 9209 / 7492) < 0.004 ? ZD_BOUNDS : FULL_BOUNDS
      const sc = Math.min(1, 4096 / src.width), c = document.createElement('canvas')
      c.width = Math.round(src.width * sc); c.height = Math.round(src.height * sc)
      c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height)
      src.close()
      setBg({ img: c, b }); setBgMsg(b === ZD_BOUNDS ? m.mapZd : m.mapFull)
      if (remember) c.toBlob((j) => j && putBlob('map', j), 'image/jpeg', 0.85)
    } catch {
      setBgMsg(m.mapBad)
    }
  }, [m])
  const loadIcon = useCallback(async (blob: Blob, remember: boolean) => {
    try {
      setIcon(await createImageBitmap(blob))
      if (remember) putBlob('icon', blob)
    } catch { /* not a picture */ }
  }, [])
  useEffect(() => {
    getBlob('map').then((b) => b && loadBg(b, false))
    getBlob('icon').then((b) => b && loadIcon(b, false))
  }, [loadBg, loadIcon])

  const onFile = (fn: (f: File) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) fn(f)
    e.target.value = ''
  }
  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); openSave(e.dataTransfer.files[0]) }

  const label = (s: Spot) => (s.type === 'shrine' ? s.name : `${s.type === 'hidden' ? m.hiddenName : m.carryName} ${gameCoords(s)}`)
  const legend =
    mode === 'korok'
      ? [[C.gold, m.legend.korokMissing], [C.ember, m.legend.carryMissing], [C.leaf, m.legend.korokDone]]
      : [[C.gold, m.legend.Hidden], [C.blue, m.legend.Appear], [C.ember, m.legend.visited], [C.leaf, m.legend.Clear]]

  return (
    <section className="band map-band">
      <div className="wrap">
        <div className="map-head">
          <div>
            <h2>{m.h}</h2>
            <p className="sub-ink">{m.sub}</p>
          </div>
          <div className="map-actions">
            <div className="seg" role="group" aria-label={m.kindLabel}>
              <button aria-pressed={mode === 'korok'} onClick={() => setMode('korok')}>{m.kind.korok}</button>
              <button aria-pressed={mode === 'shrine'} onClick={() => setMode('shrine')}>{m.kind.shrine}</button>
            </div>
            <label className="map-open">
              {m.open}
              <input type="file" accept=".sav" onChange={onFile(openSave)} />
            </label>
          </div>
        </div>

        <div className="map-tally">
          {mode === 'korok' ? (
            <>
              <span><b>{counts.hidden}</b> {m.tally.hidden}</span>
              <span><b>{counts.carry}</b> {m.tally.carry}</span>
              <span><b>{counts.seeds}</b> {m.tally.seeds}</span>
            </>
          ) : (
            <>
              <span><b>{counts.shrinesVisited}</b> {m.tally.visited}</span>
              <span><b>{counts.shrinesDone}</b> {m.tally.done}</span>
              <span><b>{counts.lightroots}</b> {m.tally.lightroots}</span>
            </>
          )}
        </div>

        <div className="map-layout">
          <div
            ref={wrapRef}
            className={`map-canvas${over ? ' over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
          >
            <canvas ref={canvasRef} />
            <div className="map-legend">
              {legend.map(([c, l]) => (
                <span key={l}><i style={{ background: c }} />{l}</span>
              ))}
              {mode === 'shrine' && <span>{m.legend.skyRing}</span>}
            </div>
            <div className="map-zoom">
              <button onClick={() => zoomAt(1.6)} aria-label={m.zoomIn}>+</button>
              <button onClick={() => zoomAt(1 / 1.6)} aria-label={m.zoomOut}>−</button>
              <button onClick={fit} aria-label={m.zoomFit}>⤢</button>
            </div>
            <div className="map-drop">{m.drop}</div>
          </div>

          <aside className="map-side">
            <div>
              <p className="note">{saveMsg}</p>
              <p className="note">{m.savePath}</p>
              {flags.size > 0 && <button className="map-btn" onClick={forget}>{m.forget}</button>}
            </div>

            <div>
              <div className="seg map-seg" role="group" aria-label={m.statusLabel}>
                {(['missing', 'done', 'all'] as const).map((f) => (
                  <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{m.status[f]}</button>
                ))}
              </div>
              {mode === 'korok' ? (
                <>
                  <label className="map-row"><input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} /> {m.hidden}</label>
                  <label className="map-row"><input type="checkbox" checked={showCarry} onChange={(e) => setShowCarry(e.target.checked)} /> {m.carry}</label>
                  <label className="map-row">
                    {m.minHeight} <b>{minHeight <= -200 ? '−∞' : minHeight}</b>
                    <input type="range" min={-200} max={1500} step={50} value={minHeight} onChange={(e) => setMinHeight(+e.target.value)} />
                  </label>
                  <p className="note">{m.heightNote}</p>
                </>
              ) : (
                <>
                  <label className="map-row"><input type="checkbox" checked={showSurface} onChange={(e) => setShowSurface(e.target.checked)} /> {m.surface}</label>
                  <label className="map-row"><input type="checkbox" checked={showSky} onChange={(e) => setShowSky(e.target.checked)} /> {m.sky}</label>
                  <p className="note">{m.shrineNote}</p>
                </>
              )}
            </div>

            <div className="card map-detail">
              {sel ? <Detail s={sel} flags={flags} done={isDone(sel)} marked={marks.has(sel.key)} label={label(sel)} onToggle={() => toggleMark(sel)} /> : (
                <>
                  <h3>{m.pick(mode === 'shrine')}</h3>
                  <p className="note">{m.pickHint}</p>
                </>
              )}
            </div>

            <div>
              <h3>{m.near}</h3>
              <ul className="map-near">
                {nearest.map(([s, d]) => (
                  <li key={`${s.type}${s.key}`}>
                    <button onClick={() => focus(s)}>
                      <b>{label(s)}</b>
                      <span>{Math.round(d)} m</span>
                    </button>
                  </li>
                ))}
                {!nearest.length && <li className="note">{m.nearEmpty}</li>}
              </ul>
            </div>

            <div>
              <h3>{m.looks}</h3>
              <div className="map-btns">
                <label className="map-btn">{m.pickMap}<input type="file" accept="image/*" onChange={onFile((f) => loadBg(f, true))} /></label>
                {bg && <button className="map-btn" onClick={() => { setBg(null); setBgMsg(m.mapNote); deleteBlob('map') }}>{m.removeMap}</button>}
                <label className="map-btn">{m.pickIcon}<input type="file" accept="image/png" onChange={onFile((f) => loadIcon(f, true))} /></label>
                {icon && <button className="map-btn" onClick={() => { setIcon(null); deleteBlob('icon') }}>{m.removeIcon}</button>}
              </div>
              {bg && (
                <label className="map-row">
                  {m.opacity}
                  <input type="range" min={0.2} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(+e.target.value)} />
                </label>
              )}
              <p className="note">{bgMsg}</p>
            </div>

            <p className="note">{m.credits}</p>
          </aside>
        </div>
      </div>
    </section>
  )
}

function Detail({ s, flags, done, marked, label, onToggle }: {
  s: Spot; flags: Flags; done: boolean; marked: boolean; label: string; onToggle: () => void
}) {
  const { t } = useLang()
  const m = t.map
  const fromSave = savedDone(s, flags)
  return (
    <>
      <h3>{label}</h3>
      <dl className="map-dl">
        <dt>{m.coords}</dt><dd>{gameCoords(s)}</dd>
        <dt>{m.height}</dt><dd>{s.elevation}</dd>
        {s.type !== 'shrine' && s.target && (<><dt>{m.carryTo}</dt><dd>{gameCoords(s.target)}</dd></>)}
        {s.type === 'shrine' ? (
          <>
            <dt>{m.statusRow}</dt>
            <dd>{marked && !fromSave ? `${m.state.Clear} (${m.byHand})` : m.state[shrineState(s, flags) ?? 'unknown']}</dd>
            <dt>{m.where}</dt><dd>{s.sky ? m.onSky : m.onSurface}</dd>
            {s.lightroot && (<><dt>{m.lightroot}</dt><dd>{s.lightroot.name}: {lightrootOpen(s, flags) ? m.lrOpen : m.lrClosed}</dd></>)}
          </>
        ) : (
          <>
            <dt>{m.statusRow}</dt>
            <dd>{done ? `${m.got} (${fromSave ? m.bySave : m.byHand})` : m.notGot}</dd>
            {s.note && (<><dt>{m.kind2}</dt><dd>{s.note}</dd></>)}
          </>
        )}
      </dl>
      <a className="map-zd" href={zeldaDungeonUrl(s)} target="_blank" rel="noopener noreferrer">{m.zd}</a>
      {fromSave ? (
        <p className="note">{m.fromSave}</p>
      ) : (
        <button className={`map-btn${done ? ' on' : ''}`} onClick={onToggle}>{done ? m.unmark : m.mark(s.type === 'shrine')}</button>
      )}
    </>
  )
}
