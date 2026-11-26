export default function Loading() {
  return (
    <div className="container-editorial animate-pulse py-20" aria-label="Loading">
      <div className="h-4 w-32 bg-ivory-deep" />
      <div className="mt-6 h-20 w-2/3 bg-ivory-deep" />
      <div className="mt-6 h-4 w-full bg-ivory-deep/70" />
      <div className="mt-3 h-4 w-5/6 bg-ivory-deep/70" />
      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        <div className="aspect-[4/3] bg-ivory-deep" />
        <div className="aspect-[4/3] bg-ivory-deep" />
        <div className="aspect-[4/3] bg-ivory-deep" />
      </div>
    </div>
  );
}
