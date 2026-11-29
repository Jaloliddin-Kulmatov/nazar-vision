import type { DemoSlug } from "@/lib/content";
import type { Locale } from "@/i18n/routing";

/**
 * Practical guides for buyers, in all three languages. They answer the questions people search for
 * before buying video analytics, and link to the demo that shows the answer.
 * Text lives here (server only) rather than in messages/*.json, so it never ships to the browser.
 */

export type Block = { h: string; p?: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } };
export type GuideText = { title: string; description: string; blocks: Block[] };
export type Guide = { slug: string; updated: string; minutes: number; demo?: DemoSlug; text: Record<Locale, GuideText> };

const REGIONS: Record<Locale, string[][]> = {
  en: [["01", "Tashkent city"], ["10", "Tashkent region"], ["20", "Sirdaryo"], ["25", "Jizzakh"], ["30", "Samarkand"], ["40", "Fergana"], ["50", "Namangan"], ["60", "Andijan"], ["70", "Kashkadarya"], ["75", "Surkhandarya"], ["80", "Bukhara"], ["85", "Navoi"], ["90", "Khorezm"], ["95", "Karakalpakstan"]],
  ru: [["01", "г. Ташкент"], ["10", "Ташкентская обл."], ["20", "Сырдарьинская обл."], ["25", "Джизакская обл."], ["30", "Самаркандская обл."], ["40", "Ферганская обл."], ["50", "Наманганская обл."], ["60", "Андижанская обл."], ["70", "Кашкадарьинская обл."], ["75", "Сурхандарьинская обл."], ["80", "Бухарская обл."], ["85", "Навоийская обл."], ["90", "Хорезмская обл."], ["95", "Каракалпакстан"]],
  uz: [["01", "Toshkent shahri"], ["10", "Toshkent viloyati"], ["20", "Sirdaryo viloyati"], ["25", "Jizzax viloyati"], ["30", "Samarqand viloyati"], ["40", "Farg‘ona viloyati"], ["50", "Namangan viloyati"], ["60", "Andijon viloyati"], ["70", "Qashqadaryo viloyati"], ["75", "Surxondaryo viloyati"], ["80", "Buxoro viloyati"], ["85", "Navoiy viloyati"], ["90", "Xorazm viloyati"], ["95", "Qoraqalpog‘iston"]],
};

