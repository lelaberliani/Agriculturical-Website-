import { useEffect } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

function PlantLogo({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color: "var(--green-700)" }}
      aria-hidden="true"
    >
      <path d="M7 20h10" />
      <path d="M10 20c5.5-2.5.8-6.4 3-10" />
      <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
      <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
    </svg>
  );
}

// Gambar dengan latar hijau lembut. Jika file belum ada, kotak hijau tetap
// tampil rapi (ikon gambar rusak disembunyikan lewat onError).
function Photo({ src, alt = "" }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  );
}

// Chip kecil yang melayang di atas gambar (seperti "Rain reported" di Planta)
function Chip({ children, tone = "green", className = "" }) {
  return <span className={`pl-chip pl-chip--${tone} ${className}`}>{children}</span>;
}

// Gambar: ganti file di folder client/public/landing/
const STEPS = [
  {
    title: "Ceritakan ruangmu",
    text: "Cahaya, tempat, dan waktu luangmu.",
    img: "/landing/step-1.jpg",
    chip: "☀️ Cahaya sebagian",
  },
  {
    title: "Dapatkan rencana",
    text: "Panduan yang pas untuk tanamanmu.",
    img: "/landing/step-2.jpg",
    chip: "🌿 Kangkung cocok",
  },
  {
    title: "Rawat dan tumbuh",
    text: "Ikuti jadwal, catat perkembangannya.",
    img: "/landing/step-3.jpg",
    chip: "✓ Siram selesai",
  },
];

