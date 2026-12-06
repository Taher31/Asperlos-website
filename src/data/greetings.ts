import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n';
import branch from '../assets/greetings/yalda-pomegranate-branch.webp';
import fruit from '../assets/greetings/yalda-open-pomegranate.webp';
import wax from '../assets/greetings/ruby-wax-seal.webp';
import sun from '../assets/persian-art/persian-shamsa.webp';

interface Letter {
  previewTitle: string;
  previewDescription?: string;
  title: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature?: string;
}

export interface Greeting {
  slug: string;
  theme: string;
  music: string;
  preview: string;
  colors: { paper: string; navy: string; accent: string; gold: string };
  art: { upper: ImageMetadata; lower: ImageMetadata; seal: ImageMetadata; sun: ImageMetadata };
  letters: Partial<Record<Lang, Letter>>;
  unbranded?: boolean;
}

// Each entry generates a separate, shareable page per language.
const yalda: Greeting = {
  slug: 'yalda',
  theme: 'yalda',
  music: '/audio/yalda-bikalam.mp3',
  preview: '/greetings/yalda-envelope.jpg',
  colors: { paper: '#f6f0e3', navy: '#08275a', accent: '#961e36', gold: '#b18a40' },
  art: { upper: branch, lower: fruit, seal: wax, sun },
  letters: {
    fa: {
      previewTitle: 'یک نامهٔ یلدایی از اسپرلوس برای شما',
      title: 'یلدایتان روشن و دلتان گرم',
      salutation: 'همراه گرامی،',
      paragraphs: [
        'دلگرمیِ ما در اسپرلوس، اعتمادی است که در طول سال به ما داشته‌اید.',
        'آرزو می‌کنیم بلندترین شب سال را کنار عزیزانتان با خنده و گفت‌وگو به صبح برسانید و روزهای پیش رو برایتان روشن و پربار باشد.',
      ],
      closing: 'با مهر و سپاس',
      signature: 'تیم اسپرلوس',
    },
    en: {
      previewTitle: 'A Yalda letter from Asperlos for you',
      title: 'Warm wishes for a radiant Yalda',
      salutation: 'Dear friend,',
      paragraphs: [
        'At Asperlos, the trust you’ve placed in us throughout the year means a great deal to us.',
        'May laughter and conversation with those you love carry you through the longest night of the year. May the days ahead be bright and fruitful.',
      ],
      closing: 'With warmth and gratitude,',
      signature: 'The Asperlos team',
    },
    ru: {
      previewTitle: 'Письмо для вас от «Асперлос» к ночи Ялда',
      title: 'Света и тепла в ночь Ялда',
      salutation: 'Дорогие друзья!',
      paragraphs: [
        'Для нас в «Асперлос» очень ценно доверие, которое вы оказывали нам весь год.',
        'Желаем вам провести самую долгую ночь в году в кругу близких, за смехом и душевными разговорами до рассвета. Пусть грядущие дни будут светлыми и плодотворными.',
      ],
      closing: 'С теплом и благодарностью,',
      signature: 'Команда «Асперлос»',
    },
  },
};

export const greetings: Greeting[] = [yalda, {
  ...yalda,
  slug: 'special',
  preview: '/greetings/special-envelope.jpg',
  unbranded: true,
  letters: {
    fa: {
      previewTitle: 'تبریک ویژه',
      previewDescription: 'کارت تبریک شب یلدا',
      title: 'تبریک ویژه',
      salutation: 'با سلام و احترام',
      paragraphs: [
        'خانم شاهمرادی گرامی، شب یلدا را به شما تبریک عرض می‌کنم.',
        'برای شما و خانوادهٔ محترمتان، شبی سرشار از آرامش و شادی آرزو دارم.',
      ],
      closing: 'با احترام',
    },
  },
}];

export const controls = {
  fa: { open: 'برای باز کردن نامه، مهر را لمس کنید', play: 'پخش موسیقی', pause: 'توقف موسیقی', retry: 'تلاش دوباره برای پخش', alt: 'پاکت نامه با مهر اسپرلوس' },
  en: { open: 'Touch the seal to open your letter', play: 'Play music', pause: 'Pause music', retry: 'Try playing again', alt: 'An envelope sealed by Asperlos' },
  ru: { open: 'Коснитесь печати, чтобы открыть письмо', play: 'Включить музыку', pause: 'Приостановить музыку', retry: 'Попробовать ещё раз', alt: 'Конверт с печатью «Асперлос»' },
};
