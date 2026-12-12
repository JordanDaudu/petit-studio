;(() => {
  let choice = 'System'
  try {
    const v = localStorage.getItem('petit-studio.theme')
    if (['System', 'Light', 'Dark'].includes(v)) choice = v
  } catch {
    /* The system preference works without storage. */
  }
  document.documentElement.dataset.preference = choice
  document.documentElement.dataset.theme =
    choice === 'System'
      ? matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : choice.toLowerCase()
})()
