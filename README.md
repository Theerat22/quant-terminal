# Quant Terminal

เว็บแอปวิเคราะห์หุ้นเชิง Quantitative + เทรด สำหรับใช้ส่วนตัว ขับเคลื่อนด้วย **Webull OpenAPI**
จุดเด่นคือ **Dashboard ที่ลาก / ปรับขนาด / เพิ่ม-ลด widget ได้เอง** ธีมดำสไตล์ instrument-panel

> รันได้ทันทีด้วย **mock data** (ไม่ต้องมี API key) — ตั้ง `USE_MOCK_DATA=true`
> เมื่อใส่ key ของ Webull + Gemini ครบ ระบบจะสลับไปดึงข้อมูลจริงอัตโนมัติ

## Stack
- **Next.js 14** (App Router, TypeScript) + **Tailwind CSS**
- **Supabase** — auth, เก็บ layout ของ dashboard, watchlist (`supabase/schema.sql`)
- **Webull OpenAPI** — market data + positions + orders (เซ็น HMAC-SHA1 ฝั่ง server)
- **Gemini** — วิเคราะห์โครงสร้างรายได้รายบริษัท
- `react-grid-layout` (drag/resize), `framer-motion`, `lucide-react`, `recharts`

## เริ่มใช้งาน
```bash
npm install
cp .env.example .env.local      # แก้ค่าตามต้องการ (ปล่อย USE_MOCK_DATA=true ก็รันได้เลย)
npm run dev                     # http://localhost:3000/dashboard
```

## โครงสร้างหลัก
```
src/
  app/
    dashboard/page.tsx              # หน้า Dashboard + edit mode
    api/webull/{positions,bars,snapshot,company,order/*}/route.ts
    api/gemini/analyze/route.ts
  lib/
    webull/{signature,client,types}.ts   # เซ็น signature + เรียก API + normalise
    quant/indicators.ts                  # SMA, EMA, MMA, RSI, vol, Sharpe, max DD, beta
    gemini/client.ts                     # วิเคราะห์รายได้บริษัท
    supabase/{client,server}.ts
  components/
    dashboard/{DashboardGrid,WidgetShell,WidgetPicker,WidgetRegistry}.{tsx,ts}
    widgets/{Portfolio,Holdings,Quant,Company,MarketData,Trade}Widget.tsx
  mock/data.ts                           # ข้อมูลจำลองแบบ deterministic
supabase/schema.sql
```

## Widgets
| Widget | หน้าที่ | Webull endpoint |
|---|---|---|
| Portfolio Value | กราฟมูลค่าพอร์ต + สเกล 1D/5D/1M/5M/YTD/ALL | positions + bars |
| Holdings | หุ้นรายตัวที่ถือ ราคา/กำไรขาดทุน | `/openapi/assets/positions` |
| Quant Factors | Return, Volatility, Sharpe, Max DD, RSI, MA cross | `/openapi/market-data/stock/bars` |
| Company Analysis | โปรไฟล์ + โครงสร้างรายได้โดย Gemini | company profile + Gemini |
| Market Data | กราฟราคา + MMA (EMA fan) + เครื่องมือไม้บรรทัด | bars (polling intraday) |
| Trade Ticket | ตั้งซื้อ/ขาย LIMIT/MARKET/STOP + preview + confirm | order preview / place |

คลิกหุ้นใน **Holdings** จะ sync symbol ไปยัง Quant / Company / Market / Trade

## ตั้งค่า Webull จริง
1. สมัคร API ที่ https://developer.webull.com (Individual Application) ได้ `App Key` + `App Secret`
2. ทำ flow **Create Token + 2FA** เพื่อได้ `x-access-token`
3. ใส่ใน `.env.local`: `WEBULL_APP_KEY`, `WEBULL_APP_SECRET`, `WEBULL_ACCESS_TOKEN`, `WEBULL_ACCOUNT_ID`
4. เลือก host: UAT สำหรับทดสอบ / prod สำหรับใช้จริง แล้วตั้ง `USE_MOCK_DATA=false`

การเซ็น signature ทำตาม spec ทางการ (HMAC-SHA1) และผ่านการตรวจกับ worked example ของ Webull แล้ว
ค่า secret/token อยู่ฝั่ง server เท่านั้น (route handlers) ไม่หลุดไปฝั่ง browser

## ตั้งค่า Gemini
ใส่ `GEMINI_API_KEY` (และ `GEMINI_MODEL` ถ้าต้องการ) — ถ้าไม่ใส่ widget จะแสดงผลแบบ fallback

## หมายเหตุเรื่องคำสั่งซื้อขาย (สำคัญ)
- การส่งคำสั่งจริงต้องผ่าน 2 ขั้น: **Preview → Confirm** และ route `order/place` บังคับ flag `confirmed:true`
- โหมด mock จะ "จำลอง" คำสั่งเท่านั้น ไม่ยิงเข้าตลาดจริง
- ตรวจสอบกฎ/ความเสี่ยง/ภาษีของตลาดและโบรกเกอร์ก่อนเปิดใช้งานเทรดจริงเสมอ ผู้ใช้เป็นผู้รับผิดชอบการตัดสินใจลงทุนเอง

## ต่อยอด
- ผูก `DashboardGrid` กับตาราง `dashboard_layouts` ใน Supabase (ตอนนี้ persist ที่ localStorage)
- เพิ่ม real-time ผ่าน MQTT streaming ของ Webull
- เพิ่ม equity-curve endpoint จริงแทนการ approximate ด้วย SPY ใน Portfolio widget
- เพิ่ม widget ใหม่: เพิ่ม component แล้วลงทะเบียนใน `WidgetRegistry.ts` เท่านั้น
