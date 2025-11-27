# LUMINA - Digital Message Display System

ระบบแสดงข้อความดิจิทัลแบบเรียลไทม์ พร้อมเอฟเฟกต์นีออนแดง-น้ำเงิน สไตล์อนาคต

## ✨ Features

- **Real-time Messaging**: ใช้ Ably สำหรับการส่งข้อความแบบเรียลไทม์
- **Dual Screen Display**: แสดงข้อความบนหน้าจอซ้ายและขวาแบบสุ่ม
- **Marquee Effects**: ข้อความเลื่อนแบบ smooth ด้วย react-fast-marquee
- **Message Queue**: ระบบจัดการคิวข้อความอัจฉริยะ
- **Neon Theme**: ธีมดิจิทัลนีออนแดง-น้ำเงินสไตล์อนาคต
- **Dashboard**: หน้าจอตรวจสอบข้อมูลและสถิติ

## 🚀 Getting Started

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Ably API Key

สร้างไฟล์ `.env.local` และเพิ่ม Ably API Key:

```env
NEXT_PUBLIC_ABLY_API_KEY=your-ably-api-key-here
```

**วิธีได้ Ably API Key:**
1. ไปที่ [Ably Dashboard](https://ably.com/accounts/any/dashboard)
2. สร้าง Account ใหม่หรือ Login
3. สร้าง App ใหม่
4. Copy API Key มาใส่ในไฟล์ `.env.local`

### 3. รัน Development Server

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ในเบราว์เซอร์

## 📱 หน้าต่างๆ ในระบบ

### 🏠 หน้าหลัก (/)
- ช่องใส่ชื่อ (ไม่บังคับ)
- ช่องกรอกข้อความ
- ปุ่มส่งข้อความ
- ลิงก์ไปยังหน้าจอต่างๆ

### 📺 Left Screen (/left-screen)
- แสดงข้อความที่สุ่มไปหน้าจอซ้าย
- ข้อความเลื่อนจากขวาไปซ้าย
- ธีมสีแดง

### 📺 Right Screen (/right-screen)
- แสดงข้อความที่สุ่มไปหน้าจอขวา
- ข้อความเลื่อนจากซ้ายไปขวา
- ธีมสีน้ำเงิน

### 📊 Dashboard (/dashboard)
- จำนวนข้อความทั้งหมด
- สถิติข้อความแต่ละหน้าจอ
- รายการข้อความล่าสุด
- สถานะการเชื่อมต่อ

## 🎯 หลักการทำงาน

### ระบบสุ่มหน้าจอ
- แต่ละข้อความจะถูกสุ่มไปแสดงที่ Left Screen หรือ Right Screen
- ความน่าจะเป็น 50:50

### ระบบจัดการคิว
1. **ข้อความใหม่**: เข้าคิวและแสดงทันที
2. **คิวเต็ม**: ลบข้อความเก่าที่สุดออก
3. **ข้อความพร้อมกัน**: ทยอยแสดงทีละข้อความ
4. **ไม่มีข้อความใหม่**: วนลูปข้อความเก่า

### เอฟเฟกต์ Marquee
- **Left Screen**: เลื่อนจากขวาไปซ้าย
- **Right Screen**: เลื่อนจากซ้ายไปขวา
- ความเร็ว: 50px/s
- ไม่ตัดคำ, จัดเรียงเต็มหน้าจอ

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Real-time**: Ably
- **Marquee**: react-fast-marquee
- **Icons**: Custom Neon Effects

## 📦 Dependencies

```json
{
  "ably": "^2.13.0",
  "next": "15.5.4",
  "react": "19.1.0",
  "react-dom": "19.1.0",
  "react-fast-marquee": "^1.6.0",
  "uuid": "^9.0.0"
}
```

## 🎨 Customization

### เปลี่ยนสีธีม
แก้ไขใน `src/app/globals.css`:

```css
:root {
  --neon-red: #ff0040;    /* สีแดง */
  --neon-blue: #00bfff;   /* สีน้ำเงิน */
}
```

### เปลี่ยนความเร็ว Marquee
แก้ไขใน `src/app/left-screen/page.tsx` และ `src/app/right-screen/page.tsx`:

```tsx
<Marquee speed={50} />  // เปลี่ยนเป็นค่าที่ต้องการ
```

## 🚀 Deployment

### Vercel (แนะนำ)
1. Push โค้ดไป GitHub
2. เชื่อมต่อกับ Vercel
3. ตั้งค่า Environment Variables
4. Deploy!

### Environment Variables สำหรับ Production
```env
NEXT_PUBLIC_ABLY_API_KEY=your-production-ably-key
```

## 🔧 Troubleshooting

### ปัญหาการเชื่อมต่อ Ably
- ตรวจสอบ API Key ใน `.env.local`
- ตรวจสอบ Network Connection
- ดู Console Logs ใน Browser

### ข้อความไม่แสดง
- ตรวจสอบ Ably Connection Status
- ตรวจสอบ Console Logs
- ลอง Refresh หน้า

## 📄 License

MIT License - ใช้งานได้อย่างอิสระ

## 🤝 Contributing

ยินดีรับ Pull Requests และ Issues ครับ!

---

**LUMINA** - ระบบแสดงข้อความดิจิทัลแห่งอนาคต ✨
