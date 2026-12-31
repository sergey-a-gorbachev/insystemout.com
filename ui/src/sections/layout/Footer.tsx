import type { Site } from '@/api/types'
import { ConsentButton } from '@/features/consent/ConsentButton'
import { SmartLink } from '@/ui/SmartLink'

export function Footer({ data }: { data: Site }) {
  const { columns, social, extra } = data.footer
  return (
    <footer className="iso-footer">
      <div className="iso-footer__cols">
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="iso-subtitle">{column.title}</h2>
            {column.links.map((link) => (
              <SmartLink key={link.href} href={link.href} prefetch={false}>
                {link.label}
              </SmartLink>
            ))}
          </div>
        ))}
      </div>
      <div className="iso-footer__end">
        <span>© Insystemout</span>
        {[...social, ...extra].map((link) => (
          <SmartLink key={link.href} href={link.href} prefetch={false}>
            {link.label}
          </SmartLink>
        ))}
        <ConsentButton />
      </div>
    </footer>
  )
}
