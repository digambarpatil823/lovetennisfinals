# Google Search Console Verification — Instructions for Site Owner

## What you need to do (requires your Google account)

This file is for your reference only. It is not served publicly.
Follow these steps to verify lovetennisfinals.com in Google Search Console.

---

## Method: HTML file verification (recommended for GitHub Pages)

### Step 1 — Sign in to Google Search Console
Go to: https://search.google.com/search-console/
Sign in with your Google account.

### Step 2 — Add your property
1. Click "Add property".
2. Choose "URL prefix" (not Domain).
3. Enter: https://lovetennisfinals.com/
4. Click "Continue".

### Step 3 — Get your verification file
1. Under "HTML file", click "Download".
2. Google will give you a file named something like:
   google1a2b3c4d5e6f7g8h.html
3. The exact filename is unique to your Google account.

### Step 4 — Add the file to your repository
1. Place the downloaded file in the ROOT of this repository:
   D:\DIPL\MONEY\proj_lovetennis\lovetennisfinals\google1a2b3c4d5e6f7g8h.html
2. The file content will look like:
   google-site-verification: google1a2b3c4d5e6f7g8h.html
3. Commit and push this file to the main branch (or your feature branch after PR merge).

### Step 5 — Verify
1. After the file is live at https://lovetennisfinals.com/google1a2b3c4d5e6f7g8h.html
2. Return to Google Search Console and click "Verify".

### Step 6 — Submit your sitemap
Once verified:
1. In GSC left sidebar, click "Sitemaps".
2. Enter: sitemap.xml
3. Click "Submit".

Your sitemap is already created at:
https://lovetennisfinals.com/sitemap.xml

---

## Alternative method: DNS TXT record

If you prefer not to add a file, use the DNS verification method:

1. In GSC, choose "Domain" property type instead of "URL prefix".
2. Enter: lovetennisfinals.com
3. Google will give you a TXT record value like:
   google-site-verification=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
4. Add this as a TXT record in your domain registrar (where you registered lovetennisfinals.com).
5. DNS propagation takes up to 48 hours.
6. Return to GSC and click "Verify".

---

## After verification is complete

1. Submit sitemap: https://lovetennisfinals.com/sitemap.xml
2. Use "URL Inspection" to test each page:
   - https://lovetennisfinals.com/
   - https://lovetennisfinals.com/australian-open.html
   - https://lovetennisfinals.com/french-open.html
   - https://lovetennisfinals.com/wimbledon.html
   - https://lovetennisfinals.com/us-open.html
3. For each tournament page: click "Test Live URL" → "View Tested Page" → "Screenshot"
   to confirm Googlebot is rendering the data tables correctly.
4. Monitor Coverage report for any indexing errors.

---

## GSC verification meta tag option (alternative)

If you prefer a meta tag, replace the placeholder comment in index.html:

    <!-- GSC_VERIFICATION_TAG_PLACEHOLDER -->

with your actual GSC meta tag, which looks like:

    <meta name="google-site-verification" content="YOUR_VERIFICATION_TOKEN_HERE">

The placeholder is already in index.html <head> waiting for your token.

---

This file (google-search-console-verification.md) does not need to be committed to the
repository. It is a local guide for the site owner only.
