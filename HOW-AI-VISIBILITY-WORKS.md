# How AI visibility works

AI search tools like ChatGPT, Perplexity, Gemini and Google AI Overviews answer questions by pulling from web pages they can reach and understand. Being "AI visible" means your page passes four simple tests.

## 1. Can AI tools reach the page?

AI tools use their own crawlers. If your `robots.txt` blocks them, they can't read your page, so they can't quote it.

There are two kinds of AI crawler:

- **Search and answer crawlers** (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot). These fetch pages to answer a user's question. Blocking them keeps you out of AI answers.
- **Training crawlers** (GPTBot, Google-Extended, ClaudeBot, CCBot, Applebot-Extended). These collect data to train models. Blocking them is a business choice and doesn't stop live answers.

Also check for `noindex` or `nosnippet` tags. They keep a page out of Google, and `nosnippet` also keeps it out of AI Overviews.

## 2. Can AI tools tell who you are?

Structured data (JSON-LD schema) tells machines exactly what a page is and who is behind it.

- Add **Organization** or **LocalBusiness** schema with your name, logo, website and profiles (`sameAs`).
- Mark up the page type, for example **Service**, **Article**, **FAQPage** or **Product**.
- Make sure the JSON-LD has no errors.

An `llms.txt` file at the root of your site can also give AI tools a short map of your most important pages. It's new and optional, but cheap to add.

## 3. Is the content easy to quote?

AI tools prefer pages that answer clearly:

- One clear H1 that says what the page is about
- Sections with H2 headings, ideally written as real questions people ask
- A short, direct answer (one or two sentences) right under each heading
- Lists, tables or FAQs for anything that can be compared or stepped through
- Enough depth to be useful, usually 300+ words
- A visible "last updated" date and an author name

## 4. Can AI tools trust the brand?

AI tools recommend businesses they can identify and verify:

- A consistent business name across the site and schema
- Phone number, and address or service area
- About and Contact pages linked from the page
- Links to your real social and business profiles
- A logo set in your structured data

## Check your own page

Install [Robin AI Visibility](https://chromewebstore.google.com/detail/robin-ai-visibility-%E2%80%93-ai/jmaibpbjalenlhjddkehppflnkigeoak), open any page and click the robin icon. You'll get a score out of 100 and a list of fixes.

Want an expert to do it? [Search Robin](https://searchrobin.com/ai-search-optimization/) helps businesses get found in search and cited in AI answers.
