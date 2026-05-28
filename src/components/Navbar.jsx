import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBolt, FaBell } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await notificationsAPI.getAll();
      setNotifications(data);
    } catch (err) {
      console.error('Error fetching notifications:', err.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // Poll notifications every 10 seconds
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    try {
      await notificationsAPI.markRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark read:', err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all read:', err.message);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <nav className="glass-navbar navbar animate-fade-in w-100 py-2 py-sm-3" style={styles.nav}>
      <div className="container-xl d-flex justify-content-between align-items-center">
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2 m-0 navbar-logo-brand" style={styles.logo}>
          <FaBolt style={{ ...styles.logoIcon, color: '#f59e0b' }} /><span className="logo-text">SmartSchedule</span>
        </Link>

        {user ? (
          <div className="d-flex align-items-center gap-2 gap-sm-3 navbar-right-section">
            {/* User Profile Badge */}
            <div className="profile-badge d-flex align-items-center gap-2 pe-2 pe-sm-3 border-end border-white border-opacity-10" style={styles.profileBadge}>
              <span style={styles.avatar}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div className="profile-details d-flex flex-column" style={styles.profileDetails}>
                <span style={styles.userName}>{user.name}</span>
                <span className={`badge ${user.role === 'recruiter' ? 'badge-recruiter' : 'badge-available'}`} style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                  {user.role}
                </span>
              </div>
            </div>

            {/* Notification Icon & Panel */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)} 
                style={styles.notifBtn}
              >
                <FaBell style={{ color: '#f1f5f9' }} />
                {unreadCount > 0 && (
                  <span style={styles.notifBadge}>{unreadCount}</span>
                )}
              </button>

              {showNotifications && (
                <div className="glass-panel card p-3" style={styles.notifDropdown}>
                  <div className="d-flex justify-content-between align-items-center border-bottom border-white border-opacity-10 pb-2 mb-2">
                    <h4 className="h6 mb-0">Notifications</h4>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} style={styles.markAllBtn}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div style={styles.notifList}>
                    {notifications.length === 0 ? (
                      <p style={styles.emptyNotif}>No notifications yet.</p>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n._id} 
                          className="p-2 rounded mb-1"
                          style={{
                            ...styles.notifItem,
                            backgroundColor: n.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.08)',
                            border: '1px solid rgba(255, 255, 255, 0.04)'
                          }}
                        >
                          <p style={{ ...styles.notifText, color: n.isRead ? '#94a3b8' : '#f1f5f9' }}>
                            {n.message}
                          </p>
                          <div className="d-flex justify-content-between align-items-center mt-1" style={{ fontSize: '0.7rem', color: '#64748b' }}>
                            <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {!n.isRead && (
                              <button onClick={(e) => handleMarkAsRead(n._id, e)} style={styles.readBtn}>
                                Mark Read
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout Button */}
            <button onClick={handleLogout} className="btn btn-secondary px-3 py-2 small" style={{ fontSize: '0.85rem' }}>
              Logout
            </button>
          </div>
        ) : (
          <div className="d-flex align-items-center gap-2 gap-sm-3 navbar-right-section">
            <Link to="/login" className="btn btn-secondary px-3 py-2 small" style={{ fontSize: '0.85rem' }}>Login</Link>
            <Link to="/signup" className="btn btn-primary px-3 py-2 small" style={{ fontSize: '0.85rem' }}>Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    height: '72px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(11, 15, 25, 0.8)',
    backdropFilter: 'blur(12px)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    width: '100%'
  },
  navContainer: {
    maxWidth: '1400px',
    width: '100%',
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    fontSize: '1.45rem',
    fontWeight: '800',
    color: '#f1f5f9',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    letterSpacing: '-0.03em'
  },
  logoIcon: {
    fontSize: '1.6rem'
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  profileBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingRight: '16px',
    borderRight: '1px solid rgba(255, 255, 255, 0.08)'
  },
  avatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '1rem',
    boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)'
  },
  profileDetails: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px'
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#f1f5f9'
  },
  notifBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.4rem',
    cursor: 'pointer',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6px',
    borderRadius: '8px',
    transition: 'background 0.2s',
    outline: 'none'
  },
  notifBadge: {
    position: 'absolute',
    top: '0',
    right: '0',
    backgroundColor: '#ef4444',
    color: 'white',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    fontSize: '0.65rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    border: '2px solid #0b0f19'
  },
  notifDropdown: {
    position: 'absolute',
    top: '48px',
    right: '-80px',
    width: '340px',
    maxHeight: '400px',
    overflowY: 'auto',
    zIndex: 1000,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  notifHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '8px'
  },
  markAllBtn: {
    background: 'none',
    border: 'none',
    color: '#6366f1',
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    outline: 'none'
  },
  notifList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    overflowY: 'auto',
    maxHeight: '300px'
  },
  emptyNotif: {
    fontSize: '0.85rem',
    textAlign: 'center',
    padding: '16px 0',
    color: '#94a3b8'
  },
  notifItem: {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  notifText: {
    fontSize: '0.8rem',
    lineHeight: '1.4'
  },
  notifMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.7rem',
    color: '#64748b'
  },
  readBtn: {
    background: 'none',
    border: 'none',
    color: '#10b981',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '0.7rem',
    outline: 'none'
  }
};

export default Navbar;
