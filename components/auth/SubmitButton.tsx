interface SubmitButtonProps {
  loading: boolean
  label: string
  loadingLabel?: string
}

export default function SubmitButton({
  loading,
  label,
  loadingLabel = 'Memproses...',
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="btn-primary w-full rounded-lg py-3 text-[14.5px] font-semibold text-white bg-orange hover:bg-orange-hov transition-all ring-1 ring-orange/60 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <svg
            className="spin w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {loadingLabel}
        </>
      ) : (
        label
      )}
    </button>
  )
}
