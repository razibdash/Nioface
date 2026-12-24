export type PostComposerProps = {
  name: string
  avatarUrl?: string
  onPost: (text: string) => void | Promise<unknown>
}
