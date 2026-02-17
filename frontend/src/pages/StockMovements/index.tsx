import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/utils';
import type { StockMovement, Product } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';

export default function StockMovementsPage() {
  const { isAdmin } = useAuth();
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [productId, setProductId] = useState('');
  const [type, setType] = useState<'IN' | 'OUT'>('IN');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    api.get<StockMovement[]>('/stock-movements').then((r) => setMovements(r.data));
    api.get<Product[]>('/products').then((r) => setProducts(r.data));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/stock-movements', {
        productId: Number(productId),
        type,
        quantity: Number(quantity),
        reason: reason || undefined,
      });
      setQuantity('');
      setReason('');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1>Movimientos de Stock</h1>

      <div className="form-card">
        <h2>Registrar Movimiento</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Producto</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
              <option value="">Seleccionar...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} (stock: {p.stock})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Tipo</label>
            {isAdmin ? (
              <select value={type} onChange={(e) => setType(e.target.value as 'IN' | 'OUT')}>
                <option value="IN">Entrada</option>
                <option value="OUT">Salida</option>
              </select>
            ) : (
              <select value="IN" disabled>
                <option value="IN">Entrada</option>
              </select>
            )}
          </div>
          <div className="form-group">
            <label>Cantidad</label>
            <input type="number" step="0.01" min="0.01" value={quantity}
              onChange={(e) => setQuantity(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Motivo (opcional)</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary">Registrar</button>
        </form>
      </div>

      <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Producto</th>
            <th>Tipo</th>
            <th>Cant.</th>
            <th>Motivo</th>
            <th>Realizado por</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td>{m.id}</td>
              <td>{new Date(m.createdAt).toLocaleString()}</td>
              <td>{m.product.name}</td>
              <td><span className={`badge badge-${m.type.toLowerCase()}`}>
                {m.type === 'IN' ? 'Entrada' : 'Salida'}
              </span></td>
              <td>{m.quantity}</td>
              <td>{m.reason || '—'}</td>
              <td>{m.performedBy.name}</td>
            </tr>
          ))}
          {movements.length === 0 && (
            <tr><td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8' }}>No hay movimientos aún</td></tr>
          )}
        </tbody>
      </table>
      </div>
    </>
  );
}
