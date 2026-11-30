import { useMemo, useState } from 'react'
import { MELEE_WEAPONS } from '../data/weapons'
import { MATERIALS, MATERIAL_GROUPS } from '../data/materials'
import type { Material, MeleeCategory } from '../data/types'
import { calculateFuse, isBoneCombo } from '../lib/fuse'
import { useLang, type Dict } from '../i18n'
import { WikiLink } from './WikiLink'

const CATEGORIES: MeleeCategory[] = ['one', 'two', 'spear']

const materialLabel = (t: Dict, m: Material) => (m.i18nKey ? t.mats[m.i18nKey] : m.name)

/** Fuse calculator: pick a pristine weapon + one material, see damage and total hits. */
export function Forge() {
  const { t } = useLang()
  const [weaponName, setWeaponName] = useState('Lightscale Trident')
  const [materialIndex, setMaterialIndex] = useState(0)
  const [wet, setWet] = useState(true)
  const [flurry, setFlurry] = useState(true)
  const [boneArmor, setBoneArmor] = useState(false)

  const weapon = MELEE_WEAPONS.find((w) => w.name === weaponName) ?? MELEE_WEAPONS[0]
  const material = MATERIALS[materialIndex]
  const r = useMemo(
    () => calculateFuse(weapon, material, { wet, flurryRush: flurry, boneProficiency: boneArmor }),
    [weapon, material, wet, flurry, boneArmor],
  )

  const canWet = weapon.traits?.includes('waterWarrior') ?? false
  const canFlurry = weapon.traits?.includes('flurryRush') ?? false
  const canBone = isBoneCombo(weapon, material)
  const isGerudo = weapon.traits?.includes('strongFusion') ?? false

  return (
    <div className="forge">
      <div className="card">
        <h3>{t.forge}</h3>
        <div className="lrow">
          <label htmlFor="fw">{t.base}</label>
          <WikiLink name={weapon.name} className="mini">
            Zelda Wiki ↗
          </WikiLink>
        </div>
        <select id="fw" value={weaponName} onChange={(e) => setWeaponName(e.target.value)}>
          {CATEGORIES.map((c) => (
            <optgroup key={c} label={t.groups[c]}>
              {MELEE_WEAPONS.filter((w) => w.category === c).map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name} · {w.attack}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <div className="lrow">
          <label htmlFor="fm">{t.mat}</label>
          {!material.noWikiPage && (
            <WikiLink name={material.name} className="mini">
              Zelda Wiki ↗
            </WikiLink>
          )}
        </div>
        <select id="fm" value={materialIndex} onChange={(e) => setMaterialIndex(Number(e.target.value))}>
          {MATERIAL_GROUPS.map((g) => (
            <optgroup key={g} label={t.mgroup[g]}>
              {MATERIALS.map((m, i) =>
                m.group === g ? (
                  <option key={m.name} value={i}>
                    {materialLabel(t, m)} · +{m.power}
                    {m.tag ? t.matTag[m.tag === 'element' ? 'el' : m.tag] : ''}
                  </option>
                ) : null,
              )}
            </optgroup>
          ))}
        </select>

        <div className="toggles">
          <Toggle label={t.wetT} enabled={canWet} checked={wet} onChange={setWet} />
          <Toggle label={t.flT} enabled={canFlurry} checked={flurry} onChange={setFlurry} />
          <Toggle label={t.boneT} enabled={canBone} checked={boneArmor} onChange={setBoneArmor} />
        </div>
      </div>

      <div className="card result">
        <div className="big">
          <div>
            <div className="n">{r.attack}</div>
            <div className="l">{t.dmg}</div>
          </div>
          <div>
            <div className="n d">{r.totalHits}</div>
            <div className="l">{t.hits}</div>
          </div>
        </div>
        <div className="formula">
          {weapon.attack} {t.fBase}
          {r.zonaiteBonus > 0 && ` + ${r.zonaiteBonus} (${t.zonaiL})`} + {material.power}
          {r.strongFusion && ` ${t.fStrong}`}
          {r.multiplier > 1 && ` = ${r.subtotal}, × ${Math.round(r.multiplier * 10) / 10}`} → <b>{r.attack}</b>
          <br />
          {t.durL}: {weapon.durability} {t.fBase} + {r.bonusDurability} {t.fBonus}
          {r.bonusDurability === 5 && ` ${t.gerudo5}`}
          {weapon.name === 'Master Sword' && ` ${t.msNote}`}
          {isGerudo && material.noStrongFusion && (
            <>
              <br />
              {t.gibdo}
            </>
          )}
          {material.breaksAfterOneHit && (
            <>
              <br />
              {t.gibdoBreak}
            </>
          )}
          {material.fuseOnSpotOnly && (
            <>
              <br />
              {t.fluxNote}
            </>
          )}
          {weapon.zonaiteBonus && material.tag !== 'zonai' && (
            <>
              <br />
              {t.zonaiHint(weapon.zonaiteBonus)}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

interface ToggleProps {
  label: string
  enabled: boolean
  checked: boolean
  onChange: (v: boolean) => void
}

function Toggle({ label, enabled, checked, onChange }: ToggleProps) {
  return (
    <label className={`tg${enabled ? '' : ' off'}`}>
      <input type="checkbox" disabled={!enabled} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}
