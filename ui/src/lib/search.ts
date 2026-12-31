/** Поиск без учёта регистра и буквы «ё» */
const plain = (text: string) => text.toLowerCase().replaceAll('ё', 'е')

type Topic<Q> = { items: Q[] }
export function filterTopics<Q, T extends Topic<Q>>(topics: T[], query: string): T[] {
  const q = plain(query.trim())
  if (!q) return topics
  return topics.map((topic) => ({ ...topic, items: topic.items.filter((item) => plain(JSON.stringify(item)).includes(q)) })).filter((topic) => topic.items.length)
}
