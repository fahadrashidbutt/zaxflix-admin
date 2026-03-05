'use client'

import MovieForm from '@/components/movies/MovieForm'
import Card from '@/components/ui/Card'
import { useParams } from 'next/navigation'

export default function EditMoviePage() {
  const params = useParams()
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Edit Movie</h1>
      <Card>
        <MovieForm movieId={params.id} />
      </Card>
    </div>
  )
}