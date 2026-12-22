(() => {
  "use strict";

  const SITES = [
    {
      key: "chatgpt.com",
      name: "ChatGPT",
      hosts: ["chatgpt.com"],
      phrases: ["upgrade to plus", "upgrade to pro", "get plus", "get chatgpt plus", "view plans", "try pro"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "claude.ai",
      name: "Claude",
      hosts: ["claude.ai"],
      phrases: ["upgrade plan", "try claude pro", "upgrade to pro", "get claude pro", "subscribe to pro"],
      hrefHosts: [],
      hrefPaths: ["/upgrade", "/settings/billing"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "gemini.google.com",
      name: "Gemini",
      hosts: ["gemini.google.com"],
      phrases: ["upgrade to google ai plus", "upgrade to google ai pro", "upgrade to google ai", "try google ai pro", "get google ai pro", "upgrade plan", "google ai plus", "google ai pro", "google one"],
      hrefHosts: ["one.google.com"],
      hrefPaths: ["/upgrade", "/one"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]', 'a[href*="one.google.com" i]']
    },
    {
      key: "perplexity.ai",
      name: "Perplexity",
      hosts: ["perplexity.ai", "www.perplexity.ai"],
      phrases: ["upgrade to pro", "try pro", "get perplexity pro", "subscribe to pro", "get pro"],
      hrefHosts: [],
      hrefPaths: ["/pro", "/pricing"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "grok.com",
      name: "Grok",
      hosts: ["grok.com", "www.grok.com"],
      phrases: ["upgrade to premium", "subscribe", "get premium", "upgrade plan", "supergrok"],
      hrefHosts: [],
      hrefPaths: ["/subscribe", "/premium"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "deepseek.com",
      name: "DeepSeek",
      hosts: ["chat.deepseek.com", "deepseek.com", "www.deepseek.com"],
      phrases: ["upgrade plan", "get pro", "subscribe", "go pro"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/subscription"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "qwen.ai",
      name: "Qwen",
      hosts: ["chat.qwen.ai", "qwen.ai", "www.qwen.ai", "qianwen.com", "www.qianwen.com"],
      phrases: ["upgrade plan", "get pro", "subscribe", "upgrade to pro", "premium plan"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/vip", "/subscription"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "chat.mistral.ai",
      name: "Mistral",
      hosts: ["chat.mistral.ai", "mistral.ai", "www.mistral.ai"],
      phrases: ["upgrade to pro", "upgrade plan", "try le chat pro", "get pro", "subscribe to pro"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/subscribe"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "copilot.microsoft.com",
      name: "Microsoft Copilot",
      hosts: ["copilot.microsoft.com", "copilot.com", "www.copilot.com"],
      phrases: ["get copilot pro", "upgrade to copilot pro", "try copilot pro", "copilot pro", "upgrade plan", "go pro"],
      hrefHosts: [],
      hrefPaths: ["/pro", "/upgrade"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "poe.com",
      name: "Poe",
      hosts: ["poe.com", "www.poe.com"],
      phrases: ["subscribe to poe", "upgrade to poe", "get poe subscription", "poe subscription", "upgrade plan"],
      hrefHosts: [],
      hrefPaths: ["/subscribe", "/subscription", "/pricing"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "meta.ai",
      name: "Meta AI",
      hosts: ["meta.ai", "www.meta.ai"],
      phrases: ["upgrade plan", "get premium", "subscribe"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/subscribe"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "kimi.com",
      name: "Kimi",
      hosts: ["kimi.com", "www.kimi.com", "kimi.ai", "www.kimi.ai"],
      phrases: ["upgrade plan", "get premium", "subscribe", "upgrade to pro", "go pro"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/vip", "/subscription"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "duck.ai",
      name: "Duck.ai",
      hosts: ["duck.ai"],
      phrases: ["upgrade plan", "subscribe", "get pro"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/subscription"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "you.com",
      name: "You.com",
      hosts: ["you.com", "www.you.com"],
      phrases: ["upgrade to pro", "get youpro", "try youpro", "upgrade plan", "subscribe"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/subscribe"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "huggingface.co",
      name: "HuggingChat",
      hosts: ["huggingface.co"],
      phrases: ["upgrade to pro", "get pro", "subscribe to pro", "upgrade plan"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/subscribe", "/settings/billing"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "pi.ai",
      name: "Pi",
      hosts: ["pi.ai"],
      phrases: ["upgrade plan", "subscribe", "get pro"],
      hrefHosts: [],
      hrefPaths: ["/pricing", "/upgrade", "/subscribe"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    },
    {
      key: "character.ai",
      name: "Character.AI",
      hosts: ["character.ai", "www.character.ai"],
      phrases: ["upgrade to c.ai+", "get c.ai+", "subscribe to c.ai+", "c.ai+", "upgrade plan"],
      hrefHosts: [],
      hrefPaths: ["/plus", "/pricing", "/subscription", "/upgrade"],
      selectors: ['[data-testid*="upgrade" i]', '[data-testid*="upsell" i]']
    }
  ];

  const DEFAULT_SITES = Object.fromEntries(SITES.map(site => [site.key, true]));

  globalThis.HLUP_SITES = SITES.map(({ key, name, hosts }) => ({ key, name, hosts }));
  globalThis.HLUP_SITE_RULES = Object.fromEntries(SITES.map(site => [site.key, {
    phrases: site.phrases,
    hrefHosts: site.hrefHosts,
    hrefPaths: site.hrefPaths,
    selectors: site.selectors
  }]));
  globalThis.HLUP_DEFAULTS = {
    enabled: true,
    sites: { ...DEFAULT_SITES },
    customPhrases: [],
    stats: {
      total: 0,
      bySite: {}
    }
  };

  globalThis.HLUP_STORAGE_KEYS = {
    enabled: "hlup_enabled",
    sites: "hlup_sites",
    customPhrases: "hlup_customPhrases",
    stats: "hlup_stats",
    legacySettings: "settings"
  };

  globalThis.HLUP_normalizeText = function normalizeText(value) {
    return String(value || "").replace(/\s+/g, " ").trim().toLowerCase();
  };

  globalThis.HLUP_clone = function clone(value) {
    if (typeof structuredClone === "function") return structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  };

  globalThis.HLUP_mergeSettings = function mergeSettings(raw) {
    const defaults = globalThis.HLUP_clone(globalThis.HLUP_DEFAULTS);
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      enabled: typeof source.enabled === "boolean" ? source.enabled : defaults.enabled,
      sites: { ...defaults.sites, ...(source.sites && typeof source.sites === "object" ? source.sites : {}) },
      customPhrases: Array.isArray(source.customPhrases)
        ? source.customPhrases.map(v => String(v).trim()).filter(Boolean).slice(0, 100)
        : defaults.customPhrases,
      stats: {
        total: Number(source.stats?.total) || 0,
        bySite: source.stats?.bySite && typeof source.stats.bySite === "object" ? { ...source.stats.bySite } : {}
      }
    };
  };

  globalThis.HLUP_loadSettings = async function loadSettings() {
    const keys = globalThis.HLUP_STORAGE_KEYS;
    const stored = await chrome.storage.local.get([keys.enabled, keys.sites, keys.customPhrases, keys.stats, keys.legacySettings]);
    const hasNew = stored[keys.enabled] !== undefined || stored[keys.sites] !== undefined || stored[keys.customPhrases] !== undefined || stored[keys.stats] !== undefined;
    const legacy = stored[keys.legacySettings] && typeof stored[keys.legacySettings] === "object" ? stored[keys.legacySettings] : null;
    const source = hasNew ? {
      enabled: stored[keys.enabled],
      sites: stored[keys.sites],
      customPhrases: stored[keys.customPhrases],
      stats: stored[keys.stats]
    } : (legacy || {});
    const merged = globalThis.HLUP_mergeSettings(source);

    // Migrate legacy blob to split keys once.
    if (!hasNew && legacy) {
      try {
        await chrome.storage.local.set({
          [keys.enabled]: merged.enabled,
          [keys.sites]: merged.sites,
          [keys.customPhrases]: merged.customPhrases,
          [keys.stats]: merged.stats
        });
        await chrome.storage.local.remove(keys.legacySettings);
      } catch {
        // Ignore migration failures; merged settings are still usable.
      }
    }
    return merged;
  };

  globalThis.HLUP_saveSettings = async function saveSettings(patch) {
    const keys = globalThis.HLUP_STORAGE_KEYS;
    const payload = {};
    if (Object.prototype.hasOwnProperty.call(patch, "enabled")) payload[keys.enabled] = Boolean(patch.enabled);
    if (Object.prototype.hasOwnProperty.call(patch, "sites")) payload[keys.sites] = { ...patch.sites };
    if (Object.prototype.hasOwnProperty.call(patch, "customPhrases")) payload[keys.customPhrases] = [...patch.customPhrases];
    if (Object.prototype.hasOwnProperty.call(patch, "stats")) payload[keys.stats] = globalThis.HLUP_clone(patch.stats);
    if (Object.keys(payload).length) await chrome.storage.local.set(payload);
  };
})();