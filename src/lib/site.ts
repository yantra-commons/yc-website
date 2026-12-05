import fs from 'node:fs';
import path from 'node:path';

export const site = {
  name: 'Yantra Commons',
  description:
    'Yantra Commons is an open-source hardware lab. We design small devices, publish every schematic, firmware file and parts list, and sell the finished units.',
  docsUrl: 'https://yantro.mintlify.app/',
  githubOrg: 'https://github.com/yantra-commons',
  formEndpoint: (import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined)?.trim() || '',
  contactEmail: (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() || '',
};

export const mailto = (subject: string, body = '') =>
  site.contactEmail
    ? `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
    : '';

/** Prefix an internal path with the deploy base (GitHub Pages serves under /yc-website/). */
export const href = (p = '/') => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (p.startsWith('#')) return p;
  return `${base}${p.startsWith('/') ? p : `/${p}`}` || '/';
};

export const nav = [
  { label: 'Devices', href: '/projects/' },
  { label: 'Order', href: '/buy/' },
  { label: 'Sponsor', href: '/sponsor/' },
  { label: 'About', href: '/about/' },
];

export type Sponsor = { name: string; slug: string; url: string; role: string; logo?: string; shape: 'wide' | 'round' };

const sponsorList: Omit<Sponsor, 'logo'>[] = [
  { name: 'PCBWay', slug: 'pcbway', url: 'https://www.pcbway.com', role: 'Circuit board fabrication and assembly', shape: 'wide' },
  { name: 'Bitshala', slug: 'bitshala', url: 'https://bitshala.org', role: 'Partner on the Lightning Soundbox', shape: 'wide' },
  { name: 'iHub DivyaSampark', slug: 'ihub-divyasampark', url: 'https://tih.iitr.ac.in', role: 'Technology innovation hub at IIT Roorkee', shape: 'round' },
  { name: 'Mintlify', slug: 'mintlify', url: 'https://mintlify.com', role: 'Hosts our build documentation', shape: 'wide' },
];

/** A logo in public/sponsors/<slug>.svg (or .png/.webp) replaces the text name on the next build. */
export const sponsors: Sponsor[] = sponsorList.map((s) => {
  const ext = ['svg', 'png', 'webp'].find((e) =>
    fs.existsSync(path.join(process.cwd(), 'public', 'sponsors', `${s.slug}.${e}`)),
  );
  return { ...s, logo: ext ? `/sponsors/${s.slug}.${ext}` : undefined };
});

export const statusLabel = {
  shipped: 'Shipped',
  'in-progress': 'In progress',
  proposed: 'Proposed',
} as const;

export const categoryLabel = {
  'input-device': 'Input device',
  tooling: 'Tooling',
  payments: 'Payments',
  actuator: 'Actuator',
  other: 'Other',
} as const;

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export const bomTotal = (bom: { qty: number; costINR: number }[]) =>
  bom.reduce((sum, r) => sum + r.qty * r.costINR, 0);

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', timeZone: 'UTC' });
