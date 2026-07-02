/** Pure route→OG-slug map (no heavy deps, safe to import in Base). */
export function ogSlug(pathname: string): string {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  return p.replace(/^\//, '').replace(/\//g, '-');
}
