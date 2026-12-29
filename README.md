# Musab Rashid — Personal Site

Single-page personal website based on my resume. Built with Next.js and Tailwind CSS, deployed to [Cloudflare Workers](https://musabrashid.com) as a static export. Cloudflare builds and deploys every push to `main`.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Content

Resume copy lives in [`src/data/resume.ts`](src/data/resume.ts). Wrap text in `**double asterisks**` to highlight it.

## Hosting

Cloudflare settings (domain, observability) live in [`cloudflare.config.ts`](cloudflare.config.ts). Each deploy applies them, so change them there rather than in the dashboard. Visitor stats come from Cloudflare Web Analytics, which is turned on for the domain and needs no code.
