/** Instant skeleton while a page's data loads — keeps navigation feeling immediate. */
export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-9 w-56" />
      <div className="skeleton h-4 w-80 max-w-full" />
      <div className="grid gap-4 pt-2 md:grid-cols-2">
        <div className="skeleton h-40 rounded-[20px]" />
        <div className="skeleton h-40 rounded-[20px]" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="card space-y-3 p-5">
          <div className="flex items-center gap-2.5">
            <div className="skeleton size-7 rounded-lg" />
            <div className="skeleton h-3.5 w-40" />
          </div>
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-2/3" />
        </div>
      ))}
    </div>
  );
}
