(() => {
  "use strict";

  const HIDDEN_ATTR = "data-hlup-hidden";
  const STYLE_ID = "hlup-static-style";
  const MAX_TEXT = 180;
  const DEFAULTS = globalThis.HLUP_DEFAULTS || {
    enabled: true,
    sites: { "chatgpt.com": true, "claude.ai": true, "gemini.google.com": true, "perplexity.ai": true, "grok.com": true, "deepseek.com": true, "qwen.ai": true, "chat.mistral.ai": true, "copilot.microsoft.com": true, "poe.com": true, "meta.ai": true, "kimi.com": true, "duck.ai": true, "you.com": true, "huggingface.co": true, "pi.ai": true, "character.ai": true },
    customPhrases: [],
    stats: { total: 0, bySite: {} }
  };
  const SITE_RULES = globalThis.HLUP_SITE_RULES || {
    "chatgpt.com": { phrases: ["upgrade to plus", "upgrade to pro", "get plus", "get chatgpt plus", "view plans", "try pro"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "claude.ai": { phrases: ["upgrade plan", "try claude pro", "upgrade to pro", "get claude pro", "subscribe to pro"], hrefHosts: [], hrefPaths: ["/upgrade", "/settings/billing"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "gemini.google.com": { phrases: ["upgrade to google ai plus", "upgrade to google ai pro", "upgrade to google ai", "try google ai pro", "get google ai pro", "upgrade plan", "google ai plus", "google ai pro", "google one"], hrefHosts: ["one.google.com"], hrefPaths: ["/upgrade", "/one"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]', 'a[href*="one.google.com" i]'] },
    "perplexity.ai": { phrases: ["upgrade to pro", "try pro", "get perplexity pro", "subscribe to pro", "get pro"], hrefHosts: [], hrefPaths: ["/pro", "/pricing"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "grok.com": { phrases: ["upgrade to premium", "subscribe", "get premium", "upgrade plan", "supergrok"], hrefHosts: [], hrefPaths: ["/subscribe", "/premium"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "deepseek.com": { phrases: ["upgrade plan", "get pro", "subscribe", "go pro"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/subscription"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "qwen.ai": { phrases: ["upgrade plan", "get pro", "subscribe", "upgrade to pro", "premium plan"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/vip", "/subscription"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "chat.mistral.ai": { phrases: ["upgrade to pro", "upgrade plan", "try le chat pro", "get pro", "subscribe to pro"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/subscribe"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "copilot.microsoft.com": { phrases: ["get copilot pro", "upgrade to copilot pro", "try copilot pro", "copilot pro", "upgrade plan", "go pro"], hrefHosts: [], hrefPaths: ["/pro", "/upgrade"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "poe.com": { phrases: ["subscribe to poe", "upgrade to poe", "get poe subscription", "poe subscription", "upgrade plan"], hrefHosts: [], hrefPaths: ["/subscribe", "/subscription", "/pricing"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "meta.ai": { phrases: ["upgrade plan", "get premium", "subscribe"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/subscribe"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "kimi.com": { phrases: ["upgrade plan", "get premium", "subscribe", "upgrade to pro", "go pro"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/vip", "/subscription"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "duck.ai": { phrases: ["upgrade plan", "subscribe", "get pro"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/subscription"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "you.com": { phrases: ["upgrade to pro", "get youpro", "try youpro", "upgrade plan", "subscribe"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/subscribe"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "huggingface.co": { phrases: ["upgrade to pro", "get pro", "subscribe to pro", "upgrade plan"], hrefHosts: [], hrefPaths: ["/pricing", "/subscribe", "/settings/billing"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "pi.ai": { phrases: ["upgrade plan", "subscribe", "get pro"], hrefHosts: [], hrefPaths: ["/pricing", "/upgrade", "/subscribe"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] },
    "character.ai": { phrases: ["upgrade to c.ai+", "get c.ai+", "subscribe to c.ai+", "c.ai+", "upgrade plan"], hrefHosts: [], hrefPaths: ["/plus", "/pricing", "/subscription", "/upgrade"], selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]'] }
  };
  const STORAGE_KEYS = globalThis.HLUP_STORAGE_KEYS || {
    enabled: "hlup_enabled",
    sites: "hlup_sites",
    customPhrases: "hlup_customPhrases",
    stats: "hlup_stats",
    legacySettings: "settings"
  };
  const normalize = globalThis.HLUP_normalizeText || ((value) => String(value || "").replace(/\s+/g, " ").trim().toLowerCase());
  const mergeSettings = globalThis.HLUP_mergeSettings || ((raw) => {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      enabled: typeof source.enabled === "boolean" ? source.enabled : true,
      sites: { ...(DEFAULTS.sites || {}), ...(source.sites && typeof source.sites === "object" ? source.sites : {}) },
      customPhrases: Array.isArray(source.customPhrases) ? source.customPhrases.map(v => String(v).trim()).filter(Boolean).slice(0, 100) : [],
      stats: { total: Number(source.stats?.total) || 0, bySite: source.stats?.bySite && typeof source.stats.bySite === "object" ? { ...source.stats.bySite } : {} }
    };
  });
  const loadSettingsFromStorage = globalThis.HLUP_loadSettings || (async () => {
    const stored = await chrome.storage.local.get([STORAGE_KEYS.enabled, STORAGE_KEYS.sites, STORAGE_KEYS.customPhrases, STORAGE_KEYS.stats, STORAGE_KEYS.legacySettings]);
    const hasNew = stored[STORAGE_KEYS.enabled] !== undefined || stored[STORAGE_KEYS.sites] !== undefined || stored[STORAGE_KEYS.customPhrases] !== undefined || stored[STORAGE_KEYS.stats] !== undefined;
    const legacy = stored[STORAGE_KEYS.legacySettings] && typeof stored[STORAGE_KEYS.legacySettings] === "object" ? stored[STORAGE_KEYS.legacySettings] : null;
    const source = hasNew
      ? {
          ...(legacy || {}),
          enabled: stored[STORAGE_KEYS.enabled] ?? legacy?.enabled,
          sites: stored[STORAGE_KEYS.sites] ?? legacy?.sites,
          customPhrases: stored[STORAGE_KEYS.customPhrases] ?? legacy?.customPhrases,
          stats: stored[STORAGE_KEYS.stats] ?? legacy?.stats
        }
      : (legacy || {});
    return mergeSettings(source);
  });

  const state = {
    settings: mergeSettings(DEFAULTS),
    observer: null,
    scheduled: false,
    pending: new Set(),
    originalStyles: new WeakMap(),
    hiddenNodes: new Set(),
    pendingStatCount: 0,
    flushTimer: null,
    ready: false
  };

  function hostnameKey(hostname = location.hostname) {
    return String(hostname || "").toLowerCase().replace(/^www\./, "");
  }

  function siteKey() {
    const host = hostnameKey();
    for (const site of globalThis.HLUP_SITES || []) {
      if ((site.hosts || []).some(h => hostnameKey(h) === host)) return site.key;
    }
    // Fallback for subdomains
    if (host === "chatgpt.com" || host.endsWith(".chatgpt.com")) return "chatgpt.com";
    if (host === "claude.ai" || host.endsWith(".claude.ai")) return "claude.ai";
    if (host === "gemini.google.com") return "gemini.google.com";
    if (host === "perplexity.ai" || host.endsWith(".perplexity.ai")) return "perplexity.ai";
    if (host === "grok.com" || host.endsWith(".grok.com")) return "grok.com";
    if (host === "deepseek.com" || host.endsWith(".deepseek.com")) return "deepseek.com";
    if (host === "qwen.ai" || host.endsWith(".qwen.ai") || host === "qianwen.com" || host.endsWith(".qianwen.com")) return "qwen.ai";
    if (host === "mistral.ai" || host.endsWith(".mistral.ai")) return "chat.mistral.ai";
    if (host === "copilot.microsoft.com" || host === "copilot.com" || host.endsWith(".copilot.com")) return "copilot.microsoft.com";
    if (host === "poe.com" || host.endsWith(".poe.com")) return "poe.com";
    if (host === "meta.ai" || host.endsWith(".meta.ai")) return "meta.ai";
    if (host === "kimi.com" || host.endsWith(".kimi.com") || host === "kimi.ai" || host.endsWith(".kimi.ai")) return "kimi.com";
    if (host === "duck.ai" || host.endsWith(".duck.ai")) return "duck.ai";
    if (host === "you.com" || host.endsWith(".you.com")) return "you.com";
    if (host === "huggingface.co") return "huggingface.co";
    if (host === "pi.ai" || host.endsWith(".pi.ai")) return "pi.ai";
    if (host === "character.ai" || host.endsWith(".character.ai")) return "character.ai";
    return null;
  }

  function getRule() {
    return SITE_RULES[siteKey()] || { phrases: [], hrefHosts: [], hrefPaths: [], selectors: [] };
  }

  function isInteractive(el) {
    if (!(el instanceof Element)) return false;
    const tag = el.tagName;
    return tag === "A" || tag === "BUTTON" || el.getAttribute("role") === "button";
  }

  function getText(el) {
    const aria = el.getAttribute("aria-label") || "";
    const title = el.getAttribute("title") || "";
    const text = (el.innerText || el.textContent || "").slice(0, 400);
    return normalize([aria, title, text].join(" "));
  }

  function hrefMatches(el, rule) {
    const href = el.getAttribute("href");
    if (!href) return false;
    try {
      const url = new URL(href, location.origin);
      const host = hostnameKey(url.hostname);
      const path = (url.pathname || "").toLowerCase();
      const hostHit = (rule.hrefHosts || []).some(h => host === hostnameKey(h) || host.endsWith("." + hostnameKey(h)));
      const pathHit = (rule.hrefPaths || []).some(p => path.includes(String(p).toLowerCase()));
      // Host-only match counts (e.g. one.google.com upgrade links), path match counts on same host.
      return hostHit || (pathHit && (host === hostnameKey(location.hostname) || host.endsWith("." + hostnameKey(location.hostname).replace(/^www\./, ""))));
    } catch {
      return false;
    }
  }

  function phraseMatches(text, phrases) {
    for (const phrase of phrases || []) {
      const candidate = normalize(phrase);
      if (candidate.length >= 4 && text.includes(candidate)) return true;
    }
    return false;
  }

  const GENERIC_CTA_EXACT = new Set([
    "upgrade",
    "upgrade plan",
    "upgrade now",
    "upgrade to plus",
    "upgrade to pro",
    "upgrade to google ai plus",
    "upgrade to google ai pro",
    "get plus",
    "get pro",
    "try pro",
    "subscribe to pro",
    "subscribe to premium",
    "go pro"
  ]);

  const UPGRADE_WORD_RE = /^(upgrade(?:\s+(?:now|plan|to\s+(?:plus|pro|premium|google\s+ai(?:\s+(?:plus|pro))?)))?|get\s+(?:plus|pro|premium|supergrok)|try\s+(?:pro|gemini\s+advanced)|go\s+pro|subscribe\s+to\s+(?:pro|premium))$/i;

  function getLabel(el) {
    return normalize((el.innerText || el.textContent || "").slice(0, 160));
  }

  function getTextContentLabel(el) {
    return normalize((el.textContent || "").slice(0, 160));
  }

  function matchesGenericCTA(el) {
    if (!isInteractive(el)) return false;
    const label = getLabel(el);
    const textLabel = getTextContentLabel(el);
    const aria = normalize(el.getAttribute("aria-label") || "");
    const title = normalize(el.getAttribute("title") || "");
    const values = [label, textLabel, aria, title];

    for (const value of values) {
      if (!value) continue;
      if (GENERIC_CTA_EXACT.has(value)) return true;
    }

    // Short visible labels (catches "Upgrade", icon-ligature + Upgrade, etc.)
    for (const value of [label, textLabel, aria, title]) {
      if (!value || value.length > 80) continue;
      if (UPGRADE_WORD_RE.test(value)) return true;
    }

    // Old behavior: short exact-ish text labels.
    if (label && label.length <= 28 && /\bupgrade\b/.test(label)) return true;
    return false;
  }

  function isConversationHref(href) {
    if (!href) return false;
    try {
      const url = new URL(href, location.origin);
      const path = (url.pathname || "").toLowerCase();
      // Common conversation/thread routes across supported sites.
      return /(^|\/)(c|chat|chats|conversation|conversations|thread|threads|app|search)(\/|$)/.test(path);
    } catch {
      return false;
    }
  }

  function isDialogLike(el) {
    if (!(el instanceof Element)) return false;
    const role = (el.getAttribute("role") || "").toLowerCase();
    if (role === "dialog" || role === "alertdialog") return true;
    if (el.getAttribute("aria-modal") === "true") return true;
    return false;
  }

  function hasPromotionSignal(el, rule) {
    if (matchesGenericCTA(el)) return true;

    const text = getText(el);
    if (!text) return false;

    const custom = Array.isArray(state.settings.customPhrases) ? state.settings.customPhrases : [];
    const label = getLabel(el);
    const aria = normalize(el.getAttribute("aria-label") || "");
    const title = normalize(el.getAttribute("title") || "");

    // Phrase matches: only trust short CTA-like labels/attributes (or short banner text).
    // This avoids hiding chats/content that merely mention an upgrade phrase.
    const phraseSources = isInteractive(el) ? [label, aria, title].filter(Boolean) : [text];
    const phraseSourceMax = isInteractive(el) ? 80 : MAX_TEXT;
    const hasPhrase = [...(rule.phrases || []), ...custom].some(phrase => {
      const candidate = normalize(phrase);
      if (candidate.length < 4) return false;
      return phraseSources.some(value => value.length > 0 && value.length <= phraseSourceMax && value.includes(candidate));
    });
    if (hasPhrase) {
      if (el.tagName === "A" && isConversationHref(el.getAttribute("href") || "")) return false;
      return true;
    }

    if (isInteractive(el) && hrefMatches(el, rule)) {
      if (el.tagName === "A" && isConversationHref(el.getAttribute("href") || "")) return false;
      return true;
    }

    // Popup/dialog-specific: hide small modal promos that contain an upgrade CTA/link or upgrade phrase.
    if (isDialogLike(el) && text.length <= 800) {
      const hasEditable = Boolean(el.querySelector("input, textarea, select, [contenteditable='true'], [contenteditable='plaintext-only']"));
      if (!hasEditable) {
        const hasUpgradeCTA = Array.from(el.querySelectorAll("button, a[href], [role='button']")).some(node => {
          if (matchesGenericCTA(node)) return true;
          return hrefMatches(node, rule);
        });
        if (hasUpgradeCTA) return true;

        const dialogPhraseHit = [...(rule.phrases || []), ...custom].some(p => {
          const c = normalize(p);
          return c.length >= 6 && text.includes(c);
        });
        if (dialogPhraseHit) return true;
      }
    }
    return false;
  }

  function shouldHideBySelector(el, rule) {
    const selectors = (rule.selectors || []).filter(Boolean);
    if (!selectors.length || !(el instanceof Element)) return false;
    for (const sel of selectors) {
      try {
        if (el.matches(sel)) return true;
      } catch {
        // ignore bad selector
      }
    }
    return false;
  }

  function isSafeCandidate(el, options = {}) {
    if (!(el instanceof Element)) return false;
    if (el === document.body || el === document.documentElement) return false;
    if (el.matches("input, textarea, select, option, [contenteditable='true'], [contenteditable='plaintext-only']")) return false;
    if (el.closest("[contenteditable='true'], [contenteditable='plaintext-only']")) return false;

    const allowInMessage = options.allowInMessage === true;
    if (!allowInMessage && el.closest("article, [data-message-author-role], [data-testid*='conversation-turn' i]")) return false;
    return true;
  }

  function chooseSmallestUsefulTarget(el, rule) {
    // Hide the CTA itself. For a short CTA inside a compact promo card, hide the card.
    // Never climb into containers that look like navigation/chat lists or message content.
    let target = el;

    // If the promo CTA lives inside a modal/dialog popup, hide the whole popup.
    const dialog = el.closest('[role="dialog"], [role="alertdialog"], [aria-modal="true"]');
    if (dialog && isSafeCandidate(dialog)) {
      const dialogText = getText(dialog);
      if (dialogText.length <= 1200) {
        const hasUpgradeCTA = Array.from(dialog.querySelectorAll("button, a[href], [role='button']")).some(node => {
          return matchesGenericCTA(node) || hrefMatches(node, rule || getRule());
        });
        if (hasUpgradeCTA) return dialog;
      }
    }

    if (isDialogLike(el)) return target;
    const parent = el.parentElement;
    if (
      parent &&
      parent !== document.body &&
      !parent.matches("header, nav, main, aside, footer, form, li, [role='navigation'], [role='menu'], [role='listbox'], [role='listitem'], article, [data-message-author-role]") &&
      !parent.closest("nav, aside, [role='navigation'], [role='menu'], [role='listbox'], article, [data-message-author-role], [data-testid*='conversation-turn' i]")
    ) {
      const hasConversationLink = Array.from(parent.querySelectorAll("a[href]")).some(a => {
        if (a === el) return false;
        return isConversationHref(a.getAttribute("href") || "");
      });
      if (!hasConversationLink) {
        const parentText = normalize(parent.innerText || parent.textContent);
        const controls = parent.querySelectorAll("button, a, [role='button'], input, textarea, select").length;
        // Only collapse one compact wrapper; never climb multiple levels into site navigation.
        if (parentText.length > 0 && parentText.length <= 260 && controls <= 3) target = parent;
      }
    }
    return target;
  }

  function recordOriginalStyle(el) {
    if (state.originalStyles.has(el)) return;
    state.originalStyles.set(el, {
      display: el.style.getPropertyValue("display"),
      priority: el.style.getPropertyPriority("display"),
      ariaHidden: el.getAttribute("aria-hidden")
    });
  }

  function hideElement(el, options = {}) {
    if (!isSafeCandidate(el, options) || el.hasAttribute(HIDDEN_ATTR)) return false;
    recordOriginalStyle(el);
    el.setAttribute(HIDDEN_ATTR, "true");
    el.style.setProperty("display", "none", "important");
    el.setAttribute("aria-hidden", "true");
    state.hiddenNodes.add(el);
    queueStat();
    return true;
  }

  function restoreElement(el) {
    if (!(el instanceof Element) || !el.hasAttribute(HIDDEN_ATTR)) return;
    const original = state.originalStyles.get(el);
    el.removeAttribute(HIDDEN_ATTR);
    if (original) {
      if (original.display) el.style.setProperty("display", original.display, original.priority);
      else el.style.removeProperty("display");
      if (original.ariaHidden === null) el.removeAttribute("aria-hidden");
      else el.setAttribute("aria-hidden", original.ariaHidden);
    } else {
      el.style.removeProperty("display");
      el.removeAttribute("aria-hidden");
    }
    state.hiddenNodes.delete(el);
  }

  function pruneDisconnected() {
    for (const el of Array.from(state.hiddenNodes)) {
      if (!el.isConnected) state.hiddenNodes.delete(el);
    }
  }

  function restoreAll() {
    for (const el of Array.from(state.hiddenNodes)) restoreElement(el);
  }

  function scanRoot(root) {
    if (!(root instanceof Element || root instanceof Document)) return;
    pruneDisconnected();
    const rule = getRule();
    const selectors = [
      "button",
      "a[href]",
      "a",
      "[role='button']",
      "[role='dialog']",
      "[role='alertdialog']",
      "[aria-modal='true']",
      ...(rule.selectors || [])
    ];
    const selector = [...new Set(selectors)].join(",");
    const candidates = [];

    if (root instanceof Element && root.matches(selector)) candidates.push(root);
    try {
      const scope = root instanceof Document ? (root.body || root.documentElement) : root;
      if (scope && scope.querySelectorAll) candidates.push(...scope.querySelectorAll(selector));
    } catch { /* Ignore malformed selectors from a future site rule. */ }

    for (const el of candidates) {
      if (el.hasAttribute(HIDDEN_ATTR)) continue;

      // Never hide conversation/thread links (chat list items).
      if (el.tagName === "A" && isConversationHref(el.getAttribute("href") || "")) continue;

      const selectorMatch = shouldHideBySelector(el, rule);
      const genericCTA = matchesGenericCTA(el);
      // Allow explicit selector/generic CTA matches even inside message containers (they're still CTAs),
      // but never hide actual inputs/editors.
      if (!isSafeCandidate(el, { allowInMessage: selectorMatch || genericCTA })) continue;
      if (!(selectorMatch || genericCTA || hasPromotionSignal(el, rule))) continue;
      hideElement(chooseSmallestUsefulTarget(el, rule), { allowInMessage: selectorMatch || genericCTA });
    }
  }

  function flush() {
    state.scheduled = false;
    const roots = state.pending.size
      ? [...state.pending].filter(node => node && node.isConnected)
      : [document.documentElement];
    state.pending.clear();
    for (const root of roots) scanRoot(root);
  }

  function schedule(roots = []) {
    for (const root of roots) {
      if (root instanceof Element || root instanceof Document) state.pending.add(root);
    }
    if (state.scheduled) return;
    state.scheduled = true;
    requestAnimationFrame(flush);
  }

  function queueStat() {
    state.pendingStatCount += 1;
    if (state.pendingStatCount >= 10) {
      flushStats();
      return;
    }
    if (state.flushTimer) return;
    state.flushTimer = setTimeout(() => {
      state.flushTimer = null;
      flushStats();
    }, 2000);
  }

  async function flushStats() {
    const count = state.pendingStatCount;
    if (!count) return;
    state.pendingStatCount = 0;
    const key = siteKey();
    if (!key) return;
    try {
      const stored = await chrome.storage.local.get(STORAGE_KEYS.stats);
      const stats = mergeSettings({ stats: stored[STORAGE_KEYS.stats] }).stats;
      stats.total = (Number(stats.total) || 0) + count;
      stats.bySite = stats.bySite && typeof stats.bySite === "object" ? stats.bySite : {};
      stats.bySite[key] = (Number(stats.bySite[key]) || 0) + count;
      await chrome.storage.local.set({ [STORAGE_KEYS.stats]: stats });
    } catch {
      // Filtering must continue even if local statistics cannot be saved.
      // Re-queue count so we don't silently lose it on transient errors.
      state.pendingStatCount += count;
      if (!state.flushTimer) {
        state.flushTimer = setTimeout(() => {
          state.flushTimer = null;
          flushStats();
        }, 5000);
      }
    }
  }

  function isEnabled() {
    const key = siteKey();
    return Boolean(key && state.settings.enabled && state.settings.sites?.[key] !== false);
  }

  function applySettings(nextSettings) {
    state.settings = mergeSettings(nextSettings);
    if (!state.ready) return;
    clearLegacyStaticStyles();
    if (!isEnabled()) {
      restoreAll();
      return;
    }
    schedule([document.documentElement]);
  }

  async function refreshSettings() {
    try {
      const settings = await loadSettingsFromStorage();
      applySettings(settings);
    } catch {
      applySettings(DEFAULTS);
    }
  }

  function startObserver() {
    const root = document.body || document.documentElement;
    if (!root) return;
    if (state.observer) state.observer.disconnect();

    state.observer = new MutationObserver(mutations => {
      if (!isEnabled()) return;
      const roots = [];
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          for (const node of mutation.addedNodes) {
            if (node instanceof Element) roots.push(node);
          }
        } else if (mutation.type === "characterData") {
          const parent = mutation.target.parentElement;
          if (parent) roots.push(parent);
        } else if (mutation.type === "attributes" && mutation.target instanceof Element) {
          roots.push(mutation.target);
        }
      }
      if (roots.length) schedule(roots);
    });

    state.observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["href", "aria-label", "title", "data-testid", "role"]
    });
  }

  function clearLegacyStaticStyles() {
    // Deliberately no blanket CSS hiding: selector-based CSS bypasses the
    // candidate safety checks and can hide unrelated controls or message content.
    // Remove any leftover style element from older builds.
    const existing = document.getElementById(STYLE_ID);
    if (existing) existing.remove();
  }

  function init() {
    state.ready = true;
    startObserver();
    refreshSettings().finally(() => {
      clearLegacyStaticStyles();
      if (isEnabled()) schedule([document.documentElement]);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      const relevant = [STORAGE_KEYS.enabled, STORAGE_KEYS.sites, STORAGE_KEYS.customPhrases, STORAGE_KEYS.legacySettings].some(k => changes[k]);
      if (relevant) refreshSettings();
    });

    // Some SPAs replace body after initial load.
    let observedBody = document.body;
    const bodyWatcher = new MutationObserver(() => {
      if (document.body && document.body !== observedBody) {
        observedBody = document.body;
        startObserver();
        if (isEnabled()) schedule([document.documentElement]);
      }
    });
    if (document.documentElement) bodyWatcher.observe(document.documentElement, { childList: true });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushStats();
    });
    window.addEventListener("pagehide", flushStats);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
