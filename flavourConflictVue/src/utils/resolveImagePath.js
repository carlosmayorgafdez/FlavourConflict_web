export function resolveImagePath(src, esNoche = false) {
  const filename = src.split('/').pop()

  if (/\.(?:jpe?g)$/i.test(filename)) {
    const scenarioFilename = esNoche
      ? `${filename.replace(/\.(?:jpe?g)$/i, '')} noche.jpeg`
      : filename
    const folder = esNoche ? 'escenarios/NOCHE' : 'escenarios'
    return `/img/${folder}/${encodeURIComponent(scenarioFilename)}`
  }

  return `/img/personajes/${encodeURIComponent(filename)}`
}
