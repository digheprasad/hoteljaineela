import { FiArrowUpRight, FiInstagram, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="eyebrow">A TABLE WORTH GATHERING AROUND</span>
          <h2>Jaineela.</h2>
          <p>Thoughtful Indian cooking, made to be shared.</p>
        </div>
        <div className="footer-column">
          <h3>Find us</h3>
          <p><FiMapPin /> Sangola<br /><span>Maharashtra, India</span></p>
          <a href="https://maps.google.com/?q=Sangola%2C+Maharashtra" target="_blank" rel="noreferrer">Get directions <FiArrowUpRight /></a>
        </div>
        <div className="footer-column">
          <h3>Come by</h3>
          <p>Every day<br /><span>12:00 pm – 11:00 pm</span></p>
          <p>For a warm welcome,<br /><span>come visit us in Sangola.</span></p>
        </div>
        <div className="footer-column footer-social">
          <h3>Follow along</h3>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><FiInstagram /> Instagram <FiArrowUpRight /></a>
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook <FiArrowUpRight /></a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Jaineela. Made with care in Sangola.</span>
        <span>Good food. Better company.</span>
      </div>
    </footer>
  );
}
