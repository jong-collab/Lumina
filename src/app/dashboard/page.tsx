'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ably from '@/lib/ably';
import { messageQueue } from '@/lib/ably';
import { useAblyChannel } from '@/hooks/useAbly';
import { Message } from '@/lib/ably';

export default function Dashboard() {
  const { messages: leftMessages, isConnected: leftConnected } = useAblyChannel('messages-left');
  const { messages: rightMessages, isConnected: rightConnected } = useAblyChannel('messages-right');
  const [allMessages, setAllMessages] = useState<Message[]>([]);

  useEffect(() => {
    const combined = [...leftMessages, ...rightMessages].sort((a, b) => a.timestamp - b.timestamp);
    setAllMessages(combined);
  }, [leftMessages, rightMessages]);

  const leftCount = leftMessages.length;
  const rightCount = rightMessages.length;
  const totalCount = allMessages.length;

  const handleClearAll = async () => {
    try {
      // ล้าง state ภายในแดชบอร์ด
      setAllMessages([]);
      // ล้างคิวในฝั่ง server-side memory (ภายในแอป)
      messageQueue.clearQueue();
      const clearPayload = { at: Date.now() };
      // ส่ง event clear ไปยังทุก channel เพื่อให้ทุกหน้าล้าง local cache ด้วย
      if (ably) {
        await Promise.all([
          ably.channels.get('messages-left').publish('clear', clearPayload),
          ably.channels.get('messages-right').publish('clear', clearPayload)
        ]);
      }
    } catch (error) {
      console.error('Clear failed', error);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-zinc-900 to-black p-6">
      <div className="pointer-events-none absolute -top-32 -left-32 h-64 w-64 rounded-full bg-gradient-to-tr from-red-500/20 to-purple-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-gradient-to-tr from-blue-500/20 to-cyan-500/10 blur-3xl" />
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Metrics
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-400 to-blue-400 mb-2">
            DASHBOARD
          </h1>
          <p className="text-gray-400">ตรวจสอบข้อมูลข้อความแบบเรียลไทม์</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-md shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Left Screen</p>
                <p className="text-3xl font-bold text-white">{leftCount}</p>
                <p className="text-red-300/60 text-xs">
                  {leftConnected ? 'เชื่อมต่อแล้ว' : 'กำลังเชื่อมต่อ...'}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                <div className="w-6 h-6 bg-red-500 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-400/20 bg-blue-500/10 p-6 backdrop-blur-md shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-400 text-sm font-medium">Right Screen</p>
                <p className="text-3xl font-bold text-white">{rightCount}</p>
                <p className="text-blue-300/60 text-xs">
                  {rightConnected ? 'เชื่อมต่อแล้ว' : 'กำลังเชื่อมต่อ...'}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Total Messages</p>
                <p className="text-3xl font-bold text-white">{totalCount}</p>
                <p className="text-gray-300/60 text-xs">ข้อความทั้งหมด</p>
              </div>
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                <div className="w-6 h-6 bg-gray-500 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Messages List */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">รายการข้อความล่าสุด</h2>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-400">แสดง {allMessages.length} ข้อความ</div>
              <button
                onClick={handleClearAll}
                className="px-3 py-2 text-sm rounded-md bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700 transition-all"
              >
                เคลียร์ข้อความ
              </button>
            </div>
          </div>

          {allMessages.length > 0 ? (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {allMessages.slice(-20).reverse().map((message, index) => (
                <div
                  key={`${message.id}-${message.timestamp}-${index}`}
                  className={`p-4 rounded-xl border backdrop-blur-sm ${
                    message.screen === 'left'
                      ? 'bg-red-500/10 border-red-500/20'
                      : 'bg-blue-500/10 border-blue-500/20'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          message.screen === 'left'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}>
                          {message.screen === 'left' ? 'LEFT' : 'RIGHT'}
                        </span>
                        <span className="text-gray-300 text-sm">{message.name}</span>
                      </div>
                      <p className="text-white text-lg mb-2">{message.text}</p>
                      <p className="text-gray-400 text-xs">
                        {new Date(message.timestamp).toLocaleString('th-TH')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg mb-2">ยังไม่มีข้อความ</div>
              <div className="text-gray-600 text-sm">ข้อความจะปรากฏที่นี่เมื่อมีคนส่งมา</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex gap-4 justify-center">
          <Link
            href="/"
            className="px-6 py-3 bg-gradient-to-r from-red-500 to-blue-500 text-white font-semibold rounded-lg hover:from-red-600 hover:to-blue-600 transition-all duration-300"
          >
            กลับไปหน้าหลัก
          </Link>
          <a
            href="/left-screen"
            target="_blank"
            className="px-6 py-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all duration-300"
          >
            ดู Left Screen
          </a>
          <a
            href="/right-screen"
            target="_blank"
            className="px-6 py-3 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-all duration-300"
          >
            ดู Right Screen
          </a>
        </div>
      </div>
    </div>
  );
}
