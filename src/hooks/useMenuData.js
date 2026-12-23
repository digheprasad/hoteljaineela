import { useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { SAMPLE_MENU_ITEMS } from '../data/sampleMenu';
import { api } from '../services/api';

export default function useMenuData() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMenu, setIsDemoMenu] = useState(false);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getMenu()])
      .then(([nextCategories, nextItems]) => {
        setCategories(nextCategories);
        setItems(nextItems);
      })
      .catch(() => {
        setItems(SAMPLE_MENU_ITEMS);
        setIsDemoMenu(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return { categories, items, loading, isDemoMenu };
}
