/** Foto unggahan kurator. Ukurannya sudah dibatasi saat diunggah. */
export function Photo({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="photo" src={src} alt={alt} loading="lazy" />
}
