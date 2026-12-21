const nightScenarios = new Set([
  'BAR.webp',
  'CASTILLO.webp',
  'LAGO_SOJA.webp',
  'REINOS_HOMEPAGE.webp',
  'REINO_DULCE.webp',
  'REINO_SALADO.webp',
  'TEMPLO.webp',
])

export function resolveImagePath(src, esNoche = false) {
  const filename = src.split('/').pop()

  if (src.includes('/escenarios/')) {
    const useNightImage = esNoche && nightScenarios.has(filename)
    const scenarioFilename = useNightImage
      ? `${filename.replace(/\.webp$/i, '')} noche.webp`
      : filename
    const folder = useNightImage ? 'escenarios/NOCHE' : 'escenarios'
    return `/img/img/${folder}/${encodeURIComponent(scenarioFilename)}`
  }

  return `/img/img/personajes/${encodeURIComponent(filename)}`
}
