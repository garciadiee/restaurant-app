import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/utils';
import type { PurchaseRequest, Product } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';

export default function PurchaseRequestsPage() {
  const { isAdmin } = useAuth();
  const [requests, setRequests] = useState<PurchaseRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    api.get<PurchaseRequest[]>('/purchase-requests').then((r) => setRequests(r.data));
    api.get<Product[]>('/products').then((r) => setProducts(r.data));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/purchase-requests', {
        productId: Number(productId),
        quantity: Number(quantity),
        notes: notes || undefined,
      });
      setQuantity('');
      setNotes('');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const updateStatus = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/purchase-requests/${id}/status`, { status });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Pendiente';
      case 'APPROVED': return 'Aprobada';
      case 'REJECTED': return 'Rechazada';
      default: return status;
    }
  };

  return (
    <>
      <h1>Solicitudes de Compra</h1>

      <div className="form-card">
        <h2>Nueva Solicitud</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Producto</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
              <option value="">Seleccionar...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Cantidad</label>
            <input type="number" step="0.01" min="0.01" value={quantity}
              onChange={(e) => setQuantity(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Notas (opcional)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary">Enviar Solicitud</button>
        </form>
      </div>

      <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Producto</th>
            <th>Cant.</th>
            <th>Solicitado por</th>
            <th>Notas</th>
            <th>Estado</th>
            {isAdmin && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{new Date(r.createdAt).toLocaleString()}</td>
              <td>{r.product.name}</td>
              <td>{r.quantity}</td>
              <td>{r.requestedBy.name}</td>
              <td>{r.notes || '—'}</td>
              <td>
                <span className={`badge badge-${r.status.toLowerCase()}`}>{statusLabel(r.status)}</span>
              </td>
              {isAdmin && (
                <td>
                  {r.status === 'PENDING' && (
                    <>
                      <button className="btn btn-success btn-sm" onClick={() => updateStatus(r.id, 'APPROVED')}
                        style={{ marginRight: '0.4rem' }}>
                        Aprobar
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => updateStatus(r.id, 'REJECTED')}>
                        Rechazar
                      </button>
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
          {requests.length === 0 && (
            <tr><td colSpan={isAdmin ? 8 : 7} style={{ textAlign: 'center', color: '#94a3b8' }}>No hay solicitudes aún</td></tr>
          )}
        </tbody>
      </table>
      </div>
    </>
  );
}
