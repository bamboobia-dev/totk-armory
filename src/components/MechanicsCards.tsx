import { useLang } from '../i18n'
import { Icon } from './Icon'

/** How durability is spent, one card per equipment type. */
export function MechanicsCards() {
  const { t } = useLang()
  return (
    <div className="grid2">
      {t.mech.map((card) => (
        <div className="card" key={card.icon}>
          <h3>
            <Icon name={card.icon} />
            {card.title}
          </h3>
          <ul>
            {card.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
