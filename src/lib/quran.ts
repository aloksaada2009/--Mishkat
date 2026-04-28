/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Ayah {
  text: string;
  number: number;
  surah: string;
  surahArabic: string;
  numberInSurah: number;
  translation?: string;
}

// Curated list of impactful verses (Surah:Ayah)
const curatedAyahs = [
  "2:186", // When My servants ask you about Me...
  "2:286", // Allah does not burden a soul...
  "3:139", // So do not weaken and do not grieve...
  "8:33",  // And Allah would not punish them while they seek forgiveness
  "13:28", // Unquestionably, by the remembrance of Allah hearts are assured.
  "14:7",  // If you are grateful, I will surely increase you
  "20:46", // Fear not. Indeed, I am with you both; I hear and I see.
  "39:53", // Do not despair of the mercy of Allah.
  "40:60", // Call upon Me; I will respond to you.
  "50:16", // And We are closer to him than [his] jugular vein.
  "65:3",  // And He will provide for him from where he does not expect.
  "94:5",  // For indeed, with hardship [will be] ease.
  "94:6",  // Indeed, with hardship [will be] ease.
  "2:153", // O you who have believed, seek help through patience and prayer.
  "2:155", // And We will surely test you... but give good tidings to the patient
  "3:159", // And when you have decided, then rely upon Allah.
  "4:110", // And whoever does a wrong or wrongs himself but then seeks forgiveness...
  "7:156", // My mercy encompasses all things.
  "17:82", // And We send down of the Qur'an that which is healing and mercy
  "25:70", // Except for those who repent, believe and do righteous work...
  "29:69", // And those who strive for Us - We will surely guide them to Our ways.
  "42:30", // And whatever strikes you of disaster - it is for what your hands have earned; but He pardons much.
  "57:4",  // And He is with you wherever you are.
  "31:22", // And whoever submits his face to Allah while he is a doer of good...
  "67:13"  // And conceal your speech or publicize it; indeed, He is Knowing of that within the breasts.
];

export async function getRandomAyah(translationLang = 'en.sahih', isCurated = true): Promise<Ayah> {
  let identifier: string | number;
  
  if (isCurated) {
    identifier = curatedAyahs[Math.floor(Math.random() * curatedAyahs.length)];
  } else {
    identifier = Math.floor(Math.random() * 6236) + 1;
  }
  
  const [arabicRes, transRes] = await Promise.all([
    fetch(`https://api.alquran.cloud/v1/ayah/${identifier}/quran-uthmani`),
    fetch(`https://api.alquran.cloud/v1/ayah/${identifier}/${translationLang}`)
  ]);

  const arabicData = await arabicRes.json();
  const transData = await transRes.json();

  if (arabicData.code !== 200 || transData.code !== 200) {
    throw new Error('Failed to fetch Ayah');
  }

  return {
    text: arabicData.data.text,
    number: arabicData.data.number,
    surah: transData.data.surah.englishName,
    surahArabic: arabicData.data.surah.name,
    numberInSurah: arabicData.data.numberInSurah,
    translation: transData.data.text
  };
}
