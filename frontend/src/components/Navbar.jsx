import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Sun, Moon, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar({ onMobileMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.setAttribute('data-theme', darkMode ? 'light' : 'dark');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Mobile hamburger */}
        <button
          onClick={onMobileMenuClick}
          style={{ background:'none', border:'none', cursor:'pointer',
            color:'var(--gray-600)', display:'flex', alignItems:'center',
            padding: 4, borderRadius: 6 }}
        >
          <Menu size={22} />
        </button>
        <span className="navbar-title">Digital Warranty Tracker</span>
      </div>

      <div className="navbar-right">
        {/* Dark Mode Toggle */}
        <button className="theme-toggle" onClick={toggleDarkMode}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notification bell (visual only) */}
        <button className="theme-toggle" title="Notifications" style={{ position:'relative' }}>
          <Bell size={16} />
          <span style={{
            position:'absolute', top:6, right:6,
            width:7, height:7, borderRadius:'50%',
            background:'var(--red-500)', border:'1.5px solid white'
          }} />
        </button>

        {/* User dropdown */}
        <div style={{ position:'relative' }}>
          <button
            className="navbar-user"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user?.name}</span>
            <ChevronDown size={14} style={{ color:'var(--gray-400)' }} />
          </button>

          {dropdownOpen && (
            <>
              {/* Click-away overlay */}
              <div style={{ position:'fixed', inset:0, zIndex:49 }}
                onClick={() => setDropdownOpen(false)} />
              <div style={{
                position:'absolute', right:0, top:'calc(100% + 8px)',
                background:'var(--bg-card)', borderRadius:'var(--radius-lg)',
                boxShadow:'var(--shadow-xl)', border:'1px solid var(--gray-200)',
                minWidth:200, zIndex:50,
                animation:'slideUp 0.15s ease',
                overflow:'hidden',
              }}>
                <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--gray-100)' }}>
                  <div style={{ fontSize:14, fontWeight:700, color:'var(--gray-900)' }}>
                    {user?.name}
                  </div>
                  <div style={{ fontSize:12, color:'var(--gray-500)', marginTop:2 }}>
                    {user?.email}
                  </div>
                </div>
                <div style={{ padding: 8 }}>
                  <button
                    onClick={handleLogout}
                    style={{
                      width:'100%', display:'flex', alignItems:'center', gap:10,
                      padding:'9px 12px', borderRadius:'var(--radius-md)',
                      background:'none', border:'none', cursor:'pointer',
                      fontSize:14, color:'var(--red-600)', fontWeight:500,
                      transition:'background var(--transition)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background='var(--red-50)'}
                    onMouseLeave={e => e.currentTarget.style.background='none'}
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
