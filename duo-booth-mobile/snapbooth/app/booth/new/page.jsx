import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { NewBooth } from '@/components/Client';
export default async function Page() {
  if (!(await getUser())) redirect('/login?next=/booth/new');
  return <><h2>Take your 4 photos</h2><p className="mut">Pick a look on the right. Your partner will use the same frame.</p><NewBooth /></>;
}
