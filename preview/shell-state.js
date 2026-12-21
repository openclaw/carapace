export function readPreference(view, key) {
  try {
    return view.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(view, key, value) {
  try {
    view.localStorage.setItem(key, value);
  } catch {
    // The current page keeps its React state when storage is unavailable or full.
  }
}

export function resolveOpenSidebarAreas(storedValue, currentAreaId) {
  let ids = [];
  try {
    const parsed = JSON.parse(storedValue);
    if (Array.isArray(parsed)) ids = parsed;
  } catch {
    // Ignore a malformed saved disclosure list.
  }
  const areas = new Set(ids);
  if (currentAreaId) areas.add(currentAreaId);
  return areas;
}

export function getScrollFadeState(scrollTop, clientHeight, scrollHeight) {
  const threshold = 1;
  return {
    up: scrollTop > threshold,
    down: scrollTop + clientHeight < scrollHeight - threshold,
  };
}
