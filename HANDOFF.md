# Handoff — ig-rental (ร้านเช่าชุดผ่าน Instagram DM)

ไฟล์นี้สำหรับวางในแชตใหม่กับ Claude เพื่อพัฒนาต่อ เขียนจากโค้ดจริงในโฟลเดอร์นี้ ณ วันที่ 14 ธ.ค. 2026

---

## โปรเจกต์นี้คืออะไร

ผู้ช่วยตอบ DM Instagram สำหรับร้าน**เช่าชุด** ตอบคำถามสินค้า เก็บข้อมูลการจอง (สินค้า สี ไซส์ วันรับ วันคืน) เช็กว่าชุดว่างช่วงนั้นไหม แล้วส่งต่อให้คนเมื่อถึงเรื่องเงิน

แตกมาจากโปรเจกต์ร้านขาย `ig-webhook` (ชื่อเดิมในทีมคือ Takma) เพื่อใช้ webhook, Redis dedup และ Typhoon ซ้ำ แล้วเปลี่ยน order แบบนับจำนวนเป็นการจองแบบช่วงวัน (commit `0609f84`)

| | |
|---|---|
| โฟลเดอร์ในเครื่อง | `C:\Users\shinc\Documents\Work\ig-rental` |
| GitHub | `pitipol-au/ig-rental` (ตอนนี้เป็น **public** ควรเปลี่ยนเป็น private) |
| branch ที่ทำงานอยู่ | `rental-project` → track `origin/main` |
| ชื่อ package | `ig-rental` (เปลี่ยนจาก `ig-webhook`) |

---

## Stack

| ส่วน | ใช้อะไร |
|---|---|
| App | Next.js 16.3, App Router, TypeScript, Tailwind 4 |
| AI | Typhoon `typhoon-v2.5-30b-a3b-instruct` |
| ฐานข้อมูลหลัก | **Neon Postgres + Drizzle ORM** (ไม่ใช่ Google Sheets แบบ ig-webhook) |
| State ของบทสนทนา | Upstash Redis |
| Hosting | Vercel (Hobby ห้ามใช้เชิงพาณิชย์ — ยังไม่ได้แก้) |
| Auth | รหัสผ่านเดียวใน env + signed cookie (`lib/auth.ts`) ร้านละหนึ่ง deployment |

ตารางใน `lib/db/schema.ts`: `shops`, `products`, `orders`, `conversations`, `messages`, `digests`

สถานะการจอง: `pending_deposit → confirmed → picked_up → returned` (และ `cancelled`)

---

## Env (ชื่อตัวแปรเท่านั้น)

