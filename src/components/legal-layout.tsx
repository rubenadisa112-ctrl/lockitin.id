import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

export type LegalTable = {
  caption?: string;
  headers: string[];
  rows: string[][];
};

export type LegalSection = {
  title: string;
  body: string[];
  table?: LegalTable;
  afterTable?: string[];
};

const legalLinks = [
  { label: "Syarat & ketentuan", href: "/syarat" },
  { label: "Kebijakan privasi", href: "/privasi" },
  { label: "Kebijakan refund", href: "/refund" },
];

export function LegalLayout({
  active,
  eyebrow,
  title,
  updatedAt,
  intro,
  sections,
}: {
  active: "/syarat" | "/privasi" | "/refund";
  eyebrow: string;
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[920px] px-5 pb-20 pt-10 sm:px-8">
          <Link
            href="/"
            className="type-action inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke beranda
          </Link>

          <p className="lx-eyebrow mt-8 text-muted">
            {eyebrow}
          </p>
          <h1 className="type-h1 mt-4 tracking-[-0.04em] text-ink">
            {title}
          </h1>
          <p className="type-label mt-4 text-muted">
            Berlaku untuk prototipe lockitin.id · Diperbarui {updatedAt}
          </p>
          <p className="type-support mt-5 max-w-[700px] text-muted">{intro}</p>

          <nav className="mt-7 flex flex-wrap gap-2">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "type-action rounded-full border px-3.5 py-2 transition-colors",
                  active === link.href
                    ? "border-primary bg-primary text-on-primary"
                    : "border-line bg-paper text-ink hover:bg-subtle",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-9 space-y-4">
            {sections.map((section, index) => (
              <section
                key={section.title}
                className="rounded-[12px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-7"
              >
                <h2 className="type-h3 tracking-[-0.01em] text-ink">
                  {index + 1}. {section.title}
                </h2>
                {section.body.length > 0 ? (
                  <div className="mt-3 space-y-2.5">
                    {section.body.map((paragraph) => (
                      <p key={paragraph} className="type-support text-muted">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : null}
                {section.table ? (
                  <div className="mt-4 overflow-x-auto rounded-[8px] border border-line">
                    <table className="type-support w-full min-w-[560px] border-collapse text-left tabular-nums">
                      {section.table.caption ? (
                        <caption className="type-label border-b border-line bg-subtle px-4 py-2.5 text-left text-muted">
                          {section.table.caption}
                        </caption>
                      ) : null}
                      <thead>
                        <tr className="type-label border-b border-line bg-subtle uppercase tracking-[0.1em] text-muted">
                          {section.table.headers.map((header) => (
                            <th key={header} className="px-4 py-3">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {section.table.rows.map((row) => (
                          <tr key={row.join("|")}>
                            {row.map((cell, cellIndex) => (
                              <td
                                key={`${row[0]}-${cellIndex}`}
                                className={
                                  cellIndex === 0
                                    ? "px-4 py-3 font-bold text-ink"
                                    : "px-4 py-3 text-muted"
                                }
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {section.afterTable?.length ? (
                  <div className="mt-4 space-y-2.5">
                    {section.afterTable.map((paragraph) => (
                      <p key={paragraph} className="type-support text-muted">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>

          <div className="type-support mt-8 rounded-[12px] border border-line bg-subtle p-5 text-muted">
            <span className="font-semibold text-ink">Catatan:</span> dokumen ini adalah draf
            kebijakan untuk prototipe kompetisi lockitin.id dan belum merupakan dokumen hukum
            final. Pertanyaan atau permintaan terkait kebijakan dapat dikirim ke{" "}
            <a href="mailto:halo@lockitin.id" className="font-bold text-accent underline">
              halo@lockitin.id
            </a>
            .
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
