import { getCollection } from 'astro:content'

import { selectPublishedNews, sortNews } from './news-publication'
import type { NewsFeedItem, NewsLocale } from './news-publication'

// Existing activity headlines have no published article or approved translation.
const teamUpdates: readonly NewsFeedItem[] = [
    { date: '2025-09-11', title: '东风HUAT无人车队算法部纳新' },
    { date: '2025-07-30', title: '暑期第三次例会' },
    { date: '2025-07-07', title: '暑期车队安全与工作会议召开' },
    { date: '2025-05-16', title: '东风商用车公司领导视察无人车队' },
]

export async function getNewsFeed(locale: NewsLocale): Promise<NewsFeedItem[]> {
    const published = selectPublishedNews(await getCollection('docs'), locale)
    return sortNews(locale === 'zh' ? [...published, ...teamUpdates] : published)
}