```
META_VERIFY_TOKEN
IG_ACCESS_TOKEN          หมดอายุทุก 60 วัน ต่อมือ
TYPHOON_API_KEY
TYPHOON_MODEL
SHIPPING_THB
SHOP_SLUG                ร้านไหนใน deployment นี้
AUTH_SECRET              ใช้เซ็น cookie
APP_PASSWORD             รหัสเข้า dashboard
DATABASE_URL             Neon
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

---

## ไฟล์หลัก

```
app/api/webhooks/instagram/route.ts   แกนหลัก รับ DM แยก intent ส่งตอบ
app/api/orders, products, handover, login, setup, sync, health
app/dashboard/                        dashboard ของร้าน (แชต, ออเดอร์, ปฏิทิน, สินค้า)
app/dashboard/orders/calendar/        ปฏิทินว่าชุดไหนถูกจองวันไหน
lib/ai.ts           prompt ตอบลูกค้า (เช่าชุด, ค่าเช่า, มัดจำ, วันรับ-คืน)
lib/extract.ts      แยก intent + ดึงข้อมูลการจอง ตรวจกับ catalog ในโค้ด
lib/orders.ts       isAvailable() เช็กช่วงวันชนกัน, listBookingsInRange()
lib/catalog.ts      โพสต์ IG + ข้อมูลใน DB (ค่าเช่าที่ถูกต้อง, ค่ามัดจำ)
lib/digest.ts       สรุปรายวันให้เจ้าของร้าน
lib/messenger.ts    ส่ง DM จาก dashboard พร้อมรายงานถ้าเลย 24 ชม.
lib/conversations.ts, memory.ts, redis.ts, shop.ts, sync.ts, image.ts
lib/db/             Drizzle schema + client
```

---

## หลักการที่ห้ามรื้อ

ทุกข้อมาจากบั๊กที่เจอจริงในโปรเจกต์ก่อนหน้า

1. **บอทไม่แตะเรื่องเงิน** ไม่ส่งเลขบัญชี ไม่ส่ง QR ไม่ยืนยันว่าได้รับเงินหรือมัดจำแล้ว คุมสองชั้น: intent `payment` ส่งต่อคน และ prompt ห้ามซ้ำ
2. **ตัวเลขมาจากโค้ด ไม่ใช่จาก model** ยอดค่าเช่า มัดจำ ยอดรวม คำนวณใน code เคยมีกรณี model บวกค่าส่งซ้ำ 1,260 แทน 1,220 ใน digest ก็เหมือนกัน: ตัวเลขจาก SQL, ข้อความจาก model
3. **ไม่ใช้ keyword list จับ intent** ภาษาไทยไม่มีเว้นวรรค `สี` ไปตรงกับคำอื่น `ครับ` ใน `สวัสดีครับ` ทำให้เกิดออเดอร์ผี `account` ใน "what's this account for?" ให้ `analyze()` ตัดสิน
4. **ข้อมูลใน DB ชนะแคปชั่น** สี ไซส์ ค่าเช่า มัดจำ ใช้จาก DB เป็น allow-list เคยมี model แต่งสี `ชมพูมิ้นท์` และรับไซส์ 2XL ที่ไม่มีจริง
5. **ไม่มีข้อมูล = บอกว่าไม่ได้ระบุ** ไม่เดาวิธีซัก เนื้อผ้า หรือขนาดตัว
6. **state ทั้งหมดอยู่ใน Redis/DB ห้ามใช้ Map/Set ในหน่วยความจำ** บน serverless แต่ละ request อาจไปคนละ instance เคยแก้บั๊กตอบซ้ำแบบนี้พลาดสามรอบ
7. **ค่า default ตอนพังตั้งใจให้ไม่สมมาตร** Redis ล่ม → ถือว่าคนรับช่วงอยู่ (บอทเงียบ) และถือว่าสั่งแล้ว (ไม่เขียนออเดอร์ซ้ำ) รูปจำแนกไม่ได้ → ถือเป็นสลิป

---

## จุดที่เสียเวลามาแล้ว

- Meta app ที่อยู่ใน Development mode จะไม่ส่ง webhook ข้อความขาเข้า ต้อง publish
- Meta dashboard ไม่มี log การส่ง webhook
- cloudflared quick tunnel ได้ URL ใหม่ทุกครั้งที่เปิด ต้องไปแก้ callback ใน Meta
- Windows: ติดตั้ง CLI แล้วต้องเปิด terminal ใหม่
- `ไซส์` อยู่ใน `โอเวอร์ไซส์` ตอน parse แคปชั่นต้องไล่ทุกบรรทัด
- รูปกับข้อความที่ลูกค้าส่งพร้อมกันมาเป็นคนละ webhook request

---

## สิ่งที่ควรเก็บกวาด

- **commit การเปลี่ยนชื่อ package** — `package.json`, `package-lock.json` แก้แล้วแต่ยังไม่ commit
- **`src/app/`** เป็นหน้าตั้งต้นของ create-next-app ที่ค้างอยู่ Next ใช้ `app/` ที่ root อยู่แล้ว ลบได้
- **dependency ที่ไม่ได้ใช้แล้ว** `googleapis` และ `@google/genai` ไม่มีไฟล์ไหน import
- **README.md** ยังเป็นข้อความตั้งต้นของ Next.js
- **repo public** ควรเปลี่ยนเป็น private (เช็กแล้ว history ไม่มี `.env.local` หรือ key หลุด)
- **Vercel Hobby** ห้ามใช้เชิงพาณิชย์ ทางเลือก Railway ($5/เดือน)

---

## การทำงานกับผู้ใช้

- ตอบเป็นภาษาไทย
- พาไปทีละขั้น รอยืนยันก่อนไปขั้นต่อไป
- เสนอทางเลือกเองโดยไม่ต้องรอถาม
- แก้ไฟล์ไหน ส่งไฟล์เต็ม ไม่ส่ง patch
- ทุกครั้งที่แก้ ให้เช็กว่าชนกับส่วนอื่นที่ออกแบบไว้หรือไม่
