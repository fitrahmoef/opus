import { CuratorNav } from '@/components/curator/CuratorNav'
import { getCurator } from '@/lib/curatorSession'

export default async function CuratorLayout({ children }: { children: React.ReactNode }) {
  const curator = await getCurator()
  return (
    <>
      {curator && <CuratorNav username={curator.username} />}
      {children}
    </>
  )
}
