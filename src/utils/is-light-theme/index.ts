export function isLightTheme(theme: string) {
  let light = theme === 'light';
  if (theme === 'auto') {
    light = window.matchMedia('(prefers-color-scheme: light)').matches;
  }
  return light;
}
