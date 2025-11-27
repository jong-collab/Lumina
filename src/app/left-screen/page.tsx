'use client';

import { useEffect, useState } from 'react';
import Marquee from 'react-fast-marquee';
import { useAblyChannel } from '@/hooks/useAbly';
import { Message } from '@/lib/ably';

const NUM_LANES = 8; // จำนวนบรรทัดที่ต้องการ

export default function LeftScreen() {
  const { messages, isConnected } = useAblyChannel('messages-left');
  const [laneMessages, setLaneMessages] = useState<Message[][]>([]);

  // เริ่มต้นด้วย array ว่างสำหรับแต่ละเลน
  useEffect(() => {
    if (laneMessages.length === 0) {
      setLaneMessages(Array(NUM_LANES).fill(null).map(() => []));
    }
  }, [laneMessages.length]);

  useEffect(() => {
    if (messages.length > 0) {
      // เพิ่มข้อความใหม่เข้าไปในคิว
      const newMessages = messages.slice(laneMessages.flat().length);
      if (newMessages.length > 0) {
        setLaneMessages(prev => {
          // ให้ครบ NUM_LANES และ clone
          const lanes: Message[][] = Array.from({ length: NUM_LANES }, (_ , i) => [...(prev[i] ?? [])]);
          const pickLeastLoadedLane = () => {
            let minLen = Infinity;
            let candidates: number[] = [];
            for (let i = 0; i < NUM_LANES; i++) {
              const len = lanes[i].length;
              if (len < minLen) { minLen = len; candidates = [i]; }
              else if (len === minLen) { candidates.push(i); }
            }
            // กรณีเสมอกันหลายเลน ให้สุ่มในกลุ่มที่น้อยสุด
            return candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
          };

          newMessages.forEach(message => {
            const laneIdx = pickLeastLoadedLane();
            lanes[laneIdx].push(message);
          });

          return lanes;
        });
      }
    }
  }, [messages, laneMessages.flat().length]);

  return (
    <div className="min-h-screen overflow-hidden relative bg-black">
      {/* Multiple Marquee Lanes */}
      <div className="h-screen flex flex-col">
        {laneMessages.map((laneMessages, laneIndex) => (
          <div key={laneIndex} className="flex-1 flex items-center">
            {laneMessages.length > 0 ? (
              <Marquee
                speed={60 + laneIndex * 10} // ความเร็วต่างกันในแต่ละเลน
                gradient={false}
                direction="left"
                className="h-full flex items-center"
                pauseOnHover={false}
                play={true}
              >
                {laneMessages.map((message, index) => (
                  <div
                    key={`${message.id}-${laneIndex}-${index}`}
                    className="flex-shrink-0 mx-8 my-2 fade-in"
                  >
                    <div className="message-card rounded-xl p-3 backdrop-blur-md shadow-lg hover:shadow-red-500/25 transition-all duration-300">
                      <div className="text-red text-sm font-medium mb-1">
                        {message.name}
                      </div>
                      <div className="text-lg font-semibold whitespace-nowrap" style={{ color: (message as any).color || '#ffffff' }}>
                        {message.text}
                      </div>
                    </div>
                  </div>
                ))}
              </Marquee>
            ) : null}
          </div>
        ))}
      </div>

      
    </div>
  );
}
