import MovieForm from '@/components/movies/MovieForm'
import Card from '@/components/ui/Card'

export default function CreateMoviePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Create Movie</h1>
      <Card>
        <MovieForm />
      </Card>
    </div>
  )
}