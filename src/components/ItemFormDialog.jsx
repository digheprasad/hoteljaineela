import { useState } from 'react';
import { FiImage, FiX } from 'react-icons/fi';
import { api, assetUrl } from '../services/api';

const blankItem = {
  name: '', description: '', price: '', image_url: '', type: 'veg',
  category_id: '', bestseller: false, chef_special: false, available: true,
};

export default function ItemFormDialog({ item, categories, onClose, onSave }) {
  const [form, setForm] = useState(item ? {
    ...item, category_id: String(item.category_id), price: String(item.price),
  } : { ...blankItem, category_id: categories[0] ? String(categories[0].id) : '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const { image_url } = await api.uploadImage(file);
      change('image_url', image_url);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({ ...form, price: Number(form.price), category_id: Number(form.category_id) });
      onClose();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="item-dialog" role="dialog" aria-modal="true" aria-labelledby="item-dialog-title">
        <div className="dialog-header"><div><span className="eyebrow">{item ? 'REFINE THE DETAILS' : 'ADD TO THE TABLE'}</span><h2 id="item-dialog-title">{item ? 'Edit dish' : 'New dish'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><FiX /></button></div>
        <form className="item-form" onSubmit={handleSubmit}>
          <div className="form-two-col">
            <label>Dish name<input required minLength={2} maxLength={80} value={form.name} onChange={(event) => change('name', event.target.value)} placeholder="e.g. Paneer tikka" /></label>
            <label>Price (INR)<input required type="number" min="0" max="100000" step="1" value={form.price} onChange={(event) => change('price', event.target.value)} placeholder="345" /></label>
          </div>
          <label>Description<textarea required minLength={5} maxLength={500} rows="3" value={form.description} onChange={(event) => change('description', event.target.value)} placeholder="A short, delicious description…" /></label>
          <div className="form-two-col">
            <label>Category<select required value={form.category_id} onChange={(event) => change('category_id', event.target.value)}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label>Dietary type<select value={form.type} onChange={(event) => change('type', event.target.value)}><option value="veg">Vegetarian</option><option value="non-veg">Non-vegetarian</option></select></label>
          </div>
          <label>Image URL<input type="url" maxLength={1000} value={form.image_url.startsWith('/uploads/') ? '' : form.image_url} onChange={(event) => change('image_url', event.target.value)} placeholder="https://…" /></label>
          <label className="upload-button"><FiImage />{uploading ? 'Uploading image…' : 'Upload an image (JPG, PNG or WebP, max 5 MB)'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={handleUpload} /></label>
          {form.image_url && <div className="image-preview"><img src={assetUrl(form.image_url)} alt="Dish preview" onError={(event) => { event.currentTarget.src = '/food-placeholder.svg'; }} /><span>Image preview</span></div>}
          <div className="form-checks">
            <label><input type="checkbox" checked={form.bestseller} onChange={(event) => change('bestseller', event.target.checked)} /> Bestseller</label>
            <label><input type="checkbox" checked={form.chef_special} onChange={(event) => change('chef_special', event.target.checked)} /> Chef&apos;s special</label>
            <label><input type="checkbox" checked={form.available} onChange={(event) => change('available', event.target.checked)} /> Available to order</label>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="dialog-actions"><button type="button" className="button button-muted" onClick={onClose}>Cancel</button><button className="button button-admin" disabled={saving || uploading}>{saving ? 'Saving…' : item ? 'Save changes' : 'Add dish'}</button></div>
        </form>
      </section>
    </div>
  );
}
