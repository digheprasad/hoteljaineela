import { motion } from 'framer-motion';

export default function CategoryFilter({ categories, activeCategory, onSelect }) {
  return (
    <div className="category-scroll" aria-label="Food categories">
      {categories.map((category) => (
        <button key={category.slug} className={`category-pill ${activeCategory === category.slug ? 'selected' : ''}`} onClick={() => onSelect(category.slug)} aria-pressed={activeCategory === category.slug}>
          {category.name}
          {activeCategory === category.slug && <motion.span layoutId="category-active" className="category-active-indicator" />}
        </button>
      ))}
    </div>
  );
}
