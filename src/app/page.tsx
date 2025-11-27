
'use client';

import { useEffect, useRef, useState } from 'react';
import { messageQueue } from '@/lib/ably';

export default function Home() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [color, setColor] = useState<string>('#ffffff');
  const MAX_LEN = 140;
  const presetOptions = [
    'ช้าแค่ไหนก็ไม่เป็นไร ขอแค่ยังไม่หยุดเดิน',
    'คุณยังมีค่า แม้ในวันที่ไม่รู้สึกดีพอ',
    'ไม่ต้องเก่งตั้งแต่เริ่ม แค่เริ่มแล้วไม่ยอมแพ้ก็พอ'
  ];
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickAway = (e: MouseEvent) => {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', onClickAway);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickAway);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);

    try {
      await messageQueue.addMessage({
        name: name.trim() || 'Anonymous',
        text: message.trim(),
        color: color || '#ffffff'
      });

      setMessage('');
      setName('');
      setColor('#ffffff');
    } catch (error) {
      console.error('Failed to submit message', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-zinc-900 to-black flex items-center justify-center p-4">
      <div className="pointer-events-none absolute -top-32 -left-32 h-64 w-64 rounded-full bg-gradient-to-tr from-red-500/20 to-purple-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-gradient-to-tr from-blue-500/20 to-cyan-500/10 blur-3xl" />
      <div className="w-full max-w-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Realtime Broadcast
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-400 to-blue-400 mb-2">
            LUMINA
          </h1>
          <p className="text-gray-400 text-sm">ส่งข้อความของคุณไปยังหน้าจอแบบเรียลไทม์</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              ชื่อ (ไม่บังคับ)
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Anonymous"
              className="w-full px-4 py-3 bg-zinc-900/80 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-transparent transition-all duration-300 shadow-inner"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              เลือกข้อความสำเร็จรูป (ไม่บังคับ)
            </label>
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                onClick={() => setIsDropdownOpen((v) => !v)}
                className={
                  'w-full flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-4 py-3 text-left text-white shadow-inner transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 hover:border-white/20'
                }
              >
                <span className="truncate text-sm text-gray-300">
                  {message ? 'แก้ไขข้อความที่เลือก' : '— เลือกข้อความ —'}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className={
                    'h-5 w-5 text-gray-400 transition-transform duration-300 ' +
                    (isDropdownOpen ? 'rotate-180' : 'rotate-0')
                  }
                  fill="currentColor"
                >
                  <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.17l3.71-2.94a.75.75 0 1 1 .94 1.16l-4.24 3.36a.75.75 0 0 1-.94 0L5.21 8.39a.75.75 0 0 1 .02-1.18z" />
                </svg>
              </button>

              <div
                role="listbox"
                aria-label="preset messages"
                className={
                  'absolute left-0 right-0 z-20 mt-2 origin-top overflow-hidden rounded-xl border border-white/10 bg-zinc-900/95 backdrop-blur-xl shadow-xl transition-all duration-200 ease-out ' +
                  (isDropdownOpen
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'pointer-events-none opacity-0 scale-95 -translate-y-1'
                  )
                }
              >
                <ul className="max-h-56 overflow-auto py-1">
                  {presetOptions.map((opt) => (
                    <li
                      role="option"
                      aria-selected={message === opt}
                      key={opt}
                      className="cursor-pointer select-none px-4 py-2 text-sm text-gray-200 hover:bg-white/10 focus:bg-white/10 focus:outline-none"
                      onClick={() => {
                        setMessage(opt.slice(0, MAX_LEN));
                        setIsDropdownOpen(false);
                      }}
                    >
                      {opt}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="color" className="block text-sm font-medium text-gray-300 mb-2 text-right">
              สีตัวอักษร (สำหรับข้อความ)
            </label>
            <div className="flex justify-end">
              <input
                id="color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-14 rounded-md border border-white/10 bg-transparent p-1"
                aria-label="เลือกสีข้อความ"
              />
            </div>
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
              ข้อความ *
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, MAX_LEN))}
              placeholder="พิมพ์ข้อความของคุณที่นี่..."
              rows={4}
              required
              className="w-full px-4 py-3 bg-zinc-900/80 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 resize-none shadow-inner"
            />
            <div className="mt-2 flex items-center justify-between text-xs">
              <p className="text-gray-500">จำกัด {MAX_LEN} ตัวอักษร</p>
              <p className={"tabular-nums " + (message.length >= MAX_LEN ? 'text-red-400' : 'text-gray-400')}>
                {message.length}/{MAX_LEN}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={!message.trim() || isSubmitting}
            className="w-full py-3 px-6 bg-gradient-to-r from-red-500 via-pink-500 to-blue-500 text-white font-semibold rounded-xl hover:from-red-600 hover:via-pink-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:translate-y-[-1px] shadow-lg hover:shadow-pink-500/20"
          >
            {isSubmitting ? 'กำลังส่ง...' : 'ส่งข้อความ'}
          </button>
        </form>

        <div className="mt-8">
          <p className="text-gray-400 text-xs mb-3 text-center">ดูข้อความของคุณได้ที่</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href="/left-screen"
              target="_blank"
              className="group rounded-xl border border-red-400/20 bg-red-500/5 px-4 py-3 text-center text-red-300 hover:bg-red-500/10 hover:border-red-400/30 transition-all duration-300"
            >
              <span className="block font-medium">หน้าจอซ้าย</span>
              <span className="block text-[10px] text-red-200/70 group-hover:text-red-200">เปิดในแท็บใหม่</span>
            </a>
            <a
              href="/right-screen"
              target="_blank"
              className="group rounded-xl border border-blue-400/20 bg-blue-500/5 px-4 py-3 text-center text-blue-300 hover:bg-blue-500/10 hover:border-blue-400/30 transition-all duration-300"
            >
              <span className="block font-medium">หน้าจอขวา</span>
              <span className="block text-[10px] text-blue-200/70 group-hover:text-blue-200">เปิดในแท็บใหม่</span>
            </a>
            <a
              href="/dashboard"
              target="_blank"
              className="group rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-gray-300 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
            >
              <span className="block font-medium">Dashboard</span>
              <span className="block text-[10px] text-gray-300/70 group-hover:text-gray-200">สรุปข้อความ</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}