import { redirect } from 'next/navigation'

export default function UpcomingGamesRedirect() {
  redirect('/games?category=upcoming')
}
