export default function PartnerLoading() {
  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-40 bg-white/[0.06] rounded-lg" />
        <div className="h-4 w-full max-w-md bg-white/[0.04] rounded-lg" />
      </div>
      {/* Credit card */}
      <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] p-5 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 bg-white/[0.05] rounded" />
          <div className="h-8 w-32 bg-white/[0.07] rounded" />
        </div>
        <div className="w-10 h-10 rounded-xl bg-orange/10" />
      </div>
      {/* Form skeleton */}
      <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] p-6 space-y-4">
        <div className="h-5 w-28 bg-white/[0.06] rounded" />
        <div className="h-12 w-full bg-white/[0.04] rounded-lg" />
        <div className="h-11 w-32 bg-blue/10 rounded-lg" />
      </div>
      {/* History skeleton */}
      <div className="space-y-3">
        <div className="h-5 w-36 bg-white/[0.06] rounded" />
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] p-4 space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-5 w-20 bg-white/[0.06] rounded-full" />
              <div className="h-4 w-14 bg-white/[0.04] rounded" />
            </div>
            <div className="h-4 w-full bg-white/[0.04] rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
