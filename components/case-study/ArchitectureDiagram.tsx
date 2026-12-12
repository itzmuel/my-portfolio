export function ArchitectureDiagram() {
  return (
    <figure className="mt-8">
      <div className="grid gap-3 rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-6" role="img" aria-labelledby="fixmycity-architecture-caption fixmycity-architecture-alt">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
          <div className="rounded-lg border border-developer/30 bg-developer/8 p-4 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-developer-light">Client</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Flutter mobile application</h3>
            <p className="mt-2 text-sm text-slate-300">Screens Â· routing Â· application services</p>
          </div>
          <div aria-hidden="true" className="hidden items-center text-developer-light md:flex">â†’</div>
          <div className="rounded-lg border border-white/12 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Application layer</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Navigation and services</h3>
            <p className="mt-2 text-sm text-slate-300">go_router Â· auth Â· report Â· location Â· image services</p>
          </div>
        </div>
        <div aria-hidden="true" className="mx-auto h-5 w-px bg-developer/40" />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-white/12 p-4">
            <p className="text-sm font-semibold text-white">Supabase authentication</p>
          </div>
          <div className="rounded-lg border border-white/12 p-4">
            <p className="text-sm font-semibold text-white">Report data Â· PostgreSQL</p>
          </div>
          <div className="rounded-lg border border-white/12 p-4">
            <p className="text-sm font-semibold text-white">Supporting media Â· Supabase Storage</p>
          </div>
        </div>
        <div aria-hidden="true" className="mx-auto h-5 w-px bg-slate-500/40" />
        <div className="mx-auto rounded-lg border border-white/12 px-5 py-3 text-center">
          <p className="text-sm font-semibold text-white">Device capabilities</p>
          <p className="mt-1 text-xs text-slate-300">Location Â· geocoding Â· image selection</p>
        </div>
      </div>
      <figcaption id="fixmycity-architecture-caption" className="mt-4 text-sm leading-6 text-slate-300">
        The mobile interface and application services connect to Supabase authentication, report data and storage. Device location and image capabilities are accessed separately.
      </figcaption>
      <p id="fixmycity-architecture-alt" className="sr-only">
        Flutter mobile application connects through navigation and application services to Supabase authentication, PostgreSQL report data and Supabase Storage, while device location and image capabilities remain separate.
      </p>
    </figure>
  );
}