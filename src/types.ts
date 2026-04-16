export interface Demo {
  id: string
  pubkey: string
  authorName: string
  authorAvatar?: string
  title: string
  description: string
  mediaUrl?: string
  mediaType?: 'video' | 'image'
  createdAt: number
  noteId: string
}
