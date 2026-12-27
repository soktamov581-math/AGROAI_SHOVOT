# AgroAI Shovot

Xorazm viloyati va Shovot tumani issiqxona hamda tomorqa sharoitiga moslashtirilgan AI agronom veb-platformasi.

## Papka tarkibi

- `index.html` — mobilga mos UX/UI interfeys, rasmni brauzerda siqish, demo rejimi va oxirgi 5 ta tahlil tarixi.
- `api/analyze.js` — Vercel Serverless Function (rasmni Gemini API orqali tahlil qilib, o'zbekcha JSON javob qaytaradi).
- `vercel.json` — Vercel sozlamalari (`cleanUrls`, funksiya muddati va xavfsizlik sarlavhalari).
- `package.json` — loyiha metama'lumotlari (`"type": "module"`).
- `.env.example` — kerakli muhit o'zgaruvchilari namunasi.

## Vercel va domen bilan joylashtirish

1. Papkadagi fayllarni GitHub repozitoriysiga yuklang.
2. Vercel'da **Add New -> Project** orqali repozitoriyni tanlang (Framework Preset: `Other`).
3. **Settings -> Environment Variables** bo'limiga `GEMINI_API_KEY` (va xohlasangiz `GEMINI_MODEL=gemini-2.5-flash`) qo'shing.
4. **Deploy** tugmasini bosing.
5. Shaxsiy domeningizni ulash uchun **Settings -> Domains** bo'limiga domeningizni kiriting va domen registratorida Vercel ko'rsatgan DNS (`A` yoki `CNAME`) yozuvini qo'shing.
