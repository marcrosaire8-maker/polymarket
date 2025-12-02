import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, Star, Zap, Gift, Truck, 
  ArrowRight, Heart, ShieldCheck, Instagram, Facebook, Quote, HelpCircle, Menu, X 
} from 'lucide-react';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false); // État pour gérer l'ouverture/fermeture du menu mobile

  // Animation des bulles de fond
  useEffect(() => {
    const handleMouseMove = (e) => {
      const blobs = document.querySelectorAll('.blob');
      blobs.forEach(blob => {
        const speed = blob.getAttribute('data-speed');
        const x = (window.innerWidth - e.pageX * speed) / 100;
        const y = (window.innerHeight - e.pageY * speed) / 100;
        blob.style.transform = `translateX(${x}px) translateY(${y}px)`;
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="main-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700;900&display=swap');

        :root {
          --primary: #6366f1;   
          --secondary: #ec4899; 
          --accent: #f59e0b;    
          --dark: #0f172a;      
          --light: #f8fafc;
          --gradient: linear-gradient(135deg, #6366f1 0%, #ec4899 100%);
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body {
          font-family: 'Outfit', sans-serif;
          background-color: var(--light);
          color: var(--dark);
          overflow-x: hidden;
          line-height: 1.6;
        }

        /* --- ANIMATIONS --- */
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-enter {
          animation: fadeInUp 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          opacity: 0;
        }

        .delay-200 { animation-delay: 0.2s; }
        .delay-400 { animation-delay: 0.4s; }

        /* --- FOND ANIMÉ --- */
        .blob-container {
          position: fixed; top: 0; left: 0; width: 100%; height: 100vh; z-index: -1;
          overflow: hidden; pointer-events: none;
        }
        .blob {
          position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.5;
          animation: pulse 8s infinite alternate;
        }
        .blob-1 { top: -10%; left: -10%; width: 500px; height: 500px; background: #a5b4fc; }
        .blob-2 { bottom: -10%; right: -10%; width: 600px; height: 600px; background: #fbcfe8; }
        .blob-3 { top: 50%; left: 50%; width: 300px; height: 300px; background: #fde68a; transform: translate(-50%, -50%); }

        @keyframes pulse { 0% { transform: scale(1); } 100% { transform: scale(1.1); } }

        /* --- NAVBAR --- */
        .navbar {
          display: flex; justify-content: space-between; align-items: center;
          padding: 20px 5%; background: rgba(255,255,255,0.9); backdrop-filter: blur(15px);
          position: sticky; top: 0; z-index: 100; border-bottom: 1px solid rgba(0,0,0,0.1);
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .logo { font-size: 1.8rem; font-weight: 900; color: var(--primary); display: flex; align-items: center; gap: 10px; letter-spacing: -1px; }
        
        .nav-links { display: flex; align-items: center; gap: 20px; }
        .nav-link { text-decoration: none; color: var(--dark); font-weight: 600; font-size: 0.9rem; transition: 0.2s; display: flex; align-items: center; gap: 5px; }
        .nav-link:hover { color: var(--primary); }
        .nav-btn {
          background: var(--dark); color: white; padding: 10px 25px; border-radius: 50px; 
          font-weight: 700; text-decoration: none; transition: 0.3s;
        }
        .nav-btn:hover { background: var(--primary); transform: translateY(-2px); box-shadow: 0 10px 20px rgba(99, 102, 241, 0.4); }

        /* Mobile Menu Toggle */
        .menu-toggle { display: none; background: none; border: none; cursor: pointer; color: var(--dark); }

        /* Mobile Menu Container */
        .mobile-menu {
          display: none; position: absolute; top: 100%; left: 0; width: 100%;
          background: white; box-shadow: 0 10px 20px rgba(0,0,0,0.1); z-index: 90;
          flex-direction: column; padding: 20px 5%; gap: 15px;
          transform: translateY(-10px); opacity: 0; transition: all 0.3s ease-in-out;
        }
        .mobile-menu.open { 
          display: flex; 
          transform: translateY(0);
          opacity: 1;
        }
        .mobile-menu .nav-link, .mobile-menu .nav-btn {
          width: 100%; 
          padding: 15px 0; 
          border-bottom: 1px solid #eee;
          text-align: left;
          justify-content: flex-start;
          border-radius: 0;
          background: none;
          color: var(--dark);
        }
        .mobile-menu .nav-btn {
          background: var(--primary); color: white; text-align: center; justify-content: center;
          border: none; margin-top: 10px;
        }


        /* --- HERO SECTION --- */
        .hero {
          display: flex; align-items: center; justify-content: space-between;
          padding: 60px 5%; min-height: 85vh; flex-wrap: wrap; gap: 40px;
        }
        .hero-text { flex: 1; min-width: 350px; }
        .badge {
          display: inline-block; background: white; color: var(--secondary); 
          padding: 8px 20px; border-radius: 30px; font-weight: 700; font-size: 0.9rem;
          margin-bottom: 20px; box-shadow: 0 5px 15px rgba(236, 72, 153, 0.2);
        }
        .hero-title {
          font-size: clamp(3.5rem, 6vw, 5rem); line-height: 1.1; font-weight: 900; margin-bottom: 25px;
          background: var(--gradient); -webkit-background-clip: text; color: transparent;
        }
        .hero-p { font-size: 1.2rem; margin-bottom: 40px; color: #64748b; max-width: 550px; }
        
        .btn-primary {
          background: var(--gradient); color: white; border: none; padding: 18px 45px; border-radius: 50px;
          font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: 0.3s;
          box-shadow: 0 15px 30px rgba(99, 102, 241, 0.3); display: inline-flex; align-items: center; gap: 10px;
        }
        .btn-primary:hover { transform: scale(1.05) translateY(-3px); box-shadow: 0 20px 40px rgba(99, 102, 241, 0.5); }

        .hero-image-box { flex: 1; min-width: 350px; position: relative; display: flex; justify-content: center; }
        .main-img {
          width: 90%; border-radius: 40px; transform: rotate(3deg);
          box-shadow: 30px 30px 0px rgba(255,255,255,0.5); border: 4px solid white;
          transition: transform 0.5s ease;
        }
        .hero-image-box:hover .main-img { transform: rotate(0deg) scale(1.02); }

        .float-card {
          position: absolute; background: white; padding: 15px 20px; border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1); display: flex; align-items: center; gap: 12px;
          font-weight: 700; color: var(--dark); animation: float 4s infinite ease-in-out;
        }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }

        /* --- TEXT SECTION (CONCEPT) --- */
        .text-section {
          background: white; margin: 40px 5%; padding: 60px; border-radius: 40px;
          text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.03);
        }
        .text-h2 { font-size: 2.5rem; font-weight: 900; margin-bottom: 20px; }
        .text-p { font-size: 1.1rem; color: #64748b; max-width: 800px; margin: 0 auto; }
        .features-list { display:flex; justify-content:'center', gap:'40px', marginTop:'40px', flexWrap:'wrap'}

        /* --- CATALOGUE GRID --- */
        .catalog-section { padding: 80px 5%; }
        .section-title { font-size: 2.5rem; font-weight: 900; margin-bottom: 50px; text-align: center; }
        
        .grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 40px;
        }
        .card {
          background: white; border-radius: 35px; padding: 15px; position: relative;
          transition: 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); border: 2px solid transparent;
        }
        .card:hover { 
          border-color: var(--primary); 
          transform: translateY(-15px); 
          box-shadow: 0 20px 50px rgba(99, 102, 241, 0.2); 
        }
        .card-img-container {
          height: 280px; border-radius: 25px; overflow: hidden; position: relative; margin-bottom: 20px;
        }
        .card-img { width: 100%; height: 100%; object-fit: cover; transition: 0.6s; }
        .card:hover .card-img { transform: scale(1.1); }
        
        .card-content { padding: 0 10px 10px; }
        .card-cat { color: var(--secondary); font-weight: 700; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; }
        .card-title { font-size: 1.4rem; font-weight: 800; margin: 5px 0 5px; }
        .card-desc { font-size: 0.95rem; color: #64748b; margin-bottom: 20px; line-height: 1.4; }
        
        .card-btn {
          width: 100%; background: var(--dark); color: white; border: none; padding: 15px;
          border-radius: 20px; font-weight: 700; cursor: pointer; transition: 0.2s;
          display: flex; justify-content: center; align-items: center; gap: 10px;
        }
        .card-btn:hover { background: var(--primary); transform: scale(1.02); }

        /* --- TESTIMONIALS --- */
        .reviews-section { padding: 0 5% 80px; }
        .review-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; }
        .review-card {
          background: rgba(255,255,255,0.6); padding: 30px; border-radius: 30px;
          border: 1px solid rgba(255,255,255,0.8);
        }
        .review-text { font-style: italic; color: #334155; margin-bottom: 15px; font-size: 1.1rem; }
        .review-author { font-weight: 700; display: flex; align-items: center; gap: 10px; }
        .stars { display: flex; color: #f59e0b; gap: 2px; margin-bottom: 15px; }

        /* --- FOOTER --- */
        footer { background: white; padding: 60px 5%; text-align: center; font-weight: 700; color: #64748b; }

        /* ==================================== */
        /* MEDIA QUERIES (RESPONSIVE)  */
        /* ==================================== */
        @media (max-width: 1024px) {
            /* Général */
            .text-section { padding: 40px; margin: 20px 5%; }
            .section-title { font-size: 2rem; margin-bottom: 30px; }
            .hero-p { font-size: 1.1rem; }
        }

        @media (max-width: 768px) {
            /* NAVBAR */
            .nav-links { display: none; } /* Cacher les liens sur tablette/mobile */
            .menu-toggle { display: block; }

            /* HERO */
            .hero { flex-direction: column; text-align: center; padding: 40px 5%; min-height: auto; }
            .hero-text { min-width: 100%; }
            .hero-title { font-size: 3rem; }
            .hero-p { margin: 20px auto 30px; max-width: 90%; }
            .hero-image-box { min-width: 100%; margin-top: 30px; }
            .main-img { width: 100%; transform: rotate(0deg) !important; box-shadow: 15px 15px 0px rgba(255,255,255,0.5); }
            
            /* Cacher les floating cards sur mobile pour ne pas surcharger */
            .float-card { display: none; }

            /* TEXT SECTION */
            .text-h2 { font-size: 2rem; }
            .features-list > div { margin-bottom: 15px; } /* Ajout d'espacement vertical */

            /* CATALOGUE */
            .grid { grid-template-columns: 1fr; gap: 30px; } /* Une seule colonne */

            /* TÉMOIGNAGES */
            .review-grid { grid-template-columns: 1fr; gap: 20px; }

            /* FOOTER */
            footer { padding: 40px 5%; }
        }
        
        @media (max-width: 480px) {
            .logo { font-size: 1.4rem; gap: 5px; }
            .btn-primary { padding: 15px 30px; font-size: 1rem; }
            .card-title { font-size: 1.2rem; }
        }
      `}</style>

      {/* BLOBS BACKGROUND */}
      <div className="blob-container">
        <div className="blob blob-1" data-speed="2"></div>
        <div className="blob blob-2" data-speed="-2"></div>
        <div className="blob blob-3" data-speed="1"></div>
      </div>

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo"><ShoppingBag size={32} strokeWidth={2.5} /> POLYMARKET</div>
        
        {/* Liens pour grand écran */}
        <div className="nav-links">
          <Link to="/aide" className="nav-link"><HelpCircle size={18}/> Aide</Link>
          <Link to="/login" className="nav-btn">Se Connecter</Link>
        </div>

        {/* Toggle Menu pour mobile */}
        <button className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={32} /> : <Menu size={32} />}
        </button>

        {/* Menu Mobile */}
        <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`}>
          <Link to="/aide" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            <HelpCircle size={18}/> Aide
          </Link>
          <Link to="/login" className="nav-btn" onClick={() => setIsMenuOpen(false)}>
            Se Connecter
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero">
        <div className="hero-text animate-enter">
          <span className="badge">✨ Nouvelle Collection 2024</span>
          <h1 className="hero-title">Le Style. <br/>L'Audace. <br/>Vous.</h1>
          <p className="hero-p">
            Bienvenue chez PolyMarket. Plus qu'une boutique, une sélection pointue d'objets qui racontent une histoire. 
            Tech innovante, mode intemporelle et décoration qui a du caractère.
          </p>
          <Link to="/login" style={{textDecoration:'none'}}>
            <button className="btn-primary">
              Explorer le Catalogue <ArrowRight />
            </button>
          </Link>
        </div>
        <div className="hero-image-box animate-enter delay-200">
          <img 
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800" 
            className="main-img" 
            alt="Fashion Model" 
            // Note: L'animation CSS du hover est maintenue
          />
          <div className="float-card" data-speed="2" style={{ top: '15%', left: '-30px' }}>
            <Zap size={24} fill="#f59e0b" color="#f59e0b" /> Tendance
          </div>
          <div className="float-card" data-speed="1" style={{ bottom: '15%', right: '-30px', animationDelay: '1s' }}>
            <Star size={24} fill="#ec4899" color="#ec4899" /> Top Qualité
          </div>
        </div>
      </header>

      {/* SECTION TEXTE (NOTRE MISSION) */}
      <section className="text-section animate-enter delay-400">
        <h2 className="text-h2">Pourquoi PolyMarket ?</h2>
        <p className="text-p">
          Dans un monde saturé d'options, nous avons fait le choix de la qualité. 
          Nous ne cherchons pas à tout vendre, mais à vendre ce qui compte. 
          Chaque produit de notre catalogue est testé, approuvé et aimé par notre équipe. 
          Nous croyons en un commerce plus juste, plus transparent et surtout, plus excitant.
        </p>
        <div className="features-list" style={{display:'flex', justifyContent:'center', gap:'40px', marginTop:'40px'}}>
          <div style={{display:'flex', alignItems:'center', gap:'10px', fontWeight:'700'}}><Truck color="var(--primary)"/> Livraison 24h</div>
          <div style={{display:'flex', alignItems:'center', gap:'10px', fontWeight:'700'}}><ShieldCheck color="var(--primary)"/> Paiement Sécurisé</div>
          <div style={{display:'flex', alignItems:'center', gap:'10px', fontWeight:'700'}}><Gift color="var(--primary)"/> Service Premium</div>
        </div>
      </section>

      {/* CATALOGUE (AVEC DESCRIPTIONS) */}
      <section className="catalog-section">
        <h2 className="section-title">Coups de Cœur 🔥</h2>
        
        <div className="grid">
          
          {/* Item 1 */}
          <div className="card">
            <div className="card-img-container">
              <img src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=600" className="card-img" alt="Sneakers" />
            </div>
            <div className="card-content">
              <div className="card-cat">Sneakers</div>
              <h3 className="card-title">Air Jordan High</h3>
              <p className="card-desc">L'icône du streetwear, revisitée avec des matériaux premium pour un confort absolu.</p>
              <Link to="/login" style={{textDecoration:'none'}}>
                <button className="card-btn">Découvrir <ArrowRight size={18}/></button>
              </Link>
            </div>
          </div>

          {/* Item 2 */}
          <div className="card">
            <div className="card-img-container">
              <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600" className="card-img" alt="Headphones" />
            </div>
            <div className="card-content">
              <div className="card-cat">Audio</div>
              <h3 className="card-title">Sony Bass Pro</h3>
              <p className="card-desc">Plongez dans votre musique avec une réduction de bruit active de pointe.</p>
              <Link to="/login" style={{textDecoration:'none'}}>
                <button className="card-btn">Découvrir <ArrowRight size={18}/></button>
              </Link>
            </div>
          </div>

          {/* Item 3 */}
          <div className="card">
            <div className="card-img-container">
              <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600" className="card-img" alt="Watch" />
            </div>
            <div className="card-content">
              <div className="card-cat">Accessoire</div>
              <h3 className="card-title">SmartWatch Series 7</h3>
              <p className="card-desc">Restez connecté et suivez votre santé avec élégance, jour après jour.</p>
              <Link to="/login" style={{textDecoration:'none'}}>
                <button className="card-btn">Découvrir <ArrowRight size={18}/></button>
              </Link>
            </div>
          </div>

           {/* Item 4 */}
           <div className="card">
            <div className="card-img-container">
              <img src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=600" className="card-img" alt="Bag" />
            </div>
            <div className="card-content">
              <div className="card-cat">Mode</div>
              <h3 className="card-title">Sac Voyage Cuir</h3>
              <p className="card-desc">Le compagnon idéal pour vos escapades. Robuste, spacieux et tellement chic.</p>
              <Link to="/login" style={{textDecoration:'none'}}>
                <button className="card-btn">Découvrir <ArrowRight size={18}/></button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TÉMOIGNAGES (NOUVEAU) */}
      <section className="reviews-section">
        <h2 className="section-title">Ils nous font confiance 💬</h2>
        <div className="review-grid">
          <div className="review-card">
            <div className="stars"><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/></div>
            <p className="review-text">"J'ai commandé mes sneakers mardi, reçues jeudi matin. Emballage nickel et le produit est conforme. Je recommande !"</p>
            <div className="review-author"><div style={{width:30,height:30,borderRadius:'50%',background:'var(--secondary)'}}></div> Thomas D.</div>
          </div>
          <div className="review-card">
            <div className="stars"><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/></div>
            <p className="review-text">"Le service client est adorable. Ils m'ont aidé à choisir la bonne taille pour mon sac. Une expérience top."</p>
            <div className="review-author"><div style={{width:30,height:30,borderRadius:'50%',background:'var(--primary)'}}></div> Sarah L.</div>
          </div>
          <div className="review-card">
            <div className="stars"><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#f59e0b"/><Star fill="#e2e8f0"/></div>
            <p className="review-text">"Site très fluide et agréable. Les produits technologiques sont vraiment de qualité supérieure."</p>
            <div className="review-author"><div style={{width:30,height:30,borderRadius:'50%',background:'var(--accent)'}}></div> Marc P.</div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div style={{display:'flex', justifyContent:'center', gap:'30px', marginBottom:'20px'}}>
          <Instagram size={24} /> <Facebook size={24} /> <ShoppingBag size={24} />
        </div>
        <p>© 2025 PolyMarket. Tous droits réservés.</p>
      </footer>

    </div>
  );
}