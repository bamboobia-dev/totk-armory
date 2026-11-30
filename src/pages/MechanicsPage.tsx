import { MechanicsCards } from '../components/MechanicsCards'
import { useLang } from '../i18n'

export function MechanicsPage() {
  const { t } = useLang()
  return (
    <section className="band">
      <div className="wrap mech">
        <h2>{t.mechH}</h2>
        <MechanicsCards />
      </div>
    </section>
  )
}
