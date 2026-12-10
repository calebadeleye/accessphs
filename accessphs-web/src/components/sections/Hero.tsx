import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import { DecorLayer, Motif } from '@/components/decor/Motifs'
import { photos } from '@/content/photos'
import { ButtonLink } from '@/components/ui/Button'
import { EmrChartScreen, FloatChip, SafetyAlertCard } from '@/components/mockups/Screens'

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-10 pt-10 sm:pt-16 lg:pb-16">
      {/* Out-of-focus foliage framing the edges, as in the design concept. */}
      <DecorLayer bleed={false}>
        <Motif kind="palm" blur={5} rotate={-24} opacity={0.8} from="left" className="-left-36 top-6 h-56 w-64 sm:-left-60 sm:top-28 sm:h-[28rem] sm:w-[30rem]" />
        <Motif kind="monstera" blur={9} rotate={-135} opacity={0.75} delay={2} from="right" className="-right-36 top-[38rem] h-72 w-64 sm:top-4 lg:-right-28 lg:h-96 lg:w-80" />
        <Motif kind="monstera" blur={3} rotate={40} opacity={0.9} delay={3} from="down" className="-bottom-40 -left-28 h-64 w-56 sm:-left-36 sm:h-[22rem] sm:w-80" />
        <Motif kind="cross" rotate={12} opacity={0.95} delay={4} from="up" className="right-3 top-2 h-10 w-10 lg:right-[46%] lg:top-24 lg:h-16 lg:w-16" />
        <Motif kind="capsule" rotate={-28} opacity={0.9} delay={5} from="down" className="bottom-24 right-[44%] hidden h-8 w-20 lg:block" />
      </DecorLayer>
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.02fr_1fr] lg:gap-8 [&>*]:min-w-0">
        <div className="animate-rise">
          <p className="eyebrow">Record · Dispense · Bill · Heal</p>
          {/* The h1 says plainly what the company does and for whom (audit acceptance criterion 1). */}
          <h1 className="mt-6 text-[2.85rem] font-extrabold sm:text-6xl xl:text-[4.6rem]">
            Run your whole facility on <span className="accent-word">one record.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            Access Providence Healthcare Systems (Access PHS) builds the software African hospitals, clinics, labs and pharmacies use to
            register patients, document care, dispense safely and get paid.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <ButtonLink href="/contact">Book a 30-minute demo</ButtonLink>
            <ButtonLink href="/products" variant="secondary">
              Explore the products
            </ButtonLink>
          </div>
          <p className="mt-8 flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="size-4.5 text-accent" aria-hidden />
            Role-based access and a full audit trail on every record
          </p>
        </div>

        {/* Visual: a clinician inside the arch, the product screen and glass chips floating over her, after the design concept. */}
        <div className="relative mx-auto w-full max-w-[36rem] sm:pb-10 lg:max-w-none">
          <div className="arc inset-x-2 -top-4 bottom-24 sm:inset-x-6" aria-hidden />
          <div className="relative mx-auto aspect-[4/5] w-[82%] overflow-hidden rounded-t-full bg-canvas-deep shadow-float sm:w-[72%]">
            <Image
              src={photos.heroDoctor.src}
              alt={photos.heroDoctor.alt}
              fill
              priority
              sizes="(min-width: 1024px) 28rem, 80vw"
              className="object-cover object-[50%_20%]"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/35 to-transparent" aria-hidden />
          </div>
          <div className="relative -mt-36 px-1 sm:-mt-44 sm:pl-0 sm:pr-16 lg:-ml-6">
            <EmrChartScreen />
          </div>
          <FloatChip
            label="Claims ready today"
            value="₦4.2m"
            hint="priced on HMO tariffs"
            spark
            className="absolute right-0 top-16 hidden animate-float sm:block lg:-right-4"
          />
          <CareTeamChip className="absolute -left-1 top-6 animate-float [animation-delay:0.8s] sm:left-2 sm:top-28 lg:-left-8 lg:top-32" />
          <SafetyAlertCard className="absolute -bottom-12 right-0 hidden animate-float [animation-delay:1.5s] sm:block lg:-right-6" />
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
