import { motion } from 'framer-motion';
import { assetUrl } from '../services/api';

const formatPrice = (price) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(price);

export default function FoodCard({ item, index = 0 }) {
  return (
    <motion.article className={`food-card ${!item.available ? 'unavailable' : ''}`} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.42, delay: Math.min(index % 3, 2) * 0.07 }}>
      <div className="food-image-wrap">
        <img src={assetUrl(item.image_url)} alt={item.name} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.src = '/food-placeholder.svg'; }} />
        <span className={`diet-dot ${item.type === 'veg' ? 'veg' : 'non-veg'}`} aria-label={item.type === 'veg' ? 'Vegetarian' : 'Non-vegetarian'} title={item.type === 'veg' ? 'Vegetarian' : 'Non-vegetarian'} />
        {item.available && <span className="availability-label">Available</span>}
        <div className="food-labels">
          {item.bestseller && <span className="food-label">Bestseller</span>}
          {item.chef_special && <span className="food-label special">Chef&apos;s pick</span>}
        </div>
        {!item.available && <span className="unavailable-label">Currently unavailable</span>}
      </div>
      <div className="food-card-content">
        <div className="food-title-row"><h3>{item.name}</h3><span>{formatPrice(item.price)}</span></div>
        <p>{item.description}</p>
      </div>
    </motion.article>
  );
}
