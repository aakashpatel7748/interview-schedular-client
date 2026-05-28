import React from 'react';
import { FiClock, FiMapPin, FiFileText, FiUser, FiEdit2, FiTrash2, FiCalendar } from 'react-icons/fi';

const SlotCard = ({ slot, user, onAction, actionLoading }) => {
  const isRecruiter = user?.role === 'recruiter';
  const isBooked = slot.isBooked;

  // Format date nicely
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="glass-panel" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.dateTime}>
          <span style={styles.time}>{slot.time}</span>
          <span style={styles.date}>{formatDate(slot.date)}</span>
        </div>
        <span 
          className={`badge ${
            isBooked ? 'badge-confirmed' : 'badge-available'
          }`}
        >
          {isBooked ? 'Booked' : 'Available'}
        </span>
      </div>

      <div style={styles.details}>
        <div style={styles.detailRow}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FiClock size={14} style={{ color: '#6366f1' }} /> Duration:
          </span>
          <strong>{slot.duration} mins</strong>
        </div>
        <div style={styles.detailRow}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FiMapPin size={14} style={{ color: '#6366f1' }} /> Mode:
          </span>
          <strong>{slot.meetingMode}</strong>
        </div>
        {slot.notes && (
          <div style={styles.notes}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
              <FiFileText size={14} style={{ color: '#6366f1' }} /> Notes:
            </span>
            <p style={{ margin: 0 }}>{slot.notes}</p>
          </div>
        )}
        
        {/* Recruiter Details for Candidates */}
        {!isRecruiter && slot.recruiterId && (
          <div style={styles.creatorRow}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <FiUser size={14} style={{ color: '#6366f1' }} /> Recruiter:
            </span>
            <strong>{slot.recruiterId.name || 'Company Recruiter'}</strong>
          </div>
        )}
      </div>

      <div style={styles.actions}>
        {isRecruiter ? (
          <>
            {!isBooked && (
              <button 
                onClick={() => onAction('edit', slot)} 
                className="btn btn-secondary d-flex align-items-center justify-content-center gap-1"
                style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}
                disabled={actionLoading}
              >
                <FiEdit2 size={14} /> Edit
              </button>
            )}
            <button 
              onClick={() => onAction('delete', slot)} 
              className="btn btn-danger d-flex align-items-center justify-content-center gap-1"
              style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}
              disabled={actionLoading}
            >
              <FiTrash2 size={14} /> Delete
            </button>
          </>
        ) : (
          <>
            {!isBooked && (
              <button 
                onClick={() => onAction('book', slot)} 
                className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                style={{ width: '100%', padding: '10px' }}
                disabled={actionLoading}
              >
                <FiCalendar size={16} /> Book Slot
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  card: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '12px'
  },
  dateTime: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  time: {
    fontSize: '1.25rem',
    fontWeight: '800',
    color: '#f1f5f9',
    letterSpacing: '-0.02em'
  },
  date: {
    fontSize: '0.8rem',
    color: '#94a3b8'
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    flex: 1
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: '#94a3b8'
  },
  notes: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    background: 'rgba(0, 0, 0, 0.15)',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.03)'
  },
  creatorRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: '#94a3b8',
    marginTop: '6px',
    borderTop: '1px solid rgba(255, 255, 255, 0.03)',
    paddingTop: '8px'
  },
  notesTitle: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#64748b'
  },
  actions: {
    display: 'flex',
    gap: '12px',
    marginTop: 'auto',
    width: '100%'
  }
};

export default SlotCard;
