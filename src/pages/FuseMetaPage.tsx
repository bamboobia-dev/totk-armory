import { DataTable } from '../components/DataTable'
import { META } from '../data/meta'
import { useLang } from '../i18n'

export function FuseMetaPage() {
  const { lang, t } = useLang()
  const meta = META[lang]
  return (
    <section className="band">
      <div className="wrap">
        <h2>{t.comboH}</h2>
        <DataTable columns={t.comboCols} rows={meta.combos} boldColumn={3} nowrapColumn={3} />

        <h2 style={{ marginTop: 32 }}>{t.arrowH}</h2>
        <DataTable columns={t.arrowCols} rows={meta.arrows} />

        <h2 style={{ marginTop: 32 }}>{t.shieldH}</h2>
        <p>{t.shieldIntro}</p>
        <DataTable columns={t.shieldCols} rows={meta.shields} />
        <p className="note" style={{ marginTop: 10 }}>
          {t.shieldTip}
        </p>
      </div>
    </section>
  )
}
