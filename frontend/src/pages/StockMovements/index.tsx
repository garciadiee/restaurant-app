import { useEffect, useState, FormEvent } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/utils';
import { StockMovement, Product } from '../../api/types';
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
      <h1>Stock Movements</h1>

      {isAdmin && (
        <div className="form-card">
          <h2>Record Movement</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Product</label>
              <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
                <option value="">Select...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (stock: {p.stock})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as 'IN' | 'OUT')}>
                <option value="IN">Stock IN</option>
                <option value="OUT">Stock OUT</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" step="0.01" min="0.01" value={quantity}
                onChange={(e) => setQuantity(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Reason (optional)</label>
              <input value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-primary">Record</button>
          </form>
        </div>
      )}

      <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Date</th>
            <th>Product</th>
            <th>Type</th>
            <th>Qty</th>
            <th>Reason</th>
            <th>By</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td>{m.id}</td>
              <td>{new Date(m.createdAt).toLocaleString()}</td>
              <td>{m.product.name}</td>
              <td><span className={`badge badge-${m.type.toLowerCase()}`}>{m.type}</span></td>
              <td>{m.quantity}</td>
              <td>{m.reason || '—'}</td>
              <td>{m.performedBy.name}</td>
            </tr>
          ))}
          {movements.length === 0 && (
            <tr><td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8' }}>No movements yet</td></tr>
          )}
        </tbody>
      </table>
      </div>
    </>
  );
}
