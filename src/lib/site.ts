import fs from 'node:fs';
import path from 'node:path';

export const site = {
  name: 'Yantra Commons',
  description:
    'Open-source hardware from Bengaluru. We fund components for Indian students with hardware ideas, review the builds and publish the good ones openly.',
  city: 'Bengaluru',
  docsUrl: 'https://yantro.mintlify.app/',
  githubOrg: 'https://github.com/yantra-commons',
  /** Repo whose issue forms take project submissions. Issues must be enabled there. */
  submitRepo: 'yantra-commons/yc-website',
  formEndpoint: (import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined)?.trim() || '',
  contactEmail: (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() || '',
};

export const issueUrl = (template: string) =>
  `https://github.com/${site.submitRepo}/issues/new?template=${template}`;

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
  { label: 'Projects', href: '/projects/' },
  { label: 'Submit', href: '/submit/' },
  { label: 'Buy', href: '/buy/' },
  { label: 'Support', href: '/support/' },
  { label: 'About', href: '/about/' },
];

export type Sponsor = { name: string; slug: string; url: string; role: string; logo?: string };

const sponsorList: Omit<Sponsor, 'logo'>[] = [
  { name: 'Bitshala', slug: 'bitshala', url: 'https://bitshala.org', role: 'Built the Lightning Soundbox with us' },
  { name: 'PCBWay', slug: 'pcbway', url: 'https://www.pcbway.com', role: 'PCB fabrication and assembly' },
  { name: 'iHub DivyaSampark', slug: 'ihub-divyasampark', url: 'https://www.ihubdivyasampark.com', role: 'Technology innovation hub at IIT Roorkee' },
  { name: 'Mintlify', slug: 'mintlify', url: 'https://mintlify.com', role: 'Hosts our documentation' },
];

/**
 * Drop a logo into public/sponsors/<slug>.svg (or .png/.webp) and it replaces the text name
 * on the next build. No code change needed.
 */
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
  d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
