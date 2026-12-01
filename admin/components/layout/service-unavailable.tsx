/** Shown in place of a signed-in area when the API can't be reached, instead of signing anyone out. */
export default function ServiceUnavailable({
  message,
}: Readonly<{ message: string }>) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <div
        role="alert"
        className="rounded-2xl border border-dashed border-strong p-8"
      >
        <h1 className="text-lg font-semibold">
          RentTrace can&apos;t be reached right now
        </h1>
        <p className="mt-2 text-fg-secondary">{message}</p>
        <p className="mt-2 text-fg-secondary">
          You are still signed in. Reload the page in a moment to try again.
        </p>
      </div>
    </main>
  );
}
