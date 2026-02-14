import { useEffect, useState, FormEvent } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/utils';
import { Product } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('units');
  const [error, setError] = useState('');

  const load = () => api.get<Product[]>('/products').then((r) => setProducts(r.data));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/products', { name, description: description || undefined, unit });
      setName('');
      setDescription('');
      setUnit('units');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1>Products</h1>

      {isAdmin && (
        <div className="form-card">
          <h2>Add Product</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                <option value="units">Units</option>
                <option value="kg">Kg</option>
                <option value="liters">Liters</option>
                <option value="boxes">Boxes</option>
              </select>
            </div>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-primary">Add</button>
          </form>
        </div>
      )}

      <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Unit</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.description || '—'}</td>
              <td>{p.unit}</td>
              <td className={Number(p.stock) <= 5 ? 'stock-low' : 'stock-ok'}>
                {p.stock}
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr><td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8' }}>No products yet</td></tr>
          )}
        </tbody>
      </table>
      </div>
    </>
  );
}
