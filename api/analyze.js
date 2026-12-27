function buildLocalDemo({ crop, environment, soil, note }) {
  const text = `${note || ""} ${soil || ""} ${environment || ""}`.toLowerCase();
  const isSalt = text.includes("sho'r") || text.includes("shoʻr") || text.includes("oqish") || text.includes("cheti");
  const isPest = text.includes("hasharot") || text.includes("yopishqoq") || text.includes("to'r") || text.includes("toʻr");
  const isDry = text.includes("tanqis") || text.includes("quruq") || text.includes("so'li") || text.includes("soʻli");

  if (isSalt) {
    return {
      isPlant: true,
      title: "Tuproq shoʻrlanishi va suv stresi ehtimoli",
      risk: "o'rta",
      confidence: "dastlabki (demo tahlil)",
      signs: [
        `${crop || "Ekin"} barg chetlarida qurish va rang oʻzgarishi belgilari`,
        "Sugʻorishdan keyin tuproq yuzasida tuz qatlami yigʻilish ehtimoli",
        "Yosh uchlarga nisbatan pastki barglarda stress kuchliroq sezilishi"
      ],
      localContext: `Xorazm va Shovot sharoitida (${environment || "issiqxona"}) shoʻrlanishga moyil tuproq ildizning suv shimishini sekinlashtiradi va baʼzan zamburugʻ kasalligiga oʻxshab koʻrinadi.`,
      actionsToday: [
        "Sugʻorishni kunning salqin paytida ildiz ostidan, meʼyorida oʻtkazing",
        "Tuproq yuzasini yengil yumshatib, havo almashinuvini yaxshilang",
        "Qattiq qurigan pastki barglarni toza qaychi bilan olib tashlang"
      ],
      prevention: "Keyingi 7 kun ichida barg ustidan emas, faqat ildiz ostidan sugʻoring va namlik bir tekis saqlanishini kuzating.",
      agronomistNote: "Agar belgilar yosh barglarga ham tez oʻtsa, tuproq va suv shoʻrlanishini tekshirtirish uchun tuman agronomiga murojaat qiling."
    };
  }

  if (isPest) {
    return {
      isPlant: true,
      title: "Barg osti mayda zararkunandalari ehtimoli",
      risk: "o'rta",
      confidence: "dastlabki (demo tahlil)",
      signs: [
        `${crop || "Ekin"} barg ostida mayda nuqtalar yoki yopishqoq iz ehtimoli`,
        "Yosh barglarning yengil bujmayishi yoki rang ochilishi",
        "Issiq va quruq havo sharoitida tez koʻpayish xavfi"
      ],
      localContext: `${environment || "Issiqxona"} ichida havo dim boʻlib qolsa, mayda zararkunandalar qoʻshni koʻchatlarga tez oʻtadi.`,
      actionsToday: [
        "Barglarning ostki qismini yorugʻda lupa yoki telefon kamerasi bilan tekshiring",
        "Zararkunanda koʻp yigʻilgan barglarni alohida paketga solib olib tashlang",
        "Qatorlar orasidagi havo aylanishini yaxshilang va begona oʻtlarni tozalang"
      ],
      prevention: "7 kun davomida har 2 kunda barg ostini koʻzdan kechirib boring va sogʻlom koʻchatlardan alohida kuzating.",
      agronomistNote: "Zararkunanda qoʻshni qatorlarga tarqalsa, xavfsiz chora tanlash uchun mahalliy agronom bilan maslahatlashing."
    };
  }

  if (isDry) {
    return {
      isPlant: true,
      title: "Namlik yetishmovchiligi va issiqlik stresi",
      risk: "past",
      confidence: "dastlabki (demo tahlil)",
      signs: [
        `${crop || "Ekin"} barglarida tush paytida yengil soʻlish belgisi`,
        "Tuproq ustki qatlamining tez qurib qolishi",
        "Barg rangining xiralashishi"
      ],
      localContext: "Suv tanqis sharoitda ortiqcha bugʻlanish oʻsimlikni tez charchatadi, shuning uchun namlikni tuproqda ushlab qolish muhim.",
      actionsToday: [
        "Kechki salqinda ildiz ostidan tejamkor sugʻorish oʻtkazing",
        "Tuproq atrofini quruq somon yoki organik mulch bilan yoping",
        "Issiqxona yoki tomorqada keskin shamol oqimini kamaytiring"
      ],
      prevention: "Keyingi 7 kun davomida sugʻorishni faqat ertalab yoki kechqurun bir xil vaqtda bajaring.",
      agronomistNote: "Sugʻorishdan keyin ham barglar tiklanmasa, ildiz holatini mahalliy agronomga koʻrsating."
    };
  }

  return {
    isPlant: true,
    title: "Issiqxona namligi va barg dogʻlanishi ehtimoli",
    risk: "o'rta",
    confidence: "dastlabki (demo tahlil)",
    signs: [
      `${crop || "Ekin"} barg yuzasida sargʻish yoki toʻq dogʻlar ehtimoli`,
      "Ertalab barg ustida namlik tomchilari uzoq qolib ketishi",
      "Pastki qavat barglarida havo almashinuvi sustligi"
    ],
    localContext: `Xorazm va Shovotda (${environment || "issiqxona"}) kechasi va kunduzi orasidagi harorat farqi kondensat hosil qilib, barg dogʻlanishini kuchaytiradi.`,
    actionsToday: [
      "Ertalab quyosh chiqqach issiqxonani qisqa vaqt shamollating",
      "Qattiq zararlangan pastki barglarni olib tashlab, qator orasini oching",
      "Sugʻorishda suvni barg ustiga emas, faqat ildiz ostiga bering"
    ],
    prevention: "Keyingi 7 kunda kechqurun ortiqcha sugʻormang va har kuni ertalab namlikni kamaytirib turing.",
    agronomistNote: "Dogʻlar 2–3 kun ichida kattalashsa, aniq tashxis uchun mahalliy agronomga murojaat qiling."
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Faqat POST so'rov qabul qilinadi." });
  }

  try {
    const { imageBase64, mimeType, crop, environment, soil, note } = req.body || {};
    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ error: "Rasm yuborilmadi." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({
        analysis: buildLocalDemo({ crop, environment, soil, note })
      });
    }

    const systemPrompt = `Sen Xorazm viloyati (Shovot tumani) issiqxona va tomorqa sharoitini yaxshi biladigan agronom-yordamchisan.
Faqat o'zbek tilida (lotin yozuvida) va qat'iy JSON formatida javob ber. Markdown yozma.
JSON tuzilishi:
{
  "isPlant": true,
  "title": "Ehtimoliy muammo nomi (qisqa)",
  "risk": "past | o'rta | yuqori",
  "confidence": "Taxminiy ishonchlilik (masalan: o'rtacha)",
  "signs": ["1-belgi", "2-belgi", "3-belgi"],
  "localContext": "Xorazm/Shovot tuproq, suv yoki issiqxona mikroiqlimi bilan bog'liq 1-2 jumlalik izoh",
  "actionsToday": ["1-xavfsiz chora", "2-chora", "3-chora"],
  "prevention": "Keyingi 7 kunlik oddiy profilaktika maslahati",
  "agronomistNote": "Qachon mahalliy agronomga murojaat qilish kerakligi"
}
Xavfli kimyoviy dori nomi yoki aniq dozasini yozma.`;

    const userText = `Ekin: ${crop || "Noma'lum"}. Joy: ${environment || "Issiqxona"}. Tuproq: ${soil || "Noma'lum"}. Kuzatuv: ${note || "Yo'q"}.`;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const apiHost = "googleapis.com";
    const apiPath = `/v1beta/models/${model}:generateContent`;
    const apiUrl = "https://" + apiHost + apiPath + "?key=" + encodeURIComponent(apiKey);

    const apiRes = await fetch(apiUrl, {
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
    });

    if (!apiRes.ok) {
      return res.status(200).json({
        analysis: buildLocalDemo({ crop, environment, soil, note })
      });
    }

    const data = await apiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);

    return res.status(200).json({ analysis: parsed });
  } catch {
    return res.status(200).json({
      analysis: buildLocalDemo(req.body || {})
    });
  }
}
