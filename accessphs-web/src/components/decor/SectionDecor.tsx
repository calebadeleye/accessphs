import { DecorLayer, Motif } from './Motifs'

/*
 * Ready-made arrangements of leaves and medical motifs for section edges.
 * Positions sit in the page gutters so they never compete with copy. Phones get smaller pieces pulled further on-screen, with at least one medical motif per section.
 * Usage: give the section `relative isolate`, then render <SectionDecor variant="..." /> inside it.
 */
export type DecorVariant = 'page' | 'leaf-left' | 'leaf-right' | 'pulse' | 'lab' | 'care' | 'navy'

export function SectionDecor({ variant }: { variant: DecorVariant }) {
  switch (variant) {
    case 'page':
      // Inner-page heroes: a frond, a glass cross and a heartbeat trace.
      return (
        <DecorLayer>
          <Motif kind="palm" blur={6} rotate={-24} opacity={0.7} from="left" className="-left-36 top-0 h-56 w-64 sm:-left-72 sm:h-96 sm:w-[26rem]" />
          <Motif kind="cross" rotate={14} opacity={0.95} delay={1} from="up" className="right-2 top-6 h-16 w-16 sm:right-8 sm:h-24 sm:w-24" />
          <Motif kind="capsule" rotate={-30} opacity={0.9} delay={2} from="right" className="right-3 top-40 h-6 w-14 sm:right-28 sm:h-8 sm:w-20" />
          <Motif kind="ecg" opacity={0.8} delay={2} from="right" className="-right-24 bottom-0 h-10 w-72 lg:-right-10 lg:h-14 lg:w-[26rem]" />
          <Motif kind="monstera" blur={12} rotate={-140} opacity={0.5} delay={3} from="right" className="-right-56 -top-10 hidden h-80 w-72 xl:block" />
        </DecorLayer>
      )
    case 'leaf-left':
      return (
        <DecorLayer>
          <Motif kind="monstera" blur={6} rotate={32} opacity={0.8} from="left" className="-left-32 top-[24rem] h-60 w-56 sm:-left-64 sm:top-32 sm:h-80 sm:w-72" />
          <Motif kind="dna" rotate={18} opacity={0.8} delay={1} from="right" className="-right-5 top-0 h-48 w-14 md:-right-4 md:h-80 md:w-24 lg:-right-14" />
          <Motif kind="molecule" rotate={10} opacity={0.75} delay={2} from="down" className="-bottom-10 right-1/3 hidden h-28 w-28 lg:block" />
        </DecorLayer>
      )
    case 'leaf-right':
      return (
        <DecorLayer>
          <Motif kind="monstera" blur={5} rotate={-38} opacity={0.8} from="right" className="-right-32 top-16 h-60 w-56 sm:-right-52 sm:h-72 sm:w-64" />
          <Motif kind="cross" rotate={-10} opacity={0.95} delay={1} from="left" className="-left-2 top-4 h-16 w-16 sm:-left-14 sm:h-28 sm:w-28" />
          <Motif kind="capsule" rotate={24} opacity={0.85} delay={2} from="left" className="-left-4 bottom-6 h-7 w-16 lg:-left-16 lg:bottom-10 lg:h-10 lg:w-24" />
        </DecorLayer>
      )
    case 'pulse':
      return (
        <DecorLayer>
          <Motif kind="ecg" opacity={0.75} from="left" className="-bottom-8 left-[8%] h-16 w-[26rem] sm:w-[40rem]" />
          <Motif kind="stethoscope" rotate={-14} opacity={0.75} delay={1} from="right" className="-right-8 top-0 h-28 w-24 md:-right-6 md:h-48 md:w-40 lg:-right-20" />
          <Motif kind="palm" blur={8} rotate={150} opacity={0.55} delay={2} from="left" className="-bottom-16 -left-44 h-56 w-64 md:-left-64 md:h-72 md:w-80" />
        </DecorLayer>
      )
    case 'lab':
      return (
        <DecorLayer>
          <Motif kind="molecule" rotate={-12} opacity={0.75} from="left" className="-left-4 top-0 h-24 w-24 sm:-left-16 sm:h-36 sm:w-36" />
          <Motif kind="dna" rotate={-20} opacity={0.8} delay={1} from="up" className="-right-5 top-10 h-56 w-14 md:-right-2 md:h-96 md:w-24 lg:-right-16" />
          <Motif kind="monstera" blur={9} rotate={210} opacity={0.6} delay={2} from="right" className="-bottom-24 -right-36 h-64 w-56 lg:-right-48 lg:h-80 lg:w-72" />
        </DecorLayer>
      )
    case 'care':
      return (
        <DecorLayer>
          <Motif kind="palm" blur={5} rotate={200} opacity={0.75} from="right" className="-right-44 top-0 h-64 w-72 sm:-right-64 sm:h-96 sm:w-[26rem]" />
          <Motif kind="cross" rotate={8} opacity={0.95} delay={1} from="up" className="-left-2 bottom-8 h-16 w-16 sm:-left-14 sm:h-28 sm:w-28" />
          <Motif kind="capsule" rotate={-50} opacity={0.85} delay={2} from="down" className="-bottom-4 left-1/3 h-7 w-16 lg:left-1/4 lg:h-10 lg:w-24" />
        </DecorLayer>
      )
    case 'navy':
      return (
        <DecorLayer bleed={false}>
          <Motif kind="palm" tone="dark" blur={4} rotate={160} opacity={0.9} from="left" className="-bottom-16 -left-24 h-64 w-72" />
          <Motif kind="monstera" tone="dark" blur={8} rotate={-150} opacity={0.85} delay={2} from="right" className="-right-16 -top-20 h-72 w-64" />
          <Motif kind="ecg" tone="dark" opacity={0.7} delay={1} from="left" className="bottom-4 left-1/4 h-8 w-56 lg:bottom-6 lg:left-1/3 lg:h-12 lg:w-80" />
          <Motif kind="cross" tone="dark" rotate={12} opacity={0.9} delay={3} from="up" className="right-6 top-5 h-9 w-9 sm:right-1/3 sm:top-6 sm:h-12 sm:w-12" />
        </DecorLayer>
      )
  }
}
