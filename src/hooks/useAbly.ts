'use client';

import { useEffect, useRef, useState } from 'react';
import ably, { Message, type AblyMessageEvent, type AblyConnectionStateChange } from '@/lib/ably';

export function useAblyChannel(channelName: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const seenKeysRef = useRef<Set<string>>(new Set());

  const buildKey = (m: Message) => `${m.id}-${m.timestamp}`;

  const realtime = ably;

  useEffect(() => {
    if (!realtime) {
      return;
    }
    const channel = realtime.channels.get(channelName);
    // use Ably only; no localStorage caching
    let lastClearCutoffRef = 0;
    
    // Listen for new messages
    const handleMessage = (message: AblyMessageEvent) => {
      if (message.name === 'message') {
        const incoming: Message = message.data;
        const key = buildKey(incoming);
        if (seenKeysRef.current.has(key)) return;
        seenKeysRef.current.add(key);
        setMessages(prev => [...prev, incoming]);
      }
      if (message.name === 'clear') {
        lastClearCutoffRef = Number(message.data?.at ?? Date.now());
        seenKeysRef.current.clear();
        setMessages([]);
      }
    };

    // Connection state
    const handleConnectionStateChange = (stateChange: AblyConnectionStateChange) => {
      setIsConnected(stateChange.current === 'connected');
    };

    // No local bootstrap; rely on Ably history only

    // Load limited history from Ably (if available)
    (async () => {
      try {
        // Fetch more to increase chance of including latest 'clear'
        const history = await channel.history({ limit: 200 });
        // Determine the last clear timestamp from history
        let lastClearFromHistory = 0;
        for (const msg of history.items) {
          if (msg.name === 'clear') {
            const payloadTs = Number(msg.data?.at ?? 0) || 0;
            const msgTs = Number(msg.timestamp ?? 0) || 0;
            lastClearFromHistory = Math.max(lastClearFromHistory, payloadTs, msgTs);
          }
        }
        const cutoffTs = Math.max(lastClearCutoffRef, lastClearFromHistory);
        lastClearCutoffRef = cutoffTs;

        const items: Message[] = [];
        // Process messages newer than cutoff
        history.items.reverse().forEach((msg: AblyMessageEvent) => {
          if (msg.name === 'message' && msg.data) {
            const m = msg.data as Message;
            const key = buildKey(m);
            const msgTs = Number(msg.timestamp ?? 0) || 0;
            const dataTs = Number(m.timestamp ?? 0) || 0;
            const effectiveTs = Math.max(msgTs, dataTs);
            if (effectiveTs <= cutoffTs) return;
            if (!seenKeysRef.current.has(key)) {
              seenKeysRef.current.add(key);
              items.push(m);
            }
          }
        });
        if (items.length) {
          setMessages(prev => [...prev, ...items]);
        }
        // Fallback: if nothing from Ably, try server in-memory history
        if (!items.length && seenKeysRef.current.size === 0) {
          try {
            const res = await fetch('/api/history', { cache: 'no-store' });
            if (res.ok) {
              const data = await res.json();
              const fromServer = (data?.messages ?? []) as Message[];
              if (Array.isArray(fromServer) && fromServer.length) {
                // Filter by channel (left/right)
                const wantRight = channelName.endsWith('right');
                const filtered = fromServer.filter(m => (wantRight ? m.screen === 'right' : m.screen === 'left'));
                if (filtered.length) {
                  filtered.forEach(m => seenKeysRef.current.add(buildKey(m)));
                  setMessages(prev => [...prev, ...filtered]);
                }
              }
            }
          } catch {}
        }
      } catch {}
    })();

    // Subscribe to events explicitly
    channel.subscribe('message', handleMessage);
    channel.subscribe('clear', handleMessage);
    realtime.connection.on(handleConnectionStateChange);

    // Cleanup
    return () => {
      channel.unsubscribe('message', handleMessage);
      channel.unsubscribe('clear', handleMessage);
      realtime.connection.off(handleConnectionStateChange);
    };
  }, [channelName, realtime]);

  return { messages, isConnected };
}

export function useAblyPublish() {
  const publishMessage = async (channelName: string, message: Message) => {
    if (!ably) return;
    try {
      const channel = ably.channels.get(channelName);
      await channel.publish('message', message);
    } catch (error) {
      console.error('Error publishing Ably message:', error);
    }
  };

  return { publishMessage };
}
