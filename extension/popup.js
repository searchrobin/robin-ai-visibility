SR.initPopup({
  name: 'Robin AI Visibility',
  eyebrow: 'AI visibility check',
  campaign: 'robin-ai-visibility',
  highlightMode: 'ai',
  steps: ['Checking robots.txt for AI crawlers…', 'Looking for llms.txt…', 'Reading your structured data…', 'Testing how answer-ready the content is…', 'Checking your brand signals…'],
  ctaTitle: 'Want AI tools to recommend you?',
  ctaText: 'We help businesses get mentioned and cited in ChatGPT, Gemini, Perplexity and Google’s AI Overviews. Book a free 30-minute call and we’ll show you what AI says about you today.',
  run: async (tab) => {
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: srScanAI });
    if (!r || !r.result) throw new Error('no result');
    return r.result;
  },
});
