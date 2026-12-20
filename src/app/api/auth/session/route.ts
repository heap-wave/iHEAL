import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getClientIp, rateLimit } from '@/lib/security';

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`session:${ip}`, 120, 10 * 60 * 1000, 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ success: false, message: 'Too many requests.' }, { status: 429 });
  }
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ success: true, data: { user: null } }, { status: 200 });
  }
  return NextResponse.json({
    success: true,
    data: { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
  });
}
