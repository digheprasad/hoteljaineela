import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import CategoryFilter from '../components/CategoryFilter';
import FoodCard from '../components/FoodCard';
import SearchBar from '../components/SearchBar';
import useMenuData from '../hooks/useMenuData';

export default function Menu() {
  const { categories, items, loading, isDemoMenu } = useMenuData();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');

  const visibleItems = useMemo(() => items.filter((item) => {
    const categoryMatches = activeCategory === 'all' || item.category_slug === activeCategory;
    const query = search.trim().toLowerCase();
    return categoryMatches && (!query || `${item.name} ${item.description} ${item.category_name}`.toLowerCase().includes(query));
  }), [items, activeCategory, search]);

  return (
    <>
      <Helmet>
        <title>Jaineela Menu | Sangola</title>
        <meta name="description" content="Explore the Jaineela menu in Sangola, with Indian favourites, comforting curries, biryani and seasonal dishes." />
        <link rel="canonical" href={`${import.meta.env.VITE_SITE_URL || window.location.origin}/menu`} />
      </Helmet>
      <section className="menu-hero">
        <div className="container"><span className="eyebrow">A MENU MADE WITH INTENTION</span><h1>Good things,<br /><i>made slowly.</i></h1><p>Seasonal ingredients. Familiar flavours.<br />A few surprises along the way.</p></div>
      </section>
      <section className="menu-section section-pad">
        <div className="container">
          <div className="menu-toolbar">
            <CategoryFilter categories={[{ slug: 'all', name: 'Everything' }, ...categories]} activeCategory={activeCategory} onSelect={setActiveCategory} />
            <SearchBar value={search} onChange={setSearch} />
          </div>
          {isDemoMenu && !loading && <p className="menu-service-notice" role="status">Demo menu: sample dishes are shown because the live menu service is unavailable. Prices and availability may differ.</p>}
          <div className="menu-results-heading"><span>{search ? 'SEARCH RESULTS' : activeCategory === 'all' ? 'THE WHOLE TABLE' : activeCategory.toUpperCase()}</span><span>{visibleItems.length} {visibleItems.length === 1 ? 'dish' : 'dishes'}</span></div>
          {loading && <div className="state-message"><span className="spinner" /> Setting the table…</div>}
          {!loading && visibleItems.length > 0 && <div className="food-grid">{visibleItems.map((item, index) => <FoodCard key={item.id} item={item} index={index} />)}</div>}
          {!loading && visibleItems.length === 0 && <div className="empty-menu"><span>✳</span><h2>Nothing on this plate just yet.</h2><p>Try a different search or category.</p></div>}
          <p className="menu-note">Please let us know about any allergies or dietary requirements. All prices are in INR and inclusive of applicable taxes.</p>
        </div>
      </section>
    </>
  );
}
