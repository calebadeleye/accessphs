import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import { DecorLayer, Motif } from '@/components/decor/Motifs'
import { photos } from '@/content/photos'
import { ButtonLink } from '@/components/ui/Button'
import { FloatChip } from '@/components/mockups/Screens'
import { DnaHelix } from '@/components/decor/DnaHelix'

export function Hero() {
  return (
    <section id="intro" className="px-2 pb-4 pt-2 sm:px-3" aria-labelledby="hero-heading">
      {/* A deep-navy panel with light, a fine grid and the glowing helix. */}
      <div className="hero-panel on-dark mx-auto max-w-[96rem]">
        <DecorLayer bleed={false}>
          <Motif kind="ecg" tone="dark" opacity={0.5} delay={2} from="left" className="-left-24 bottom-10 hidden h-12 w-80 lg:block" />
        </DecorLayer>
        <div className="container-page grid items-center gap-2 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:pb-16 [&>*]:min-w-0">
          <div className="animate-rise lg:py-10">
            <p className="eyebrow">Record · Dispense · Bill · Heal</p>
            {/* The h1 says plainly what the company does and for whom (audit acceptance criterion 1). */}
            <h1 id="hero-heading" className="mt-7 text-[2.7rem] font-light sm:text-6xl xl:text-[4.4rem]">
              Run your whole facility on <span className="accent-word">one record.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-white/75">
              Access Providence Healthcare Systems (Access PHS) builds the software African hospitals, clinics, labs and pharmacies use to
              register patients, document care, dispense safely and get paid.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/contact" variant="gold">
                Book a 30-minute demo
              </ButtonLink>
              <ButtonLink href="/products" variant="outlineLight">
                Explore the products
              </ButtonLink>
            </div>
            <p className="mt-9 flex items-center gap-2 text-sm text-white/65">
              <ShieldCheck className="size-4.5 text-brand-gold" aria-hidden />
              Role-based access and a full audit trail on every record
            </p>
          </div>

          {/* Visual: the 3D particle helix (the reference's centrepiece) with the people the software is for. */}
          <div className="relative mx-auto h-[25rem] w-full max-w-[36rem] sm:h-[34rem] lg:h-[40rem] lg:max-w-none">
            <div className="absolute left-1/2 top-1/2 size-[19rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:size-[27rem]" aria-hidden />
            <div className="absolute left-1/2 top-1/2 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10 sm:size-[34rem]" aria-hidden />
            <div className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gold/15 blur-3xl" aria-hidden />
            <DnaHelix tone="dark" className="absolute inset-0 h-full w-full" />
            <div className="absolute bottom-6 left-0 size-32 overflow-hidden rounded-full border-4 border-white/90 bg-navy shadow-float sm:bottom-14 sm:left-4 sm:size-44 lg:size-48">
              <Image src={photos.heroDoctor.src} alt={photos.heroDoctor.alt} fill priority sizes="(min-width: 640px) 12rem, 8rem" className="object-cover object-[50%_20%]" />
            </div>
            <CareTeamChip className="absolute right-0 top-4 animate-float text-ink sm:right-2 sm:top-16" />
            <FloatChip
              label="Claims ready today"
              value="₦4.2m"
              hint="priced on HMO tariffs"
              spark
              className="absolute bottom-2 right-0 hidden animate-float text-ink [animation-delay:1.2s] sm:block lg:bottom-16"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Faces of the people the software is for: deliberately a mixed team. Stock photos, so no names. */
function CareTeamChip({ className = '' }: { className?: string }) {
  const faces = [photos.doctorOffice, photos.pharmacist, photos.clinicianScrubs, photos.nurseTeal]
  return (
    <div className={`glass-strong flex items-center gap-3 rounded-full py-2 pl-2 pr-4 ${className}`}>
      <div className="flex -space-x-3">
        {faces.map(f => (
          <span key={f.src} className="relative size-9 overflow-hidden rounded-full ring-2 ring-white sm:size-10">
            <Image src={f.src} alt="" fill sizes="40px" className="object-cover object-top" />
          </span>
        ))}
      </div>
      <p className="text-[0.7rem] font-semibold leading-tight text-ink">
        One record for
        <br />
        the whole care team
      </p>
    </div>
  )
}
