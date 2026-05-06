import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, Tag, FileText,
  Image, Clock, UploadCloud, X } from 'lucide-react';
import { createProduct, uploadFile } from '../api/productApi';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics', 'Appliances', 'Furniture', 'Vehicles', 'Mobile', 'Other'];

export default function AddProduct() {
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({
    name: '', purchaseDate: '', warrantyDurationMonths: '',
    category: '', imageUrl: '', notes: '',
  });
  const [errors,     setErrors]     = useState({});
  const [loading,    setLoading]    = useState(false);
  const [uploading,  setUploading]  = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim())                  e.name     = 'Product name is required';
    if (!form.purchaseDate)                 e.purchaseDate = 'Purchase date is required';
    if (!form.warrantyDurationMonths)       e.warrantyDurationMonths = 'Warranty duration required';
    else if (Number(form.warrantyDurationMonths) < 1) e.warrantyDurationMonths = 'Must be ≥ 1 month';
    return e;
  };

  /* ── File Upload ──────────────────────────── */
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('File must be under 10 MB'); return; }

    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await uploadFile(fd);
      setForm(f => ({ ...f, imageUrl: data.url }));
      toast.success('Image uploaded!');
    } catch {
      toast.error('Upload failed — image URL not saved');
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
    if (loading || uploading) return;

    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      await createProduct({
        name: form.name.trim(),
        purchaseDate: form.purchaseDate,
        warrantyDurationMonths: Number(form.warrantyDurationMonths),
        category: form.category || null,
        imageUrl: form.imageUrl || null,
        notes: form.notes.trim() || null,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
      setLoading(false);
      return;
    }

    toast.success('Product added successfully! 🎉');
    navigate('/dashboard', { state: { suppressProductLoadError: true } });
  };

  /* ── Computed expiry preview ──────────────── */
  const expiryPreview = () => {
    if (!form.purchaseDate || !form.warrantyDurationMonths) return null;
    const d = new Date(form.purchaseDate);
    d.setMonth(d.getMonth() + Number(form.warrantyDurationMonths));
    return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:28 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={15} /> Back
        </button>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'var(--gray-900)' }}>Add Product</h1>
          <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>
            Register a new product warranty
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="card card-padding">

          {/* ── Product Name ── */}
          <div className="form-group">
            <label className="form-label">
              <Package size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Product Name *
            </label>
            <input
              type="text" className={`form-input${errors.name?' error':''}`}
              placeholder='e.g. Samsung 55" QLED TV'
              value={form.name} onChange={set('name')} autoFocus
            />
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          {/* ── Category ── */}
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

          {/* ── Purchase Date + Duration side by side ── */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div className="form-group">
              <label className="form-label">
                <Calendar size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
                Purchase Date *
              </label>
              <input
                type="date" className={`form-input${errors.purchaseDate?' error':''}`}
                value={form.purchaseDate} onChange={set('purchaseDate')}
                max={new Date().toISOString().split('T')[0]}
              />
              {errors.purchaseDate && <div className="form-error">{errors.purchaseDate}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <Clock size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
                Warranty Duration (Months) *
              </label>
              <input
                type="number" className={`form-input${errors.warrantyDurationMonths?' error':''}`}
                placeholder="e.g. 24"
                min={1} value={form.warrantyDurationMonths}
                onChange={set('warrantyDurationMonths')}
              />
              {errors.warrantyDurationMonths && (
                <div className="form-error">{errors.warrantyDurationMonths}</div>
              )}
            </div>
          </div>

          {/* ── Expiry preview ── */}
          {expiryPreview() && (
            <div style={{
              background:'var(--primary-50)', border:'1px solid var(--primary-200)',
              borderRadius:'var(--radius-md)', padding:'10px 14px',
              fontSize:13, color:'var(--primary-700)', marginBottom:20,
              display:'flex', alignItems:'center', gap:8,
            }}>
              <Calendar size={14} />
              <span>Estimated expiry date: <strong>{expiryPreview()}</strong></span>
            </div>
          )}

          {/* ── Bill Image Upload ── */}
          <div className="form-group">
            <label className="form-label">
              <Image size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Bill / Invoice Image (optional)
            </label>

            {previewUrl ? (
              <div style={{ position:'relative', display:'inline-block' }}>
                <img src={previewUrl} alt="Preview" className="file-preview"
                  style={{ maxWidth:300 }} />
                <button type="button" onClick={clearImage}
                  style={{ position:'absolute', top:8, right:8, background:'var(--red-500)',
                    border:'none', borderRadius:'50%', width:24, height:24,
                    cursor:'pointer', color:'white', display:'flex',
                    alignItems:'center', justifyContent:'center' }}>
                  <X size={12} />
                </button>
                {uploading && (
                  <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    borderRadius:'var(--radius-md)' }}>
                    <span className="spinner" />
                  </div>
                )}
              </div>
            ) : (
              <div className="file-drop-zone" onClick={() => fileRef.current?.click()}>
                <UploadCloud size={28} color="var(--gray-400)" style={{ margin:'0 auto 8px' }} />
                <div style={{ fontSize:14, fontWeight:600, color:'var(--gray-600)' }}>
                  Click to upload image
                </div>
                <div style={{ fontSize:12, color:'var(--gray-400)', marginTop:4 }}>
                  PNG, JPG, PDF up to 10MB
                </div>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*,application/pdf"
              style={{ display:'none' }} onChange={handleFileChange} />

            {/* or paste URL */}
            <div style={{ marginTop:10 }}>
              <input type="url" className="form-input"
                placeholder="…or paste image URL here"
                value={form.imageUrl}
                onChange={e => {
                  setForm(f => ({ ...f, imageUrl: e.target.value }));
                  setPreviewUrl(e.target.value);
                }}
              />
            </div>
          </div>

          {/* ── Notes ── */}
          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">
              <FileText size={13} style={{ marginRight:6, verticalAlign:'middle' }} />
              Notes (optional)
            </label>
            <textarea
              className="form-textarea" rows={3}
              placeholder="Any additional notes about the product or warranty…"
              value={form.notes} onChange={set('notes')}
            />
          </div>
        </div>

        {/* ── Actions ── */}
        <div style={{ display:'flex', gap:12, marginTop:20, justifyContent:'flex-end' }}>
          <button type="button" className="btn btn-ghost"
            onClick={() => navigate('/dashboard')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading || uploading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Saving…' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
