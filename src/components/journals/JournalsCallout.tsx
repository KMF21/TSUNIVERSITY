import { ArrowUpRight, BookOpen } from 'lucide-react'
import { Container } from '../ui/Container'
import { AnimateOnScroll } from '../motion/AnimateOnScroll'
import { JOURNALS_URL } from '@/lib/site'

/** Compact TSU Journals card for content pages such as Library and Research. */
export function JournalsCallout() {
  return (
    <section className="pb-16">
      <Container>
        <AnimateOnScroll>
          <div className="flex flex-col gap-6 rounded-card border border-black/5 border-l-4 border-l-crimson bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-white">
              <BookOpen className="h-6 w-6" aria-hidden />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold text-navy">TSU Journals</h2>
              <p className="mt-1 text-ink-muted">
                Read peer-reviewed research published by Taraba State University departments, free to access and
                download online.
              </p>
            </div>
            <a
              href={JOURNALS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-crimson px-6 py-3 font-semibold text-white transition hover:bg-crimson-600"
            >
              Visit TSU Journals
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </AnimateOnScroll>
      </Container>
    </section>
  )
}
