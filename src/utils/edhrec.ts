export function getEdhrecUrl(slug: string): string {
  return `https://edhrec.com/commanders/${slug}/optimized`
}

export function commanderNameToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/'/g, '')
    .replace(/\/\//g, '') // for double-faced commanders like "Norman Osborn // Green Goblin"
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
