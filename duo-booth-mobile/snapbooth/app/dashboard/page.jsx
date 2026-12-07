import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { JoinCode } from '@/components/Client';
export default async function Page() {
  const u = await getUser();
  if (!u) redirect('/login?next=/dashboard');
  const [list, notes] = await Promise.all([
    prisma.session.findMany({ where: { OR: [{ creatorId: u.id }, { partnerId: u.id }] }, orderBy: { createdAt: 'desc' }, include: { creator: true, partner: true } }),
    prisma.note.findMany({ where: { userId: u.id, read: false }, orderBy: { createdAt: 'desc' } }),
  ]);
  return (
    <>
      <h2>Hi {u.name}</h2>
      {notes.map((n) => <Link key={n.id} href={n.link} className="note">{n.text}</Link>)}
      <div className="two">
        <div className="card"><h3>Start a new strip</h3><p className="mut">Take 4 photos, then send the link.</p><Link className="btn" href="/booth/new">Open booth</Link></div>
        <div className="card"><h3>Got a code?</h3><p className="mut">Open a strip your partner started.</p><JoinCode /></div>
      </div>
      <h3>Your strips</h3>
      {!list.length && <div className="card">No strips yet. Open the booth to make your first one.</div>}
      <div className="grid">
        {list.map((s) => (
          <Link key={s.id} href={'/s/' + s.code} style={{ textDecoration: 'none' }}>
            <div className="card">
              <img src={s.shots[0].data} alt="" />
              <p><span className={'badge' + (s.status === 'READY' ? ' ok' : '')}>{s.status === 'READY' ? 'Ready to save' : 'Waiting for partner'}</span></p>
              <b>{s.creatorId === u.id ? (s.partner ? `With ${s.partner.name}` : 'Sent by you') : `From ${s.creator.name}`}</b>
              <div className="mut">{s.createdAt.toDateString()}</div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
