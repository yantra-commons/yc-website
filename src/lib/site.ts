import fs from 'node:fs';
import path from 'node:path';

export const site = {
  name: 'Yantra Commons',
  description:
    'Yantra Commons is an open-source hardware lab. We design small, useful devices and publish every part of them, so anyone can understand, repair and improve what they own.',
  docsUrl: 'https://yantro.mintlify.app/',
  githubOrg: 'https://github.com/yantra-commons',
  contactEmail: (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() || '',
};

/** The two statements on the home page. Edit the words here. */
export const mission =
  'We design small, useful hardware and publish every part of it: the schematics, the firmware, the parts and the build files. Anyone can understand it, repair it and make it better.';
export const vision =
  'A world where the devices people depend on are open by default. Built in the open, fixed anywhere, and improved by whoever needs them to do more.';

/** Prefix an internal path with the deploy base (GitHub Pages serves under /yc-website/). */
export const href = (p = '/') => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (p.startsWith('#')) return p;
  return `${base}${p.startsWith('/') ? p : `/${p}`}` || '/';
};

export type Sponsor = { name: string; slug: string; url: string; logo?: string; shape: 'wide' | 'round' };

const sponsorList: Omit<Sponsor, 'logo'>[] = [
  { name: 'PCBWay', slug: 'pcbway', url: 'https://www.pcbway.com', shape: 'wide' },
  { name: 'Bitshala', slug: 'bitshala', url: 'https://bitshala.org', shape: 'wide' },
  { name: 'iHub DivyaSampark', slug: 'ihub-divyasampark', url: 'https://tih.iitr.ac.in', shape: 'round' },
  { name: 'Mintlify', slug: 'mintlify', url: 'https://mintlify.com', shape: 'wide' },
];

/** A logo in public/sponsors/<slug>.svg (or .png/.webp) replaces the text name on the next build. */
export const sponsors: Sponsor[] = sponsorList.map((s) => {
  const ext = ['svg', 'png', 'webp'].find((e) =>
    fs.existsSync(path.join(process.cwd(), 'public', 'sponsors', `${s.slug}.${e}`)),
  );
  return { ...s, logo: ext ? `/sponsors/${s.slug}.${ext}` : undefined };
});
