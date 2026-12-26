interface DeleteButtonProps {
  action: (formData: FormData) => Promise<void>
  id: string
  label: string
  warning: string
}

/** Tombol hapus baru muncul setelah dibuka, supaya tidak tertekan tanpa sengaja. */
export function DeleteButton({ action, id, label, warning }: DeleteButtonProps) {
  return (
    <details className="curator-delete">
      <summary className="button button-danger">{label}</summary>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <p>{warning}</p>
        <button className="button button-danger">Ya, hapus</button>
      </form>
    </details>
  )
}
