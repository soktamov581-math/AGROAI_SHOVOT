export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Faqat POST so'rov qabul qilinadi." });
  }

  try {
    const { imageBase64, mimeType, crop, environment, note } = req.body || {};
    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ error: "Rasm yuborilmadi." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Vercel Environment Variables ichida GEMINI_API_KEY kiritilmagan." });
    }

    const systemPrompt = `Sen Xorazm viloyati (Shovot tumani) issiqxona va tomorqa sharoitini (sho'rlanishga moyil tuproq, keskin harorat farqi, yopiq issiqxona namligi) yaxshi biladigan agronom-yordamchisan.
Faqat o'zbek tilida (lotin yozuvida) va qat'iy JSON formatida javob ber. Markdown yoki qo'shimcha matn yozma.
JSON tuzilishi:
{
  "isPlant": true,
  "title": "Ehtimoliy muammo nomi (qisqa)",
  "risk": "past | o'rta | yuqori",
  "confidence": "Taxminiy ishonchlilik (masalan: o'rtacha)",
  "signs": ["Rasmda ko'ringan 1-belgi", "2-belgi", "3-belgi"],
  "localContext": "Xorazm/Shovot tuproq, suv yoki issiqxona mikroiqlimi bilan bog'liq 1-2 jumlalik izoh",
  "actionsToday": ["Bugun qilinadigan 1-xavfsiz chora", "2-chora", "3-chora"],
  "prevention": "Keyingi 7 kunlik oddiy profilaktika maslahati",
  "agronomistNote": "Qachon mahalliy agronomga murojaat qilish kerakligi"
}
Qoidalar:
- Xavfli kimyoviy preparat nomi yoki aniq dori dozasini yozma.
- Agar rasm xira bo'lsa yoki o'simlik bo'lmasa, isPlant ni false qil va signs/actionsToday ichida yorug' joyda yaqinroqdan rasmga olishni tushuntir.`;

    const userText = `Ekin: ${crop || "Noma'lum"}. Joy: ${environment || "Issiqxona"}. Qo'shimcha kuzatuv: ${note || "Yo'q"}.`;

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const apiRes = await fetch(
      `https://googleapis.com{model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { responseMimeType: "application/json", temperature: 0.25 },
          contents: [
            {
              parts: [
                { text: userText },
                { inlineData: { mimeType, data: imageBase64 } }
              ]
            }
          ]
        })
      }
    );

    const data = await apiRes.json();
    if (!apiRes.ok) {
      return res.status(502).json({ error: data?.error?.message || "AI xizmatida xatolik yuz berdi." });
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return res.status(502).json({ error: "AI javobini o'qib bo'lmadi, rasmni qayta yuboring." });
    }

    return res.status(200).json({ analysis: parsed });
  } catch {
    return res.status(500).json({ error: "Ichki server xatoligi." });
  }
}
