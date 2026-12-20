import { buttonClassName } from './ui/buttonStyles'

function Hero() {
  return (
    <section className="flex flex-col gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col items-start gap-6 max-w-lg">
        <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
          Садово-Огородній центр - найкраще насіння для вашого саду та городу!
        </h1>
        <a href="/products" className={buttonClassName()}>
          Дізнатись більше
        </a>
      </div>
      <img
        src="/orchid.webp"
        width={320}
        height={320}
        fetchPriority="high"
        alt="Орхідея в горщику"
        className="aspect-square w-full max-w-xs rounded-xl object-cover md:w-80 md:shrink-0"
      />
    </section>
  )
}

export default Hero
