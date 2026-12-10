import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <section className="container-page max-w-2xl py-24 text-center sm:py-32">
      <p className="eyebrow justify-center">404</p>
      <h1 className="mt-5 text-5xl font-extrabold">This page <span className="accent-word">isn’t here.</span></h1>
      <p className="mt-5 text-lg text-muted">It may have moved. Try the products, or tell us what you were looking for.</p>
      <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/products">See the products</ButtonLink>
        <ButtonLink href="/" variant="secondary">Go home</ButtonLink>
      </div>
    </section>
  )
}
