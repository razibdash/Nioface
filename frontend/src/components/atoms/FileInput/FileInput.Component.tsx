import type { FileInputProps } from './FileInput.Types'

/** Button-like picker for post photos, stories and profile pictures. */
export default function FileInput({ label, accept = 'image/*', multiple, onSelect }: FileInputProps) {
  return (
    <label className="inline-flex cursor-pointer items-center rounded-lg bg-muted px-card py-element font-medium text-text focus-within:ring-2 focus-within:ring-primary">
      {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(event) => {
          onSelect(Array.from(event.target.files ?? []))
          // Lets the same file be chosen again.
          event.target.value = ''
        }}
      />
    </label>
  )
}
