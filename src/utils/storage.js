const STORAGE_KEY = 'pulseflow_survey_campaign_v1';

export function loadCampaignFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.content || !parsed.styling) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCampaignToStorage(campaign) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err?.name === 'QuotaExceededError'
        ? 'LocalStorage quota exceeded (uploaded media may be too large). Previous saved campaign data is preserved.'
        : 'Unable to persist campaign locally. Previous saved campaign data is preserved.',
    };
  }
}

export function clearCampaignStorage() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
