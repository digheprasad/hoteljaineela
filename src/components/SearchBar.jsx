import { FiSearch, FiX } from 'react-icons/fi';

export default function SearchBar({ value, onChange }) {
  return (
    <label className="search-field">
      <FiSearch aria-hidden="true" />
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Find your favourite..." aria-label="Search menu items" />
      {value && <button type="button" aria-label="Clear search" onClick={() => onChange('')}><FiX /></button>}
    </label>
  );
}
