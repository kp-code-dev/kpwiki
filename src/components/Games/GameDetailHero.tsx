import Image from 'next/image'
import { FaGamepad } from 'react-icons/fa'

function getCloudinaryUrl(publicId: string, width = 1280): string {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  if (!cloudName) return publicId
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fill,g_auto,w_${width},f_auto,q_auto/${publicId}`
}

export function GameBannerHeroImage({
  bannerUrl,
  cloudinaryPublicId,
  title,
}: {
  bannerUrl?: string | null
  cloudinaryPublicId?: string | null
  title: string
}) {
  const src =
    bannerUrl || (cloudinaryPublicId ? getCloudinaryUrl(cloudinaryPublicId, 1600) : null)

  if (src) {
    return (
      <Image
        src={src}
        alt={`${title} cover banner`}
        fill
        priority
        fetchPriority="high"
        loading="eager"
        quality={80}
        sizes="100vw"
        className="object-cover object-center"
      />
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1b0c10] via-[#0d121c] to-[#080a0f]">
      <FaGamepad className="text-7xl text-white/10" />
    </div>
  )
}

export function GameSidebarThumbnail({
  thumbnailUrl,
  cloudinaryPublicId,
  title,
}: {
  thumbnailUrl?: string | null
  cloudinaryPublicId?: string | null
  title: string
}) {
  const src =
    thumbnailUrl || (cloudinaryPublicId ? getCloudinaryUrl(cloudinaryPublicId, 640) : null)

  if (src) {
    return (
      <Image
        src={src}
        alt={title}
        fill
        loading="lazy"
        quality={75}
        sizes="320px"
        className="object-cover"
      />
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-white/5">
      <FaGamepad className="text-3xl text-white/20" />
    </div>
  )
}
