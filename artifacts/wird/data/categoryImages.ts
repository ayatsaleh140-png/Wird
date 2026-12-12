import { SunnahCategory, SunnahItem } from '@/data/sunnahs';

const IMG_MORNING = require('@/assets/images/cat-morning.png');
const IMG_DHIKR = require('@/assets/images/cat-dhikr.png');
const IMG_FOOD = require('@/assets/images/cat-food.png');
const IMG_CHARACTER = require('@/assets/images/cat-character.png');
const IMG_EVENING = require('@/assets/images/cat-evening.png');
const IMG_FAJR = require('@/assets/images/sunnah-fajr.png');
const IMG_ISTIGHFAR = require('@/assets/images/sunnah-istighfar.png');
const IMG_WATER = require('@/assets/images/sunnah-water.png');
const IMG_SALAM = require('@/assets/images/sunnah-salam.png');
const IMG_CHARITY = require('@/assets/images/sunnah-charity.png');
const IMG_SLEEP = require('@/assets/images/sunnah-sleep.png');
const IMG_SALAWAT = require('@/assets/images/sunnah-salawat.png');

export const CATEGORY_IMAGES: Record<SunnahCategory, number> = {
  'Morning & Waking': IMG_MORNING,
  'Dhikr & Prayer': IMG_DHIKR,
  'Food & Drink': IMG_FOOD,
  'Character & Speech': IMG_CHARACTER,
  'Evening & Sleep': IMG_EVENING,
};

const SUNNAH_IMAGE_MAP: Record<string, number> = {
  'sunnah-sayyid-istighfar': IMG_ISTIGHFAR,
  'sunnah-siwak': IMG_MORNING,
  'sunnah-fajr-two-rakahs': IMG_FAJR,
  'sunnah-duha-prayer': IMG_FAJR,
  'sunnah-istighfar-daily': IMG_ISTIGHFAR,
  'sunnah-drinking-three-breaths': IMG_WATER,
  'sunnah-removing-harm': IMG_CHARACTER,
  'sunnah-visiting-sick': IMG_SALAM,
  'sunnah-subhanallah-100': IMG_DHIKR,
  'sunnah-tasbih-after-prayer': IMG_DHIKR,
  'sunnah-two-beloved-words': IMG_SALAWAT,
  'sunnah-salawat': IMG_SALAWAT,
  'sunnah-ayat-al-kursi-sleep': IMG_EVENING,
  'sunnah-speak-good': IMG_CHARACTER,
  'sunnah-bismillah-eating': IMG_FOOD,
  'sunnah-spreading-salam': IMG_SALAM,
  'sunnah-waking-dua': IMG_MORNING,
  'sunnah-praising-after-food': IMG_FOOD,
  'sunnah-tasbih-fatimah': IMG_DHIKR,
  'sunnah-three-quls-sleep': IMG_EVENING,
  'sunnah-dusting-bed-right-side': IMG_SLEEP,
  'sunnah-good-word-charity': IMG_CHARITY,
  'sunnah-washing-hands-waking': IMG_WATER,
  'sunnah-morning-dhikr-tahlil': IMG_DHIKR,
  'sunnah-starting-right': IMG_MORNING,
  'sunnah-entering-home-dhikr': IMG_SALAM,
  'sunnah-twelve-rawatib': IMG_FAJR,
  'sunnah-answering-adhan': IMG_SALAWAT,
  'sunnah-two-rakahs-wudu': IMG_WATER,
  'sunnah-la-hawla': IMG_ISTIGHFAR,
  'sunnah-never-criticize-food': IMG_FOOD,
  'sunnah-eating-dates-odd': IMG_FOOD,
  'sunnah-honoring-barakah-food': IMG_FOOD,
  'sunnah-sharing-food': IMG_CHARITY,
  'sunnah-cheerful-face': IMG_SALAM,
  'sunnah-restraining-anger': IMG_CHARACTER,
  'sunnah-honoring-neighbor-guest': IMG_CHARITY,
  'sunnah-witr-before-sleep': IMG_EVENING,
  'sunnah-last-two-baqarah': IMG_EVENING,
  'sunnah-wudu-before-sleep': IMG_SLEEP,
};

export function getSunnahImage(
  item: Pick<SunnahItem, 'id' | 'category'>,
): number {
  return SUNNAH_IMAGE_MAP[item.id] ?? CATEGORY_IMAGES[item.category];
}
