import { NextResponse } from 'next/server';
import { messageQueue, Message } from '@/lib/ably';

export async function GET() {
  try {
    const all: Message[] = messageQueue.getAllMessages().slice(-200);
    return NextResponse.json({ ok: true, messages: all });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}


