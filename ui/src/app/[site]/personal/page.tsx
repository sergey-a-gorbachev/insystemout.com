import { LoginForm } from '@/features/account/LoginForm'
import { dictionaries } from '@/i18n'
import { serviceMetadata } from '@/seo/metadata'
import { siteOf, type Params } from '../params'

export async function generateMetadata({ params }: Params) {
  const site = siteOf((await params).site)
  return serviceMetadata(site, dictionaries[site].login.title, '/personal/')
}
export default function Page() {
  return <LoginForm />
}
