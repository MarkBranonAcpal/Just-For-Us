import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { AdminBtn } from '@/components/Client';
export default async function Page() {
  const me = await getUser();
  if (!me || me.role !== 'ADMIN') redirect('/');
  const [users, sessions, ready] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: 'desc' }, include: { _count: { select: { created: true } } } }),
    prisma.session.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { creator: true, partner: true } }),
    prisma.session.count({ where: { status: 'READY' } }),
  ]);
  return (
    <>
      <h2>Admin</h2>
      <div className="stats">
        <div className="card"><b>{users.length}</b>users</div>
        <div className="card"><b>{await prisma.session.count()}</b>strips</div>
        <div className="card"><b>{ready}</b>finished</div>
        <div className="card"><b>{users.filter((x) => x.banned).length}</b>suspended</div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <h3>Users</h3>
        <table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Strips</th><th>Actions</th></tr></thead><tbody>
          {users.map((x) => (
            <tr key={x.id}><td>{x.name}{x.banned && ' (suspended)'}</td><td>{x.email}</td><td>{x.role}</td><td data-label="Strips: ">{x._count.created}</td>
              <td className="acts">
                <AdminBtn action="reset" id={x.id} label="Reset password" ask />
                {x.banned ? <AdminBtn action="unban" id={x.id} label="Unsuspend" /> : <AdminBtn action="ban" id={x.id} label="Suspend" danger />}
                {x.role === 'ADMIN' ? <AdminBtn action="demote" id={x.id} label="Remove admin" /> : <AdminBtn action="promote" id={x.id} label="Make admin" />}
                <AdminBtn action="delete-user" id={x.id} label="Delete" danger />
              </td></tr>
          ))}
        </tbody></table>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <h3>Recent strips</h3>
        <table><thead><tr><th>Code</th><th>By</th><th>Partner</th><th>Status</th><th></th></tr></thead><tbody>
          {sessions.map((s) => (
            <tr key={s.id}><td><a href={'/s/' + s.code}>{s.code}</a></td><td>{s.creator.name}</td><td data-label="Partner: ">{s.partner?.name || 'none yet'}</td><td>{s.status}</td>
              <td><AdminBtn action="delete-session" id={s.id} label="Delete" danger /></td></tr>
          ))}
        </tbody></table>
      </div>
    </>
  );
}
