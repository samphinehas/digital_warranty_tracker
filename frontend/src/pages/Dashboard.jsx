import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Package, ShieldCheck, ShieldX, AlertTriangle, Plus,
  Pencil, Trash2, Search, Download, RefreshCw, Calendar } from 'lucide-react';
import { getProducts, getDashboardStats, deleteProduct, exportCsv } from '../api/productApi';
import StatusBadge from '../components/StatusBadge';
import StatsCard from '../components/StatsCard';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const CATEGORIES = ['', 'Electronics', 'Appliances', 'Furniture', 'Vehicles', 'Other'];
const STATUSES   = ['', 'ACTIVE', 'EXPIRED', 'EXPIRING_SOON'];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const suppressLoadErrorCount = useRef(location.state?.suppressProductLoadError ? 2 : 0);

  const [stats,    setStats]    = useState(null);
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [status,   setStatus]   = useState('');
  const [page,     setPage]     = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [deleteId,    setDeleteId]    = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ── Fetch Stats ───────────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await getDashboardStats();
      setStats(data);
    } catch {
      /* silent */
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // ── Fetch Products ────────────────────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getProducts({
        name: search || undefined,
        category: category || undefined,
        status: status || undefined,
        page,
        size: 10,
      });
      setProducts(data.content ?? []);
      setTotalPages(data.totalPages ?? 0);
    } catch {
      if (suppressLoadErrorCount.current > 0) {
        suppressLoadErrorCount.current -= 1;
      } else {
        toast.error('Failed to load products', { id: 'products-load-error' });
      }
    } finally {
      setLoading(false);
    }
  }, [search, category, status, page]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── Debounced search ──────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setPage(0), 400);
    return () => clearTimeout(t);
  }, [search]);

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteProduct(deleteId);
      toast.success('Product deleted successfully');
      setDeleteId(null);
      fetchProducts();
      fetchStats();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── CSV Export ────────────────────────────────────────────────────────────
  const handleExport = async () => {
    try {
      const response = await exportCsv();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url; a.download = 'warranties.csv'; a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const daysLeft = (expiry) => {
    const diff = Math.ceil((new Date(expiry) - new Date()) / 86400000);
    return diff;
  };

  const SkeletonRow = () => (
    <tr>
      {[1,2,3,4,5,6].map(i => (
        <td key={i}><div className="skeleton" style={{ height:18, borderRadius:6 }} /></td>
      ))}
    </tr>
  );

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="section-header" style={{ marginBottom:24 }}>
        <div>
          <h1 className="section-title" style={{ fontSize:24 }}>Dashboard</h1>
          <p className="section-subtitle">Track and manage all your product warranties</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => { fetchStats(); fetchProducts(); }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleExport}>
            <Download size={14} /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/products/add')}>
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* ── Expiring Soon Alert ── */}
      {stats?.expiringSoonCount > 0 && (
        <div className="expiry-warning">
          <AlertTriangle size={18} color="#d97706" />
          <span>
            <strong>{stats.expiringSoonCount} product(s)</strong> are expiring within the next 30 days.
            Review them below.
          </span>
        </div>
      )}

      {/* ── Stats Cards ── */}
      <div className="stats-grid">
        <StatsCard icon={Package}       value={statsLoading ? '—' : stats?.totalProducts}   label="Total Products"   colorClass="indigo" />
        <StatsCard icon={ShieldCheck}   value={statsLoading ? '—' : stats?.activeCount}     label="Active Warranties" colorClass="green" />
        <StatsCard icon={ShieldX}       value={statsLoading ? '—' : stats?.expiredCount}    label="Expired"           colorClass="red" />
        <StatsCard icon={AlertTriangle} value={statsLoading ? '—' : stats?.expiringSoonCount} label="Expiring Soon"  colorClass="orange" />
      </div>

      {/* ── Search & Filter Bar ── */}
      <div className="card card-padding" style={{ marginBottom:24 }}>
        <div className="search-bar" style={{ marginBottom:0 }}>
          <div className="search-input-wrapper">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search products by name…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
            />
          </div>

          <select
            className="form-select"
            style={{ width:'auto', minWidth:160 }}
            value={category}
            onChange={e => { setCategory(e.target.value); setPage(0); }}
          >
            <option value="">All Categories</option>
            {CATEGORIES.filter(Boolean).map(c => <option key={c}>{c}</option>)}
          </select>

          <select
            className="form-select"
            style={{ width:'auto', minWidth:160 }}
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(0); }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="EXPIRING_SOON">Expiring Soon</option>
          </select>

          {(search || category || status) && (
            <button className="btn btn-ghost btn-sm"
              onClick={() => { setSearch(''); setCategory(''); setStatus(''); setPage(0); }}>
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* ── Products Table ── */}
      <div className="card" style={{ overflow:'hidden' }}>
        <div style={{ padding:'18px 24px', borderBottom:'1px solid var(--gray-100)',
          display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <span style={{ fontWeight:700, fontSize:16, color:'var(--gray-900)' }}>
              Products
            </span>
            {!loading && (
              <span style={{ marginLeft:8, fontSize:13, color:'var(--gray-500)' }}>
                ({products.length} shown)
              </span>
            )}
          </div>
        </div>

        <div className="table-wrapper" style={{ borderRadius:0, border:'none' }}>
          {products.length === 0 && !loading ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Package size={32} /></div>
              <h3>No products found</h3>
              <p>
                {search || category || status
                  ? 'Try adjusting your search or filters.'
                  : 'Start by adding your first product warranty.'}
              </p>
              <button className="btn btn-primary" onClick={() => navigate('/products/add')}>
                <Plus size={16} /> Add Product
              </button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Purchase Date</th>
                  <th>Expiry Date</th>
                  <th>Days Left</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
                  : products.map(p => {
                    const days = daysLeft(p.expiryDate);
                    return (
                      <tr key={p.id}>
                        <td>
                          <div style={{ fontWeight:600, color:'var(--gray-900)' }}>{p.name}</div>
                          {p.notes && (
                            <div style={{ fontSize:12, color:'var(--gray-400)',
                              maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                              {p.notes}
                            </div>
                          )}
                        </td>
                        <td>
                          <span style={{ fontSize:13, color:'var(--gray-600)',
                            background:'var(--gray-100)', padding:'3px 8px',
                            borderRadius:99, fontWeight:500 }}>
                            {p.category || '—'}
                          </span>
                        </td>
                        <td style={{ color:'var(--gray-600)', fontSize:13 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                            <Calendar size={13} />
                            {p.purchaseDate
                              ? format(new Date(p.purchaseDate), 'dd MMM yyyy')
                              : '—'}
                          </div>
                        </td>
                        <td style={{ color:'var(--gray-700)', fontSize:13, fontWeight:500 }}>
                          {p.expiryDate
                            ? format(new Date(p.expiryDate), 'dd MMM yyyy')
                            : '—'}
                        </td>
                        <td>
                          <span style={{
                            fontWeight:700, fontSize:13,
                            color: days < 0 ? 'var(--red-600)'
                                 : days <= 30 ? 'var(--orange-600)'
                                 : 'var(--green-600)',
                          }}>
                            {days < 0 ? `${Math.abs(days)}d ago` : `${days}d`}
                          </span>
                        </td>
                        <td><StatusBadge status={p.status} /></td>
                        <td>
                          <div style={{ display:'flex', gap:6 }}>
                            <button className="btn btn-ghost btn-sm"
                              onClick={() => navigate(`/products/edit/${p.id}`)}>
                              <Pencil size={13} />
                            </button>
                            <button className="btn btn-danger btn-sm"
                              onClick={() => setDeleteId(p.id)}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div style={{ padding:'16px 24px', borderTop:'1px solid var(--gray-100)' }}>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      {/* ── Delete Confirm Modal ── */}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Product"
        description="This will permanently delete the product and its warranty data. This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleteLoading}
      />
    </div>
  );
}
