import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/utils';
import type { Product } from '../../api/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('unidades');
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
      setUnit('unidades');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1>Productos</h1>

      <div className="form-card">
        <h2>Agregar Producto</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Unidad</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="unidades">Unidades</option>
              <option value="kg">Kg</option>
              <option value="litros">Litros</option>
              <option value="cajas">Cajas</option>
            </select>
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary">Agregar</button>
        </form>
      </div>

      <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Unidad</th>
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
            <tr><td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8' }}>No hay productos aún</td></tr>
          )}
        </tbody>
      </table>
      </div>
    </>
  );
}
