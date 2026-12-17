# e-boards website (eboardsply.com)

A static website: plain HTML, CSS and JavaScript with no build step. It works on any host: GitHub Pages, cPanel / public_html, Netlify or Cloudflare Pages.

```
index.html          the whole site (all text is in the HTML, so search engines can read it)
css/style.css       styles, written for phones first, with tablet and desktop sizes added
js/main.js          menu, 3D boards, product picker, timeline, video, enquiry form
js/config.js        settings: the Google Sheets form link (site updates never replace this file)
img/                logo, photos, company profile, share image (og-image.jpg)
apps-script/Code.gs Google Sheets backend for the enquiry form
favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest
robots.txt, sitemap.xml, CNAME (for GitHub Pages only)
```

## 1. Connect the enquiry form to Google Sheets (about 10 minutes)

1. Sign in to the Google account that should own the enquiries (for example eboardsply@gmail.com).
2. Create a new Google Sheet named **e-boards Enquiries**.
3. Open **Extensions → Apps Script**. Delete the sample code, paste in all of `apps-script/Code.gs`, and click **Save**.
4. Check `NOTIFY_EMAIL` at the top. Every new enquiry is emailed to this address. Set it to `''` to switch emails off.
5. Choose **setup** in the function list and click **Run**. Google asks for permission: click **Review permissions**, pick the account, then **Advanced → Go to project (unsafe) → Allow**. This is normal for your own script. It creates the **Enquiries** tab with a header row and a Status column (New / Called / Quoted / Won / Lost).
6. Click **Deploy → New deployment**. Click the gear icon and choose **Web app**. Set:
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
7. Open `js/config.js` and paste the URL between the quotes:
   ```js
   window.EBOARDS_CONFIG = {
     formEndpoint: 'https://script.google.com/macros/s/XXXX/exec'
   };
   ```
   When you upload a later version of the site, keep your own `js/config.js`; don't overwrite it.
8. Upload the site (section 2), send one test enquiry, and check that a row appears and the email arrives.

**If you change Code.gs later:** use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same. A *New deployment* creates a new URL, which you would then have to paste into main.js again.

**How it works:** the form sends the enquiry with `fetch(..., {mode: 'no-cors'})`. Apps Script does not send the headers a browser needs to read its reply, so the page shows "Enquiry received" once the request has been delivered. The script still rejects entries without a name or phone. A hidden "website" field catches simple spam bots, and text starting with `=`, `+`, `-` or `@` is stored as plain text, never as a formula. Until the link is set in `js/config.js`, the form shows the phone number and a WhatsApp link instead of sending.

## 2. Put the site online

### Option A: GitHub Pages (free)
1. Create a repository, upload everything in this folder to the root (keep `CNAME`), and commit.
2. Go to **Settings → Pages → Deploy from a branch → main / (root)**.
3. At the domain registrar, set DNS for eboardsply.com:
   - `A` records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` for `www`: `<your-github-username>.github.io`
4. Back in **Settings → Pages**, enter `eboardsply.com` as the custom domain and tick **Enforce HTTPS** once it is offered.

### Option B: the current hosting (cPanel / WordPress server)
The current eboardsply.com runs on WordPress. Back it up first. Then either upload these files into `public_html`, replacing the WordPress files, or put them in a subfolder to preview (for example `public_html/new/`). `CNAME` is not needed there.

## 3. After launch
- **Google Search Console:** add eboardsply.com, submit `https://eboardsply.com/sitemap.xml` and request indexing for the home page. Do the same in Bing Webmaster Tools.
- **Google Business Profile:** for National Plywood Industries / e-boards, use the same name, address and phone as the website.
- **Link previews:** the share image is `img/og-image.jpg` (1200×630, 100 KB). After launch, paste https://eboardsply.com into the Facebook Sharing Debugger (developers.facebook.com/tools/debug) and click **Scrape Again**, and into the LinkedIn Post Inspector (linkedin.com/post-inspector). WhatsApp and Facebook remember old previews, so add `?v=2` to the link when you re-test.
- **Search data check:** run https://eboardsply.com through Google's Rich Results Test and the Schema Markup Validator (validator.schema.org). The page describes the website, the company (founder, founding year, contact), the factory's address and the FAQ.
- **The film:** once the client confirms the YouTube upload date, a VideoObject entry can be added so the film can appear in Google video results. It was left out because Google requires the real date.
- **Optional analytics:** add a Google Tag Manager or GA4 snippet in `<head>`. The form already pushes an `enquiry_submit` event to `dataLayer` when one exists.

## Check with the client
- Product list (17 Dec): 12 mm at 25, 30 and 34 kg; 18 mm at 45 and 50 kg. The old grade names (Standard / Popular / Heavy / Premium) and the "Best seller" badge were removed because they no longer match. Tell us if any variant should have a name or badge.
- Contact details differ between their files. The site uses the letterhead's: +91 80860 00307 and eboardsply@gmail.com. Their old draft had +91 94960 13982 and nationalply788@gmail.com; the company profile has info@eboards.in. Change them in `index.html` (search for `8086000307` and `eboardsply@gmail.com`), `js/main.js` (WHATSAPP, PHONE near the top) and `apps-script/Code.gs` (NOTIFY_EMAIL).
- The company profile download is an image. A PDF version would be better.
- Sharper founder and factory photos would improve the page. Current photos come from the banner and are low resolution.
- The sheet size (for example 8 × 4 ft) is not in any of their files, so the site doesn't state it.
