import { useState } from 'react';
import { FiCheck, FiEdit2, FiPlus, FiTrash2, FiX } from 'react-icons/fi';

const emptyCategory = { name: '', description: '', sort_order: 0 };

export default function CategoryManager({ categories, onCreate, onUpdate, onDelete }) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(emptyCategory);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const beginAdd = () => { setEditing(null); setDraft(emptyCategory); setAdding(true); setError(''); };
  const beginEdit = (category) => {
    setAdding(false);
    setEditing(category.id);
    setDraft({ name: category.name, description: category.description || '', sort_order: category.sort_order });
    setError('');
  };
  const cancel = () => { setAdding(false); setEditing(null); setError(''); };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) await onUpdate(editing, draft);
      else await onCreate(draft);
      cancel();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-panel category-panel">
      <div className="panel-heading"><div><span className="eyebrow">KEEP IT ORGANIZED</span><h2>Menu categories</h2></div><button className="button button-admin button-small" onClick={beginAdd}><FiPlus /> Add category</button></div>
      {error && <p className="form-error category-error" role="alert">{error}</p>}
      {(adding || editing) && <form className="category-editor" onSubmit={submit}>
        <input required minLength={2} maxLength={50} aria-label="Category name" placeholder="Category name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        <input maxLength={160} aria-label="Category description" placeholder="Short description (optional)" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
        <input type="number" min="0" max="1000" aria-label="Display order" title="Display order" value={draft.sort_order} onChange={(event) => setDraft({ ...draft, sort_order: Number(event.target.value) })} />
        <button className="icon-button success" disabled={busy} aria-label="Save category"><FiCheck /></button><button type="button" className="icon-button" onClick={cancel} aria-label="Cancel"><FiX /></button>
      </form>}
      <div className="category-admin-list">
        {categories.map((category) => <div className="category-admin-row" key={category.id}>
          <div><strong>{category.name}</strong><span>{category.item_count} {category.item_count === 1 ? 'dish' : 'dishes'}</span></div>
          <div className="row-actions"><button className="icon-button" onClick={() => beginEdit(category)} aria-label={`Edit ${category.name}`}><FiEdit2 /></button><button className="icon-button danger" onClick={() => onDelete(category)} aria-label={`Delete ${category.name}`}><FiTrash2 /></button></div>
        </div>)}
      </div>
    </section>
  );
}
