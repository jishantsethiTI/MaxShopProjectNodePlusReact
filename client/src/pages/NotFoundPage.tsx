/** Shown for any URL that doesn't match a route in App.tsx (the catch-all "*" route). */
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <main>
      <h1>Page Not Found!</h1>
    </main>
  );
}

export default NotFoundPage;
