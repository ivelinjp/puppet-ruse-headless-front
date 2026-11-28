const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a project-owned path with Astro's configured base path. */
export function appPath(path: `/${string}`): string {
  return base + path;
}
