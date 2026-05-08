interface InputFieldProps {
  label: string
  id: string
  type?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string
  autoComplete?: string
  required?: boolean
}

export default function InputField({
  label,
  id,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  autoComplete,
  required,
}: InputFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] text-mute font-medium mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        className={`w-full bg-ink/60 ring-1 rounded-lg px-4 py-3 text-white text-[14.5px] placeholder:text-faint focus:outline-none focus:ring-2 focus:ring-blue/60 transition-all ${
          error ? 'ring-red-500/60' : 'ring-white/[0.08]'
        }`}
      />
      {error && (
        <p className="text-[12.5px] text-red-400 mt-1.5">{error}</p>
      )}
    </div>
  )
}
