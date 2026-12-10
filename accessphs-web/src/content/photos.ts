/*
 * Stock photography, all from Unsplash under the Unsplash License (free commercial use, no attribution required;
 * credited here and in the README anyway). Served from images.unsplash.com through next/image.
 * Replace with Access PHS's own photography of partner facilities when it is available.
 * Never use these faces for named people (testimonials, leadership): that would misrepresent who they are.
 * The set is deliberately multiracial (client request, Dec 2026). Alt text describes the role and scene, never ethnicity.
 */
const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`

export const photos = {
  heroDoctor: {
    src: unsplash('photo-1678695972687-033fa0bdbac9'),
    alt: 'Smiling doctor in a white coat with a stethoscope',
    credit: 'Ato Aikins',
    page: 'https://unsplash.com/photos/a-woman-wearing-a-white-coat-and-a-stethoscope-TPT4pevJEmQ'
  },
  doctorOffice: {
    src: unsplash('photo-1758691463582-11aea602cd4a'),
    alt: 'Smiling doctor with glasses and a stethoscope, arms crossed',
    credit: 'Vitaly Gariev',
    page: 'https://unsplash.com/photos/a-smiling-doctor-with-glasses-and-stethoscope-stands-arms-crossed-XqMo4OlBnh0'
  },
  nurseTeal: {
    src: unsplash('photo-1594824476967-48c8b964273f'),
    alt: 'Nurse in teal scrubs with arms crossed',
    credit: 'Ocho Artex Media',
    page: 'https://unsplash.com/photos/woman-in-teal-medical-scrubs-rm7rZYdl3rY'
  },
  clinicianScrubs: {
    src: unsplash('photo-1622253692010-333f2da6031d'),
    alt: 'Smiling clinician in blue scrubs with a stethoscope',
    credit: 'Bruno Rodrigues',
    page: 'https://unsplash.com/photos/279xIHymPYY'
  },
  nurseNavy: {
    src: unsplash('photo-1770134223774-13b735e29201'),
    alt: 'Smiling nurse in navy scrubs and glasses',
    credit: 'Beatriz Mendez',
    page: 'https://unsplash.com/photos/a-woman-in-blue-scrubs-with-glasses-smiles-_4xStiTXY1o'
  },
  doctorCoat: {
    src: unsplash('photo-1612349317150-e413f6a5b16d'),
    alt: 'Doctor in a white coat with a stethoscope',
    credit: 'Usman Yousaf',
    page: 'https://unsplash.com/photos/pTrhfmj2jDA'
  },
  pharmacist: {
    src: unsplash('photo-1580281657527-47f249e8f4df'),
    alt: 'Pharmacist taking a medicine box from the dispensary shelf',
    credit: 'National Cancer Institute',
    page: 'https://unsplash.com/photos/byGTytEGjBo'
  },
  pharmacyConsult: {
    src: unsplash('photo-1576091358783-a212ec293ff3'),
    alt: 'Pharmacist explaining a prescription to a patient',
    credit: 'National Cancer Institute',
    page: 'https://unsplash.com/photos/pharmacist-showing-pill-bottle-to-woman-NNpo-liY5aU'
  },
  careTeam: {
    src: unsplash('photo-1666886573421-d19e546cfc4e'),
    alt: 'Two clinicians in scrubs reviewing a patient record on a tablet',
    credit: 'Nappy',
    page: 'https://unsplash.com/photos/hr8hIdFQ0uI'
  },
  supportTeam: {
    src: unsplash('photo-1766066014237-00645c74e9c6'),
    alt: 'Support specialist with a headset helping a customer at a computer',
    credit: 'BaljkanN4',
    page: 'https://unsplash.com/photos/a-smiling-woman-wearing-a-headset-at-a-computer-wnpf3Q5pkXA'
  }
} as const

export type Photo = (typeof photos)[keyof typeof photos]
