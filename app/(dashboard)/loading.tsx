export default function DashboardLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
      {/* Heading skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-48 bg-white/[0.06] rounded-lg" />
        <div className="h-4 w-72 bg-white/[0.04] rounded-lg" />
      </div>

      {/* Plan badge skeleton */}
      <div className="flex gap-3">
        <div className="h-7 w-20 bg-white/[0.05] rounded-lg" />
        <div className="h-7 w-28 bg-white/[0.05] rounded-lg" />
      </div>

      {/* Quota cards skeleton */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/[0.05] shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-3 w-16 bg-white/[0.05] rounded" />
              <div className="h-6 w-10 bg-white/[0.07] rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="h-[72px] rounded-xl bg-white/[0.04] ring-1 ring-white/[0.05]" />
        ))}
      </div>

      {/* Recent CCGD skeleton */}
      <div className="space-y-3">
        <div className="h-5 w-32 bg-white/[0.06] rounded" />
        <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.05] divide-y divide-white/[0.04] overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-8 h-8 rounded-md bg-white/[0.05] shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 w-48 bg-white/[0.06] rounded" />
                <div className="h-3 w-32 bg-white/[0.04] rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
