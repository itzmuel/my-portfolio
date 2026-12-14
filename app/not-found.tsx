import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="site-container flex min-h-screen flex-col items-start justify-center gap-5 py-16 text-white">
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-developer-light">404</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Page not found</h1>
      <p className="max-w-xl leading-7 text-slate-300">The page you requested could not be found.</p>
      <Link href="/" className="site-button bg-developer text-white hover:bg-developer/90">
        Return home
      </Link>
    </main>
  );
}
