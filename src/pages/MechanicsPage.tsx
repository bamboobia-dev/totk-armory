import { usePageTitle } from '../hooks/usePageTitle'
import { MechanicsCards } from '../components/MechanicsCards'
import { useLang } from '../i18n'

export function MechanicsPage() {
  const { t } = useLang()
  usePageTitle(t.mechH)
  return (
    <section className="band">
      <div className="wrap mech">
        <h1>{t.mechH}</h1>
        <p className="sub-ink page-head">{t.mechSub}</p>
        <MechanicsCards />
      </div>
    </section>
  )
}
