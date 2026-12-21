# Fullstack Monorepo Starter

ชุดเทมเพลตตั้งต้นระบบแบบกลาง (Generic Starter Template) ไม่มีโค้ดหรือข้อมูลจากโปรเจกต์บริษัทใด ๆ  
ใช้โครงสร้าง `pnpm` + `Turborepo` แยก service ชัดเจน พร้อมต่อยอดเป็นระบบจริงได้ทันที

## โครงสร้างโปรเจกต์

```text
fullstack-monorepo-starter/
├── apps/
│   ├── web/        # Next.js (App Router) + React + TypeScript
│   ├── api/        # Fastify + Zod + PostgreSQL REST API
│   ├── realtime/   # Socket.IO Server (ห้องแชท/แจ้งเตือนสด)
│   └── worker/     # Background Job Runner (รองรับ graceful shutdown)
├── packages/
│   └── contracts/  # Shared Zod schemas และ TypeScript types
├── infra/
│   ├── docker-compose.yml  # PostgreSQL สำหรับพัฒนาในเครื่อง
│   └── schema.sql          # โครงสร้างตารางเริ่มต้น
├── .env.example
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## ขั้นตอนเริ่มต้นใช้งาน

1. **ติดตั้ง dependencies**
   ```bash
   pnpm install
   ```

2. **ตั้งค่า environment**
   ```bash
   cp .env.example .env
   ```

3. **เปิดฐานข้อมูล PostgreSQL (Docker)**
   ```bash
   docker compose -f infra/docker-compose.yml up -d
   psql "$DATABASE_URL" -f infra/schema.sql
   ```

4. **รันทุก service พร้อมกัน**
   ```bash
   pnpm dev
   ```
   - Web: `http://localhost:3000`
   - API: `http://localhost:4000/health`
   - Realtime: `http://localhost:4001/health`

5. **ตรวจสอบ TypeScript และ Build**
   ```bash
   pnpm typecheck
   pnpm build
   ```

## แนวทางต่อยอดเป็นระบบจริง
- เพิ่มระบบ Auth (OAuth / OTP / Session Cookie แบบ HttpOnly) ใน `apps/api`
- แยก migrations เป็นไฟล์เรียงเลข (`001_init.sql`, `002_...sql`) ใน `infra/migrations/`
- เพิ่ม ESLint + Prettier + automated tests (เช่น `node --test` หรือ Vitest)
- แยก environment เป็น `staging` และ `production` พร้อม secrets ใน Password Manager / Hosting Dashboard
