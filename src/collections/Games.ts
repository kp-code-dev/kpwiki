import type { CollectionConfig } from 'payload'

import { revalidateGame, revalidateDelete } from './Games/hooks/revalidateGame'
import { syncIGDBGame } from './Games/hooks/syncIGDBGame'

export const Games: CollectionConfig = {
  slug: 'games',

  hooks: {
    beforeChange: [syncIGDBGame],
    afterChange: [revalidateGame],
    afterDelete: [revalidateDelete],
  },

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'franchise', 'developer', 'rating', 'releaseDate', 'featured'],
    group: 'Gaming',
    description:
      'Manage games and Game Details page content. Search IGDB above or check "Fetch / Refresh from IGDB on Save" to auto-fill banner cover, thumbnail, storyline, franchise/series & similar games.',
  },

  access: {
    read: () => true,
  },

  fields: [
    {
      name: 'igdbLookup',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/Games/IGDBLookupField',
        },
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      index: true,
      label: 'Game Title',
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview & Story',
          fields: [
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Short Description (Summary)',
              admin: {
                description:
                  'Main game overview shown in the hero banner and About section of the Game Details page.',
              },
            },
            {
              name: 'storyline',
              type: 'textarea',
              label: 'Storyline',
              admin: {
                description: 'Full plot / storyline section displayed on the Game Details page.',
              },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Additional Wiki Notes / Description',
              admin: {
                description: 'Optional extra gameplay notes or editorial content.',
              },
            },
          ],
        },
        {
          label: 'Game Info & Series',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'developer',
                  type: 'text',
                  index: true,
                  label: 'Developer',
                  admin: { width: '50%' },
                },
                {
                  name: 'publisher',
                  type: 'text',
                  index: true,
                  label: 'Publisher',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'franchise',
                  type: 'text',
                  index: true,
                  label: 'Franchise',
                  admin: {
                    width: '50%',
                    description: 'e.g. Grand Theft Auto, Marvel, Call of Duty',
                  },
                },
                {
                  name: 'series',
                  type: 'text',
                  index: true,
                  label: 'Series / Collection',
                  admin: {
                    width: '50%',
                    description: 'e.g. God of War, Resident Evil, Forza Horizon',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'releaseDate',
                  type: 'date',
                  index: true,
                  label: 'Release Date',
                  admin: { width: '50%' },
                },
                {
                  name: 'rating',
                  type: 'number',
                  min: 0,
                  max: 10,
                  index: true,
                  label: 'IGDB Rating (0–10)',
                  admin: {
                    width: '50%',
                    step: 0.1,
                  },
                },
              ],
            },
            {
              name: 'platforms',
              type: 'select',
              hasMany: true,
              index: true,
              label: 'Platforms',
              options: [
                { label: 'PC (Windows)', value: 'pc' },
                { label: 'PlayStation 5', value: 'ps5' },
                { label: 'PlayStation 4', value: 'ps4' },
                { label: 'Xbox Series X/S', value: 'xbox-series' },
                { label: 'Xbox One', value: 'xbox-one' },
                { label: 'Nintendo Switch', value: 'switch' },
                { label: 'Android', value: 'android' },
                { label: 'iOS', value: 'ios' },
              ],
            },
            {
              name: 'genres',
              type: 'text',
              hasMany: true,
              index: true,
              label: 'Genres',
              admin: {
                description: 'Press Enter after typing each genre (e.g. Action, RPG, Adventure).',
              },
            },
          ],
        },
        {
          label: 'Banner Cover & Media',
          fields: [
            {
              name: 'bannerUrl',
              type: 'text',
              label: 'Wide Banner Cover URL (16:9 Hero Cover - IGDB Artwork)',
              admin: {
                description:
                  'Full-width wide 1080p cover photo shown at the top of the Game Details page (auto-filled from IGDB Artworks / Screenshots).',
              },
            },
            {
              name: 'bannerImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Custom Wide Banner Cover Upload (Optional Override)',
              admin: {
                description:
                  'Upload a custom 16:9 wide banner image to override the IGDB Banner Cover URL.',
              },
            },
            {
              name: 'posterUrl',
              type: 'text',
              label: 'Poster Image URL (Portrait Card / Detail Poster)',
              admin: {
                description:
                  'Used for game cards on /games and the poster card on the Game Details page (falls back to Cover/Banner if empty).',
              },
            },
            {
              name: 'posterImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Custom Poster Image Upload (Optional Override)',
            },
            {
              name: 'coverUrl',
              type: 'text',
              label: 'Thumbnail / Card Cover URL (IGDB)',
              admin: {
                description:
                  'Used for the small thumbnail in the Game Info sidebar and on All Games / Home cards.',
              },
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Custom Thumbnail / Card Cover Upload (Optional Override)',
            },
            {
              name: 'cloudinaryPublicId',
              type: 'text',
              label: 'Cloudinary Public ID (Optional Card Override)',
            },
            {
              name: 'screenshots',
              type: 'array',
              label: 'Screenshots Gallery (16:9)',
              labels: {
                singular: 'Screenshot',
                plural: 'Screenshots',
              },
              fields: [
                {
                  name: 'url',
                  type: 'text',
                  label: 'Screenshot Image URL',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'System Requirements',
          fields: [
            {
              name: 'minRequirements',
              type: 'group',
              label: 'Minimum System Requirements',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'os', type: 'text', label: 'OS', admin: { width: '50%' } },
                    { name: 'processor', type: 'text', label: 'Processor (CPU)', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'memory', type: 'text', label: 'Memory (RAM)', admin: { width: '50%' } },
                    { name: 'graphics', type: 'text', label: 'Graphics (GPU)', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'storage', type: 'text', label: 'Storage', admin: { width: '50%' } },
                    { name: 'directX', type: 'text', label: 'DirectX', admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              name: 'recRequirements',
              type: 'group',
              label: 'Recommended System Requirements',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'os', type: 'text', label: 'OS', admin: { width: '50%' } },
                    { name: 'processor', type: 'text', label: 'Processor (CPU)', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'memory', type: 'text', label: 'Memory (RAM)', admin: { width: '50%' } },
                    { name: 'graphics', type: 'text', label: 'Graphics (GPU)', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'storage', type: 'text', label: 'Storage', admin: { width: '50%' } },
                    { name: 'directX', type: 'text', label: 'DirectX', admin: { width: '50%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Related & Similar Games',
          fields: [
            {
              name: 'relatedGames',
              type: 'relationship',
              relationTo: 'games',
              hasMany: true,
              label: 'Related / Series Games (From KPWiki Database)',
              filterOptions: ({ id }) => {
                if (!id) return true
                return {
                  id: {
                    not_equals: id,
                  },
                }
              },
              admin: {
                description:
                  'Link other games from your database (e.g. sequels, same franchise, or curated picks).',
              },
            },
            {
              name: 'similarGames',
              type: 'array',
              label: 'Similar Games (Auto-synced from IGDB)',
              labels: {
                singular: 'Similar Game',
                plural: 'Similar Games',
              },
              admin: {
                description:
                  'Automatically populated from IGDB Similar Games. Clicking any card opens its Game Details page.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      required: true,
                      label: 'Game Title',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'slug',
                      type: 'text',
                      required: true,
                      label: 'Slug',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'igdbId',
                      type: 'number',
                      label: 'IGDB ID',
                      admin: { width: '33%' },
                    },
                    {
                      name: 'rating',
                      type: 'number',
                      label: 'Rating (0–10)',
                      admin: { width: '33%' },
                    },
                    {
                      name: 'releaseYear',
                      type: 'number',
                      label: 'Release Year',
                      admin: { width: '34%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'bannerUrl',
                      type: 'text',
                      label: 'Landscape Banner URL',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'coverUrl',
                      type: 'text',
                      label: 'Cover Thumbnail URL',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'genres',
                  type: 'text',
                  label: 'Genres Summary',
                },
              ],
            },
          ],
        },
      ],
    },
    // ─── SIDEBAR FIELDS ───────────────────────────────────────────────
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'URL-friendly game identifier (auto-generated from Title if left blank)',
      },
    },
    {
      name: 'igdbId',
      type: 'number',
      unique: true,
      index: true,
      label: 'IGDB Game ID',
      admin: {
        position: 'sidebar',
        description: 'IGDB ID (prevents duplicates & links live IGDB updates)',
      },
    },
    {
      name: 'syncFromIGDB',
      type: 'checkbox',
      defaultValue: false,
      label: 'Fetch / Refresh from IGDB on Save',
      admin: {
        position: 'sidebar',
        description:
          'Check this and click Save to auto-populate wide banner cover, screenshots, storyline, franchise/series & similar games from IGDB.',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      label: 'Featured Game (Game of the Week)',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'curatedScore',
      type: 'number',
      min: 0,
      max: 100,
      index: true,
      label: 'Curated Score (0–100)',
      admin: {
        position: 'sidebar',
        description: 'AI + metadata quality score used to rank Popular / Curated games.',
      },
    },
    {
      name: 'curatedByAi',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      label: 'Curated by AI',
      admin: {
        position: 'sidebar',
        description: 'Automatically checked when scored by AI.',
      },
    },
  ],
}
