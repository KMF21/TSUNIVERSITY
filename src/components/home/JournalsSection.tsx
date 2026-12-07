import Image from 'next/image'
import { ArrowUpRight, BookOpen, FileText } from 'lucide-react'
import { Container } from '../ui/Container'
import { AnimateOnScroll } from '../motion/AnimateOnScroll'
import { StaggerGroup, StaggerItem } from '../motion/StaggerGroup'
import { JOURNALS_URL } from '@/lib/site'
import {
  articleUrl,
  formatAuthors,
  formatIssue,
  getJournalsHomeData,
  issueUrl,
  journalImageUrl,
  journalUrl,
  type JournalArticle,
  type JournalSummary,
} from '@/lib/journals'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

/**
 * Homepage feature band for the TSU Journals platform. Shows live counts,
 * the featured journal and its latest papers; falls back to static text
 * if the journals site can't be reached.
 */
export async function JournalsSection() {
  const data = await getJournalsHomeData()
  const featured = data?.journals[0]
  const latestIssueHref =
    featured?.latestIssue?.slug ? issueUrl(featured.slug, featured.latestIssue.slug) : featured ? journalUrl(featured.slug) : null

  return (
    <section aria-labelledby="journals-heading" className="relative overflow-hidden bg-navy py-16 text-white lg:py-20">
      {/* Soft decorative glow, in keeping with the navy/crimson palette */}
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-crimson/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

      <Container className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        <div className={`min-w-0 ${data?.articles.length ? 'lg:col-span-5' : 'lg:col-span-8 lg:col-start-3 lg:text-center'}`}>
          <AnimateOnScroll>
            <span className="inline-flex items-center gap-2 text-md font-semibold uppercase tracking-wide text-white/70">
              <BookOpen className="h-4 w-4 text-crimson" aria-hidden />
              Research &amp; Publications
            </span>
            <h2 id="journals-heading" className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              TSU Journals
            </h2>
            <span className={`mt-3 block h-1 w-16 rounded-full bg-crimson ${data?.articles.length ? '' : 'lg:mx-auto'}`} />
            <p className="mt-5 text-white/80">
              Peer-reviewed journals published by Taraba State University departments. Every paper is free to read and
              download online.
            </p>
          </AnimateOnScroll>

          {/* Counts appear once there is more than one journal; until then the
              featured journal and latest papers carry the section. */}
          {data && data.journals.length > 1 && (
            <dl className={`mt-8 grid max-w-md grid-cols-3 gap-4 ${data.articles.length ? '' : 'lg:mx-auto'}`}>
              <Stat value={data.journals.length} label={data.journals.length === 1 ? 'Journal' : 'Journals'} />
              <Stat value={data.issueCount} label={data.issueCount === 1 ? 'Issue' : 'Issues'} />
              <Stat value={data.articleCount} label="Papers" />
            </dl>
          )}

          {featured && <FeaturedJournal journal={featured} />}

          <div className={`mt-8 flex flex-wrap gap-3 ${data?.articles.length ? '' : 'lg:justify-center'}`}>
            <a
              href={`${JOURNALS_URL}/journals`}
              {...external}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-crimson transition hover:bg-rose-tint"
            >
              Browse Journals
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            {latestIssueHref && (
              <a
                href={latestIssueHref}
                {...external}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition hover:border-white hover:bg-white/10"
              >
                Read the Latest Issue
              </a>
            )}
          </div>
        </div>

        {data && data.articles.length > 0 && (
          <div className="min-w-0 lg:col-span-7">
            <div className="flex items-end justify-between gap-4">
              <h3 className="font-display text-xl font-semibold">Latest papers</h3>
              <a
                href={JOURNALS_URL}
                {...external}
                className="inline-flex min-h-[44px] items-center text-md font-semibold text-white/80 transition hover:text-white"
              >
                Visit TSU Journals →
              </a>
            </div>
            <StaggerGroup className="mt-4 grid grid-cols-1 gap-4">
              {data.articles.map((article) => (
                <StaggerItem key={article._id}>
                  <ArticleCard article={article} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        )}
      </Container>
    </section>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-card border border-white/10 bg-white/5 px-4 py-3">
      <dt className="sr-only">{label}</dt>
      <dd className="font-display text-2xl font-bold tabular-nums">{value.toLocaleString('en-NG')}</dd>
      <dd className="text-sm text-white/70">{label}</dd>
    </div>
  )
}

function FeaturedJournal({ journal }: { journal: JournalSummary }) {
  const issue = formatIssue(journal.latestIssue)
  return (
    <a
      href={journalUrl(journal.slug)}
      {...external}
      className="group mt-8 flex items-center gap-4 rounded-card border border-white/10 bg-white/5 p-4 text-left transition hover:border-white/30 hover:bg-white/10"
    >
      {journal.coverImage?.asset ? (
        <Image
          src={journalImageUrl(journal.coverImage).width(160).height(220).fit('crop').auto('format').url()}
          alt={`${journal.title} cover`}
          width={64}
          height={88}
          className="h-[88px] w-16 shrink-0 rounded-md object-cover shadow-lg"
        />
      ) : (
        <span className="flex h-[88px] w-16 shrink-0 items-center justify-center rounded-md bg-white/10">
          <BookOpen className="h-6 w-6 text-white/70" aria-hidden />
        </span>
      )}
      <span className="min-w-0">
        <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Featured journal</span>
        <span className="mt-1 block font-semibold leading-snug group-hover:underline">{journal.title}</span>
        <span className="mt-1 block text-sm text-white/70">
          {[journal.department, issue && `Latest: ${issue}`].filter(Boolean).join(' · ')}
        </span>
      </span>
    </a>
  )
}

function ArticleCard({ article }: { article: JournalArticle }) {
  const meta = [article.journal.shortTitle, formatIssue(article.issue)].filter(Boolean).join(' · ')
  return (
    <a
      href={articleUrl(article.journal.slug, article.slug)}
      {...external}
      className="group flex gap-4 rounded-card border border-white/10 bg-white/5 p-5 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <span className="mt-0.5 hidden h-10 w-10 shrink-0 items-center sm:flex justify-center rounded-lg bg-crimson/30">
        <FileText className="h-5 w-5 text-white" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold uppercase tracking-wide text-white/60">{meta}</span>
        <span className="mt-1 line-clamp-2 font-semibold leading-snug text-white group-hover:underline">
          {article.title}
        </span>
        {article.authors?.length ? (
          <span className="mt-1 block truncate text-sm text-white/70">{formatAuthors(article.authors)}</span>
        ) : null}
      </span>
      <ArrowUpRight
        className="mt-1 h-5 w-5 shrink-0 text-white/50 transition group-hover:text-white"
        aria-hidden
      />
    </a>
  )
}
