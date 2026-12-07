// Live data from the TSU Journals platform (a separate Sanity project with a
// public dataset), used by the homepage journals section. Read-only, cached
// for an hour, and it fails soft: if the journals site can't be reached the
// section falls back to static text.
import { createClient } from 'next-sanity'
import createImageUrlBuilder from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url/lib/types/types'
import { JOURNALS_URL } from './site'

const journalsClient = createClient({
  projectId: '7pj9igpu',
  dataset: 'production',
  apiVersion: '2026-11-01',
  useCdn: true,
  perspective: 'published',
})

const imageBuilder = createImageUrlBuilder(journalsClient)
export const journalImageUrl = (source: SanityImageSource) => imageBuilder.image(source)

export type JournalIssueRef = { volume?: number; issueNumber?: number; year?: number; slug?: string }

export type JournalSummary = {
  _id: string
  title: string
  shortTitle?: string
  slug: string
  department?: string
  accent?: string
  coverImage?: SanityImageSource & { asset?: unknown }
  latestIssue?: JournalIssueRef | null
}

export type JournalArticle = {
  _id: string
  title: string
  slug: string
  authors?: string[]
  journal: { shortTitle?: string; slug: string; accent?: string }
  issue?: JournalIssueRef | null
}

export type JournalsHomeData = {
  journals: JournalSummary[]
  articles: JournalArticle[]
  issueCount: number
  articleCount: number
}

// Sample/demo journals (titles starting "[Sample]") and archived journals are
// left out, so placeholder papers never appear on the university homepage.
const LIVE_JOURNAL = `status != "archived" && defined(slug.current) && !string::startsWith(title, "[Sample]")`
const LIVE_JOURNAL_REF = `journal->status != "archived" && defined(journal->slug.current) && !string::startsWith(journal->title, "[Sample]")`

const JOURNALS_HOME_QUERY = `{
  "journals": *[_type == "journal" && ${LIVE_JOURNAL}] | order(title asc) {
    _id, title, shortTitle, "slug": slug.current, department, "accent": accentColor.hex,
    coverImage{ asset, hotspot, crop },
    "latestIssue": *[_type == "issue" && journal._ref == ^._id && defined(slug.current)]
      | order(year desc, volume desc, issueNumber desc)[0]{ volume, issueNumber, year, "slug": slug.current }
  },
  "articles": *[_type == "article" && defined(slug.current) && ${LIVE_JOURNAL_REF}]
    | order(publishedDate desc, _createdAt desc)[0...4] {
      _id, title, "slug": slug.current, "authors": authors[defined(name)].name,
      "journal": journal->{ shortTitle, "slug": slug.current, "accent": accentColor.hex },
      "issue": issue->{ volume, issueNumber, year }
    },
  "issueCount": count(*[_type == "issue" && ${LIVE_JOURNAL_REF}]),
  "articleCount": count(*[_type == "article" && ${LIVE_JOURNAL_REF}])
}`

export async function getJournalsHomeData(): Promise<JournalsHomeData | null> {
  try {
    const data = await journalsClient.fetch<JournalsHomeData>(
      JOURNALS_HOME_QUERY,
      {},
      { next: { revalidate: 3600, tags: ['tsu-journals'] } }
    )
    return data?.journals?.length ? data : null
  } catch {
    return null
  }
}

export const journalUrl = (slug: string) => `${JOURNALS_URL}/${slug}`
export const issueUrl = (journalSlug: string, issueSlug: string) => `${JOURNALS_URL}/${journalSlug}/issues/${issueSlug}`
export const articleUrl = (journalSlug: string, articleSlug: string) => `${JOURNALS_URL}/${journalSlug}/articles/${articleSlug}`

export function formatIssue(issue?: JournalIssueRef | null) {
  if (!issue) return ''
  const parts = [
    issue.volume != null ? `Vol. ${issue.volume}` : null,
    issue.issueNumber != null ? `Issue ${issue.issueNumber}` : null,
    issue.year != null ? String(issue.year) : null,
  ].filter(Boolean)
  return parts.join(' · ')
}

export function formatAuthors(authors?: string[]) {
  if (!authors?.length) return ''
  if (authors.length <= 2) return authors.join(' and ')
  return `${authors[0]}, ${authors[1]} et al.`
}
