(() => {
  "use strict";

  const sites = globalThis.HLUP_SITES;
  const toggle = document.getElementById("globalToggle");
  const statusText = document.getElementById("statusText");
  const siteList = document.getElementById("siteList");
  const totalCount = document.getElementById("totalCount");

  let currentSettings = null;
  let currentTabSiteKey = null;

  function siteKeyFromHostname(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/^www\./, "");
    for (const site of sites) {
      if ((site.hosts || []).some(h => String(h).toLowerCase().replace(/^www\./, "") === host)) return site.key;
    }
    return null;
  }

  async function getActiveSiteKey() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = tabs[0]?.url;
      if (!url) return null;
      return siteKeyFromHostname(new URL(url).hostname);
    } catch {
      return null;
    }
  }

  async function load() {
    currentSettings = await globalThis.HLUP_loadSettings();
    if (currentTabSiteKey === null) currentTabSiteKey = await getActiveSiteKey();
    render();
  }

  function render() {
    const settings = currentSettings || globalThis.HLUP_mergeSettings(globalThis.HLUP_DEFAULTS);
    toggle.checked = settings.enabled !== false;
    const siteEnabled = currentTabSiteKey ? settings.sites[currentTabSiteKey] !== false : null;
    if (!toggle.checked) {
      statusText.textContent = "Filtering is paused";
    } else if (currentTabSiteKey) {
      const siteName = sites.find(s => s.key === currentTabSiteKey)?.name || currentTabSiteKey;
      statusText.textContent = siteEnabled ? `Active on ${siteName}` : `Paused on ${siteName}`;
    } else {
      statusText.textContent = "Upgrade prompts are being hidden";
    }
    totalCount.textContent = String(settings.stats?.total || 0);
    siteList.replaceChildren();

    for (const site of sites) {
      const row = document.createElement("div");
      row.className = "site-row";
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = settings.sites[site.key] !== false;
      checkbox.disabled = !settings.enabled;
      checkbox.addEventListener("change", async () => {
        const fresh = await globalThis.HLUP_loadSettings();
        fresh.sites[site.key] = checkbox.checked;
        await globalThis.HLUP_saveSettings({ sites: fresh.sites });
        currentSettings = fresh;
        render();
      });
      const name = document.createElement("span");
      name.textContent = site.name;
      label.append(checkbox, name);

      if (site.key === currentTabSiteKey) {
        const badge = document.createElement("span");
        badge.className = "current-badge";
        badge.textContent = "current";
        row.append(label, badge);
      } else {
        row.append(label);
      }
      siteList.append(row);
    }
  }

  async function init() {
    await load();

    toggle.addEventListener("change", async () => {
      const fresh = await globalThis.HLUP_loadSettings();
      fresh.enabled = toggle.checked;
      await globalThis.HLUP_saveSettings({ enabled: fresh.enabled });
      currentSettings = fresh;
      render();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      const keys = globalThis.HLUP_STORAGE_KEYS;
      if (changes[keys.enabled] || changes[keys.sites] || changes[keys.stats] || changes[keys.customPhrases] || changes[keys.legacySettings]) {
        load().catch(() => {});
      }
    });
  }

  init().catch(() => { statusText.textContent = "Could not load settings"; });
})();
