import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getUser } from '@/lib/auth';
import Strip from '@/components/Strip';
import { JoinBooth, ShareBox } from '@/components/Client';
export default async function Page({ params }) {
  const u = await getUser();
  if (!u) redirect('/login?next=/s/' + params.code);
  const s = await prisma.session.findUnique({ where: { code: params.code }, include: { creator: true } });
  if (!s) notFound();
  const mine = s.creatorId === u.id, partner = s.partnerId === u.id;
  const canJoin = !mine && s.status === 'WAITING' && (!s.partnerId || partner);
  if (!mine && !partner && !canJoin) return <div className="card">This booth already belongs to another pair.</div>;
  if (mine) await prisma.note.updateMany({ where: { userId: u.id, link: '/s/' + s.code, read: false }, data: { read: true } });
  const date = (s.doneAt || s.createdAt).toDateString();
  if (s.status === 'READY') return <><h2>Your strip is ready</h2><Strip config={s.config} shots={s.shots} date={date} canDownload /></>;
  if (canJoin) return <><h2>{s.creator.name} took their 4. Your turn.</h2><p className="mut">Same frame, same filter. Take yours and the strip is done.</p><JoinBooth code={s.code} config={s.config} /></>;
  return (
    <div className="two">
      <div><h2>Send this link to your partner</h2><p className="mut">They log in or sign up, take their 4 photos, and you will be notified.</p><div className="card"><ShareBox code={s.code} /></div></div>
      <Strip config={s.config} shots={s.shots} date={date} />
    </div>
  );
}
