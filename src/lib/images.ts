/**
 * Reduz uma imagem no navegador antes de enviar (cabe no armazenamento gratuito).
 * Lado maior até `maxSide` pixels, formato WebP. Mantém imagens que já são pequenas.
 */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem (PNG, JPG ou WebP).')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
  if (!blob) throw new Error('Não foi possível preparar a imagem. Tente outra.')
  if (blob.size > 2 * 1024 * 1024) throw new Error('A imagem ficou grande demais mesmo depois de reduzida. Recorte só a parte da questão.')
  return blob
}
