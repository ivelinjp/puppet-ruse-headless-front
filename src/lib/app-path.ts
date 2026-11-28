const base = import.meta.env.BASE_URL.replace(/\/$/, '');

// Accept root-relative paths owned by App-next. WordPress and external links stay explicit.
export function appPath(path: `/${string}`): string {
  return base + path;
}