export default function Landing() {
  const { user } = useAuth();

  // Scroll reveal animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );

    const elements = document.querySelectorAll(".reveal");
    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-shell">
      {/* NAVBAR */}
      <header className="topbar">
        <Link to="/" className="brand">
          <PlantLogo size={26} />
          <span>Nanam</span>
        </Link>

        <nav className="landing-nav-links" aria-label="Main navigation">
          <a href="#jalur">Get Started</a>
          <a href="#cara-kerja">How It Works</a>
          <a href="#fitur">Features</a>
          <a href="#kategori">Plants</a>
        </nav>

        <div className="topbar-user">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              My Garden →
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="landing-hero landing-hero--immersive">
          <div className="landing-hero-media" aria-hidden="true">
            <img src="/landing/hero-garden.jpg" alt="" />
          </div>

          <div className="landing-hero-shade" />

          <div className="landing-hero-inner">
            <div className="landing-hero-copy">
              <span className="landing-pill">
                🌱 Your little gardening companion
              </span>

              <h1 className="landing-title">
                A little greener,
                <br />
                one day at a time.
              </h1>

              <p className="landing-subtitle">
                Mulai kebun pertamamu tanpa bingung harus mulai dari mana.
                Nanam membantumu memilih tanaman dan merawatnya sesuai
                kondisi rumahmu.
              </p>

              <div className="landing-hero-actions">
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="btn btn-primary"
                >
                  {user ? "Lihat Kebunku" : "Mulai Berkebun"}
                </Link>

                {!user && (
                  <Link to="/login" className="btn btn-outline">
                    Sudah Punya Akun?
                  </Link>
                )}
              </div>

              <div className="landing-trust-row">
                <span>✓ Sesuai kondisi rumahmu</span>
                <span>✓ Pengingat perawatan harian</span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= GET STARTED (gaya Planta) ================= */}
        <section id="jalur" className="landing-section pl-section">
          <div className="pl-head reveal">
            <p className="pl-kicker">Find your way to grow</p>
            <h2 className="pl-title">What would you like to grow?</h2>
          </div>

          <div className="pl-paths">
            <Link
              to={user ? "/dashboard" : "/register"}
              className="pl-path pl-path--soft reveal reveal-delay-1"
            >
              <div className="pl-media">
                <Photo src="/landing/path-have.jpg" />
                <Chip className="pl-chip--float-tl">🌿 Sudah punya pilihan</Chip>
                <Chip tone="amber" className="pl-chip--float-bl">
                  ✓ Cocok untuk ruangmu
                </Chip>
              </div>
              <div className="pl-path-body">
                <div>
                  <h3>Find your plant</h3>
                  <p>Cek apakah tanamanmu cocok dengan ruangmu.</p>
                </div>
                <span className="pl-arrow" aria-hidden="true">→</span>
              </div>
            </Link>

            <Link
              to={user ? "/dashboard" : "/register"}
              className="pl-path pl-path--dark reveal reveal-delay-2"
            >
              <div className="pl-media pl-media--inset">
                <Photo src="/landing/path-explore.jpg" />
                <Chip tone="blue" className="pl-chip--float-tl">
                  🔍 Masih mencari
                </Chip>
                <Chip className="pl-chip--float-bl">✨ 3 ide untukmu</Chip>
              </div>
              <div className="pl-path-body">
                <div>
                  <h3>Discover what to grow</h3>
                  <p>Temukan tanaman yang pas untukmu.</p>
                </div>
                <span className="pl-arrow" aria-hidden="true">→</span>
              </div>
            </Link>
          </div>
        </section>

        {/* ================= HOW IT WORKS (gaya Planta) ================= */}
        <section id="cara-kerja" className="landing-section pl-section">
          <div className="pl-head reveal">
            <p className="pl-kicker">Getting started is easy</p>
            <h2 className="pl-title">
              From your first seed
              <br />
              to your little garden
            </h2>
          </div>

          <div className="pl-steps">
            {STEPS.map((step, i) => (
              <article
                key={step.title}
                className={`pl-step reveal reveal-delay-${i + 1}`}
              >
                <div className="pl-media pl-media--tall">
                  <Photo src={step.img} />
                  <Chip className="pl-chip--float-bl">{step.chip}</Chip>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ================= FEATURES (gaya Planta) ================= */}
        <section id="fitur" className="landing-section pl-section">
          <div className="pl-head reveal">
            <p className="pl-kicker">Made for your growing journey</p>
            <h2 className="pl-title">
              Green tools for
              <br />
              first-time growers
            </h2>
          </div>

          <div className="pl-bento">
            {/* Kartu 1: hijau muda, sempit */}
            <article className="pl-card pl-card--soft pl-span-5 reveal reveal-delay-1">
              <div className="pl-media">
                <Photo src="/landing/feat-care.jpg" />
                <Chip tone="red" className="pl-chip--float-tl">
                  🍂 Daun menguning
                </Chip>
                <Chip tone="blue" className="pl-chip--float-bl">
                  💧 Terlalu basah?
                </Chip>
              </div>
              <div className="pl-card-body">
                <h3>Tanaman bermasalah?</h3>
                <p>Ceritakan, lalu dapatkan saran pemulihan.</p>
              </div>
            </article>

            {/* Kartu 2: hijau tua, lebar */}
            <article className="pl-card pl-card--dark pl-span-7 reveal reveal-delay-2">
              <div className="pl-media pl-media--inset">
                <Photo src="/landing/feat-weekly.jpg" />
                <span className="pl-icon-badge" aria-hidden="true">
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 3v18h18" />
                    <path d="m7 15 4-4 3 3 5-6" />
                  </svg>
                </span>
              </div>
              <div className="pl-card-body">
                <h3>Cek mingguan</h3>
                <p>Lihat progres, sesuaikan jadwalmu.</p>
              </div>
            </article>

            {/* Kartu 3: lebar, putih */}
            <article className="pl-card pl-card--white pl-span-7 reveal reveal-delay-1">
              <div className="pl-media">
                <Photo src="/landing/feat-journal.jpg" />
                <Chip className="pl-chip--float-tl">📷 Minggu ke-2</Chip>
                <Chip tone="amber" className="pl-chip--float-br">
                  🌱 Tunas pertama!
                </Chip>
              </div>
              <div className="pl-card-body">
                <h3>Jurnal kebunmu</h3>
                <p>Simpan foto dan catatan tiap perkembangan.</p>
              </div>
            </article>

            {/* Kartu 4: krem, sempit */}
            <article className="pl-card pl-card--cream pl-span-5 reveal reveal-delay-2">
              <div className="pl-media">
                <Photo src="/landing/feat-reminder.jpg" />
                <Chip tone="amber" className="pl-chip--float-tl">
                  🔔 Siram kangkung hari ini
                </Chip>
                <Chip className="pl-chip--float-bl">✓ 2 tugas selesai</Chip>
              </div>
              <div className="pl-card-body">
                <h3>Pengingat harian</h3>
                <p>Tidak ada lagi yang terlupa.</p>
              </div>
            </article>
          </div>
        </section>

        {/* PLANT CATEGORIES */}
        <section id="kategori" className="landing-section pl-section">
          <div className="pl-head reveal">
            <p className="pl-kicker">Explore the possibilities</p>
            <h2 className="pl-title">
              Find something
              <br />
              to grow
            </h2>
          </div>

          <div className="landing-category-grid">
            <article className="category-card reveal reveal-delay-1">
              <div className="category-img-container">
                <img src="/landing/cat-sayur.jpg" alt="Fresh vegetables" />
              </div>
              <div className="category-content">
                <h3>Vegetables</h3>
                <p className="small muted">Kangkung, bayam, sawi, selada</p>
              </div>
            </article>

            <article className="category-card reveal reveal-delay-2">
              <div className="category-img-container">
                <img src="/landing/cat-buah.jpg" alt="Fruits" />
              </div>
              <div className="category-content">
                <h3>Fruits</h3>
                <p className="small muted">Stroberi, tomat ceri, cabai</p>
              </div>
            </article>

            <article className="category-card reveal reveal-delay-3">
              <div className="category-img-container">
                <img src="/landing/cat-herbal.jpg" alt="Herbs" />
              </div>
              <div className="category-content">
                <h3>Herbs</h3>
                <p className="small muted">Kemangi, mint, rosemary, seledri</p>
              </div>
            </article>

            <article className="category-card reveal reveal-delay-4">
              <div className="category-img-container">
                <img src="/landing/cat-hias.jpg" alt="Ornamental plants" />
              </div>
              <div className="category-content">
                <h3>Ornamental Plants</h3>
                <p className="small muted">Sirih gading, monstera, lidah buaya</p>
              </div>
            </article>
          </div>
        </section>

        {/* ================= FINAL CTA (gaya Planta) ================= */}
        <section className="landing-section pl-section reveal reveal-scale">
          <div className="pl-cta">
            <div className="pl-cta-copy">
              <h2>Ready to grow something?</h2>
              <p>Mulai dari satu tanaman.</p>

              <div className="pl-cta-actions">
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="btn pl-btn-light"
                >
                  {user ? "Lihat Kebunku" : "Mulai Berkebun"}
                </Link>
                {!user && (
                  <Link to="/login" className="btn pl-btn-ghost">
                    Login
                  </Link>
                )}
              </div>
            </div>

            <div className="pl-cta-media">
              <Photo src="/landing/cta-garden.jpg" />
              <Chip className="pl-chip--float-bl">🌱 Hari ke-1</Chip>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="brand">
            <PlantLogo size={22} />
            <span>Nanam</span>
          </div>

          <p className="small muted">
            Grow at your own pace. We'll be here to help.
          </p>
        </div>
      </footer>
    </div>
  );
}