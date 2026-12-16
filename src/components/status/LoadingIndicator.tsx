export function LoadingIndicator() {
  return (
    <p className="loading" role="status">
      <span className="loading__spinner" aria-hidden="true" />
      Loading...
    </p>
  );
}
