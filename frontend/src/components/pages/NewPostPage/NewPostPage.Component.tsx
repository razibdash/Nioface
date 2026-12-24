import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import PostComposer from '@/components/organisms/PostComposer'
import { useAppSelector } from '@/store'
import { useCreatePostMutation } from '@/store/api'

export default function NewPostPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const myName = useAppSelector((state) => state.auth.account?.name ?? '')
  const [createPost, created] = useCreatePostMutation()
  // One key for this page, so pressing again after a lost reply cannot post twice.
  const [onceKey] = useState(() => crypto.randomUUID())

  return (
    <>
      <h1 className="text-xl font-bold">{t('nav.newPost')}</h1>
      <PostComposer
        name={myName}
        onPost={async (text) => {
          await createPost({ text, onceKey }).unwrap()
          navigate('/')
        }}
      />
      {created.isError && (
        <p role="alert" className="text-danger">
          {t('errors.unknown')}
        </p>
      )}
    </>
  )
}
