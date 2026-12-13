const studioPath = '/petit-studio/'

export function countStudioVisit(endpoint: string) {
  if (
    !endpoint ||
    location.origin !== 'https://jordandaudu.github.io' ||
    (location.pathname !== studioPath &&
      location.pathname !== studioPath + 'index.html') ||
    !navigator.onLine ||
    navigator.webdriver
  )
    return

  // A shared caption lives in the URL fragment. Only send the fixed site path.
  void fetch(endpoint + '?p=' + studioPath, {
    mode: 'no-cors',
    credentials: 'omit',
    referrerPolicy: 'origin',
    cache: 'no-store',
  }).catch(() => {
    // A blocked counter or lost connection must never interrupt the editor.
  })
}
