import Ably from 'ably';
import type { ConnectionStateChange as AblySdkConnectionStateChange, Message as AblySdkMessage } from 'ably';

// Ably client configuration (Realtime for browser, REST for server)
const ablyApiKey = process.env.NEXT_PUBLIC_ABLY_API_KEY;
const isServer = typeof window === 'undefined';

if (!ablyApiKey || ablyApiKey.includes('your-ably-api-key')) {
  console.warn('⚠️ Ably API Key ไม่ได้ถูกตั้งค่า กรุณาสร้างไฟล์ .env.local และเพิ่ม NEXT_PUBLIC_ABLY_API_KEY');
}

// Realtime is only created in the browser to avoid Node ws transport issues
const ablyRealtime = !isServer
  ? new Ably.Realtime({ key: ablyApiKey || 'xVLyHw.C2h8YA:demo-key', clientId: 'lumina-client' })
  : null;

// REST is safe for server publishing
const ablyRest = new Ably.Rest({ key: ablyApiKey || 'xVLyHw.C2h8YA:demo-key' });

// default export remains for browser consumers (hooks)
export default ablyRealtime;

// Message types
export interface Message {
  id: string;
  name: string;
  text: string;
  timestamp: number;
  screen: 'left' | 'right';
  color?: string;
}

export type AblyMessageEvent = AblySdkMessage;
export type AblyConnectionStateChange = AblySdkConnectionStateChange;

// Message queue management
export class MessageQueue {
  private leftQueue: Message[] = [];
  private rightQueue: Message[] = [];
  private isProcessing = false;
  private maxQueueSize = 50; // จำกัดขนาดคิวเพื่อป้องกัน memory overflow
  private lastScreen: 'left' | 'right' = 'right';

  private chooseScreen(): 'left' | 'right' {
    // ใช้วิธีสลับซ้าย/ขวาแบบ round-robin เพื่อให้กระจายเท่าๆ กัน
    this.lastScreen = this.lastScreen === 'left' ? 'right' : 'left';
    return this.lastScreen;
  }

  async addMessage(message: Omit<Message, 'id' | 'timestamp' | 'screen'>) {
    const newMessage: Message = {
      ...message,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      screen: this.chooseScreen()
    };

    // เพิ่มข้อความลงในคิวที่เหมาะสม
    if (newMessage.screen === 'left') {
      this.leftQueue.push(newMessage);
      // จำกัดขนาดคิว
      if (this.leftQueue.length > this.maxQueueSize) {
        this.leftQueue.shift(); // ลบข้อความเก่าที่สุด
      }
    } else {
      this.rightQueue.push(newMessage);
      // จำกัดขนาดคิว
      if (this.rightQueue.length > this.maxQueueSize) {
        this.rightQueue.shift(); // ลบข้อความเก่าที่สุด
      }
    }

    // Publish to Ably channels (await to ensure delivery before function resolves)
    await this.publishMessage(newMessage);

    return newMessage;
  }

  private async publishMessage(message: Message) {
    try {
      const channelName = `messages-${message.screen}`;
      if (isServer) {
        const ch = ablyRest.channels.get(channelName);
        await ch.publish('message', message);
      } else {
        // Ensure realtime is connected before publishing from the browser
        if (ablyRealtime?.connection.state !== 'connected') {
          await new Promise<void>((resolve, reject) => {
            const onChange = (stateChange: AblySdkConnectionStateChange) => {
              if (stateChange.current === 'connected') {
                ablyRealtime?.connection.off(onChange);
                resolve();
              } else if (stateChange.current === 'failed' || stateChange.current === 'closed') {
                ablyRealtime?.connection.off(onChange);
                reject(new Error(`Ably connection state: ${stateChange.current}`));
              }
            };
            ablyRealtime?.connection.on(onChange);
            // Fallback timeout
            setTimeout(() => {
              ablyRealtime?.connection.off(onChange);
              resolve();
            }, 2000);
          });
        }
        const ch = ablyRealtime!.channels.get(channelName);
        await ch.publish('message', message);
      }
    } catch {
      // logger intentionally silent
    }
  }

  // ระบบจัดการคิวข้อความแบบลำดับ
  processMessageQueue() {
    if (this.isProcessing) return;

    this.isProcessing = true;

    // ประมวลผลข้อความในคิวทีละข้อความ
    const processNext = () => {
      if (this.leftQueue.length > 0 || this.rightQueue.length > 0) {
        // ส่งข้อความถัดไป
        setTimeout(() => {
          this.isProcessing = false;
          this.processMessageQueue();
        }, 1000); // รอ 1 วินาทีก่อนส่งข้อความถัดไป
      } else {
        this.isProcessing = false;
      }
    };

    processNext();
  }

  getLeftQueue(): Message[] {
    return [...this.leftQueue];
  }

  getRightQueue(): Message[] {
    return [...this.rightQueue];
  }

  getAllMessages(): Message[] {
    return [...this.leftQueue, ...this.rightQueue].sort((a, b) => a.timestamp - b.timestamp);
  }

  getMessageCount(): number {
    return this.leftQueue.length + this.rightQueue.length;
  }

  // ระบบลูปข้อความเมื่อไม่มีข้อความใหม่
  startMessageLoop() {
    setInterval(() => {
      if (this.leftQueue.length === 0 && this.rightQueue.length === 0) {
        // ไม่มีข้อความใหม่ ให้วนลูปข้อความเก่า
        this.loopOldMessages();
      }
    }, 5000); // ตรวจสอบทุก 5 วินาที
  }

  private loopOldMessages() {
    // วนลูปข้อความเก่า (ถ้ามี)
    const allMessages = this.getAllMessages();
    if (allMessages.length > 0) {
      // สุ่มเลือกข้อความเก่าเพื่อแสดงซ้ำ
      const randomMessage = allMessages[Math.floor(Math.random() * allMessages.length)];
      this.publishMessage(randomMessage);
    }
  }

  clearQueue() {
    this.leftQueue = [];
    this.rightQueue = [];
  }

  // ระบบจัดการข้อความพร้อมกันจำนวนมาก (แบบ await ทีละรายการ)
  async addBulkMessages(
    messages: Omit<Message, 'id' | 'timestamp' | 'screen'>[],
    delayMs: number = 100
  ): Promise<Message[]> {
    const results: Message[] = [];
    for (let i = 0; i < messages.length; i++) {
      if (i > 0 && delayMs > 0) {
        await new Promise(res => setTimeout(res, delayMs));
      }
      const sent = await this.addMessage(messages[i]);
      results.push(sent);
    }
    return results;
  }
}

// Singleton instance
export const messageQueue = new MessageQueue();
