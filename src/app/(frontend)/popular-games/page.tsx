import { redirect } from 'next/navigation'

export default function PopularGamesRedirect() {
  redirect('/games?category=popular')
}
