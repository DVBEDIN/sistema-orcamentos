/**
 * Utilitários de imagem.
 *
 * O logotipo é guardado como data URL (base64) na tabela de configurações.
 * Antes de salvar, redimensionamos no próprio navegador: isso evita mandar
 * uma foto de 4 MB para o banco e mantém o PDF leve.
 */

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () =>
      reject(new Error('Não foi possível ler o arquivo selecionado.'))

    reader.readAsDataURL(file)
  })
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () =>
      reject(new Error('O arquivo selecionado não é uma imagem válida.'))

    image.src = source
  })
}

/**
 * Converte o arquivo escolhido em data URL pequena.
 *
 * - reduz para caber em `maxWidth` × `maxHeight`, mantendo a proporção;
 * - usa PNG (preserva transparência) e, se ainda ficar grande, JPEG com fundo
 *   branco;
 * - recusa o resultado acima de `maxChars`, que é o limite da coluna.
 */
export async function fileToLogoDataUrl(
  file,
  { maxWidth = 400, maxHeight = 200, maxChars = 400000 } = {},
) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem (PNG, JPG ou WebP).')
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('A imagem selecionada deve ter no máximo 5 MB.')
  }

  const original = await readFileAsDataUrl(file)
  const image = await loadImage(original)

  const scale = Math.min(
    1,
    maxWidth / image.naturalWidth,
    maxHeight / image.naturalHeight,
  )
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Seu navegador não conseguiu processar a imagem.')
  }

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, width, height)

  let result = canvas.toDataURL('image/png')

  if (result.length > maxChars) {
    // JPEG não tem transparência: pinta o fundo de branco antes de converter.
    context.globalCompositeOperation = 'destination-over'
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    result = canvas.toDataURL('image/jpeg', 0.85)
  }

  if (result.length > maxChars) {
    throw new Error(
      'A imagem ficou grande demais mesmo depois de reduzida. Tente uma imagem mais simples.',
    )
  }

  return result
}
