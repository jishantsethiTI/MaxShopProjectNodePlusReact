import { useEffect } from 'react';

/**
 * Sets the browser tab title for the current page.
 *
 * React Router doesn't manage <title> the way server-rendered EJS
 * templates could (they just interpolated it directly into the HTML on
 * the server) — in a single-page app the title has to be set from
 * JavaScript after the page renders instead. Every page component calls
 * this hook once with its own title.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ModernShop`;
  }, [title]);
}
