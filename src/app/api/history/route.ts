import { NextResponse } from 'next/server';
import { messageQueue, Message } from '@/lib/ably';

export async function GET() {
  try {
    const all: Message[] = messageQueue.getAllMessages().slice(-200);
    return NextResponse.json({ ok: true, messages: all });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'unknown' }, { status: 500 });
  }
}


