/**
 * Global site data: brand, navigation, contact and social links.
 * Edit here to change the header, footer and default SEO in one place.
 */

export const site = {
  name: 'Zypher Agency',
  shortName: 'Zypher',
  titleSuffix: ' | Zypher Agency',
  description:
    'Zypher es una agencia de diseño y desarrollo digital. Diseñamos y construimos sitios de producto, web apps y sistemas de marca para equipos ambiciosos.',
  keywords: 'agencia creativa, fotografía, branding, estudio de diseño, diseño web, portfolio',
  locale: 'es_AR',
  lang: 'es',
  // TODO: replace the [EMAIL] / [TELÉFONO] placeholders with the real details
  // (also in src/content/legal/*.yaml) before publishing.
  email: '[EMAIL]',
  /** Shown as written; the WhatsApp link uses only its digits. */
  phone: '[TELÉFONO]',
  hours: 'Lunes a viernes · 09:00 – 18:00 (CET)',
  location: {
    city: 'Barcelona',
    countryCode: 'ES',
    summary: 'Barcelona. Trabajamos con empresas de España y Latinoamérica.',
  },
  defaultOgImage: '/og-image.jpg',
  themeColor: '#ffffff',
  copyrightYear: 2026,
  /** Profiles listed in the Organization JSON-LD (`sameAs`). */
  sameAs: ['https://instagram.com/zypheragency'],
} as const;

/** wa.me link for the studio phone (digits only, international format). */
export const whatsappUrl = `https://wa.me/${site.phone.replace(/\D/g, '')}`;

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

export const socials: SocialLink[] = [
  { label: 'Instagram', href: 'https://instagram.com/zypheragency', icon: 'instagram' },
];
