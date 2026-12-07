export function isLegacyArticleId(value: string): boolean {
  return /^[a-fA-F0-9]{24}$/.test(value);
}

export function articlePath(slug: string): string {
  return `/post/${encodeURIComponent(slug)}`;
}

export function articleEditPath(id: string): string {
  return `/admin/posts/${encodeURIComponent(id)}/edit`;
}
