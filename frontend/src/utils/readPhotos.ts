export const PHOTO_MAX = 5 * 1024 * 1024

export const isPhoto = (file: File) => file.type.startsWith('image/') && file.size <= PHOTO_MAX

/** The pictures as addresses that can be shown before anything is uploaded. */
export const readPhotos = (files: File[]) =>
  Promise.all(
    files.map(
      (file) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = () => reject(reader.error)
          reader.readAsDataURL(file)
        }),
    ),
  )
