export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Faqat POST so'rovi qabul qilinadi." });
  }

  try {
    const {
      imageBase64,
      mimeType,
      crop = "Pomidor",
      place = "Issiqxona",
      soil = "Sho'rlanishga moyil",
      symptomNote = ""
    } = req.body || {};

    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ error: "Rasm yuborilmadi. Barg rasmini tanlang." });
    }

    if (!["image/jpeg", "image/png", "image/webp", "image/heic"].includes(mimeType)) {
      return res.status(400).json({ error: "Faqat JPG, PNG yoki WEBP formatidagi rasm yuklang." });
    }

    if (imageBase64.length > 6_500_000) {
      return res.status(400).json({ error: "Rasm hajmi juda katta. 4 MB dan kichik rasm yuklang." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Vercel Environment Variables bo'limida GEMINI_API_KEY sozlanmagan." });
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const systemPrompt = `Sen Xorazm viloyati (Shovot tumani) iqlimi, sho'rlangan tuproqlari, suv tanqisligi va issiqxona/tomorqa sharoitini yaxshi biladigan agronom-yordamchisan.
Foydalanuvchi ma'lumotlari:
- Ekin turi: ${crop}
- Yetishtirish joyi: ${place}
- Tuproq va suv holati: ${soil}
- Qo'shimcha belgi: ${symptomNote || "Kiritilmagan"}

Faqat o'zbek tilida (lotin yozuvida), quyidagi qat'iy JSON formatida javob qaytar:
{
  "isPlant": true,
  "title": "Qisqa tashxis yoki ehtimoliy muammo nomi",
  "confidence": "Yuqori | O'rta | Past",
  "severity": "Yengil | O'rtacha | Jiddiy",
  "alternatives": ["1-ehtimol", "2-ehtimol"],
  "visibleSigns": ["Rasmda ko'ringan 1-belgi", "2-belgi"],
  "todayActions": ["Bugun bajariladigan 1-xavfsiz chora", "2-chora", "3-chora"],
  "localTip": "Xorazm/Shovot issiqxona, sho'rlanish va tejamkor sug'orish sharoitiga mos 1 ta amaliy maslahat",
  "agronomWarning": "Qaysi holatda mahalliy agronomga murojaat qilish kerakligi"
}

Qoidalar:
- Xavfli kimyoviy pestitsid nomi yoki aniq dozasini yozma.
- Agar rasmda o'simlik bo'lmasa yoki rasm juda xira bo'lsa, isPlant qiymatini false qil va todayActions ichida yorug' joyda yaqinroqdan qayta rasmga olish qadamlarini yoz.`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const apiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json"
        },
        contents: [
          {
            parts: [
              { text: "Ushbu o'simlik bargi rasmini tahlil qilib, JSON formatida javob ber." },
              { inlineData: { mimeType, data: imageBase64 } }
            ]
          }
        ]
      })
    });

    const data = await apiRes.json();
    if (!apiRes.ok) {
      return res.status(502).json({
        error: data?.error?.message || "AI xizmatidan javob olishda xatolik yuz berdi."
      });
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        isPlant: true,
        title: "Dastlabki AI tahlili",
        confidence: "O'rta",
        severity: "O'rtacha",
        alternatives: [],
        visibleSigns: [rawText.slice(0, 260) || "Belgilar matn ko'rinishida olindi."],
        todayActions: [
          "Zararlangan barglarni toza qaychi bilan alohida olib tashlang.",
          "Issiqxonada namlik yig'ilmasligi uchun ertalabki shamollatishni yo'lga qo'ying.",
          "Sug'orishni bargga tegizmasdan ildiz ostiga bering."
        ],
        localTip: "Sho'rlanishga moyil tuproqda suvni kam-kam, lekin muntazam berish ildiz stressini kamaytiradi.",
        agronomWarning: "Belgilar 3 kun ichida kengaysa, mahalliy agronomga jonli namuna ko'rsating."
      };
    }

    return res.status(200).json({ analysis: parsed });
  } catch {
    return res.status(500).json({ error: "Serverda kutilmagan xatolik yuz berdi." });
  }
}
