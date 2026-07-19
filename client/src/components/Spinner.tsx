/**
 * A standalone loading spinner. Rendered while an async fetch is in flight,
 * so the user sees something is happening instead of a blank screen. The
 * visual is pure CSS (see .spinner in styles/main.css); role="status" +
 * the visually-hidden label make it announce "Loading" to screen readers.
 */
function Spinner() {
  return (
    <div className="centered">
      <div className="spinner" role="status" aria-label="Loading" />
    </div>
  );
}

export default Spinner;
