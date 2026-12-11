import { dictionaries, type Locale } from "@/lib/i18n"
import { PersonalNavigation } from "@/components/personal-navigation"
import { SiteFooterCad } from "@/components/site-footer-cad"
import { getPersonalSearchEntries } from "@/features/blog/lib/search-entries"

export function PersonalShell({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const t = dictionaries[locale]
  const entries = getPersonalSearchEntries(locale)
  return (
    <div className="group/layout relative isolate">
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-100 -translate-y-20 rounded bg-foreground p-3 text-background focus:translate-y-0"
      >
        {t.skip}
      </a>
      <PersonalNavigation locale={locale} entries={entries} />
      <main id="main-content" className="max-w-screen overflow-x-clip px-2">
        {children}
      </main>
      <SiteFooterCad locale={locale} />
    </div>
  )
}
