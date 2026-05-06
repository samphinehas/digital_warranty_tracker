import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, Tag, FileText,
  Image, Clock, UploadCloud, X } from 'lucide-react';
import { getProductById, updateProduct, uploadFile } from '../api/productApi';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics', 'Appliances', 'Furniture', 'Vehicles', 'Mobile', 'Other'];

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({
    name: '', purchaseDate: '', warrantyDurationMonths: '',
    category: '', imageUrl: '', notes: '',
  });
  const [errors,     setErrors]     = useState({});
  const [loading,    setLoading]    = useState(false);
  const [fetching,   setFetching]   = useState(true);
  const [uploading,  setUploading]  = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  /* ── Load existing product ──────────────── */
  useEffect(() => {
    (async () => {
      try {
        const { data } = await getProductById(id);
        setForm({
          name: data.name || '',
          purchaseDate: data.purchaseDate || '',
          warrantyDurationMonths: data.warrantyDurationMonths?.toString() || '',
          category: data.category || '',
          imageUrl: data.imageUrl || '',
          notes: data.notes || '',
        });
        if (data.imageUrl) setPreviewUrl(data.imageUrl);
      } catch {
        toast.error('Failed to load product');
        navigate('/dashboard');
      } finally {
        setFetching(false);
      }
    })();
  }, [id, navigate]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim())                  e.name = 'Product name is required';
    if (!form.purchaseDate)                 e.purchaseDate = 'Purchase date is required';
    if (!form.warrantyDurationMonths)       e.warrantyDurationMonths = 'Duration is required';
    else if (Number(form.warrantyDurationMonths) < 1) e.warrantyDurationMonths = 'Must be ≥ 1 month';
    return e;
  };

  /* ── File Upload ──────────────────────────── */
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('File must be under 10 MB'); return; }
    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await uploadFile(fd);
      setForm(f => ({ ...f, imageUrl: data.url }));
      toast.success('Image uploaded!');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setPreviewUrl('');
    setForm(f => ({ ...f, imageUrl: '' }));
    if (fileRef.current) fileRef.current.value = '';
  };

  /* ── Submit ───────────────────────────────── */
  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      await updateProduct(id, {
        name: form.name.trim(),
        purchaseDate: form.purchaseDate,
        warrantyDurationMonths: Number(form.warrantyDurationMonths),
        category: form.category || null,
        imageUrl: form.imageUrl || null,
        notes: form.notes.trim() || null,
      });
      toast.success('Product updated successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const expiryPreview = () => {
    if (!form.purchaseDate || !form.warrantyDurationMonths) return null;
    const d = new Date(form.purchaseDate);
    d.setMonth(d.getMonth() + Number(form.warrantyDurationMonths));
    return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
  };

  if (fetching) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:300 }}>
        <span className="spinner spinner-dark" style={{ width:36, height:36 }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:28 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={15} /> Back
        </button>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'var(--gray-900)' }}>Edit Product</h1>
          <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>
            Update warranty details
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="card card-padding">

          <div className="form-group">
            <label className="form-label">
              <Package size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Product Name *
            </label>
            <input type="text" className={`form-input${errors.name?' error':''}`}
              value={form.name} onChange={set('name')} autoFocus />
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">
              <Tag size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Category
            </label>
            <select className="form-select" value={form.category} onChange={set('category')}>
              <option value="">Select a category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div className="form-group">
              <label className="form-label">
                <Calendar size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
                Purchase Date *
              </label>
              <input type="date" className={`form-input${errors.purchaseDate?' error':''}`}
                value={form.purchaseDate} onChange={set('purchaseDate')}
                max={new Date().toISOString().split('T')[0]} />
              {errors.purchaseDate && <div className="form-error">{errors.purchaseDate}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <Clock size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
                Duration (Months) *
              </label>
              <input type="number" className={`form-input${errors.warrantyDurationMonths?' error':''}`}
                min={1} value={form.warrantyDurationMonths}
                onChange={set('warrantyDurationMonths')} />
              {errors.warrantyDurationMonths && (
                <div className="form-error">{errors.warrantyDurationMonths}</div>
              )}
            </div>
          </div>

          {expiryPreview() && (
            <div style={{
              background:'var(--primary-50)', border:'1px solid var(--primary-200)',
              borderRadius:'var(--radius-md)', padding:'10px 14px',
              fontSize:13, color:'var(--primary-700)', marginBottom:20,
              display:'flex', alignItems:'center', gap:8,
            }}>
              <Calendar size={14} />
              <span>Expiry date: <strong>{expiryPreview()}</strong></span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              <Image size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Bill / Invoice Image
            </label>
            {previewUrl ? (
              <div style={{ position:'relative', display:'inline-block' }}>
                <img src={previewUrl} alt="Preview" className="file-preview" style={{ maxWidth:300 }} />
                <button type="button" onClick={clearImage}
                  style={{ position:'absolute', top:8, right:8, background:'var(--red-500)',
                    border:'none', borderRadius:'50%', width:24, height:24,
                    cursor:'pointer', color:'white', display:'flex',
                    alignItems:'center', justifyContent:'center' }}>
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="file-drop-zone" onClick={() => fileRef.current?.click()}>
                <UploadCloud size={28} color="var(--gray-400)" style={{ margin:'0 auto 8px' }} />
                <div style={{ fontSize:14, fontWeight:600, color:'var(--gray-600)' }}>
                  Click to replace image
                </div>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }}
              onChange={handleFileChange} />
            <input type="url" className="form-input" style={{ marginTop:10 }}
              placeholder="…or paste image URL"
              value={form.imageUrl}
              onChange={e => { setForm(f=>({...f,imageUrl:e.target.value})); setPreviewUrl(e.target.value); }}
            />
          </div>

          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">
              <FileText size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Notes
            </label>
            <textarea className="form-textarea" rows={3}
              value={form.notes} onChange={set('notes')} />
          </div>
        </div>

        <div style={{ display:'flex', gap:12, marginTop:20, justifyContent:'flex-end' }}>
          <button type="button" className="btn btn-ghost"
            onClick={() => navigate('/dashboard')}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading || uploading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Saving…' : 'Update Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
