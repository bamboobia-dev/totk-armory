import { Forge } from '../components/Forge'
import { Ledger } from '../components/Ledger'
import { useLang } from '../i18n'

export function ArmoryPage() {
  const { t } = useLang()
  return (
    <>
      <section className="band hero slim">
        <div className="wrap">
          <h1>{t.title}</h1>
          <p className="sub">{t.sub}</p>
          <Forge />
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>{t.ledger}</h2>
          <Ledger />
        </div>
      </section>
    </>
  )
}
