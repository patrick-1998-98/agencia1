/**
 * Global site data: brand, navigation, contact and social links.
 * Edit here to change the header, footer and default SEO in one place.
 */

export const site = {
  name: 'Qook Agency',
  shortName: 'Qook',
  titleSuffix: ' | Qook Agency',
  /** Organization description (JSON-LD). */
  description:
    'Qook automatiza procesos con IA y desarrolla software a medida y sitios web para empresas de España y Latinoamérica.',
  locale: 'es_UY',
  lang: 'es',
  email: 'hola@qook.agency',
  /**
   * Agency phone in international format, e.g. '+598 …'. Shown as written; the
   * WhatsApp link uses only its digits. While empty it is hidden everywhere
   * (contact card and JSON-LD).
   */
  phone: '' as string,
  hours: 'Lunes a viernes · 09:00 – 18:00 (CET)',
  location: {
    /** Legal seat: terms, privacy and the JSON-LD address. */
    legal: { city: 'Montevideo', countryCode: 'UY' },
    /** Where the team works from. */
    office: { city: 'Barcelona', countryCode: 'ES' },
    summary:
      'Atendemos desde Barcelona a empresas de España y Latinoamérica. Sede legal en Montevideo, Uruguay.',
  },
  defaultOgImage: '/og-image.jpg',
  themeColor: '#ffffff',
  copyrightYear: 2026,
  /** Profiles listed in the Organization JSON-LD (`sameAs`). */
  sameAs: [] as string[],
} as const;

const phoneDigits = site.phone.replace(/\D/g, '');
/** wa.me link for the studio phone (digits only); undefined while there is no number. */
export const whatsappUrl = phoneDigits ? `https://wa.me/${phoneDigits}` : undefined;

export interface NavLink {
  label: string;
  href: string;
}

export const mainNav: NavLink[] = [
  { label: 'Beneficios', href: '/beneficios' },
  { label: 'Servicios', href: '/servicios' },
  { label: 'Portfolio', href: '/portfolios' },
  { label: 'FAQ', href: '/faq' },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: 'Estudio',
    links: [
      { label: 'Beneficios', href: '/beneficios' },
      { label: 'Servicios', href: '/servicios' },
      { label: 'Portfolio', href: '/portfolios' },
    ],
  },
  {
    title: 'Recursos',
    links: [
      { label: 'Preguntas frecuentes', href: '/faq' },
      { label: 'Contacto', href: '/contacto' },
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: 'Privacidad', href: '/privacy' },
  { label: 'Términos', href: '/terms' },
  { label: 'Cookies', href: '/cookies' },
];

export type SocialIcon = 'instagram';

export interface SocialLink extends NavLink {
  icon: SocialIcon;
}

/** Empty until the real accounts exist; the footer and contact card hide their social blocks meanwhile. */
export const socials: SocialLink[] = [];
