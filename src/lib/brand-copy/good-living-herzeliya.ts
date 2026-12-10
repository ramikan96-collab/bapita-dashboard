import type { BrandCopy } from "./index";

// Verbatim from agent-team/agents/debby/content/decisions/2026-10-10-good-living-seo-copy.md
// (sections 1, 2 and 4), approved by Rami 2026-10-10. Debby owns the words.
// 2026-12-08 (Debby's brief): Quiet Studio renamed to Private Studio, 29 m²
// dropped, synagogue added to the location paragraph.
// The approved garden photo, resized from debby/assets/listing-photos-2026-11.
const PETS_IMAGE = { src: "/brands/good-living-herzeliya/big-kasa-garden.jpg", width: 1600, height: 1806 };

export const goodLivingHerzeliya: BrandCopy = {
  name: "Good Living Herzliya",
  // The Google Maps name, so Google ties the site to the Maps profile.
  alternateNames: ["Good Living Herzliya Apartments", "Good Living, Herzliya Apartments"],
  updated: "2026-12-10",
  googleRatingOnly: true,
  // Private Studio has no spot of its own, only the street.
  amenityLabels: {
    "32fb63be-2944-4b7d-a62c-81c7ae2a88d2": {
      "free-parking": { en: "Free street parking", he: "חניה חינם ברחוב" },
    },
  },

  home: {
    en: {
      title: "Short-Term Rentals in Herzliya | Good Living Herzliya",
      description:
        "Vacation rentals in Herzliya by the night or the week: a two-bedroom guest house with a garden, a studio with a terrace and a private studio. Pets welcome.",
      h1: "Three places to stay in Herzliya",
      intro:
        "Good Living Herzliya Apartments are three private short-term rentals on HaRav Kook Street in Herzliya, from one night to a longer stay. Choose a two-bedroom guest house with its own garden, a wheelchair-accessible studio with a terrace or a private studio with its own entrance. Each one sleeps up to 3, with Wi-Fi. Pets are welcome in all three. Free parking at Big Kasa and Small Kasa when you reserve it.",
      about:
        "Good for a couple, a family of three or a longer work stay. You book directly with the host and can message us on WhatsApp before and during your stay.",
      location:
        "The apartments are at HaRav Kook St 81, Herzliya. HaRav Kook Synagogue is a 2-minute walk. Herzliya train station is a 21-minute walk (1.5 km) with direct trains to Tel Aviv. The marina and the Herzliya Pituach business district are about 4 km away. The beach is about 10 minutes by car. Tel Aviv is about 13 km south and Ben Gurion Airport about 35 km.",
      locationLink: {
        after: "HaRav Kook Synagogue is a 2-minute walk.",
        lead: "Coming for Shabbat? Read about our",
        label: "Shabbat stay in Herzliya",
        arrow: "→",
        page: "shabbat",
      },
      faq: [
        { q: "How many guests can stay?", a: "Up to 3 in each apartment." },
        { q: "Is parking free?", a: "Yes. Big Kasa and Small Kasa each have a free spot. Reserve it when you book. Small Kasa's spot is right at the door. There's free street parking nearby too." },
        { q: "Is it wheelchair accessible?", a: "Small Kasa is wheelchair accessible. Big Kasa and Private Studio are not." },
        {
          q: "What are the check-in and check-out times?",
          a: "Check-in is from 16:00 at Big Kasa and Small Kasa. Private Studio opens at 15:00. Check-out is by 11:00 at all three.",
        },
        {
          q: "Can I bring my dog?",
          a: "Yes. Pets are welcome in all three apartments.",
          link: { lead: "More about", label: "staying in Herzliya with a pet", arrow: "→", page: "pets" },
        },
        {
          q: "Is there a shelter?",
          a: "Yes. Big Kasa has a shelter nearby. Small Kasa has a shared shelter a few steps from the door. Private Studio is also the building's shared shelter. Neighbours may come in during a siren.",
        },
        { q: "How far is Herzliya from Tel Aviv?",a: "About 13 km by car. Herzliya train station is a 21-minute walk with direct trains to Tel Aviv." },
        { q: "Is there a washing machine?", a: "All three apartments have one. Small Kasa also has a dryer." },
      ],
      heroAlt: "Good Living Herzliya Apartments, three places to stay in Herzliya",
    },
    he: {
      title: "דירות נופש בהרצליה | Good Living Herzliya",
      description:
        "לינה בהרצליה ללילה או לשבוע: יחידת אירוח עם שני חדרי שינה וגינה, סטודיו עם מרפסת וסטודיו פרטי. בעלי חיים מוזמנים, 2 דקות הליכה מבית הכנסת הרב קוק.",
      h1: "דירות נופש בהרצליה: שלושה מקומות לינה פרטיים",
      intro:
        "Good Living Herzliya Apartments: שלוש יחידות אירוח פרטיות ברחוב הרב קוק בהרצליה, ללילה אחד או לשהייה ארוכה יותר. אפשר לבחור יחידה עם שני חדרי שינה וגינה פרטית, סטודיו עם מרפסת שנגיש לכיסא גלגלים או סטודיו פרטי עם כניסה נפרדת. בכל אחת יש וויפיי ומקום לעד 3 אורחים. בעלי חיים מוזמנים בכל הדירות. חניה חינם ב-Big Kasa וב-Small Kasa בשריון מראש.",
      about:
        "מתאים לזוג, למשפחה של שלושה או לשהייה ארוכה בגלל עבודה. ההזמנה ישירות מול המארח ואפשר לכתוב לנו בוואטסאפ לפני ההגעה ובמהלך השהייה.",
      location:
        'הדירות נמצאות ברחוב הרב קוק 81 בהרצליה. בית הכנסת הרב קוק במרחק 2 דקות הליכה. תחנת הרכבת הרצליה במרחק 21 דקות הליכה (1.5 ק"מ) ויש ממנה רכבות ישירות לתל אביב. המרינה ואזור התעשייה הרצליה פיתוח במרחק של כ-4 ק"מ. הים במרחק של כ-10 דקות נסיעה. תל אביב כ-13 ק"מ דרומה ונתב"ג כ-35 ק"מ.',
      locationLink: {
        after: "בית הכנסת הרב קוק במרחק 2 דקות הליכה.",
        lead: "באים לשבת? כל הפרטים על",
        label: "לינה לשבת בהרצליה",
        arrow: "←",
        page: "shabbat",
      },
      faq: [
        { q: "כמה אורחים אפשר בכל דירה?", a: "עד 3 אורחים בכל אחת מהדירות." },
        { q: "יש חניה?", a: "כן. ל-Big Kasa ול-Small Kasa יש חניה חינם וצריך לשריין אותה בזמן ההזמנה. ב-Small Kasa החניה צמודה לדלת. יש גם חניה חינם ברחוב." },
        { q: "הדירות נגישות לכיסא גלגלים?", a: "Small Kasa נגישה לכיסא גלגלים. Big Kasa והסטודיו הפרטי לא מותאמים." },
        { q: "מתי הכניסה והיציאה?", a: "כניסה מ-16:00 ב-Big Kasa וב-Small Kasa. בסטודיו הפרטי הכניסה מ-15:00. יציאה עד 11:00 בכל הדירות." },
        {
          q: "אפשר להגיע עם כלב?",
          a: "כן. בעלי חיים מוזמנים בכל שלוש הדירות.",
          link: { lead: "כל הפרטים על", label: "לינה עם כלב בהרצליה", arrow: "←", page: "pets" },
        },
        {
          q: 'יש ממ"ד או מקלט?',
          a: "כן. ל-Big Kasa יש מקלט קרוב. ב-Small Kasa יש מקלט משותף במרחק כמה צעדים מהדלת. הסטודיו הפרטי משמש גם כמקלט המשותף של הבניין ולכן שכנים עשויים להיכנס בזמן אזעקה.",
        },
        { q: "כמה רחוק הרצליה מתל אביב?",a: 'כ-13 ק"מ ברכב. תחנת הרכבת הרצליה במרחק 21 דקות הליכה ויש ממנה רכבות ישירות לתל אביב.' },
        { q: "יש מכונת כביסה?", a: "בכל שלוש הדירות יש מכונת כביסה. ב-Small Kasa יש גם מייבש." },
      ],
      heroAlt: "Good Living Herzliya Apartments, שלושה מקומות לינה בהרצליה",
    },
  },

  units: {
    "big-kasa": {
      en: {
        title: "Big Kasa, Guest House with a Garden | Good Living Herzliya",
        h1: "Big Kasa, a guest house with a garden in Herzliya",
        description:
          "Two-bedroom guest house in Herzliya with a 24 m² private garden, a BBQ and free parking you reserve ahead. Pets welcome. Sleeps 3.",
        intro:
          "Big Kasa is a two-bedroom guest house with its own 24 m² garden. The garden has a lounge corner, a dining table and a BBQ. The main bedroom has a queen bed and the second bedroom a single bed. The living room has a Smart TV, a work desk and an open kitchen with a capsule coffee machine. Free parking when you reserve it. Pets welcome.",
        more:
          "Big Kasa fits a couple with a child, three friends or a guest with a dog. The 24 m² garden and the BBQ are for you only. There's a Shabbat hot plate and self check-in with no codes. HaRav Kook Synagogue is a 2-minute walk. Herzliya train station is 21 minutes on foot with direct trains to Tel Aviv. The beach is about 10 minutes by car.",
      },
      he: {
        title: "Big Kasa, יחידת אירוח עם גינה בהרצליה | Good Living Herzliya",
        h1: "Big Kasa, יחידת אירוח עם גינה בהרצליה",
        description:
          'יחידת אירוח עם שני חדרי שינה בהרצליה, גינה פרטית של 24 מ"ר עם מנגל וחניה חינם בשריון מראש. אפשר עם כלב. עד 3 אורחים.',
        intro:
          'Big Kasa היא יחידת אירוח עם שני חדרי שינה וגינה פרטית של 24 מ"ר. בגינה יש פינת ישיבה, שולחן אוכל ומנגל. בחדר השינה הראשי מיטת קווין ובחדר השני מיטת יחיד. בסלון טלוויזיה חכמה, שולחן עבודה ומטבח פתוח עם מכונת קפה. חניה חינם בשריון מראש. בעלי חיים מוזמנים.',
        more:
          "Big Kasa מתאימה לזוג עם ילד, לשלושה חברים או למי שמגיע עם כלב. הגינה של 24 מ\"ר והמנגל פרטיים לגמרי. יש פלטה לשבת וכניסה עצמית בלי קוד. בית הכנסת הרב קוק במרחק 2 דקות הליכה. תחנת הרכבת הרצליה במרחק 21 דקות הליכה ויש ממנה רכבות ישירות לתל אביב. הים במרחק של כ-10 דקות נסיעה.",
      },
    },
    "small-kasa": {
      en: {
        title: "Small Kasa, Wheelchair Accessible | Good Living Herzliya",
        h1: "Small Kasa, a wheelchair-accessible studio in Herzliya",
        description:
          "Wheelchair-accessible studio in Herzliya with a private terrace, free parking at the door, a washer and dryer. Pets welcome. Sleeps 3.",
        intro:
          "Small Kasa is a ground-floor studio with its own terrace and front door. It's wheelchair accessible. Your free parking spot is right outside. Reserve it when you book. Inside there's a queen bed, a Smart TV and a kitchenette with a hot plate, a microwave and a mini fridge. The bathroom has a washer and dryer. A sofa bed for a third guest is available on request. Pets welcome.",
        more:
          "Small Kasa is the only one of the three that's wheelchair accessible. It's on the ground floor with its own front door and the free parking spot is right outside it. It's step-free from the car to the shower. The bathroom has a washer and a dryer, useful on a longer stay. The beach is about 10 minutes by car and Tel Aviv is about 13 km south.",
      },
      he: {
        title: "Small Kasa, סטודיו נגיש לכיסא גלגלים | Good Living Herzliya",
        h1: "Small Kasa, סטודיו נגיש לכיסא גלגלים בהרצליה",
        description:
          "סטודיו נגיש לכיסא גלגלים בהרצליה עם מרפסת פרטית, חניה חינם ליד הדלת, מכונת כביסה ומייבש. אפשר עם כלב. עד 3 אורחים.",
        intro:
          "Small Kasa הוא סטודיו בקומת קרקע עם מרפסת ודלת כניסה משלו. הסטודיו נגיש לכיסא גלגלים. החניה החינמית ממש מול הדלת וצריך לשריין אותה בזמן ההזמנה. בפנים יש מיטת קווין, טלוויזיה חכמה ומטבחון עם כירה חשמלית, מיקרוגל ומקרר קטן. בחדר הרחצה יש מכונת כביסה ומייבש. ספה נפתחת לאורח שלישי לפי בקשה. בעלי חיים מוזמנים.",
        more:
          "Small Kasa היא היחידה הנגישה לכיסא גלגלים מבין השלוש. היא בקומת קרקע עם דלת כניסה משלה והחניה החינמית צמודה לדלת. מהרכב ועד המקלחת אין אף מדרגה. בחדר הרחצה יש מכונת כביסה ומייבש, נוח לשהייה ארוכה. הים במרחק של כ-10 דקות נסיעה ותל אביב כ-13 ק\"מ דרומה.",
      },
    },
    "private-studio": {
      en: {
        title: "Private Studio with Its Own Entrance | Good Living Herzliya",
        h1: "Private Studio in Herzliya, with its own entrance",
        description:
          "Private studio in Herzliya on the -1 floor with its own entrance. Free street parking nearby. Pets welcome. Sleeps 3.",
        intro:
          "Private Studio is on the -1 floor, with stairs down to its own entrance. Street noise stays outside. The double bed sits in its own nook and the sofa opens into a bed for a third guest. The kitchen has a full-size fridge, a microwave and a kettle. Separate bathroom with a shower. There's a washing machine too. Free street parking nearby. Pets welcome. Good for a longer stay.",
        more:
          "Private Studio suits one or two guests who want their own entrance. The workspace, the full-size fridge and the washing machine make a week or more easy. Parking is free on the street nearby. HaRav Kook Synagogue is a 2-minute walk and Herzliya train station is 21 minutes on foot. The stairs down mean it isn't wheelchair accessible.",
      },
      he: {
        title: "סטודיו פרטי עם כניסה נפרדת בהרצליה | Good Living Herzliya",
        h1: "סטודיו פרטי עם כניסה נפרדת בהרצליה",
        description:
          "סטודיו פרטי בהרצליה בקומה מינוס 1, עם כניסה נפרדת. חניה חינם ברחוב ואפשר עם כלב. עד 3 אורחים.",
        intro:
          "הסטודיו הפרטי נמצא בקומה מינוס 1, עם מדרגות שיורדות לכניסה פרטית. רעש הרחוב נשאר בחוץ. המיטה הזוגית בגומחה נפרדת והספה נפתחת למיטה לאורח שלישי. במטבח יש מקרר גדול, מיקרוגל וקומקום. חדר רחצה נפרד עם מקלחת. יש גם מכונת כביסה. חניה חינם ברחוב. בעלי חיים מוזמנים. מתאים לשהייה ארוכה.",
        more:
          "הסטודיו הפרטי מתאים לאחד או לשניים שרוצים כניסה משלהם. יש בו פינת עבודה, מקרר גדול ומכונת כביסה, כך שגם שבוע או יותר עובר בנוחות. חניה חינם ברחוב בסביבה. בית הכנסת הרב קוק במרחק 2 דקות הליכה ותחנת הרכבת הרצליה במרחק 21 דקות הליכה. יורדים אליו במדרגות ולכן הוא לא מותאם לכיסא גלגלים.",
      },
    },
  },

  // Verbatim from agent-team/agents/debby/content/good-living/2026-12-08-shabbat-page.md,
  // approved by Rami 2026-12-08. No events, and no kosher, timer or elevator claims.
  guides: {
    shabbat: {
      en: {
        title: "Shabbat Stay in Herzliya near HaRav Kook Synagogue",
        description:
          "Three private places to stay on HaRav Kook Street in Herzliya, a 2-minute walk to the synagogue. Self check-in with no codes. Free parking you reserve ahead.",
        h1: "Shabbat stay in Herzliya, a 2-minute walk to HaRav Kook Synagogue",
        intro:
          "Need somewhere to stay for Shabbat in Herzliya? Good Living Herzliya Apartments are three private places to stay on HaRav Kook Street, a 2-minute walk from HaRav Kook Synagogue. Self check-in has no codes. You can walk to shul and back on Shabbat.",
        features: {
          heading: "Ready for Shabbat",
          items: [
            "Self check-in with no codes, fine for Shabbat.",
            "A Shabbat hot plate in Big Kasa. Need one in Small Kasa or Private Studio? Ask us before you arrive.",
            "Early check-in on Friday or late check-out after Shabbat ends: ask us. Extra fee, subject to availability.",
            "Free parking at Big Kasa and Small Kasa when you reserve it. Free street parking nearby too.",
            "Up to 3 guests in each. Pets welcome.",
          ],
        },
        units: {
          heading: "Three places",
          items: [
            { page: "big-kasa", name: "Big Kasa", text: "two bedrooms and a 24 m² private garden." },
            { page: "small-kasa", name: "Small Kasa", text: "a studio with a terrace, wheelchair accessible, parking at the door." },
            { page: "private-studio", name: "Private Studio", text: "its own entrance and a full kitchen, on the -1 floor." },
          ],
        },
        nearby: {
          heading: "Nearby",
          items: [
            "HaRav Kook Synagogue: a 2-minute walk.",
            "A free Shabbat bus stops very close by. It goes to Tel Aviv, Herzliya beach and Herzliya center.",
          ],
        },
        note: { heading: "Good to know", text: "The apartments are for staying only. No events or parties." },
        faq: {
          heading: "FAQ",
          items: [
            { q: "Can I go out and come back on Shabbat?", a: "Yes. There's no code to enter. Walk to shul and back without pressing anything." },
            { q: "Is there a hot plate?", a: "Big Kasa has a Shabbat hot plate. Need one in another unit? Ask us before you arrive." },
            {
              q: "Can I stay until Shabbat ends?",
              a: "You can ask for a late check-out after Shabbat or an early check-in on Friday. It's an extra fee and depends on availability. Ask us ahead.",
            },
            { q: "How many guests?", a: "Up to 3 in each." },
          ],
        },
        button: "Check dates and book",
      },
      he: {
        title: "לינה לשבת בהרצליה ליד בית הכנסת הרב קוק | Good Living",
        description:
          "שלוש יחידות אירוח ברחוב הרב קוק בהרצליה, 2 דקות הליכה מבית הכנסת. כניסה עצמית בלי קוד, פלטה ב-Big Kasa וחניה חינם בשריון מראש.",
        h1: "לינה לשבת בהרצליה, 2 דקות הליכה מבית הכנסת הרב קוק",
        intro:
          "צריך מקום לשבת בהרצליה? Good Living Herzliya Apartments הן שלוש יחידות אירוח פרטיות ברחוב הרב קוק, 2 דקות הליכה מבית הכנסת הרב קוק. הכניסה עצמית ובלי קוד, אז אפשר לצאת לתפילה ולחזור גם בשבת.",
        features: {
          heading: "מה יש לשבת",
          items: [
            "כניסה עצמית בלי קוד, שמתאימה לשבת.",
            "פלטה לשבת ב-Big Kasa. צריך פלטה ב-Small Kasa או בסטודיו הפרטי? אפשר לשאול אותנו מראש.",
            "כניסה מוקדמת ביום שישי או יציאה מאוחרת במוצאי שבת: אפשר לבקש, בתוספת תשלום ולפי זמינות.",
            "חניה חינם ב-Big Kasa וב-Small Kasa בשריון מראש. יש גם חניה חינם ברחוב.",
            "עד 3 אורחים בכל יחידה. בעלי חיים מוזמנים.",
          ],
        },
        units: {
          heading: "שלוש יחידות",
          items: [
            { page: "big-kasa", name: "Big Kasa", text: 'שני חדרי שינה וגינה פרטית של 24 מ"ר.' },
            { page: "small-kasa", name: "Small Kasa", text: "סטודיו עם מרפסת, נגיש לכיסא גלגלים, חניה ליד הדלת." },
            { page: "private-studio", name: "הסטודיו הפרטי", text: "כניסה נפרדת ומטבח מלא, בקומה מינוס 1." },
          ],
        },
        nearby: {
          heading: "בסביבה",
          items: [
            "בית הכנסת הרב קוק: 2 דקות הליכה.",
            "אוטובוס חינם בשבת עוצר ממש קרוב ומגיע לתל אביב, לחוף הרצליה ולמרכז הרצליה.",
          ],
        },
        note: { heading: "חשוב לדעת", text: "היחידות מיועדות ללינה בלבד. אין אירועים ומסיבות." },
        faq: {
          heading: "שאלות",
          items: [
            { q: "אפשר לצאת ולחזור בשבת?", a: "כן. הכניסה בלי קוד, אז אפשר לצאת לתפילה ולחזור בלי להקיש כלום." },
            { q: "יש פלטה?", a: "ב-Big Kasa יש פלטה לשבת. צריך פלטה ביחידה אחרת? אפשר לשאול אותנו מראש." },
            {
              q: "אפשר להישאר עד אחרי צאת השבת?",
              a: "אפשר לבקש יציאה מאוחרת במוצאי שבת או כניסה מוקדמת ביום שישי. זה בתוספת תשלום ולפי זמינות, אז כדאי לשאול מראש.",
            },
            { q: "כמה אורחים אפשר?", a: "עד 3 אורחים בכל יחידה." },
          ],
        },
        button: "לבדוק תאריכים ולהזמין",
      },
    },
    // Verbatim from agent-team/agents/debby/content/good-living/2026-12-08-pets-page.md,
    // approved by Rami 2026-12-08. No size limits, prices or extra pet rules.
    pets: {
      en: {
        title: "Pet-Friendly Apartments in Herzliya | Good Living",
        description:
          "Three places to stay in Herzliya that welcome your dog or cat. Big Kasa has a fenced private garden. Dog parks nearby. One pet per stay.",
        h1: "Pet-friendly places to stay in Herzliya",
        intro:
          "Bringing your dog or cat? Good Living Herzliya Apartments are three private places to stay on HaRav Kook Street in Herzliya. Pets are welcome in all three. Big Kasa has a fenced garden. There are dog parks and parks for walks nearby.",
        image: { ...PETS_IMAGE, alt: "Big Kasa's fenced private garden in Herzliya, seen from above" },
        features: {
          heading: "Bringing a pet",
          icon: "pets",
          items: [
            "One pet per stay, a dog or a cat.",
            "Any pet fee depends on the pet. Tell us about yours when you book.",
            "Your pet can stay in the apartment when you go out.",
            "Big Kasa's 24 m² garden is fenced. Your dog can be off the leash there.",
          ],
        },
        units: {
          heading: "Three places",
          items: [
            { page: "big-kasa", name: "Big Kasa", text: "two bedrooms and a fenced 24 m² private garden." },
            { page: "small-kasa", name: "Small Kasa", text: "a ground-floor studio with its own terrace and front door." },
            { page: "private-studio", name: "Private Studio", text: "its own entrance and a full kitchen, on the -1 floor." },
          ],
        },
        nearby: {
          heading: "Nearby",
          items: [
            "Lots of dog parks and parks for walks, including one across from the Yellow gas station and one near Seven Stars Mall.",
          ],
        },
        faq: {
          heading: "FAQ",
          items: [
            { q: "Can I bring a cat?", a: "Yes. Dogs and cats are both welcome. One pet per stay." },
            { q: "Is there a pet fee?", a: "It depends on the pet. Tell us about yours when you book and we'll confirm." },
            { q: "Can my dog stay alone in the apartment?", a: "Yes. Your pet can stay in when you go out." },
            {
              q: "Where can I walk my dog?",
              a: "There are dog parks and parks for walks nearby, including one across from the Yellow gas station and one near Seven Stars Mall.",
            },
            { q: "How many pets can I bring?", a: "One per stay." },
          ],
        },
        button: "Check dates and book",
      },
      he: {
        title: "לינה עם כלב בהרצליה: דירות שמקבלות בעלי חיים | Good Living",
        description:
          "שלוש יחידות אירוח בהרצליה שמקבלות כלבים וחתולים. ב-Big Kasa יש גינה פרטית מגודרת. גינות כלבים בסביבה. חיית מחמד אחת לשהייה.",
        h1: "לינה עם כלב בהרצליה: שלושה מקומות לינה שמקבלים בעלי חיים",
        intro:
          "באים עם כלב או חתול? Good Living Herzliya Apartments הן שלוש יחידות אירוח פרטיות ברחוב הרב קוק בהרצליה. בעלי חיים מוזמנים בכל שלוש היחידות. ב-Big Kasa יש גינה מגודרת. בסביבה יש גינות כלבים ופארקים להליכה.",
        image: { ...PETS_IMAGE, alt: "הגינה הפרטית המגודרת של Big Kasa בהרצליה, מלמעלה" },
        features: {
          heading: "מה חשוב לדעת",
          icon: "pets",
          items: [
            "חיית מחמד אחת לשהייה, כלב או חתול.",
            "אם יש תוספת תשלום, היא תלויה בחיה. אפשר לספר לנו עליה בזמן ההזמנה.",
            "אפשר להשאיר את חיית המחמד ביחידה כשיוצאים.",
            'הגינה של Big Kasa, 24 מ"ר, מגודרת. הכלב יכול להסתובב בה בלי רצועה.',
          ],
        },
        units: {
          heading: "שלוש יחידות",
          items: [
            { page: "big-kasa", name: "Big Kasa", text: 'שני חדרי שינה וגינה פרטית מגודרת של 24 מ"ר.' },
            { page: "small-kasa", name: "Small Kasa", text: "סטודיו בקומת הקרקע עם מרפסת וכניסה משלו." },
            { page: "private-studio", name: "הסטודיו הפרטי", text: "כניסה נפרדת ומטבח מלא, בקומה מינוס 1." },
          ],
        },
        nearby: {
          heading: "בסביבה",
          items: ["הרבה גינות כלבים ופארקים להליכה, בין היתר מול תחנת הדלק Yellow וליד קניון שבעת הכוכבים."],
        },
        faq: {
          heading: "שאלות",
          items: [
            { q: "אפשר להגיע עם חתול?", a: "כן. גם כלבים וגם חתולים מוזמנים. חיית מחמד אחת לשהייה." },
            { q: "יש תוספת תשלום על חיית מחמד?", a: "זה תלוי בחיה. אפשר לספר לנו עליה בזמן ההזמנה ונאשר." },
            { q: "אפשר להשאיר את הכלב לבד ביחידה?", a: "כן. אפשר להשאיר את חיית המחמד ביחידה כשיוצאים." },
            { q: "איפה אפשר לטייל עם הכלב?", a: "יש בסביבה גינות כלבים ופארקים להליכה, למשל מול תחנת הדלק Yellow וליד קניון שבעת הכוכבים." },
            { q: "כמה חיות מחמד אפשר?", a: "אחת לשהייה." },
          ],
        },
        button: "לבדוק תאריכים ולהזמין",
      },
    },
  },

  alts: {
    // Big Kasa
    "afe526d7-1": {
      en: "Big Kasa living room in Herzliya with a wood ceiling, open kitchen, sofa and work desk",
      he: "סלון עם תקרת עץ, מטבח פתוח, ספה ושולחן עבודה ב-Big Kasa בהרצליה",
    },
    "afe526d7-2": { en: "Private garden with wooden benches and stairs up to the front door", he: "גינה פרטית עם ספסלי עץ ומדרגות לדלת הכניסה" },
    "afe526d7-3": { en: "Paved courtyard in front of the building", he: "חצר מרוצפת מול הבניין" },
    "afe526d7-4": { en: "Living room with sofa, armchair, coffee table and desk", he: "סלון עם ספה, כורסה, שולחן קפה ושולחן עבודה" },
    "afe526d7-5": { en: "Open kitchen with a full-size fridge, microwave and Smart TV", he: "מטבח פתוח עם מקרר גדול, מיקרוגל וטלוויזיה חכמה" },
    "afe526d7-6": { en: "Courtyard and parking outside the building", he: "החצר והחניה מחוץ לבניין" },
    "afe526d7-7": { en: "Garden path with artificial grass along the house", he: "שביל עם דשא סינתטי לאורך הבית" },
    "afe526d7-8": { en: "Entrance passage to the private garden", he: "מעבר הכניסה לגינה הפרטית" },
    "afe526d7-9": { en: "Private garden with lounge seating and stairs to the apartment", he: "גינה פרטית עם פינת ישיבה ומדרגות לדירה" },
    "afe526d7-10": { en: "Outdoor dining table next to the BBQ", he: "שולחן אוכל בגינה ליד המנגל" },
    "afe526d7-11": { en: "Living room with Smart TV, sofa and work desk", he: "סלון עם טלוויזיה חכמה, ספה ושולחן עבודה" },
    "afe526d7-12": { en: "Open-plan living room and kitchen under a wood ceiling", he: "סלון ומטבח פתוחים עם תקרת עץ" },
    "afe526d7-13": { en: "Main bedroom with a queen bed and large mirror", he: "חדר השינה הראשי עם מיטת קווין ומראה גדולה" },
    "afe526d7-14": { en: "Queen bed with fresh towels in the main bedroom", he: "מיטת קווין עם מגבות נקיות בחדר השינה הראשי" },
    "afe526d7-15": { en: "Main bedroom with bedside table and air conditioning", he: "חדר השינה הראשי עם שידה ומזגן" },
    "afe526d7-19": { en: "Bathroom with washing machine, sink and toilet", he: "חדר רחצה עם מכונת כביסה, כיור ושירותים" },
    "afe526d7-20": { en: "Bathroom with a glass shower and round mirror", he: "חדר רחצה עם מקלחון זכוכית ומראה עגולה" },
    "afe526d7-21": { en: "Shower, vanity and washing machine", he: "מקלחת, ארון כיור ומכונת כביסה" },
    // Listed under Big Kasa on the live page, but it is the Private Studio.
    "1791580157783-0": {
      en: "Private Studio living area with a yellow sofa bed and table for two",
      he: "פינת המגורים בסטודיו הפרטי עם ספה צהובה ושולחן לשניים",
    },
    "1791580276444-0": { en: "Second bedroom with a single bed", he: "חדר שינה שני עם מיטת יחיד" },
    "1791580276444-1": { en: "Single bed and bedside table in the second bedroom", he: "מיטת יחיד ושידה בחדר השינה השני" },
    "1791580276444-2": { en: "Wardrobe and single bed in the second bedroom", he: "ארון ומיטת יחיד בחדר השינה השני" },
    "1791580276444-3": { en: "Clothes rail and wardrobe in the second bedroom", he: "מתלה בגדים וארון בחדר השינה השני" },
    "1791580276444-4": { en: "Private garden from above with a dining table and lounge chairs", he: "הגינה הפרטית מלמעלה עם שולחן אוכל וכיסאות נוח" },
    "1791580276444-5": { en: "Garden seating at the foot of the stairs", he: "פינת ישיבה בגינה למרגלות המדרגות" },

    // Small Kasa
    "d1dd2970-1": {
      en: "Small Kasa studio in Herzliya with a queen bed, wardrobe and air conditioning",
      he: "סטודיו Small Kasa בהרצליה עם מיטת קווין, ארון ומזגן",
    },
    "d1dd2970-2": { en: "Queen bed by the window", he: "מיטת קווין ליד החלון" },
    "d1dd2970-3": { en: "Private terrace with a bench and the front door", he: "מרפסת פרטית עם ספסל ודלת הכניסה" },
    "d1dd2970-4": { en: "Terrace with a small table and two chairs", he: "מרפסת עם שולחן קטן ושני כיסאות" },
    "d1dd2970-5": { en: "Terrace and the free parking spot in front of the studio", he: "המרפסת והחניה החינמית מול הסטודיו" },
    // Replaces d1dd2970-5 (car plate visible); see scripts/good-living-data-2026-10-10.mjs.
    "small-kasa-22-parking": { en: "Terrace and the free parking spot in front of the studio", he: "המרפסת והחניה החינמית מול הסטודיו" },
    "d1dd2970-6": { en: "Sofa bed and Smart TV", he: "ספה נפתחת וטלוויזיה חכמה" },
    "d1dd2970-7": { en: "Bathroom with a glass shower, washer and dryer", he: "חדר רחצה עם מקלחון זכוכית, מכונת כביסה ומייבש" },
    "d1dd2970-8": { en: "Kitchenette next to the bed", he: "מטבחון ליד המיטה" },
    "d1dd2970-9": { en: "Bathroom with sink, toilet and stacked washer and dryer", he: "חדר רחצה עם כיור, שירותים ומכונת כביסה ומייבש" },
    "d1dd2970-10": { en: "Bed by the window with air conditioning", he: "מיטה ליד החלון עם מזגן" },
    "d1dd2970-11": { en: "Kitchenette with sink, hot plate, kettle and toaster", he: "מטבחון עם כיור, כירה חשמלית, קומקום וטוסטר" },
    "d1dd2970-12": { en: "Cupboard with plates, glasses and coffee", he: "ארון עם צלחות, כוסות וקפה" },
    "d1dd2970-13": { en: "Microwave and mini fridge in a cabinet by the bed", he: "מיקרוגל ומקרר קטן בארון ליד המיטה" },

    // Private Studio
    "1791580157783-1": {
      en: "Private Studio in Herzliya with a yellow sofa, table for two and a double bed in its own nook",
      he: "הסטודיו הפרטי בהרצליה עם ספה צהובה, שולחן לשניים ומיטה זוגית בגומחה",
    },
    "1791580157784-2": { en: "Double bed in its own nook", he: "מיטה זוגית בגומחה נפרדת" },
    "1791580157784-3": { en: "Living area with sofa, reading lamp, table and TV", he: "פינת ישיבה עם ספה, מנורת קריאה, שולחן וטלוויזיה" },
    "1791580157784-4": { en: "Table for two and TV next to the bed nook", he: "שולחן לשניים וטלוויזיה ליד גומחת המיטה" },
    "1791580157784-5": { en: "Sofa, table for two and TV", he: "ספה, שולחן לשניים וטלוויזיה" },
    "1791580157784-7": { en: "Kitchen with a breakfast bar, kettle and microwave", he: "מטבח עם בר אוכל, קומקום ומיקרוגל" },
    "1791580157784-8": { en: "Kitchen with a full-size fridge and breakfast bar", he: "מטבח עם מקרר גדול ובר אוכל" },
    "32fb63be-8": { en: "Stairs down to the studio's private entrance", he: "מדרגות שיורדות לכניסה הפרטית של הסטודיו" },
    "32fb63be-6": { en: "Bathroom with sink and washing machine", he: "חדר רחצה עם כיור ומכונת כביסה" },
    "32fb63be-5": { en: "Shower and toilet", he: "מקלחת ושירותים" },
    "32fb63be-3": { en: "Washing machine and shower", he: "מכונת כביסה ומקלחת" },
    "32fb63be-2": { en: "Kitchen with fridge, counter and folding chairs", he: "מטבח עם מקרר, משטח עבודה וכיסאות מתקפלים" },
    "1791580157784-6": { en: "Sofa opened into a bed for a third guest", he: "הספה פתוחה למיטה לאורח שלישי" },
  },

  // Layout Rami approved on the 2026-11-28 mockup. The highlight labels restate
  // facts already in the approved copy above (FAQ, intro); Debby to review wording.
  showcase: {
    shortName: "Good Living",
    logo: {
      mark: "/brands/good-living-herzeliya/logo-mark.png",
      full: "/brands/good-living-herzeliya/logo.png",
    },
    // Big Kasa living room, Big Kasa garden dining, Small Kasa bed, Small Kasa
    // terrace, Private Studio living area.
    mosaic: ["afe526d7-1", "afe526d7-10", "d1dd2970-1", "d1dd2970-3", "1791580157784-3"],
    highlights: [
      { icon: "parking", label: { en: "Free parking", he: "חניה חינם" } },
      { icon: "wifi", label: { en: "Wi-Fi", he: "וויפיי" } },
      { icon: "pets", label: { en: "Pets welcome", he: "בעלי חיים מוזמנים" } },
      { icon: "washer", label: { en: "Washing machine", he: "מכונת כביסה" } },
      { icon: "clock", label: { en: "Check-in from 15:00/16:00", he: "כניסה מ-15:00/16:00" } },
      { icon: "key", label: { en: "Book direct with the host", he: "הזמנה ישירה מול המארח" } },
    ],
  },
};
