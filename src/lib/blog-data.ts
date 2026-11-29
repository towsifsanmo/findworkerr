import { BlogArticle } from '@/types';
import { apiGetArticles, apiGetArticleById, apiIncrementClap } from './api-client';

export const BLOG_ARTICLES: BlogArticle[] = [];

// In-memory cache for fast access (starts empty, always populated from database)
let cachedArticles: BlogArticle[] = [];

export function getAllArticles(): BlogArticle[] {
  return cachedArticles;
}

export async function fetchArticlesFromDb(): Promise<BlogArticle[]> {
  const articles = await apiGetArticles();
  if (articles) {
    cachedArticles = articles;
  }
  return cachedArticles;
}

export function getArticleById(id: string): BlogArticle | null {
  if (!id) return null;
  const match = cachedArticles.find((a) => a.id === id);
  return match || null;
}

export async function fetchArticleByIdFromDb(id: string): Promise<BlogArticle | null> {
  const article = await apiGetArticleById(id);
  if (article) {
    const idx = cachedArticles.findIndex((a) => a.id === article.id);
    if (idx !== -1) {
      cachedArticles[idx] = article;
    } else {
      cachedArticles.push(article);
    }
  }
  return article;
}

export function getRelatedArticles(currentId: string, count = 3): BlogArticle[] {
  return cachedArticles.filter((a) => a.id !== currentId).slice(0, count);
}

export function getNextAndPrevArticles(currentId: string): { prev: BlogArticle | null; next: BlogArticle | null } {
  const currentIndex = cachedArticles.findIndex((a) => a.id === currentId);
  if (currentIndex === -1 || cachedArticles.length === 0) {
    return { prev: null, next: null };
  }
  const prev = currentIndex > 0 ? cachedArticles[currentIndex - 1] : null;
  const next = currentIndex < cachedArticles.length - 1 ? cachedArticles[currentIndex + 1] : null;
  return { prev, next };
}

export function getClapCount(articleId: string): number {
  const article = cachedArticles.find((a) => a.id === articleId);
  return article ? article.claps : 0;
}

export async function incrementClap(articleId: string): Promise<number> {
  const newCount = await apiIncrementClap(articleId);
  const article = cachedArticles.find((a) => a.id === articleId);
  if (article) {
    article.claps = newCount;
  }
  return newCount;
}
