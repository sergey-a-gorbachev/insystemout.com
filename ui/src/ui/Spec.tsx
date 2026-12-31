/** Пары «свойство — значение» */
export function SpecList({ items }: { items: { name: string; value: string }[] }) {
  return (
    <dl>
      {items.map((item) => (
        <div key={item.name} className="iso-spec">
          <dt>{item.name}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
