import { useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { api } from '../services/api';

export default function useMenuData() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getCategories(), api.getMenu()])
      .then(([nextCategories, nextItems]) => {
        setCategories(nextCategories);
        setItems(nextItems);
      })
      .catch(() => setError('We couldn’t load the menu. Please try again in a moment.'))
      .finally(() => setLoading(false));
  }, []);

  return { categories, items, loading, error };
}
