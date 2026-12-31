import { Icon } from './Icon'

type Props = { value: number; max: number; labels: { group: string; less: string; more: string }; onChange: (n: number) => void }

export function Qty({ value, max, labels, onChange }: Props) {
  return (
    <div className="iso-qty" role="group" aria-label={labels.group}>
      <button type="button" aria-label={labels.less} disabled={value < 2} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={18} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={labels.more} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={18} />
      </button>
    </div>
  )
}
