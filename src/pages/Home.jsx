import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiArrowUpRight, FiClock, FiMapPin } from 'react-icons/fi';
import { motion } from 'framer-motion';
import FoodCard from '../components/FoodCard';
import { SAMPLE_FEATURED_ITEMS } from '../data/sampleMenu';
import { api } from '../services/api';

const restaurantSchema = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: 'Jaineela',
  image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85',
  servesCuisine: ['Indian', 'Punjabi', 'Maharashtrian'],
  priceRange: '₹₹',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Sangola',
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
  openingHours: 'Mo-Su 12:00-23:00',
  url: import.meta.env.VITE_SITE_URL || window.location.origin,
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [isDemoMenu, setIsDemoMenu] = useState(false);
  useEffect(() => {
    api.getFeatured()
      .then(setFeatured)
      .catch(() => {
        setFeatured(SAMPLE_FEATURED_ITEMS);
        setIsDemoMenu(true);
      });
  }, []);

  return (
    <>
      <Helmet>
        <title>Jaineela | Digital Menu in Sangola</title>
        <meta name="description" content="Discover Jaineela, a welcoming Indian dining experience in Sangola. Explore the menu and find something made for sharing." />
        <link rel="canonical" href={`${import.meta.env.VITE_SITE_URL || window.location.origin}/`} />
        <script type="application/ld+json">{JSON.stringify(restaurantSchema)}</script>
      </Helmet>
      <section className="hero">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="container hero-content">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="eyebrow hero-eyebrow"><span /> SANGOLA · MAHARASHTRA · INDIA</span>
            <h1>A table worth<br />gathering <i>around.</i></h1>
            <p>Rooted in tradition. Guided by the seasons.<br className="desktop-break" /> Made for the moments that matter.</p>
            <div className="hero-actions">
              <Link className="button button-gold" to="/menu">Explore our menu <FiArrowUpRight /></Link>
              <a className="text-link light-link" href="#visit">Find us</a>
            </div>
          </motion.div>
        </div>
        <a className="hero-scroll" href="#welcome"><span>SCROLL TO DISCOVER</span><FiArrowDown /></a>
        <div className="hero-index">SANGOLA · INDIA</div>
      </section>

      <section className="welcome-section section-pad" id="welcome">
        <div className="container welcome-grid">
          <div className="welcome-copy">
            <span className="eyebrow">A LITTLE ABOUT US</span>
            <h2>Good food is<br />a kind of <i>belonging.</i></h2>
            <p>At Jaineela, we bring the flavours we grew up with to a table made for everyone. Seasonal produce, recipes with a past, and the pleasure of slowing down over a meal.</p>
            <Link className="text-link" to="/menu">Discover the menu <FiArrowUpRight /></Link>
          </div>
          <div className="welcome-photo-wrap">
            <img className="welcome-photo" src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=85" alt="Warm, welcoming dining room at Jaineela" loading="lazy" />
            <div className="photo-caption"><span>01 / 03</span><span>THE ROOM, JUST BEFORE SERVICE</span></div>
            <div className="welcome-stamp" aria-hidden="true"><span>MADE WITH</span><strong>♥</strong><span>IN SANGOLA</span></div>
          </div>
        </div>
      </section>

      <section className="featured-section section-pad">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">FROM OUR KITCHEN</span><h2>Worth coming <i>back for.</i></h2></div>
            <Link className="text-link" to="/menu">View full menu <FiArrowUpRight /></Link>
          </div>
          {isDemoMenu && <p className="inline-notice">Showing sample dishes because the live menu service is unavailable. Prices and availability may differ.</p>}
          {featured.length > 0
            ? <div className="food-grid">{featured.slice(0, 3).map((item, index) => <FoodCard key={item.id} item={item} index={index} />)}</div>
            : <div className="featured-loading"><span className="spinner" /> Preparing the favourites…</div>}
        </div>
      </section>

      <section className="visit-section" id="visit">
        <div className="container visit-grid">
          <div className="visit-intro"><span className="eyebrow">YOUR TABLE IS WAITING</span><h2>Come as you are.<br /><i>Stay a little.</i></h2><Link to="/menu" className="button button-gold">See what&apos;s cooking <FiArrowUpRight /></Link></div>
          <div className="visit-detail"><FiClock /><div><h3>Opening hours</h3><p>Every day<br />12:00 pm – 11:00 pm</p></div></div>
          <div className="visit-detail"><FiMapPin /><div><h3>Find us in Sangola</h3><p>Sangola<br />Maharashtra, India</p><a href="https://maps.google.com/?q=Sangola%2C+Maharashtra" target="_blank" rel="noreferrer">Get directions <FiArrowUpRight /></a></div></div>
        </div>
      </section>
    </>
  );
}