export const guides: Guide[] = [
  {
    slug: "number-plate-recognition-uzbekistan",
    updated: "2026-11-29",
    minutes: 5,
    demo: "plate-reader",
    text: {
      en: {
        title: "Number plate recognition in Uzbekistan: formats, cameras and accuracy",
        description: "How Uzbek plates are built, where to mount the camera, what accuracy to expect at a gate, and how plate reads reach your barrier, 1C or Telegram.",
        blocks: [
          { h: "Two formats cover almost every car", p: ["Since 2008 private cars carry plates like 01 A 123 BC: a two-digit region code, one letter, three digits and two letters. Company vehicles use 01 123 ABC: region, three digits, three letters. A reader that knows these patterns can fix typical misreads (O and 0, B and 8) and reject text that cannot be a plate."] },
          { h: "Region codes", table: { head: ["Code", "Region"], rows: REGIONS.en } },
          { h: "Where the camera goes", list: [
            "The plate should be at least 130 pixels wide in the picture; below 100 pixels errors climb quickly.",
            "Keep the camera within about 30° of straight-on, both sideways and from above.",
            "For moving cars use a fast shutter (1/500 s or quicker), otherwise characters smear.",
            "At night plates are read best with infrared light, which makes the reflective plate glow and hides headlight glare.",
            "Point the camera at the lane where cars slow down: the barrier, not the open road.",
          ] },
          { h: "What accuracy to expect", p: ["At a well-placed gate camera, clean plates are read correctly almost every time. The misses come from dirt, snow, bent plates, trailers, old formats and foreign plates. Measure this on your own gate: record a day of traffic, write down the real plates, and compare. That number, not a brochure figure, is what you should sign off on."] },
          { h: "Connecting it to the business", list: [
            "Allow-list: the barrier opens by itself for known vehicles.",
            "Stop-list: security gets a Telegram message the moment a listed plate appears.",
            "Logs: every entry and exit with time and photo, exported to Excel or sent to 1C / ERP for weighbridges and fuel accounting.",
          ] },
          { h: "Privacy", p: ["A plate identifies the owner, so treat the log as personal data: keep it only as long as you need it, limit who can see it, and put up a sign that the entrance is filmed."] },
        ],
      },
      ru: {
        title: "Распознавание номеров в Узбекистане: форматы, камеры и точность",
        description: "Как устроены узбекские номера, куда ставить камеру, какой точности ждать на въезде и как результат попадает в шлагбаум, 1С или Telegram.",
        blocks: [
          { h: "Два формата покрывают почти все машины", p: ["С 2008 года у частных автомобилей номера вида 01 A 123 BC: двузначный код региона, буква, три цифры и две буквы. У машин организаций — 01 123 ABC: регион, три цифры, три буквы. Система, которая знает эти шаблоны, исправляет типичные ошибки (O и 0, B и 8) и отбрасывает текст, который не может быть номером."] },
          { h: "Коды регионов", table: { head: ["Код", "Регион"], rows: REGIONS.ru } },
          { h: "Куда ставить камеру", list: [
            "Номер на кадре должен быть шириной не меньше 130 пикселей; меньше 100 — ошибок становится заметно больше.",
            "Угол к номеру — не больше примерно 30° и сбоку, и сверху.",
            "Для движущихся машин нужна короткая выдержка (1/500 с и быстрее), иначе символы смазываются.",
            "Ночью номера лучше всего читаются с ИК-подсветкой: светоотражающий номер светится, а фары не слепят.",
            "Наводите камеру туда, где машины замедляются: на шлагбаум, а не на открытую дорогу.",
          ] },
          { h: "Какой точности ждать", p: ["На правильно установленной камере у шлагбаума чистые номера читаются верно почти всегда. Промахи дают грязь, снег, погнутые номера, прицепы, старые форматы и иностранные номера. Измерьте это на своём въезде: запишите день движения, выпишите настоящие номера и сравните. Подписывать стоит именно эту цифру, а не цифру из буклета."] },
          { h: "Как это работает в бизнесе", list: [
            "Список допуска: шлагбаум открывается сам для своих машин.",
            "Стоп-лист: охрана получает сообщение в Telegram, как только появляется номер из списка.",
            "Журнал: каждый въезд и выезд со временем и фото, выгрузка в Excel или в 1С / ERP для весовой и учёта топлива.",
          ] },
          { h: "Персональные данные", p: ["Номер указывает на владельца, поэтому журнал — это персональные данные: храните его не дольше, чем нужно, ограничьте доступ и повесьте табличку о видеосъёмке на въезде."] },
        ],
      },
      uz: {
        title: "O‘zbekistonda davlat raqamini aniqlash: formatlar, kameralar va aniqlik",
        description: "O‘zbek raqamlari qanday tuzilgan, kamerani qayerga o‘rnatish, darvozada qanday aniqlik kutish va natija shlagbaum, 1C yoki Telegramga qanday boradi.",
        blocks: [
          { h: "Ikki format deyarli barcha mashinalarni qamraydi", p: ["2008-yildan beri shaxsiy avtomobillarda 01 A 123 BC ko‘rinishidagi raqamlar: ikki xonali viloyat kodi, bitta harf, uchta raqam va ikkita harf. Tashkilot mashinalarida 01 123 ABC: viloyat, uchta raqam, uchta harf. Bu shablonlarni biladigan tizim odatiy xatolarni (O va 0, B va 8) tuzatadi va raqam bo‘lishi mumkin bo‘lmagan matnni rad etadi."] },
          { h: "Viloyat kodlari", table: { head: ["Kod", "Viloyat"], rows: REGIONS.uz } },
          { h: "Kamera qayerga o‘rnatiladi", list: [
            "Kadrda raqamning kengligi kamida 130 piksel bo‘lishi kerak; 100 pikseldan kam bo‘lsa, xatolar tez ko‘payadi.",
            "Raqamga nisbatan burchak yondan ham, yuqoridan ham taxminan 30° dan oshmasin.",
            "Harakatdagi mashinalar uchun qisqa ekspozitsiya kerak (1/500 s va tezroq), aks holda belgilar xiralashadi.",
            "Kechasi raqamlar IK-yoritgich bilan eng yaxshi o‘qiladi: nur qaytaruvchi raqam yorqin ko‘rinadi, faralar esa ko‘zni qamashtirmaydi.",
            "Kamerani mashinalar sekinlashadigan joyga qarating: ochiq yo‘lga emas, shlagbaumga.",
          ] },
          { h: "Qanday aniqlik kutish mumkin", p: ["Darvozadagi to‘g‘ri o‘rnatilgan kamerada toza raqamlar deyarli har doim to‘g‘ri o‘qiladi. Xatolarga loy, qor, egilgan raqamlar, tirkamalar, eski formatlar va xorijiy raqamlar sabab bo‘ladi. Buni o‘z darvozangizda o‘lchang: bir kunlik harakatni yozib oling, haqiqiy raqamlarni yozing va solishtiring. Buklet emas, aynan shu raqamga imzo qo‘yish kerak."] },
          { h: "Biznesda qanday ishlaydi", list: [
            "Ruxsat ro‘yxati: o‘z mashinalaringiz uchun shlagbaum o‘zi ochiladi.",
            "Taqiq ro‘yxati: ro‘yxatdagi raqam paydo bo‘lishi bilan qo‘riqlash Telegramda xabar oladi.",
            "Jurnal: har bir kirish-chiqish vaqt va surat bilan, Excelga yoki tarozi va yoqilg‘i hisobi uchun 1C / ERP ga yuboriladi.",
          ] },
          { h: "Shaxsiy ma’lumotlar", p: ["Raqam egasini ko‘rsatadi, shuning uchun jurnal shaxsiy ma’lumot hisoblanadi: uni kerak bo‘lgandan ortiq saqlamang, kirishni cheklang va kirish joyiga videokuzatuv haqida belgi qo‘ying."] },
        ],
      },
    },
  },
  {
    slug: "choosing-cameras-for-video-analytics",
    updated: "2026-11-29",
    minutes: 6,
    demo: "people-counter",
    text: {
      en: {
        title: "Choosing cameras for video analytics: a practical checklist",
        description: "How many pixels each task needs, which camera settings matter, when your existing CCTV is enough, and what computer runs the models.",
        blocks: [
          { h: "Start from pixels, not megapixels", p: ["What matters is how many pixels land on the thing you want to see. The CCTV standard IEC 62676-4 uses pixels per metre at the target: about 25 px/m to detect a person, 63 to observe, 125 to recognise someone you know and 250 to identify a stranger. A 4 MP camera with a wide lens can have fewer useful pixels at 20 metres than a 2 MP camera with the right lens."] },
          { h: "Rough needs per task", table: { head: ["Task", "What it needs"], rows: [
            ["Counting people or vehicles", "Each object at least 30–40 px tall, 5–10 frames per second"],
            ["Restricted zones, PPE", "A person 80+ px tall; hard hats and vests clearly visible"],
            ["Number plates", "Plate 130+ px wide, fast shutter, infrared at night"],
            ["Speed", "15–25 frames per second and a known distance on the road"],
            ["Product defects", "An industrial camera with a global shutter and steady lighting"],
          ] } },
          { h: "Settings that make or break it", list: [
            "RTSP stream and ONVIF support, so any software can read the camera. Most IP cameras sold in Uzbekistan have both.",
            "A second, smaller stream (for example 1280×720 at 10 fps) for analytics, so the recorder keeps full quality.",
            "H.264 is still the safest codec for analytics software; H.265 saves storage but not every decoder handles it.",
            "Turn on WDR at doorways and windows: backlight is the most common reason detection fails.",
            "Fix the focus and turn off auto-zoom; a camera that moves breaks every zone you draw.",
          ] },
          { h: "Can you keep your existing cameras?", p: ["Often yes for counting, zones, queues and PPE, if the camera already looks at the right place. Plates and defects usually need a dedicated camera. A free feasibility check answers this from a one-minute clip of each camera."] },
          { h: "What computer runs the models", list: [
            "A few cameras with light models (counting, zones): a modern office PC or mini-PC is enough.",
            "Tens of cameras or heavier models: a small GPU box such as NVIDIA Jetson Orin per site, or one GPU server.",
            "Video can stay on your premises; only events and numbers need to leave the building.",
          ] },
        ],
      },
      ru: {
        title: "Как выбрать камеры для видеоаналитики: практический чек-лист",
        description: "Сколько пикселей нужно каждой задаче, какие настройки камеры важны, когда хватит существующих камер и на каком компьютере работают модели.",
        blocks: [
          { h: "Считайте пиксели, а не мегапиксели", p: ["Важно, сколько пикселей приходится на то, что нужно увидеть. Стандарт видеонаблюдения IEC 62676-4 считает пиксели на метр в месте объекта: около 25 пикс/м, чтобы обнаружить человека, 63 — наблюдать, 125 — узнать знакомого и 250 — опознать незнакомца. Камера 4 Мп с широким объективом на 20 метрах может давать меньше полезных пикселей, чем 2 Мп с правильным объективом."] },
          { h: "Примерные требования по задачам", table: { head: ["Задача", "Что нужно"], rows: [
            ["Подсчёт людей или машин", "Каждый объект не меньше 30–40 пикселей в высоту, 5–10 кадров в секунду"],
            ["Запретные зоны, СИЗ", "Человек 80+ пикселей в высоту; каски и жилеты хорошо видны"],
            ["Номера", "Номер 130+ пикселей в ширину, короткая выдержка, ИК-подсветка ночью"],
            ["Скорость", "15–25 кадров в секунду и известное расстояние на дороге"],
            ["Дефекты продукции", "Промышленная камера с глобальным затвором и стабильным светом"],
          ] } },
          { h: "Настройки, от которых всё зависит", list: [
            "RTSP-поток и поддержка ONVIF, чтобы камеру могла читать любая программа. У большинства IP-камер в Узбекистане это есть.",
            "Второй, меньший поток (например, 1280×720 при 10 кадрах/с) для аналитики, чтобы регистратор сохранял полное качество.",
            "H.264 всё ещё самый надёжный кодек для аналитики; H.265 экономит место, но не каждый декодер с ним работает.",
            "Включите WDR у дверей и окон: встречный свет — самая частая причина сбоев детекции.",
            "Зафиксируйте фокус и отключите автозум: камера, которая двигается, ломает все нарисованные зоны.",
          ] },
          { h: "Можно ли оставить существующие камеры?", p: ["Часто да — для подсчёта, зон, очередей и СИЗ, если камера уже смотрит в нужное место. Для номеров и дефектов обычно нужна отдельная камера. Бесплатная проверка отвечает на это по минутному ролику с каждой камеры."] },
          { h: "На каком компьютере работают модели", list: [
            "Несколько камер с лёгкими моделями (подсчёт, зоны): хватит современного офисного ПК или мини-ПК.",
            "Десятки камер или тяжёлые модели: небольшой GPU-модуль вроде NVIDIA Jetson Orin на объект или один GPU-сервер.",
            "Видео может оставаться у вас на объекте; наружу уходят только события и цифры.",
          ] },
        ],
      },
      uz: {
        title: "Videoanalitika uchun kamera tanlash: amaliy nazorat ro‘yxati",
        description: "Har bir vazifaga qancha piksel kerak, kameraning qaysi sozlamalari muhim, mavjud kameralar qachon yetarli va modellar qaysi kompyuterda ishlaydi.",
        blocks: [
          { h: "Megapikselni emas, pikselni hisoblang", p: ["Ko‘rmoqchi bo‘lgan narsangizga nechta piksel to‘g‘ri kelishi muhim. IEC 62676-4 videokuzatuv standarti obyekt joyidagi metrga to‘g‘ri keladigan pikselni hisoblaydi: odamni aniqlash uchun taxminan 25 piks/m, kuzatish uchun 63, tanishni tanish uchun 125 va notanishni aniqlash uchun 250. Keng obyektivli 4 Mp kamera 20 metrda to‘g‘ri obyektivli 2 Mp kameradan kamroq foydali piksel berishi mumkin."] },
          { h: "Vazifalar bo‘yicha taxminiy talablar", table: { head: ["Vazifa", "Nima kerak"], rows: [
            ["Odam yoki mashinalarni sanash", "Har bir obyekt balandligi kamida 30–40 piksel, soniyasiga 5–10 kadr"],
            ["Taqiqlangan zonalar, himoya vositalari", "Odam balandligi 80+ piksel; kaska va jiletlar aniq ko‘rinadi"],
            ["Davlat raqamlari", "Raqam kengligi 130+ piksel, qisqa ekspozitsiya, kechasi IK-yoritgich"],
            ["Tezlik", "Soniyasiga 15–25 kadr va yo‘ldagi ma’lum masofa"],
            ["Mahsulot nuqsonlari", "Global zatvorli sanoat kamerasi va barqaror yorug‘lik"],
          ] } },
          { h: "Hammasi bog‘liq bo‘lgan sozlamalar", list: [
            "RTSP oqimi va ONVIF qo‘llab-quvvatlashi, shunda kamerani istalgan dastur o‘qiy oladi. O‘zbekistonda sotiladigan IP-kameralarning ko‘pchiligida bu bor.",
            "Analitika uchun ikkinchi, kichikroq oqim (masalan, 1280×720, soniyasiga 10 kadr), shunda registrator to‘liq sifatni saqlaydi.",
            "Analitika uchun H.264 hali ham eng ishonchli kodek; H.265 joyni tejaydi, lekin har bir dekoder u bilan ishlamaydi.",
            "Eshik va derazalar oldida WDR ni yoqing: qarshi yorug‘lik aniqlash xatolarining eng ko‘p sababi.",
            "Fokusni qotiring va avtozumni o‘chiring: harakatlanadigan kamera chizilgan barcha zonalarni buzadi.",
          ] },
          { h: "Mavjud kameralarni qoldirish mumkinmi?", p: ["Ko‘pincha ha — sanash, zonalar, navbatlar va himoya vositalari uchun, agar kamera allaqachon kerakli joyga qarab turgan bo‘lsa. Raqamlar va nuqsonlar uchun odatda alohida kamera kerak. Bepul imkoniyat tekshiruvi bunga har bir kameradan bir daqiqalik video asosida javob beradi."] },
          { h: "Modellar qaysi kompyuterda ishlaydi", list: [
            "Yengil modelli bir nechta kamera (sanash, zonalar): zamonaviy ofis kompyuteri yoki mini-PK yetarli.",
            "O‘nlab kameralar yoki og‘ir modellar: har bir obyektga NVIDIA Jetson Orin kabi kichik GPU-modul yoki bitta GPU-server.",
            "Video obyektingizda qolishi mumkin; tashqariga faqat hodisalar va raqamlar chiqadi.",
          ] },
        ],
      },
    },
  },
  {
    slug: "is-yolo-free-for-commercial-use",
    updated: "2026-11-29",
    minutes: 4,
    demo: "object-detection",
    text: {
      en: {
        title: "Is YOLO free for commercial use? The AGPL question, explained",
        description: "Why the most popular object detector can cost you a licence fee, which detectors are free for closed products, and what to ask your vendor.",
        blocks: [
          { h: "The short answer", p: ["Ultralytics YOLO (YOLOv5, YOLOv8, YOLO11 and newer) is released under AGPL-3.0. You can use it freely, but if your product uses it and you don't publish your own source code under the same licence, you need Ultralytics' paid enterprise licence. Many integrators ship it inside closed systems anyway, and the risk passes to the customer. This is not legal advice; check with a lawyer for your case."] },
          { h: "What AGPL-3.0 asks of you", list: [
            "If you give the software to others, or let people use it over a network, you must offer them the full source code under AGPL-3.0, including your own changes.",
            "That reaches the parts of your product built around the model, not only the model files.",
            "Model weights trained with AGPL code are usually treated the same way by the licence owner.",
          ] },
          { h: "Detectors that are free for closed products", table: { head: ["Model", "Licence"], rows: [
            ["RT-DETR", "Apache-2.0"],
            ["RF-DETR (Roboflow)", "Apache-2.0"],
            ["D-FINE", "Apache-2.0"],
            ["YOLOX", "Apache-2.0"],
            ["EfficientDet-Lite (MediaPipe)", "Apache-2.0"],
          ] } },
          { h: "Check the weights, not only the code", p: ["A permissive code licence doesn't guarantee permissive model weights. Apple's MobileCLIP code is MIT, but its weights are licensed for research only. The small Depth Anything V2 model is Apache-2.0, while its larger versions are non-commercial. We check every model on this site for this, and show the licence on each demo."] },
          { h: "Five questions for any vendor", list: [
            "Which models run inside the system, and under which licences, code and weights?",
            "Will you confirm in the contract that we may use them commercially?",
            "Do we get the trained model and the code if we stop working with you?",
            "Does any video leave our premises, and where is it stored?",
            "How was the accuracy measured, and can we repeat that test on our own footage?",
          ] },
        ],
      },
      ru: {
        title: "Можно ли бесплатно использовать YOLO в коммерческих целях? Разбираем AGPL",
        description: "Почему самый популярный детектор может обойтись в лицензию, какие детекторы бесплатны для закрытых продуктов и что спросить у подрядчика.",
        blocks: [
          { h: "Коротко", p: ["Ultralytics YOLO (YOLOv5, YOLOv8, YOLO11 и новее) распространяется по лицензии AGPL-3.0. Пользоваться им можно свободно, но если ваш продукт его использует, а свой исходный код по той же лицензии вы не публикуете, нужна платная корпоративная лицензия Ultralytics. Многие интеграторы всё равно ставят его в закрытые системы, и риск переходит к заказчику. Это не юридическая консультация: для своего случая уточните у юриста."] },
          { h: "Что требует AGPL-3.0", list: [
            "Если вы передаёте программу другим или даёте пользоваться ею по сети, вы должны предоставить весь исходный код по AGPL-3.0, включая свои изменения.",
            "Это касается и частей продукта, построенных вокруг модели, а не только файлов модели.",
            "Веса, обученные с AGPL-кодом, владелец лицензии обычно рассматривает так же.",
          ] },
          { h: "Детекторы, бесплатные для закрытых продуктов", table: { head: ["Модель", "Лицензия"], rows: [
            ["RT-DETR", "Apache-2.0"],
            ["RF-DETR (Roboflow)", "Apache-2.0"],
            ["D-FINE", "Apache-2.0"],
            ["YOLOX", "Apache-2.0"],
            ["EfficientDet-Lite (MediaPipe)", "Apache-2.0"],
          ] } },
          { h: "Проверяйте веса, а не только код", p: ["Свободная лицензия кода не гарантирует свободную лицензию весов. Код MobileCLIP от Apple — под MIT, а веса — только для исследований. Маленькая модель Depth Anything V2 — под Apache-2.0, а её большие версии — некоммерческие. Мы проверяем каждую модель на этом сайте и показываем лицензию на каждом демо."] },
          { h: "Пять вопросов любому подрядчику", list: [
            "Какие модели работают в системе и под какими лицензиями — код и веса?",
            "Подтвердите ли вы в договоре, что мы можем использовать их коммерчески?",
            "Получим ли мы обученную модель и код, если перестанем с вами работать?",
            "Покидает ли видео наш объект и где оно хранится?",
            "Как измерялась точность и можем ли мы повторить этот тест на своём видео?",
          ] },
        ],
      },
      uz: {
        title: "YOLO dan tijoriy maqsadda bepul foydalanish mumkinmi? AGPL tushuntirildi",
        description: "Eng mashhur detektor nega litsenziya to‘loviga olib kelishi mumkin, qaysi detektorlar yopiq mahsulotlar uchun bepul va pudratchidan nima so‘rash kerak.",
        blocks: [
          { h: "Qisqacha", p: ["Ultralytics YOLO (YOLOv5, YOLOv8, YOLO11 va yangilari) AGPL-3.0 litsenziyasi bilan tarqatiladi. Undan erkin foydalanish mumkin, lekin mahsulotingiz uni ishlatsa va o‘z manba kodingizni shu litsenziya bilan e’lon qilmasangiz, Ultralytics’ning pullik korporativ litsenziyasi kerak. Ko‘p integratorlar baribir uni yopiq tizimlarga qo‘yadi va xavf buyurtmachiga o‘tadi. Bu yuridik maslahat emas: o‘z holatingiz uchun yurist bilan aniqlang."] },
          { h: "AGPL-3.0 nimani talab qiladi", list: [
            "Dasturni boshqalarga bersangiz yoki tarmoq orqali foydalanishga ruxsat bersangiz, butun manba kodini, jumladan o‘z o‘zgarishlaringizni ham AGPL-3.0 bilan taqdim etishingiz shart.",
            "Bu faqat model fayllariga emas, mahsulotning model atrofida qurilgan qismlariga ham tegishli.",
            "AGPL kodi bilan o‘qitilgan og‘irliklarni litsenziya egasi odatda xuddi shunday ko‘radi.",
          ] },
          { h: "Yopiq mahsulotlar uchun bepul detektorlar", table: { head: ["Model", "Litsenziya"], rows: [
            ["RT-DETR", "Apache-2.0"],
            ["RF-DETR (Roboflow)", "Apache-2.0"],
            ["D-FINE", "Apache-2.0"],
            ["YOLOX", "Apache-2.0"],
            ["EfficientDet-Lite (MediaPipe)", "Apache-2.0"],
          ] } },
          { h: "Faqat kodni emas, og‘irliklarni ham tekshiring", p: ["Kodning erkin litsenziyasi og‘irliklarning ham erkin ekanini kafolatlamaydi. Apple MobileCLIP kodi MIT ostida, og‘irliklari esa faqat tadqiqot uchun. Kichik Depth Anything V2 modeli Apache-2.0 ostida, kattaroq versiyalari esa notijoriy. Biz ushbu saytdagi har bir modelni tekshiramiz va litsenziyani har bir demoda ko‘rsatamiz."] },
          { h: "Har qanday pudratchiga beshta savol", list: [
            "Tizimda qaysi modellar ishlaydi va ular qaysi litsenziyada — kod va og‘irliklar?",
            "Ulardan tijoriy foydalanishimiz mumkinligini shartnomada tasdiqlaysizmi?",
            "Siz bilan ishlashni to‘xtatsak, o‘qitilgan model va kodni olamizmi?",
            "Video obyektimizdan chiqadimi va qayerda saqlanadi?",
            "Aniqlik qanday o‘lchangan va bu testni o‘z videomizda takrorlay olamizmi?",
          ] },
        ],
      },
    },
  },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug);
