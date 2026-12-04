import { usePageTitle } from '../hooks/usePageTitle'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { MELEE_WEAPONS } from '../data/weapons'
import { MATERIALS } from '../data/materials'
import type { Material } from '../data/types'
import { calculateFuse, isBoneCombo } from '../lib/fuse'
import { itemSlug } from '../lib/items'
import { materialSlug } from '../lib/materials'
import { useLang, type Dict } from '../i18n'
import { Combobox, type ComboOption } from '../components/Combobox'
import { WikiLink } from '../components/WikiLink'

const DEFAULT_WEAPON = 'lightscale-trident'
const DEFAULT_MATERIAL = 'silver-lynel-saber-horn'
/** Quick picks: [weapon slug, material slug, label] */
const PRESETS: [string, string, string][] = [
  ['royal-claymore', 'silver-lynel-saber-horn', 'Royal Claymore + Silver Lynel'],
  ['gerudo-scimitar', 'black-lizalfos-horn', 'Gerudo Scimitar + Black Lizalfos'],
  ['lightscale-trident', 'silver-lynel-saber-horn', 'Lightscale Trident + Silver Lynel'],
]

const materialLabel = (t: Dict, m: Material) => (m.i18nKey ? t.forge.mats[m.i18nKey] : m.name)

/** Fuse calculator. Choices live in the URL (?w=…&m=…), so item pages can link here preselected. */
export function ForgePage() {
  const { t } = useLang()
  usePageTitle(t.forge.h)
  const [params, setParams] = useSearchParams()

  const weapon = MELEE_WEAPONS.find((w) => itemSlug(w.name) === (params.get('w') ?? DEFAULT_WEAPON)) ?? MELEE_WEAPONS[0]
  const material = MATERIALS.find((m) => materialSlug(m) === (params.get('m') ?? DEFAULT_MATERIAL)) ?? MATERIALS[0]
  const flag = (key: string, def: boolean) => (params.has(key) ? params.get(key) === '1' : def)
  const wet = flag('wet', true)
  const flurry = flag('fl', true)
  const boneArmor = flag('bone', false)

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) next.set(k, v)
    setParams(next, { replace: true })
  }

  const r = useMemo(
    () => calculateFuse(weapon, material, { wet, flurryRush: flurry, boneProficiency: boneArmor }),
    [weapon, material, wet, flurry, boneArmor],
  )

  const weaponOptions = useMemo<ComboOption[]>(
    () =>
      MELEE_WEAPONS.map((w) => ({
        value: itemSlug(w.name),
        label: w.name,
        detail: String(w.attack),
        group: t.groups[w.category],
        imageName: w.name,
        fallback: w.category,
      })),
    [t],
  )
  const materialOptions = useMemo<ComboOption[]>(
    () =>
      MATERIALS.map((m) => ({
        value: materialSlug(m),
        label: materialLabel(t, m),
        detail: `+${m.power}`,
        sub: m.tag ? t.forge.matTag[m.tag] : undefined,
        group: t.forge.mgroup[m.group],
        imageName: m.noWikiPage ? undefined : m.name,
        fallback: 'fuse',
      })),
    [t],
  )

  const canWet = weapon.traits?.includes('waterWarrior') ?? false
  const canFlurry = weapon.traits?.includes('flurryRush') ?? false
  const canBone = isBoneCombo(weapon, material)
  const isGerudo = weapon.traits?.includes('strongFusion') ?? false

  return (
    <section className="band hero">
      <div className="wrap">
        <div className="page-head">
          <h1>{t.forge.h}</h1>
          <p className="sub">{t.forge.sub}</p>
        </div>
        <div className="forge">
          <div className="card">
            <Combobox
              id="fw"
              label={t.forge.base}
              value={itemSlug(weapon.name)}
              options={weaponOptions}
              onChange={(v) => set({ w: v })}
              placeholder={t.forge.searchPh}
              noResults={t.forge.noResults}
              aside={
                <WikiLink name={weapon.name} className="mini">
                  Zelda Wiki ↗
                </WikiLink>
              }
            />
            <Combobox
              id="fm"
              label={t.forge.mat}
              value={materialSlug(material)}
              options={materialOptions}
              onChange={(v) => set({ m: v })}
              placeholder={t.forge.searchPh}
              noResults={t.forge.noResults}
              aside={
                !material.noWikiPage && (
                  <WikiLink name={material.name} className="mini">
                    Zelda Wiki ↗
                  </WikiLink>
                )
              }
            />
            <div className="toggles">
              <Toggle label={t.forge.wet} why={t.forge.offWhy.wet} enabled={canWet} checked={wet} onChange={(v) => set({ wet: v ? '1' : '0' })} />
              <Toggle label={t.forge.flurry} why={t.forge.offWhy.flurry} enabled={canFlurry} checked={flurry} onChange={(v) => set({ fl: v ? '1' : '0' })} />
              <Toggle label={t.forge.bone} why={t.forge.offWhy.bone} enabled={canBone} checked={boneArmor} onChange={(v) => set({ bone: v ? '1' : '0' })} />
            </div>
          </div>

          <div className="card result" aria-live="polite">
            <div className="big">
              <div>
                <div className="n">{r.attack}</div>
                <div className="l">{t.forge.dmg}</div>
              </div>
              <div>
                <div className="n d">{r.totalHits}</div>
                <div className="l">{t.forge.hits}</div>
              </div>
            </div>
            <div className="presets">
              <span>{t.forge.quick}</span>
              {PRESETS.map(([w, m, label]) => (
                <button key={label} onClick={() => set({ w, m })}>{label}</button>
              ))}
            </div>
            <div className="formula">
              {weapon.attack} {t.forge.fBase}
              {r.zonaiteBonus > 0 && ` + ${r.zonaiteBonus} (${t.forge.zonaiL})`} + {material.power}
              {r.strongFusion && ` ${t.forge.fStrong}`}
              {r.multiplier > 1 && ` = ${r.subtotal}, × ${Math.round(r.multiplier * 10) / 10}`} → <b>{r.attack}</b>
              <br />
              {t.forge.durLine(weapon.durability, r.bonusDurability)}
              {r.bonusDurability === 5 && ` ${t.forge.gerudo5}`}
              {weapon.name === 'Master Sword' && <Line>{t.forge.msNote}</Line>}
              {isGerudo && material.noStrongFusion && <Line>{t.forge.gibdo}</Line>}
              {material.breaksAfterOneHit && <Line>{t.forge.gibdoBreak}</Line>}
              {material.fuseOnSpotOnly && <Line>{t.forge.fluxNote}</Line>}
              {weapon.zonaiteBonus && material.tag !== 'zonai' && <Line>{t.forge.zonaiHint(weapon.zonaiteBonus)}</Line>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Line({ children }: { children: React.ReactNode }) {
  return (
    <>
      <br />
      {children}
    </>
  )
}

interface ToggleProps {
  label: string
  /** Shown instead of the checkbox when the bonus can't apply to this pair. */
  why: string
  enabled: boolean
  checked: boolean
  onChange: (v: boolean) => void
}

function Toggle({ label, why, enabled, checked, onChange }: ToggleProps) {
  return (
    <label className={`tg${enabled ? '' : ' off'}`}>
      <input type="checkbox" disabled={!enabled} checked={enabled && checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
      {!enabled && <span className="why">{why}</span>}
    </label>
  )
}
