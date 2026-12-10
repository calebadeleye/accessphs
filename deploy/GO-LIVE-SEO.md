# Moving to accessphs.com: SEO checklist

The site is built for search already. Every page has its own title and description, a canonical link,
one main heading, image text and schema.org data. There is also a sitemap, robots.txt and `/llms.txt`.
These steps keep that working when the site moves from the test server to accessphs.com.

## Before switching DNS

1. **Site address.** In `accessphs-web/.env.production.local`, set `NEXT_PUBLIC_SITE_URL=https://accessphs.com`.
   Canonical links, the sitemap, robots.txt, share previews, structured data and llms.txt are all built from it.
   Rebuild after changing it.
2. **Allow indexing.** The test server's `.htaccess` sends `X-Robots-Tag: noindex, nofollow`.
   Production must **not** send it. Check with `curl -sI https://accessphs.com/ | grep -i x-robots`, which should print nothing.
3. **Keep the old addresses.** The old site's pages already match the new ones (`/`, `/about`, `/products`,
   `/milestones`, `/newsroom`, `/careers`, `/contact`, `/make-payment` and the news articles).
   The removed pages redirect permanently: see `redirects()` in `accessphs-web/next.config.ts`.
   If Search Console later reports other old addresses as 404, add them there.
4. **One version of the domain.** Send `http://` and `www.accessphs.com` to `https://accessphs.com` with a single 301 redirect each.

## Right after go-live

5. **Google Search Console.** Verify the domain property, which the DNS TXT record method covers for every version of the address.
   Alternatively, set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`. Then submit `https://accessphs.com/sitemap.xml`.
6. **Bing Webmaster Tools.** Import from Search Console, or set `NEXT_PUBLIC_BING_SITE_VERIFICATION`, and submit the sitemap.
   This also feeds ChatGPT search and Copilot.
7. **Google Business Profile.** Claim or update it with the Victoria Island, Lagos address, the phone number and the website.
8. **Social profiles.** Set `NEXT_PUBLIC_LINKEDIN_URL` and `NEXT_PUBLIC_X_URL`. They are added to the organisation's
   structured data (`sameAs`), which helps Google connect the brand to its profiles.
9. **Check.** Run a few pages through https://search.google.com/test/rich-results and https://pagespeed.web.dev.

## Ongoing

- Publish news regularly. Each article gets its own page, sitemap entry and share preview.
- Replace the stock photos and product mock-ups with real ones when available. Keep the alt text descriptive.
- Watch Search Console's Pages and Core Web Vitals reports monthly.
