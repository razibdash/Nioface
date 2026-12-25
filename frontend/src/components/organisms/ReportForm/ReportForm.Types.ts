import type { ReportReason } from '@/mocks/postExtras'

export type ReportFormProps = {
  onSend: (reason: ReportReason) => void
  onCancel: () => void
}
