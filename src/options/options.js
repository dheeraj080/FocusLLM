(() => {
  "use strict";

  const phrases = document.getElementById("phrases");
  const save = document.getElementById("save");
  const saveStatus = document.getElementById("saveStatus");
  const total = document.getElementById("total");
  const bySite = document.getElementById("bySite");
  const reset = document.getElementById("reset");
  const enabledToggle = document.getElementById("enabledToggle");
  const phraseCount = document.getElementById("phraseCount");
  const exportBtn = document.getElementById("export");
  const importInput = document.getElementById("importInput");

  let currentSettings = null;

  function normalizePhrases(text) {
    const seen = new Set();
    const out = [];
    for (const line of String(text || "").split(/\r?\n/)) {
      const value = line.trim();
      const key = value.toLowerCase();
      if (!value || seen.has(key)) continue;
      seen.add(key);
      out.push(value);
      if (out.length >= 100) break;
    }
    return out;
  }

  function renderStats(stats = globalThis.HLUP_DEFAULTS.stats) {
    total.textContent = String(stats.total || 0);
    bySite.replaceChildren();
    const entries = Object.entries(stats.bySite || {}).filter(([, count]) => Number(count) > 0);
    if (!entries.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No hidden promotions recorded yet.";
      bySite.append(empty);
      return;
    }
    const labels = Object.fromEntries(globalThis.HLUP_SITES.map(site => [site.key, site.name]));
    for (const [key, count] of entries) {
      const row = document.createElement("div");
      row.className = "site-stat";
      const name = document.createElement("span");
      name.textContent = labels[key] || key;
      const value = document.createElement("strong");
      value.textContent = String(count);
      row.append(name, value);
      bySite.append(row);
    }
  }

  function render() {
    const settings = currentSettings || globalThis.HLUP_mergeSettings(globalThis.HLUP_DEFAULTS);
    enabledToggle.checked = settings.enabled !== false;
    phrases.value = (settings.customPhrases || []).join("\n");
    phraseCount.textContent = `${normalizePhrases(phrases.value).length} / 100`;
    renderStats(settings.stats);
  }

  function setStatus(message, isError = false) {
    saveStatus.textContent = message;
    saveStatus.style.color = isError ? "#b42318" : "";
    if (!isError && message) setTimeout(() => { if (saveStatus.textContent === message) saveStatus.textContent = ""; }, 1800);
  }

  async function load() {
    currentSettings = await globalThis.HLUP_loadSettings();
    render();
  }

  async function init() {
    await load();

    phrases.addEventListener("input", () => {
      phraseCount.textContent = `${normalizePhrases(phrases.value).length} / 100`;
    });

    enabledToggle.addEventListener("change", async () => {
      try {
        await globalThis.HLUP_saveSettings({ enabled: enabledToggle.checked });
        currentSettings = await globalThis.HLUP_loadSettings();
        render();
      } catch {
        setStatus("Could not save setting", true);
      }
    });

    save.addEventListener("click", async () => {
      try {
        const customPhrases = normalizePhrases(phrases.value);
        await globalThis.HLUP_saveSettings({ customPhrases });
        currentSettings = await globalThis.HLUP_loadSettings();
        render();
        setStatus("Saved");
      } catch {
        setStatus("Could not save phrases", true);
      }
    });

    reset.addEventListener("click", async () => {
      try {
        await globalThis.HLUP_saveSettings({ stats: { total: 0, bySite: {} } });
        currentSettings = await globalThis.HLUP_loadSettings();
        render();
        setStatus("Statistics reset");
      } catch {
        setStatus("Could not reset statistics", true);
      }
    });

    exportBtn.addEventListener("click", async () => {
      try {
        const settings = await globalThis.HLUP_loadSettings();
        const blob = new Blob([JSON.stringify({
          enabled: settings.enabled,
          sites: settings.sites,
          customPhrases: settings.customPhrases
        }, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "hide-llm-upgrade-prompts-settings.json";
        a.click();
        URL.revokeObjectURL(url);
      } catch {
        setStatus("Could not export settings", true);
      }
    });

    importInput.addEventListener("change", async () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const merged = globalThis.HLUP_mergeSettings(parsed);
        await globalThis.HLUP_saveSettings({
          enabled: merged.enabled,
          sites: merged.sites,
          customPhrases: merged.customPhrases
        });
        currentSettings = await globalThis.HLUP_loadSettings();
        render();
        setStatus("Settings imported");
      } catch {
        setStatus("Could not import settings", true);
      } finally {
        importInput.value = "";
      }
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      const keys = globalThis.HLUP_STORAGE_KEYS;
      if (changes[keys.enabled] || changes[keys.sites] || changes[keys.stats] || changes[keys.customPhrases] || changes[keys.legacySettings]) {
        load().catch(() => {});
      }
    });
  }

  init().catch(() => { setStatus("Could not load settings", true); });
})();
