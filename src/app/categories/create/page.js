import CategoryForm from '@/components/categories/CategoryForm'
import Card from '@/components/ui/Card'

export default function CreateCategoryPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Create Category</h1>
      <Card>
        <CategoryForm />
      </Card>
    </div>
  )
}