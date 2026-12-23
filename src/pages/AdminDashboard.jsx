import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FiAlertCircle, FiCheck, FiEdit2, FiEye, FiEyeOff, FiPlus, FiRefreshCw, FiTrash2 } from 'react-icons/fi';
import CategoryManager from '../components/CategoryManager';
import ItemFormDialog from '../components/ItemFormDialog';
import { api, assetUrl } from '../services/api';

const formatPrice = (price) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingItem, setEditingItem] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    try {
      const [nextStats, nextItems, nextCategories] = await Promise.all([api.getStats(), api.getAdminItems(), api.getCategories()]);
      setStats(nextStats);
      setItems(nextItems);
      setCategories(nextCategories);
    } catch (refreshError) {
      setError(refreshError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const saveItem = async (item) => {
    if (editingItem) await api.updateItem(editingItem.id, item);
    else await api.createItem(item);
    setNotice(editingItem ? 'Menu item updated.' : 'New menu item added.');
    await refresh();
  };
  const toggleAvailability = async (item) => {
    try {
      const updated = await api.updateItem(item.id, { ...item, available: !item.available });
      setItems((current) => current.map((entry) => entry.id === item.id ? updated : entry));
      setNotice(`${item.name} marked ${updated.available ? 'available' : 'unavailable'}.`);
    } catch (actionError) { setError(actionError.message); }
  };
  const deleteItem = async (item) => {
    if (!window.confirm(`Remove ${item.name} from the menu?`)) return;
    try {
      await api.deleteItem(item.id);
      setNotice(`${item.name} removed from the menu.`);
      await refresh();
    } catch (actionError) { setError(actionError.message); }
  };
  const saveCategory = async (category) => {
    await api.createCategory(category);
    setNotice('Category added.');
    await refresh();
  };
  const updateCategory = async (id, category) => {
    await api.updateCategory(id, category);
    setNotice('Category updated.');
    await refresh();
  };
  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete the ${category.name} category?`)) return;
    try {
      await api.deleteCategory(category.id);
      setNotice(`${category.name} category deleted.`);
      await refresh();
    } catch (actionError) { setError(actionError.message); }
  };

  return (
    <div className="dashboard-content">
      <Helmet><title>Menu Studio | Jaineela</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <header className="dashboard-header"><div><span className="eyebrow">THE RESTAURANT, AT A GLANCE</span><h1>Your menu <i>studio.</i></h1><p>Keep the good things up to date.</p></div><button className="button button-admin" onClick={() => setEditingItem(null)}><FiPlus /> Add a dish</button></header>
      {error && <div className="admin-alert error-message" role="alert"><FiAlertCircle />{error}<button onClick={() => setError('')} aria-label="Dismiss error"><FiEyeOff /></button></div>}
      {notice && <div className="admin-alert success-message" role="status"><FiCheck />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
      {loading && <div className="state-message"><span className="spinner" /> Loading your menu…</div>}
      {!loading && !error && <>
        <div className="stats-grid">
          <article className="stat-card"><span>Menu items</span><strong>{stats?.total ?? 0}</strong><small>Across every category</small></article>
          <article className="stat-card"><span>Available now</span><strong>{stats?.available ?? 0}</strong><small>Showing on your menu</small></article>
          <article className="stat-card"><span>Unavailable</span><strong>{stats?.unavailable ?? 0}</strong><small>Hidden temporarily</small></article>
          <article className="stat-card"><span>Categories</span><strong>{stats?.categories ?? 0}</strong><small>Ways to find a favourite</small></article>
        </div>
        <section className="admin-panel items-panel">
          <div className="panel-heading"><div><span className="eyebrow">LIVE CUSTOMER MENU</span><h2>Every dish</h2></div><button className="icon-button" onClick={refresh} aria-label="Refresh menu"><FiRefreshCw /></button></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>
            {items.map((item) => <tr key={item.id}>
              <td><div className="admin-dish"><img src={assetUrl(item.image_url)} alt="" loading="lazy" onError={(event) => { event.currentTarget.src = '/food-placeholder.svg'; }} /><div><strong>{item.name}</strong><span>{item.type === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}{item.bestseller ? ' · Bestseller' : ''}</span></div></div></td>
              <td>{item.category_name}</td><td>{formatPrice(item.price)}</td>
              <td><span className={`status-chip ${item.available ? 'on' : 'off'}`}>{item.available ? 'Available' : 'Unavailable'}</span></td>
              <td><div className="row-actions"><button className="icon-button" onClick={() => setEditingItem(item)} aria-label={`Edit ${item.name}`}><FiEdit2 /></button><button className="icon-button" onClick={() => toggleAvailability(item)} aria-label={`${item.available ? 'Mark unavailable' : 'Mark available'}: ${item.name}`}>{item.available ? <FiEye /> : <FiEyeOff />}</button><button className="icon-button danger" onClick={() => deleteItem(item)} aria-label={`Delete ${item.name}`}><FiTrash2 /></button></div></td>
            </tr>)}
            {items.length === 0 && <tr><td className="table-empty" colSpan="5">No dishes yet. Add the first one to get started.</td></tr>}
          </tbody></table></div>
        </section>
        <CategoryManager categories={categories} onCreate={saveCategory} onUpdate={updateCategory} onDelete={deleteCategory} />
      </>}
      {editingItem !== undefined && <ItemFormDialog item={editingItem || null} categories={categories} onClose={() => setEditingItem(undefined)} onSave={saveItem} />}
    </div>
  );
}
