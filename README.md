<p align="center">
  <img src="docs/images/ai-visibility-icon-128.png" width="96" alt="Robin AI Visibility icon">
</p>

<h1 align="center">Robin AI Visibility</h1>

<p align="center">
  <b>Free AI search checker for any web page.</b><br>
  See if ChatGPT, Gemini, Perplexity and Google AI Overviews can find, read and quote a page, and what to fix if they can't.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/robin-ai-visibility-%E2%80%93-ai/jmaibpbjalenlhjddkehppflnkigeoak">Chrome Web Store</a> ·
  <a href="https://addons.mozilla.org/en-US/firefox/addon/robin-ai-visibility/">Firefox Add-ons</a> ·
  <a href="https://searchrobin.com/tools/ai-visibility-checker/">Tool page</a> ·
  <a href="https://searchrobin.com/">Search Robin</a>
</p>

<p align="center">
  <img src="docs/images/ai-visibility-marquee-1400x560.jpg" alt="Robin AI Visibility AI search checker" width="100%">
</p>

---

## Why this exists

More people now ask AI tools who to hire and what to buy. If an AI crawler is blocked, a page has no structured data, or the content never answers a question directly, that page is unlikely to be quoted in an AI answer.

Robin AI Visibility checks all of that in one click, right in your browser.

## What it checks

| Area | What it looks at |
|---|---|
| **AI crawler access** | robots.txt rules for Googlebot, Bingbot and 9 AI crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, GPTBot, Google-Extended, ClaudeBot, Applebot-Extended, CCBot), plus `noindex` and `nosnippet` |
| **llms.txt & schema** | `llms.txt` file, Organization / LocalBusiness schema, page-type schema and broken JSON-LD |
| **Answer-ready content** | One H1, clear sections, question-style headings, short direct answers, lists and tables, content length, updated date and author |
| **Brand signals** | Business name, phone, address or service area, About and Contact pages, social profiles and logo |

## What you get

- A score out of 100, plus a score for each of the four areas
- A checklist with the most important fixes first, written in plain English
- On-page highlights for question headings, lists and tables
- A PDF report you can send to your developer

## Privacy

Everything runs locally in your browser. No sign-up, no API keys, and no page data is sent to Search Robin or anyone else. The extension only uses the `activeTab`, `scripting` and `storage` permissions.

## Install

**From a store (recommended)**
- [Chrome Web Store](https://chromewebstore.google.com/detail/robin-ai-visibility-%E2%80%93-ai/jmaibpbjalenlhjddkehppflnkigeoak)
- [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/robin-ai-visibility/)

**From source**
1. Download or clone this repo.
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and pick the `extension` folder.

## Screenshots

<img src="docs/images/ai-visibility-screenshot-1.jpg" alt="AI visibility score and checklist" width="100%">
<img src="docs/images/ai-visibility-screenshot-2.jpg" alt="AI crawler access check" width="100%">
<img src="docs/images/ai-visibility-screenshot-3.jpg" alt="Answer-ready content check" width="100%">

## How AI visibility works

New to AI search? Read the short guide: [How AI visibility works](HOW-AI-VISIBILITY-WORKS.md).

## Project structure

```
extension/
  manifest.json   Manifest V3 config
  popup.html/js   Toolbar popup
  scan.js         All checks and scoring
  report.*        Full report view and PDF export
  ui.js, brand.css, fonts/, icons/
docs/             GitHub Pages site and images
```

## Contributing

Bug reports and ideas are welcome. Open an issue with the page URL you tested and what you expected to see.

## Need help getting cited in AI answers?

This tool is built and maintained by **[Search Robin](https://searchrobin.com/)**, a search marketing agency for SEO, Google Ads and AI search optimization.

If you'd rather have it done for you, [book a free call](https://searchrobin.com/book-a-call/) or see our [AI search optimization service](https://searchrobin.com/ai-search-optimization/).

## License

Code is released under the [MIT License](LICENSE). The Search Robin name, robin logo and brand assets are not covered by the license. The Poppins font is under the SIL Open Font License ([OFL.txt](extension/fonts/OFL.txt)).
