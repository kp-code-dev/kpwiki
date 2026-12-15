'use client'

import React, { useState } from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'
import type { MappedIGDBGame } from '@/utilities/igdb'

export const IGDBLookupField: React.FC = () => {
  const { dispatchFields, setModified } = useForm()
  const currentTitle = useFormFields(([fields]) => (fields.title?.value as string) || '')
  const currentIgdbId = useFormFields(([fields]) => fields.igdbId?.value as number | undefined)

  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [results, setResults] = useState<MappedIGDBGame[]>([])

  const handleSearch = async (searchById?: number) => {
    setError(null)
    setSuccessMsg(null)

    const effectiveQuery = (query || currentTitle).trim()
    if (!searchById && !effectiveQuery) {
      setError('Enter a game name (or Game Title below) to search IGDB.')
      return
    }

    setLoading(true)
    try {
      const url = searchById
        ? `/next/igdb-search?id=${encodeURIComponent(String(searchById))}`
        : `/next/igdb-search?q=${encodeURIComponent(effectiveQuery)}`

      const res = await fetch(url, { credentials: 'include' })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to search IGDB')
      }

      const games: MappedIGDBGame[] = data.games || []
      setResults(games)

      if (games.length === 0) {
        setError('No matching games found on IGDB.')
      } else if (searchById && games[0]) {
        applyGameToForm(games[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'IGDB search failed')
    } finally {
      setLoading(false)
    }
  }

  const applyGameToForm = (game: MappedIGDBGame) => {
    const updateField = (path: string, value: unknown) => {
      dispatchFields({
        type: 'UPDATE',
        path,
        value,
      })
    }

    updateField('title', game.title)
    updateField('slug', game.slug)
    updateField('igdbId', game.igdbId)
    if (game.bannerUrl) updateField('bannerUrl', game.bannerUrl)
    if (game.coverUrl) updateField('coverUrl', game.coverUrl)
    if (game.shortDescription) updateField('shortDescription', game.shortDescription)
    if (game.storyline) updateField('storyline', game.storyline)
    if (game.description) updateField('description', game.description)
    if (game.releaseDate) updateField('releaseDate', game.releaseDate)
    if (game.developer) updateField('developer', game.developer)
    if (game.publisher) updateField('publisher', game.publisher)
    if (game.franchise) updateField('franchise', game.franchise)
    if (game.series) updateField('series', game.series)
    if (game.rating != null) updateField('rating', game.rating)
    if (game.genres?.length) updateField('genres', game.genres)
    if (game.platforms?.length) updateField('platforms', game.platforms)

    // Enable server-side sync on Save so screenshots & similarGames arrays populate cleanly
    updateField('syncFromIGDB', true)

    setModified(true)
    setResults([])
    setSuccessMsg(
      `Imported "${game.title}" (#${game.igdbId}) — Wide Banner Cover, Franchise/Series, ${game.screenshots.length} screenshots & ${game.similarGames.length} similar games queued on Save.`,
    )
  }

  return (
    <div
      style={{
        marginBottom: '24px',
        padding: '16px',
        borderRadius: '8px',
        border: '1px solid var(--theme-elevation-150)',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <strong style={{ fontSize: '14px' }}>Fetch Game Details from IGDB</strong>
          <div style={{ fontSize: '12px', opacity: 0.75, marginTop: '2px' }}>
            Search IGDB to auto-fill Wide Banner Cover, Thumbnail, Storyline, Franchise/Series,
            Developer, Publisher, Platforms, Genres, Rating, Screenshots &amp; Similar Games.
          </div>
        </div>

        {currentIgdbId ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSearch(Number(currentIgdbId))}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid var(--theme-elevation-250)',
              background: 'var(--theme-elevation-100)',
              color: 'var(--theme-text)',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {loading ? 'Refreshing...' : `Refresh IGDB #${currentIgdbId}`}
          </button>
        ) : null}
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleSearch()
            }
          }}
          placeholder={
            currentTitle
              ? `Search IGDB (default: "${currentTitle}")...`
              : 'Type game name (e.g. Elden Ring, Red Dead Redemption 2, GTA VI)...'
          }
          style={{
            flex: '1 1 260px',
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid var(--theme-elevation-200)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-text)',
            fontSize: '13px',
          }}
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => handleSearch()}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            background: '#dc2626',
            color: '#fff',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {loading ? 'Searching IGDB...' : 'Search IGDB'}
        </button>
      </div>

      {error && (
        <div style={{ marginTop: '10px', color: '#ef4444', fontSize: '12px', fontWeight: 500 }}>
          {error}
        </div>
      )}

      {successMsg && (
        <div style={{ marginTop: '10px', color: '#22c55e', fontSize: '12px', fontWeight: 500 }}>
          {successMsg}
        </div>
      )}

      {results.length > 0 && (
        <div
          style={{
            marginTop: '12px',
            display: 'grid',
            gap: '8px',
            maxHeight: '340px',
            overflowY: 'auto',
          }}
        >
          {results.map((g) => (
            <div
              key={g.igdbId}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: '1px solid var(--theme-elevation-150)',
                background: 'var(--theme-elevation-0)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                {g.bannerUrl || g.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={g.bannerUrl || g.coverUrl}
                    alt={g.title}
                    style={{
                      width: '72px',
                      height: '42px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '72px',
                      height: '42px',
                      borderRadius: '4px',
                      background: 'var(--theme-elevation-150)',
                      flexShrink: 0,
                    }}
                  />
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>
                    {g.title}{' '}
                    <span style={{ opacity: 0.6, fontWeight: 400 }}>
                      ({g.releaseDate ? new Date(g.releaseDate).getFullYear() : 'TBA'})
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', opacity: 0.75 }}>
                    ID #{g.igdbId}
                    {g.franchise || g.series ? ` • ${g.franchise || g.series}` : ''}
                    {g.developer ? ` • ${g.developer}` : ''}
                    {g.rating != null ? ` • ★ ${g.rating}/10` : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => applyGameToForm(g)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '5px',
                  border: '1px solid #dc2626',
                  background: 'transparent',
                  color: '#ef4444',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                Import Fields
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default IGDBLookupField
