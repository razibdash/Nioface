import Icon from '@/components/atoms/Icon'
import type { FileInputProps } from './FileInput.Types'

/** Button-like picker for post photos, stories and profile pictures. */
export default function FileInput({ label, icon, accept = 'image/*', multiple, onSelect }: FileInputProps) {
  return (
    <label
      title={icon ? label : undefined}
      className={`inline-flex shrink-0 cursor-pointer items-center rounded-lg font-medium focus-within:ring-2 focus-within:ring-primary ${icon ? 'p-element text-success hover:bg-muted' : 'bg-muted px-card py-element text-text'}`}
    >
      {icon ? <Icon name={icon} /> : label}
      <input
        type="file"
        aria-label={label}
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
