/** The small page lists on the website, mirroring the API's validation (CollectionController::COLLECTIONS). */
export type FieldDef = { key: string; label: string; type?: 'text' | 'textarea' | 'select' | 'image'; options?: [string, string][]; optional?: boolean; max?: number }

type CollectionDef = { label: string; where: string; title: string; fields: FieldDef[] }

export const COLLECTIONS = {
  stats: {
    label: 'Homepage stats',
    where: 'The numbers strip under the homepage hero and on About.',
    title: 'label',
    fields: [
      { key: 'label', label: 'Label', max: 60 },
      { key: 'value', label: 'Value', max: 20 }
    ]
  },
  'how-it-works': {
    label: 'Patient journey',
    where: '“From the front desk to the final bill” steps on the homepage.',
    title: 'title',
    fields: [
      { key: 'title', label: 'Step', max: 80 },
      { key: 'description', label: 'Description', type: 'textarea', max: 600 }
    ]
  },
  values: {
    label: 'Values',
    where: '“What we stand for” on About.',
    title: 'title',
    fields: [
      { key: 'title', label: 'Value', max: 80 },
      { key: 'description', label: 'Description', type: 'textarea', max: 600 }
    ]
  },
  pillars: {
    label: 'Product pillars',
    where: 'Short product summaries.',
    title: 'title',
    fields: [
      { key: 'chip', label: 'Chip (2–4 letters)', max: 4 },
      { key: 'title', label: 'Title', max: 80 },
      { key: 'description', label: 'Description', type: 'textarea', max: 600 },
      { key: 'status', label: 'Status', type: 'select', options: [['live', 'Live'], ['beta', 'Beta'], ['coming_soon', 'Coming soon']] }
    ]
  },
  leadership: {
    label: 'Leadership',
    where: '“The people behind it” on About. Use real photos only.',
    title: 'name',
    fields: [
      { key: 'name', label: 'Name', max: 120 },
      { key: 'role', label: 'Role', max: 160 },
      { key: 'bio', label: 'Bio', type: 'textarea', max: 2000 },
      { key: 'photoUrl', label: 'Photo', type: 'image', optional: true }
    ]
  },
  milestones: {
    label: 'Milestones',
    where: 'The timeline on the Milestones page.',
    title: 'heading',
    fields: [
      { key: 'year', label: 'Year', max: 10 },
      { key: 'heading', label: 'Heading', max: 160 },
      { key: 'body', label: 'Description', type: 'textarea', max: 1200 }
    ]
  }
} satisfies Record<string, CollectionDef>

export const collectionDef = (k: CollectionKey): CollectionDef => COLLECTIONS[k]

export type CollectionKey = keyof typeof COLLECTIONS
export const isCollection = (k: string): k is CollectionKey => k in COLLECTIONS
