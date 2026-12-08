/** Canonical public origin — used for absolute URLs in the sitemap and JSON-LD. */
export const SITE_URL = 'https://www.tsuniversity.edu.ng'

/**
 * TSU Journals platform (separate app). Every link on the site points here,
 * so when ICT issues the journals subdomain, change this one line.
 */
export const JOURNALS_URL = 'https://journals.tsucpgs.com.ng'

/** True for absolute http(s) links, which open in a new tab. */
export const isExternalHref = (href: string) => /^https?:\/\//.test(href)
