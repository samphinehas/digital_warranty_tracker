import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Plus, ShieldCheck, ChevronLeft, ChevronRight,
  Tag, LogOut, Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products/add', icon: Plus,            label: 'Add Product' },
];

const CATEGORIES = [
  { label: 'Electronics',  color: '#6366f1' },
  { label: 'Appliances',   color: '#22c55e' },
  { label: 'Furniture',    color: '#f97316' },
  { label: 'Vehicles',     color: '#ef4444' },
  { label: 'Other',        color: '#9ca3af' },
];

export default function Sidebar({ collapsed, mobileOpen, onCollapse, onMobileClose }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const sidebarClass = [
    'sidebar',
    collapsed ? 'collapsed' : '',
    mobileOpen ? 'mobile-open' : '',
  ].filter(Boolean).join(' ');

  return (
    <aside className={sidebarClass}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <ShieldCheck size={20} />
        </div>
        {!collapsed && (
          <div className="sidebar-logo-text">
            Warranty Tracker
            <span>Digital Management</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {!collapsed && (
          <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.35)',
            textTransform: 'uppercase', letterSpacing: 1, padding: '0 12px', marginBottom: 8 }}>
            Menu
          </div>
        )}

        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to} to={to}
            onClick={onMobileClose}
            className={({ isActive }) =>
              `sidebar-nav-item${isActive ? ' active' : ''}`
            }
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}

        {/* Categories Section */}
        {!collapsed && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.35)',
              textTransform: 'uppercase', letterSpacing: 1, padding: '16px 12px 8px' }}>
              Categories
            </div>
            {CATEGORIES.map(({ label, color }) => (
              <button
                key={label}
                className="sidebar-nav-item"
                onClick={() => {
                  onMobileClose?.();
                  navigate(`/dashboard?category=${label}`);
                }}
              >
                <Tag size={14} />
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: color, flexShrink: 0,
                  }} />
                  {label}
                </span>
              </button>
            ))}
          </>
        )}
      </nav>

      {/* Bottom: User + Logout */}
      <div style={{ padding: '12px 12px 8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        {!collapsed && user && (
          <div style={{ padding: '10px 12px', marginBottom: 4 }}>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>Signed in as</div>
            <div style={{ fontSize: 13, color: 'white', fontWeight: 600, overflow: 'hidden',
              textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.name}
            </div>
          </div>
        )}
        <button className="sidebar-nav-item" onClick={handleLogout}>
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse toggle (desktop only) */}
      <button className="sidebar-collapse-btn" onClick={onCollapse}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}
