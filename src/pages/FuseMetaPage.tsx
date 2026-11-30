import { usePageTitle } from '../hooks/usePageTitle'
import { DataTable } from '../components/DataTable'
import { META } from '../data/meta'
import { useLang } from '../i18n'

export function FuseMetaPage() {
  const { lang, t } = useLang()
  usePageTitle(t.nav.fuse)
  const meta = META[lang]
  return (
    <section className="band">
      <div className="wrap">
        <h2>{t.meta.comboH}</h2>
        <DataTable columns={t.meta.comboCols} rows={meta.combos} boldColumn={3} nowrapColumn={3} />

        <h2 style={{ marginTop: 32 }}>{t.meta.arrowH}</h2>
        <DataTable columns={t.meta.arrowCols} rows={meta.arrows} />

        <h2 style={{ marginTop: 32 }}>{t.meta.shieldH}</h2>
        <p>{t.meta.shieldIntro}</p>
        <DataTable columns={t.meta.shieldCols} rows={meta.shields} />
        <p className="note" style={{ marginTop: 10 }}>
          {t.meta.shieldTip}
        </p>
      </div>
    </section>
  )
}
