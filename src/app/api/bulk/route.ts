import { NextRequest, NextResponse } from 'next/server';
import { messageQueue, type Message } from '@/lib/ably';

export async function POST(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const countParam = url.searchParams.get('count');
    const prefix = url.searchParams.get('prefix') || 'BULK';
    const delayParam = url.searchParams.get('delay');

    const count = Math.max(1, Math.min(1000, Number(countParam) || 100));
    const delayMs = Math.max(0, Math.min(2000, Number(delayParam) || 0));

    const now = Date.now();
    const pending: Promise<Message>[] = [];
    for (let i = 0; i < count; i++) {
      const send = messageQueue.addMessage({
        name: 'Anonymous',
        text: `${prefix}-${i + 1}-${now}`,
      });
      if (delayMs > 0) {
        await send;
        await new Promise(res => setTimeout(res, delayMs));
      } else {
        pending.push(send);
      }
    }
    if (pending.length) {
      await Promise.allSettled(pending);
    }

    return NextResponse.json({ ok: true, count, prefix, delayMs });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}