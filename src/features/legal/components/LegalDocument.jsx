import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import { LEGAL_LAST_UPDATED, SUPPORT } from '@/config/brand';
import { openSupportEmail } from '@/features/support/services/supportMail';

// A readable long-form page: title card, intro, then numbered sections made of paragraphs and
// bullet lists (see content/terms.js and content/privacy.js). Public on the web, so the same
// page is reachable without logging in (store listing, footer links).
// Layout: one column on a phone; from 1024 px a contents list on the left; from 1280 px the
// title card and the "write to us" card move to a right column. The text keeps a readable
// line length (52rem at most) at every width.
const sectionId = index => `section-${index + 1}`;

export default function LegalDocument({ doc, icon }) {
  return (
    <article className="app-page pb-8">
      <ScreenHeader title={doc.title} />
      <div className="px-4 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-10 xl:grid-cols-[15rem_minmax(0,52rem)_16rem]">
        <nav
          aria-label="Contents"
          className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto lg:row-span-3 lg:block">
          <p className="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Contents
          </p>
          <ol>
            {doc.sections.map((section, index) => (
              <li key={section.heading}>
                <a
                  href={`#${sectionId(index)}`}
                  className="block rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-white hover:text-blue-700">
                  {index + 1}. {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex items-center rounded-2xl bg-white p-3 shadow-sm lg:col-start-2 xl:col-start-3 xl:row-start-1 xl:self-start">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
            <AppIcon name={icon} size={20} color="#2563eb" />
          </span>
          <div className="ml-3 flex-1">
            <p className="text-sm font-bold text-slate-900">{doc.title}</p>
            <p className="text-[11px] text-slate-500">
              Last updated {LEGAL_LAST_UPDATED}
            </p>
          </div>
        </div>

        <div className="lg:col-start-2 xl:row-span-3 xl:row-start-1">
          <p className="mt-4 text-sm leading-6 text-slate-700 xl:mt-0">
            {doc.intro}
          </p>

          {doc.sections.map((section, index) => (
            <section
              key={section.heading}
              id={sectionId(index)}
              className="mt-5 scroll-mt-20">
              <h2 className="text-base font-extrabold text-slate-900">
                {index + 1}. {section.heading}
              </h2>
              {section.paragraphs?.map(p => (
                <p key={p} className="mt-1.5 text-sm leading-6 text-slate-700">
                  {p}
                </p>
              ))}
              {section.bullets ? (
                <ul className="mt-1.5">
                  {section.bullets.map(b => (
                    <li key={b} className="mt-1.5 flex pr-2">
                      <span
                        aria-hidden="true"
                        className="mr-2 text-sm leading-6 text-blue-600">
                        •
                      </span>
                      <span className="flex-1 text-sm leading-6 text-slate-700">
                        {b}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.after ? (
                <p className="mt-1.5 text-sm leading-6 text-slate-700">
                  {section.after}
                </p>
              ) : null}
            </section>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            openSupportEmail({ subject: `Question about: ${doc.title}` })
          }
          className="mt-7 flex w-full items-center self-start rounded-2xl bg-white p-3 text-left shadow-sm hover:bg-slate-50 lg:col-start-2 xl:col-start-3 xl:row-start-2 xl:mt-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
            <AppIcon name="mail" size={16} color="#2563eb" />
          </span>
          <span className="ml-3 flex-1">
            <span className="block text-sm font-semibold text-slate-900">
              Questions? Write to us
            </span>
            <span className="block text-[11px] text-slate-500">
              {SUPPORT.email}
            </span>
          </span>
          <AppIcon name="chevron-right" size={16} color="#94a3b8" />
        </button>
      </div>
    </article>
  );
}
