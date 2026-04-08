function Footer() {
  return (
    <footer className="shell">
      <div className="mesh-card mb-6 overflow-hidden px-6 py-10 sm:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="eyebrow">TribalCrafts</p>
            <h3 className="mb-3 text-3xl font-semibold">A marketplace rooted in story, skill, and fair trade.</h3>
            <p className="max-w-md text-sm text-stone-600">
              We connect customers with handmade products created by tribal communities while giving artisans direct digital ownership of their work.
            </p>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-stone-500">Categories</div>
            <div className="space-y-2 text-sm text-stone-600">
              <div>Handicrafts</div>
              <div>Jewelry</div>
              <div>Textiles</div>
              <div>Paintings</div>
            </div>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-stone-500">Marketplace Promise</div>
            <div className="space-y-2 text-sm text-stone-600">
              <div>Direct seller ownership</div>
              <div>Curated artisan profiles</div>
              <div>Responsive storefront and admin tools</div>
              <div>Secure JWT-based access control</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
