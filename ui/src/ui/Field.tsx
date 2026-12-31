import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from './cx'

type Shell = { label: string; note?: string; error?: string; width?: 'full' | 'half' | 'third'; icon?: ReactNode; action?: ReactNode }
type Control = { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }

/**
 * Оболочка поля: подпись, рамка, подсказка или ошибка.
 * Подсказка стоит вне <label>, поэтому имя поля для диктора остаётся коротким, а текст читается следом.
 */
function FieldShell({ label, note, error, width = 'full', icon, action, children }: Shell & { children: (control: Control) => ReactNode }) {
  const id = useId()
  const text = error || note
  return (
    <div className={cx('iso-field', width !== 'full' && `is-${width}`, error && 'is-error')}>
      <label className="iso-field__name" htmlFor={id}>
        {label}
      </label>
      <span className="iso-field__box">
        {icon}
        {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': text ? `${id}-note` : undefined })}
        {action}
      </span>
      {text && (
        <span className="iso-field__note" id={`${id}-note`}>
          {text}
        </span>
      )}
    </div>
  )
}

export function TextField({ label, note, error, width, icon, action, ...input }: Omit<ComponentProps<'input'>, 'width'> & Shell) {
  return <FieldShell {...{ label, note, error, width, icon, action }}>{(control) => <input type="text" {...input} {...control} />}</FieldShell>
}
export function TextArea({ label, note, error, width, ...input }: ComponentProps<'textarea'> & Omit<Shell, 'icon' | 'action'>) {
  return <FieldShell {...{ label, note, error, width }}>{(control) => <textarea {...input} {...control} />}</FieldShell>
}
export function SelectField({ label, width, options, ...input }: ComponentProps<'select'> & Pick<Shell, 'label' | 'width'> & { options: { code: string; label: string }[] }) {
  return (
    <FieldShell {...{ label, width }}>
      {(control) => (
        <select {...input} {...control}>
          {options.map((o) => (
            <option key={o.code} value={o.code}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  )
}
