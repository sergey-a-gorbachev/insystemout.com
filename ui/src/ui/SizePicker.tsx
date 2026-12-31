export type SizeOption = { label: string; available: boolean }

/** Ряд размеров. Недоступные видны, но не нажимаются. */
export function SizePicker({ label, sizes, value, onChange }: { label: string; sizes: SizeOption[]; value: string; onChange: (size: string) => void }) {
  return (
    <div className="iso-sizes" role="group" aria-label={label}>
      {sizes.map((size) => (
        <button key={size.label} className="iso-size" type="button" aria-pressed={size.label === value} disabled={!size.available} onClick={() => onChange(size.label)}>
          {size.label}
        </button>
      ))}
    </div>
  )
}
