import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import { DecorLayer, Motif } from '@/components/decor/Motifs'
import { photos } from '@/content/photos'
import { ButtonLink } from '@/components/ui/Button'
import { FloatChip } from '@/components/mockups/Screens'
import { DnaHelix } from '@/components/decor/DnaHelix'

export function Hero() {
  return (
    <section id="intro" className="relative isolate overflow-hidden pb-12 pt-8 sm:pt-14 lg:pb-20" aria-labelledby="hero-heading">
      <DecorLayer bleed={false}>
        <Motif kind="cross" rotate={12} opacity={0.9} delay={3} from="up" className="right-4 top-2 h-9 w-9 lg:right-[47%] lg:top-16 lg:h-12 lg:w-12" />
        <Motif kind="ecg" opacity={0.55} delay={2} from="left" className="-left-24 bottom-6 hidden h-12 w-80 lg:block" />
      </DecorLayer>
      <div className="container-page grid items-center gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-4 [&>*]:min-w-0">
        <div className="animate-rise lg:py-10">
          <p className="eyebrow">Record · Dispense · Bill · Heal</p>
          {/* The h1 says plainly what the company does and for whom (audit acceptance criterion 1). */}
          <h1 id="hero-heading" className="mt-7 text-[2.7rem] font-light sm:text-6xl xl:text-[4.4rem]">
            Run your whole facility on <span className="accent-word">one record.</span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted">
            Access Providence Healthcare Systems (Access PHS) builds the software African hospitals, clinics, labs and pharmacies use to
            register patients, document care, dispense safely and get paid.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/products" variant="secondary">
              Explore the products
            </ButtonLink>
            <ButtonLink href="/contact">Book a 30-minute demo</ButtonLink>
          </div>
          <p className="mt-9 flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="size-4.5 text-accent" aria-hidden />
            Role-based access and a full audit trail on every record
          </p>
        </div>

        {/* Visual: a 3D particle helix (the reference's centrepiece) with the people the software is for. */}
        <div className="relative mx-auto h-[25rem] w-full max-w-[36rem] sm:h-[34rem] lg:h-[40rem] lg:max-w-none">
          <div className="absolute left-1/2 top-1/2 size-[19rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line sm:size-[27rem]" aria-hidden />
          <div className="absolute left-1/2 top-1/2 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-line/80 sm:size-[34rem]" aria-hidden />
          <div className="absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gold/10 blur-3xl" aria-hidden />
          <DnaHelix className="absolute inset-0 h-full w-full" />
          <div className="absolute bottom-6 left-0 size-32 overflow-hidden rounded-full border-4 border-white bg-canvas-deep shadow-float sm:bottom-14 sm:left-4 sm:size-44 lg:size-48">
            <Image src={photos.heroDoctor.src} alt={photos.heroDoctor.alt} fill priority sizes="(min-width: 640px) 12rem, 8rem" className="object-cover object-[50%_20%]" />
          </div>
          <CareTeamChip className="absolute right-0 top-4 animate-float sm:right-2 sm:top-16" />
          <FloatChip
            label="Claims ready today"
            value="₦4.2m"
            hint="priced on HMO tariffs"
            spark
            className="absolute bottom-2 right-0 hidden animate-float [animation-delay:1.2s] sm:block lg:bottom-16"
          />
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
