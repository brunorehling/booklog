import { useEffect, useState } from "react"
import ReviewCard from "../components/ReviewCard"
import { getReviews } from "../services/Reviews"
import { getErrorMessage } from "../services/api"
import type { Review } from "../types/ReviewType"

export default function Feed(){
const [reviews, setReviews] = useState<Review[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  useEffect(() => {
    getReviews()
      .then((rs) => setReviews([...rs].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))))
      .catch((e) => setErro(getErrorMessage(e)))
      .finally(() => setCarregando(false))
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-titulo mb-6 text-4xl font-bold text-texto-forte">Reviews</h1>

      {carregando && <p className="font-ui text-texto-2">Carregando reviews…</p>}

      {erro && (
        <p className="font-ui rounded-xl border-2 border-borda bg-superficie p-4 text-texto-2">{erro}</p>
      )}

      {!carregando && !erro && reviews.length === 0 && (
        <p className="font-ui text-texto-2">Nenhuma review ainda.</p>
      )}

      <div className="max-w-3xl">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </main>
)}