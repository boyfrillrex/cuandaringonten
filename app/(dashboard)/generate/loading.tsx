export default function GenerateLoading() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-36 bg-white/[0.06] rounded-lg" />
        <div className="h-4 w-80 bg-white/[0.04] rounded-lg" />
      </div>
      <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] p-6 space-y-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-3.5 w-28 bg-white/[0.06] rounded" />
            <div className="h-10 w-full bg-white/[0.04] rounded-lg" />
          </div>
        ))}
        <div className="h-11 w-full bg-blue/10 rounded-lg mt-4" />
      </div>
    </div>
  )
}
