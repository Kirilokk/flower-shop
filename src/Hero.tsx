import { buttonClassName } from './ui/buttonStyles'

function Hero() {
  return (
    <section className="flex items-center justify-between gap-8 px-6 py-16">
      <div className="flex flex-col items-start gap-6 max-w-lg">
        <h1 className="text-4xl font-bold">
          Садово-Огородній центр - найкраще насіння для вашого саду та городу!
        </h1>
        <a href="/products" className={buttonClassName()}>
          Дізнатись більше
        </a>
      </div>
      <img
        src="/orchid.jpeg"
        alt="Орхідея в горщику"
        className="w-80 h-80 object-cover rounded-xl"
      />
    </section>
  )
}

export default Hero
