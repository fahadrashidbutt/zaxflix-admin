'use client'

import CategoryForm from '@/components/categories/CategoryForm'
import Card from '@/components/ui/Card'
import { useParams } from 'next/navigation'

export default function EditCategoryPage() {
  const params = useParams()
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Edit Category</h1>
      <Card>
        <CategoryForm categoryId={params.id} />
      </Card>
    </div>
  )
}