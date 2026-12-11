// Object URLs for uploaded covers, cached by cover id.
// An uploaded cover never changes for a given id, so the cache stays valid
// until the cover is deleted.
const cache = new Map<string, string>()

export function coverObjectUrl(id: string, blob: Blob): string {
  let url = cache.get(id)
  if (!url) {
    url = URL.createObjectURL(blob)
    cache.set(id, url)
  }
  return url
}

export function releaseCoverUrls(ids: readonly string[]): void {
  for (const id of ids) {
    const url = cache.get(id)
    if (url) URL.revokeObjectURL(url)
    cache.delete(id)
  }
}
