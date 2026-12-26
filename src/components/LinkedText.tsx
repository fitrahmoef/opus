/** Tulisan dari kurator: baris kosong memisahkan paragraf, ## membuat judul, alamat web jadi tautan. */
export function LinkedText({ content }: { content: string }) {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) =>
      line.startsWith('## ') ? (
        <h2 key={index}>{line.slice(3)}</h2>
      ) : (
        <p key={index}>
          {line.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:)])/).map((part, position) =>
            position % 2 === 1 ? (
              <a key={position} href={part}>
                {part.replace(/^https?:\/\//, '')}
              </a>
            ) : (
              part
            ),
          )}
        </p>
      ),
    )
}
