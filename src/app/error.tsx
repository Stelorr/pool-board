"use client";

export default function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <main>
      <h1>Something went wrong</h1>
      <p>We couldn&apos;t load this page. Check your connection and try again.</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
