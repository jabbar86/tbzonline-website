/**
 * Style guides: short, useful articles that answer what shoppers search
 * for (fabrics, embroidery, festive styling) and lead to the pieces in the
 * shop. Kept in code: they change rarely and need no admin screen.
 */

export type GuideLink = { label: string; href: string };

export type GuideSection = {
  heading: string;
  paragraphs: string[];
  /** "Shop the look" links shown under the section. */
  links?: GuideLink[];
};

export type Guide = {
  slug: string;
  title: string;
  /** Search snippet and card text; about 150 characters. */
  description: string;
  /** ISO date first published. */
  published: string;
  intro: string;
  sections: GuideSection[];
};

export const GUIDES: Guide[] = [
  {
    slug: 'what-is-chikankari-embroidery-and-care',
    title:
      'What is Chikankari? A guide to the embroidery and how to care for it',
    description:
      'Chikankari is the hand embroidery of Lucknow. Learn how to recognise it, how it is worn in Pakistani-style suits, and how to wash and store it.',
    published: '2026-11-01',
    intro:
      'Chikankari is one of the most loved embroideries in Indian and Pakistani-style fashion. Here is what it is, how to spot good work, and how to keep a chikankari outfit looking new for years.',
    sections: [
      {
        heading: 'Where chikankari comes from',
        paragraphs: [
          'Chikankari is a traditional hand embroidery associated with Lucknow. It began as fine white thread work on light, airy fabrics, and is known for its delicate floral and leafy motifs.',
          'Today chikankari is worked in many colours and on many fabrics, from breathable cotton to rich cotton-silk blends, and it is a favourite for festive suits, kurtas and dupattas.',
        ],
      },
      {
        heading: 'How to recognise chikankari work',
        paragraphs: [
          'Look for small, even stitches that build up flowers, vines and paisleys. Shadow work, where the thread shows softly through a sheer fabric, is a classic chikankari effect, as are tiny knotted stitches that form raised dots.',
          'Modern chikankari outfits often pair the embroidery with cut-work (small shapes cut out and finished around the edges) and lace borders, which adds texture and makes the piece feel more dressy.',
        ],
        links: [
          {
            label: 'Viral Chikankari Outfit',
            href: '/product/viral-chikankari-outfit',
          },
          {
            label: 'Chikankari Cut Work Rama',
            href: '/product/chikankari-cut-work-rama',
          },
        ],
      },
      {
        heading: 'How to wear a chikankari suit',
        paragraphs: [
          'A chikankari top with a palazzo or straight bottom and a light chiffon dupatta is easy to dress up or down. For daytime family events, keep jewellery simple; for evening functions, add statement earrings and a clutch.',
          'Because the embroidery is the star, let it breathe: plain bottoms and a soft dupatta keep the look elegant rather than busy.',
        ],
        links: [
          { label: 'Shop the New Drop', href: '/shop?category=new-drop' },
        ],
      },
      {
        heading: 'Washing and caring for chikankari',
        paragraphs: [
          'Hand wash gently in cold water with a mild detergent, or use dry cleaning for heavily embellished pieces. Do not scrub the embroidered areas or wring the fabric; press the water out between towels instead.',
          'Dry in the shade, away from direct sun, so colours stay rich. Iron on the reverse side on a low to medium setting, ideally with a thin cloth between the iron and the embroidery.',
          'Store folded in a cotton or muslin bag rather than plastic, so the fabric can breathe, and keep sharp jewellery away from the threads.',
        ],
      },
    ],
  },
  {
    slug: 'roman-silk-rayon-cotton-organza-fabric-guide',
    title:
      'Roman silk, rayon, cotton or organza? Choosing the fabric for your Pakistani suit',
    description:
      'A simple guide to the fabrics used in ready-to-wear Pakistani suits: Roman silk, rayon, cotton, organza, crepe and chiffon, and when to wear each.',
    published: '2026-11-01',
    intro:
      'The fabric decides how a suit feels, falls and photographs. These are the fabrics you will see most in ready-to-wear Pakistani-style outfits, and the occasions each one suits best.',
    sections: [
      {
        heading: 'Roman silk: soft sheen for festive looks',
        paragraphs: [
          'Roman silk is a cotton and silk blend with a gentle sheen and a smooth drape. It holds embroidery, beadwork and lace beautifully, which is why it is popular for party suits, kaftans and gowns.',
          'Choose Roman silk for weddings, Eid, Diwali and evening functions, when you want an outfit that looks rich but still feels comfortable for long hours.',
        ],
        links: [
          {
            label: 'Ready to Wear Party Suits',
            href: '/shop?category=ready-to-wear-party-suits',
          },
          { label: 'Mehr-e-Noor Gown', href: '/product/mehr-e-noor-gown' },
        ],
      },
      {
        heading: 'Rayon and rayon satin: easy everyday comfort',
        paragraphs: [
          'Rayon is soft, light and breathable, with a fluid drape that makes long kaftans and co-ord sets flow nicely. Rayon satin adds a subtle shine, so it works for both casual days and small get-togethers.',
          'It is a good choice for daily wear, travel and warm weather. Wash gently and avoid high heat when ironing.',
        ],
        links: [
          {
            label: 'Ready to Wear Daily Wear',
            href: '/shop?category=ready-to-wear-daily-wear',
          },
        ],
      },
      {
        heading: 'Cotton: breathable and practical',
        paragraphs: [
          'Cotton is the most breathable option and the easiest to care for, ideal for Indian summers and all-day wear. Embroidered and chikankari cotton suits still look polished enough for festive daytime events.',
        ],
        links: [
          {
            label: 'Cotton Unstitched / Stitched Collection',
            href: '/shop?category=cotton-unstitched-stitched-collection',
          },
        ],
      },
      {
        heading: 'Organza: light, crisp and dressy',
        paragraphs: [
          'Organza is sheer and crisp, with a structured, airy look. It is often used for shrugs, overlays and dupattas, especially with printed or pearl-embellished designs, and instantly makes an outfit feel festive.',
        ],
        links: [
          { label: 'Mahira Inspired Set', href: '/product/mahira-inspired' },
        ],
      },
      {
        heading: 'Crepe and chiffon: flow and movement',
        paragraphs: [
          'Natural crepe has a slightly textured surface and drapes in soft folds, so it is lovely for farshi salwars and palazzos. Chiffon is very light and floaty, which is why it is the classic choice for dupattas.',
          'Tip: if a top is heavily embroidered, a plain crepe bottom and a chiffon dupatta balance the look and keep it comfortable.',
        ],
      },
    ],
  },
  {
    slug: 'eid-festive-outfit-ideas-pakistani-suits',
    title:
      'Eid and festive outfit ideas: how to style ready-to-wear Pakistani suits',
    description:
      'Festive outfit ideas for Eid, Diwali and family functions: farshi sets, long kaftans, Anarkali gowns and co-ord sets, plus easy styling tips.',
    published: '2026-11-01',
    intro:
      'Ready-to-wear Pakistani-style suits take the stress out of festive dressing: no tailoring, no waiting. Here are the silhouettes to choose from and how to style each for the occasion.',
    sections: [
      {
        heading: 'Farshi salwar sets: graceful and traditional',
        paragraphs: [
          'A farshi salwar falls in wide, floor-length pleats and gives a regal, old-world feel. Paired with a hand-embellished top and a silk dupatta, it is perfect for Eid mornings and family dinners.',
          'Style it with juttis or khussas and long earrings, and keep the hair simple so the outfit stands out.',
        ],
        links: [
          { label: 'Handwork Farshi Set', href: '/product/handwork' },
          {
            label: 'Ready Festive Eid Wear',
            href: '/shop?category=ready-festive-eid-wear',
          },
        ],
      },
      {
        heading: 'Long kaftans: effortless and comfortable',
        paragraphs: [
          'Long kaftans with embroidery and bell sleeves look elegant without trying too hard, and they are comfortable for long days of visiting and hosting. A matching palazzo and dupatta complete the look.',
          'For evening, add a statement clutch and metallic footwear; for daytime, keep accessories minimal.',
        ],
        links: [
          {
            label: 'Pakistani Long Kaftan',
            href: '/product/pakistani-long-kaftan',
          },
          {
            label: 'Rayon Pakistani Kaftan',
            href: '/product/reyon-pakistani-kaftan',
          },
        ],
      },
      {
        heading: 'Anarkali gowns: for the big celebration',
        paragraphs: [
          'A flared Anarkali gown with beadwork or cut-dana detailing is the showstopper choice for weddings, Diwali parties and Eid evenings. The volume of the flare looks best with a sleek hairstyle and statement earrings.',
        ],
        links: [
          { label: 'Mehr-e-Noor Gown', href: '/product/mehr-e-noor-gown' },
          {
            label: 'Bushra Imtiyaz Party Wear',
            href: '/product/bushra-imtiyaz-party-wear-coll',
          },
        ],
      },
      {
        heading: 'Co-ord sets: modern and versatile',
        paragraphs: [
          'Printed co-ord sets are the easy option for brunches, small get-togethers and the days after the main festival. Many come with a dupatta, so you can make them more traditional or wear them without for a modern look.',
        ],
        links: [
          {
            label: 'Sadabahar Printed Co-ord Set',
            href: '/product/sadabahar-co-ord-set-rayon-printed-3pies-suit',
          },
          {
            label: 'Bow Tie Co-ord Set',
            href: '/product/printrest-bow-tie-co-ord-set',
          },
        ],
      },
      {
        heading: 'Quick styling tips',
        paragraphs: [
          'Match the outfit to the time of day: lighter colours and minimal jewellery for daytime, richer colours and statement pieces for evening.',
          'Let one element lead. If the top is heavily embroidered, choose simple jewellery; if the outfit is plain, go bolder with earrings or bangles.',
          'Order early before big festivals so you have time for any exchange. Every order ships free across India.',
        ],
        links: [{ label: 'Shop all', href: '/shop' }],
      },
    ],
  },
];

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
