import React from 'react'
import { AssistedSellerForm } from './_components/AssistedSellerForm'
import Container from '@/components/shared/Container'

export default async function AssistedSellerPage({ searchParams }: { searchParams: Promise<{ draft?: string }> }) {
  const { draft } = await searchParams;

  return (
    <Container className='mt-5'>
      {/* the key starts a fresh form whenever another draft is opened */}
      <AssistedSellerForm key={draft ?? "new"} draftId={draft} />
    </Container>
  )
}
