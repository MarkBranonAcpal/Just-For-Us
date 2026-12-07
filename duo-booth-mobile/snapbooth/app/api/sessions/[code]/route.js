import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { validShots } from '../route';
export async function POST(req, { params }) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });
  const s = await prisma.session.findUnique({ where: { code: params.code } });
  const b = await req.json().catch(() => ({}));
  if (!s || s.status !== 'WAITING' || s.creatorId === u.id || (s.partnerId && s.partnerId !== u.id) || !validShots(b.shots))
    return NextResponse.json({ error: 'Cannot join this booth.' }, { status: 400 });
  await prisma.session.update({ where: { id: s.id }, data: {
    partnerId: u.id, status: 'READY', doneAt: new Date(), shots: [...s.shots, ...b.shots.map((data) => ({ by: 'b', data }))],
  } });
  await prisma.note.create({ data: { userId: s.creatorId, text: `${u.name} finished your photo strip. It's ready to save!`, link: `/s/${s.code}` } });
  return NextResponse.json({ ok: true });
}
export async function DELETE(_req, { params }) {
  const u = await getUser();
  const s = await prisma.session.findUnique({ where: { code: params.code } });
  if (!u || !s || (s.creatorId !== u.id && u.role !== 'ADMIN')) return NextResponse.json({ error: 'Not allowed.' }, { status: 403 });
  await prisma.session.delete({ where: { id: s.id } });
  return NextResponse.json({ ok: true });
}
