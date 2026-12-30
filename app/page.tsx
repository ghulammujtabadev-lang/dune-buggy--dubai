import LeadForm from "@/components/LeadForm";
import PickPackage from "@/components/PickPackage";
import Icon from "@/components/Icon";
import StickyBar from "@/components/StickyBar";
import HeroHeadline from "@/components/HeroHeadline";
import { CHOOSER, FAQ, GUEST_PHOTOS, JOURNEY, MOSAIC, PACKAGES, REVIEWS, SITE, WHY, packageById } from "@/lib/site";
import { waLink } from "@/lib/tracking";
import { asset, IS_PREVIEW } from "@/lib/asset";
import { usd } from "@/lib/market";

const aed = (n: number) => n.toLocaleString("en");
const RatingText = () => SITE.googleRating
  ? <><strong>{SITE.googleRating.score.toFixed(1)}</strong>&nbsp;· {SITE.googleRating.count.toLocaleString("en")} Google reviews</>
  : <>Loved by riders on Google</>;

const WA_TEXT = `Hi ${SITE.brand}! I'd like the price for a dune buggy / quad bike ride.`;
const Stars = () => (
  <span className="stars" role="img" aria-label="5 out of 5 stars">
    {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={16} />)}
  </span>
);

export default function Home() {
  return (
    <>
      {IS_PREVIEW && <div className="preview-note">Preview version: form submissions are not sent to GHL here. The live site sends every lead.</div>}
      <div className="announce">
        <span>🏜️ Winter is the best season to ride the dunes. <strong>Check availability free</strong> in 30 seconds.</span>
      </div>

      <header className="nav">
        <div className="wrap nav-in">
          <a href="#top" aria-label={SITE.brand}><img src={asset("/img/logo-360.webp")} alt={SITE.brand} width={150} height={50} className="logo" /></a>
          <nav className="nav-links" aria-label="Sections">
            <a href="#packages">Rides &amp; prices</a>
            <a href="#experience">How it works</a>
            <a href="#reviews">Reviews</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="nav-cta">
            <a className="nav-wa" data-loc="header" href={waLink(WA_TEXT, SITE.whatsapp)} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
              <Icon name="chat" /> <span>{SITE.whatsappDisplay}</span>
            </a>
            <PickPackage id="" className="btn btn-primary btn-sm">Check availability</PickPackage>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 1. HERO — promise + form above the fold */}
        <section className="hero" id="book">
          <div className="hero-bg" aria-hidden="true">
            <img src={asset("/img/hero-1600.webp")} srcSet={`${asset("/img/hero-828.webp")} 828w, ${asset("/img/hero-1600.webp")} 1600w`} sizes="100vw" alt="" fetchPriority="high" width={1600} height={915} />
          </div>
          <div className="wrap hero-in">
            <div className="hero-copy">
              <div className="rating-chip"><Stars /> <span><RatingText /></span></div>
              <HeroHeadline />
              <ul className="hero-points">
                <li><Icon name="check" /> Priced per vehicle: share a buggy, split the cost</li>
                <li><Icon name="check" /> Guide, helmet &amp; fuel included</li>
                <li><Icon name="check" /> Price &amp; time slot on WhatsApp in minutes</li>
              </ul>
              <div className="hero-proof">
                <Icon name="pin" size={20} />
                <span>Our base: <strong>Al Badayer</strong>, Dubai–Hatta Road · hotel pickup on request</span>
              </div>
            </div>
            <div className="hero-form"><LeadForm /></div>
          </div>
        </section>

        {/* 2. TRUST BAR */}
        <section className="trustbar" aria-label="Why it's safe to book">
          <div className="wrap trust-in">
            <div><Icon name="shield" size={22} /><span><strong>Safety briefing</strong> &amp; guide</span></div>
            <div><Icon name="check" size={22} /><span><strong>Helmet &amp; gear</strong> included</span></div>
            <div><Icon name="car" size={22} /><span><strong>Fuel</strong> included</span></div>
            <div><Icon name="users" size={22} /><span><strong>Price per vehicle</strong>, not per person</span></div>
          </div>
        </section>

        {/* 3. PACKAGES */}
        <section className="sec" id="packages">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">Dune buggy &amp; quad bike Dubai prices</p>
              <h2>Choose your ride</h2>
              <p>Prices are per vehicle: 45 minutes for buggies, 1 hour for quads and dirt bikes. What you see is what you pay.</p>
            </div>
            <div className="pkgs">
              {PACKAGES.map((p) => (
                <article key={p.id} className={`pkg ${p.id === "canam-x3-2" ? "pkg-hot" : ""}`}>
                  <div className="pkg-img">
                    <img src={p.img} alt={p.name} loading="lazy" width={480} height={360} />
                    {p.tag && <span className="pkg-tag">{p.tag}</span>}
                  </div>
                  <div className="pkg-body">
                    <p className="pkg-time"><Icon name="clock" size={14} /> {p.time}</p>
                    <h3>{p.name}</h3>
                    <p className="pkg-blurb">{p.blurb}</p>
                    <ul>{p.includes.map((i) => <li key={i}><Icon name="check" size={16} /> {i}</li>)}</ul>
                    <div className="pkg-foot">
                      <p className="pkg-price"><span>AED {aed(p.price)}<small> / vehicle</small></span><small className="usd">≈ US${usd(p.price)}</small></p>
                      <PickPackage id={p.id} className="btn btn-primary btn-sm">Check dates</PickPackage>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="addons">Want to ride longer? Other durations are available on request. Ask in the form or on WhatsApp.</p>
          </div>
        </section>

        {/* 4. CHOOSER */}
        <section className="sec sec-tint">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">Not sure which one?</p>
              <h2>Find your ride in one tap</h2>
            </div>
            <div className="chooser">
              {CHOOSER.map((c) => {
                const p = packageById(c.pick)!;
                return (
                  <PickPackage key={c.who} id={c.pick} className="choose">
                    <span className="choose-who">{c.who}</span>
                    <span className="choose-pick">{p.name} <em>AED {aed(p.price)}</em></span>
                    <span className="choose-why">{c.why}</span>
                    <span className="choose-go">Select <Icon name="arrow" size={14} /></span>
                  </PickPackage>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. EXPERIENCE TIMELINE */}
        <section className="sec" id="experience">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">How it works</p>
              <h2>From the briefing to the high dunes</h2>
            </div>
            <ol className="journey">
              {JOURNEY.map((j, i) => (
                <li key={j.t}>
                  <img src={j.img} alt={j.t} loading="lazy" width={360} height={270} />
                  <div>
                    <span className="j-n">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{j.t}</h3>
                    <p>{j.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6. WHY */}
        <section className="sec sec-dark">
          <div className="wrap why-grid">
            <div>
              <p className="kicker kicker-l">Why ride with us</p>
              <h2>Real machines, real dunes</h2>
              <p className="lede">From a 570cc quad to the Can-Am Maverick X3 Turbo, pick the ride that suits you. You get a guide and safety gear every time, and one clear price per vehicle.</p>
              <div className="why-list why-list-in">
                {WHY.map((w) => (
                  <div key={w.title}><h3>{w.title}</h3><p>{w.text}</p></div>
                ))}
              </div>
            </div>
            <div className="camp-mosaic" aria-label="Our fleet">
              {MOSAIC.map((m) => <img key={m.img} src={asset(`/img/${m.img}.webp`)} alt={m.alt} loading="lazy" width={360} height={480} />)}
            </div>
          </div>
        </section>

        {/* 7. REVIEWS */}
        <section className="sec" id="reviews">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">Real riders, real reviews</p>
              <h2>What our riders say</h2>
              <p className="g-line"><Stars /> {SITE.googleRating?.url
                ? <a href={SITE.googleRating.url} target="_blank" rel="noopener"><RatingText /></a>
                : SITE.googleRating ? <RatingText /> : "Verified reviews from Google"}</p>
            </div>
            <div className="reviews">
              {REVIEWS.map((r) => (
                <figure key={r.name} className="review">
                  <Stars />
                  <blockquote>“{r.text}”{r.translation && <small className="tr">“{r.translation}” (translation)</small>}</blockquote>
                  <figcaption><span className="av">{r.name[0]}</span>{r.name}<small>Google review</small></figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="guest-strip" aria-label="Our fleet in the desert">
            {/* The list is repeated for the scrolling strip; the copy is hidden from screen readers. */}
            {[...GUEST_PHOTOS, ...GUEST_PHOTOS].map((g, i) => <img key={i} src={asset(`/img/${g.img}.webp`)} alt={i < GUEST_PHOTOS.length ? g.alt : ""} aria-hidden={i < GUEST_PHOTOS.length ? undefined : true} loading="lazy" width={220} height={290} />)}
          </div>
        </section>

        {/* 8. FAQ */}
        <section className="sec sec-tint" id="faq">
          <div className="wrap narrow">
            <div className="sec-head">
              <p className="kicker">Good to know</p>
              <h2>Questions, answered</h2>
            </div>
            {FAQ.map((f) => (
              <details key={f.q} className="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 9. FINAL CTA with second form */}
        <section className="final">
          <div className="final-bg" aria-hidden="true" style={{ backgroundImage: `linear-gradient(90deg, rgba(15,13,11,.92), rgba(15,13,11,.7)), url(${asset("/img/hero-1600.webp")})` }} />
          <div className="wrap final-in">
            <div>
              <h2>Your ride on the red dunes starts here</h2>
              <p>Send your ride, date and group size now. We&apos;ll reply on WhatsApp with your exact price and time slot. Asking is free and you pay nothing now.</p>
              <ul className="hero-points">
                <li><Icon name="check" /> No payment to check availability</li>
                <li><Icon name="check" /> Real person replies, not a bot</li>
                <li><Icon name="check" /> Prefer chatting? <a data-loc="final_text" href={waLink(WA_TEXT, SITE.whatsapp)} target="_blank" rel="noopener">WhatsApp us directly</a></li>
              </ul>
            </div>
            <LeadForm id="lead-form-2" title="Get your price in minutes" />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <img src={asset("/img/logo-360.webp")} alt={SITE.brand} width={150} height={50} className="foot-logo" loading="lazy" />
          <div>
            <p><strong>{SITE.brand}</strong> · Dune buggy, quad bike &amp; dirt bike rides · Al Badayer, Dubai–Hatta Road, Dubai</p>
            <p><Icon name="chat" size={14} /> WhatsApp: <a data-loc="footer" href={waLink(WA_TEXT, SITE.whatsapp)} target="_blank" rel="noopener">{SITE.whatsappDisplay}</a> · <a data-loc="footer" href={`tel:+${SITE.phone}`}>Call us</a> · <a href={`${SITE.mainSite}/contact-us/`}>Contact</a> · <a href={`${SITE.mainSite}/privacy-policy/`}>Privacy policy</a> · <a href={SITE.mainSite}>Main website</a></p>
            <p className="copy">© {new Date().getFullYear()} {SITE.brand}. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <StickyBar>
        <a className="btn btn-wa" data-loc="sticky" href={waLink(WA_TEXT, SITE.whatsapp)} target="_blank" rel="noopener" aria-label="WhatsApp"><Icon name="chat" size={20} /></a>
        <PickPackage id="" className="btn btn-primary">Check availability &amp; price</PickPackage>
      </StickyBar>
    </>
  );
}
