import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { slotsAPI, bookingsAPI } from '../services/api';
import CalendarView from '../components/CalendarView';
import SlotCard from '../components/SlotCard';
import { 
  FiPlus, 
  FiList, 
  FiBriefcase, 
  FiUnlock, 
  FiXCircle, 
  FiRefreshCw, 
  FiInbox, 
  FiVideo, 
  FiMapPin 
} from 'react-icons/fi';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ text: '', type: '' });

  // Filtering & searching states
  const [selectedDate, setSelectedDate] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [candidateSearch, setCandidateSearch] = useState('');

  // Create/Edit slot form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [newSlot, setNewSlot] = useState({
    date: '',
    time: '',
    duration: 30,
    meetingMode: 'Online',
    notes: ''
  });

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingSlotId(null);
    setNewSlot({
      date: '',
      time: '',
      duration: 30,
      meetingMode: 'Online',
      notes: ''
    });
  };

  // Fetch all slots and bookings linked to the recruiter
  const fetchData = async () => {
    try {
      setLoading(true);
      const fetchedSlots = await slotsAPI.getAll();
      const fetchedBookings = await bookingsAPI.getAll();
      
      setSlots(fetchedSlots);
      setBookings(fetchedBookings);
    } catch (err) {
      showFeedback(err.response?.data?.error || 'Failed to fetch dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showFeedback = (text, type) => {
    setFeedbackMsg({ text, type });
    setTimeout(() => setFeedbackMsg({ text: '', type: '' }), 5000);
  };

  const handleCreateOrUpdateSlot = async (e) => {
    e.preventDefault();
    if (!newSlot.date || !newSlot.time) {
      return showFeedback('Date and time are required.', 'error');
    }

    try {
      setActionLoading(true);
      if (editingSlotId) {
        await slotsAPI.update(editingSlotId, newSlot);
        showFeedback('Interview slot updated successfully!', 'success');
      } else {
        await slotsAPI.create(newSlot);
        showFeedback('Interview slot created successfully!', 'success');
      }
      handleCloseModal();
      fetchData();
    } catch (err) {
      showFeedback(err.response?.data?.error || `Failed to ${editingSlotId ? 'update' : 'create'} slot.`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSlotAction = async (action, slot) => {
    if (action === 'delete') {
      const confirmDelete = window.confirm(
        slot.isBooked 
          ? '⚠️ Warning: This slot is already BOOKED by a candidate. Deleting it will cancel the active booking and notify the candidate. Proceed?' 
          : 'Are you sure you want to delete this available slot?'
      );
      if (!confirmDelete) return;

      try {
        setActionLoading(true);
        await slotsAPI.delete(slot._id);
        showFeedback('Slot deleted successfully!', 'success');
        fetchData();
      } catch (err) {
        showFeedback(err.response?.data?.error || 'Failed to delete slot.', 'error');
      } finally {
        setActionLoading(false);
      }
    } else if (action === 'edit') {
      setEditingSlotId(slot._id);
      // Safely extract YYYY-MM-DD from slot.date
      const formattedDate = slot.date ? slot.date.split('T')[0] : '';
      setNewSlot({
        date: formattedDate,
        time: slot.time || '',
        duration: slot.duration || 30,
        meetingMode: slot.meetingMode || 'Online',
        notes: slot.notes || ''
      });
      setShowCreateModal(true);
    }
  };

  // Helper to handle date selection from the visual calendar
  const handleSelectDate = (date) => {
    // If the same date is clicked again, clear the date filter
    if (selectedDate && new Date(selectedDate).toDateString() === date.toDateString()) {
      setSelectedDate(null);
    } else {
      setSelectedDate(date);
    }
  };

  // Calculate stats dynamically based on actual fetched collections
  const totalSlots = slots.length;
  const bookedSlots = slots.filter(s => s.isBooked).length;
  const availableSlots = slots.filter(s => !s.isBooked).length;
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;

  // Filter slots to display
  const filteredSlots = slots.filter(slot => {
    // 1. Date Filter
    if (selectedDate) {
      const sDate = new Date(slot.date);
      if (sDate.toDateString() !== selectedDate.toDateString()) return false;
    }

    // 2. Status Filter (Booked vs Available)
    if (statusFilter) {
      const matchesStatus = statusFilter === 'booked' ? slot.isBooked : !slot.isBooked;
      if (!matchesStatus) return false;
    }

    // 3. Candidate Name search
    if (candidateSearch && slot.isBooked) {
      // Find candidate associated with this slot's booking
      const matchedBooking = bookings.find(b => b.slotId?._id === slot._id && b.status !== 'cancelled');
      if (!matchedBooking || !matchedBooking.candidateId?.name.toLowerCase().includes(candidateSearch.toLowerCase())) {
        return false;
      }
    } else if (candidateSearch && !slot.isBooked) {
      return false; // Available slots don't have candidates
    }

    return true;
  });

  return (
    <div className="container-xl py-4 animate-fade-in">
      <div className="row align-items-center justify-content-between g-3 mb-4">
        <div className="col-12 col-md-auto">
          <h2>Recruiter Dashboard</h2>
          <p className="mb-0">Manage your scheduling slots, invitees, and interview status</p>
        </div>
        <div className="col-12 col-md-auto">
          <button 
            onClick={() => setShowCreateModal(true)} 
            className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
          >
            <FiPlus size={16} /> Create New Slot
          </button>
        </div>
      </div>

      {feedbackMsg.text && (
        <div 
          className="alert mb-4"
          style={{
            backgroundColor: feedbackMsg.type === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            borderColor: feedbackMsg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
            color: feedbackMsg.type === 'success' ? '#a7f3d0' : '#fca5a5',
            borderRadius: '10px'
          }}
        >
          {feedbackMsg.text}
        </div>
      )}

      {/* STATS TILES */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiList style={styles.statIcon} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Total Slots</span>
              <span style={styles.statValue}>{totalSlots}</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiBriefcase style={{ ...styles.statIcon, color: '#10b981' }} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Booked / Upcoming</span>
              <span style={{ ...styles.statValue, color: '#10b981' }}>{bookedSlots}</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiUnlock style={{ ...styles.statIcon, color: '#3b82f6' }} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Available Slots</span>
              <span style={{ ...styles.statValue, color: '#3b82f6' }}>{availableSlots}</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiXCircle style={{ ...styles.statIcon, color: '#ef4444' }} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Cancelled Booking Logs</span>
              <span style={{ ...styles.statValue, color: '#ef4444' }}>{cancelledBookings}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN DASHBOARD CONTENT */}
      <div className="row g-4">
        
        {/* Left Side: Visual Calendar and Quick Filters */}
        <div className="col-12 col-lg-4 d-flex flex-column gap-3">
          <CalendarView 
            slots={slots} 
            onSelectDate={handleSelectDate} 
            selectedDate={selectedDate} 
          />

          {/* Quick Filters */}
          <div className="card glass-panel p-4">
            <h3 className="h5 mb-3">Filters</h3>
            
            <div className="form-group mb-3">
              <label className="form-label mb-1">Booking Status</label>
              <select 
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Slots</option>
                <option value="booked">Booked Slots</option>
                <option value="available">Available Slots</option>
              </select>
            </div>

            <div className="form-group mb-3">
              <label className="form-label mb-1">Search Candidate Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Type candidate name..."
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
              />
            </div>

            {(selectedDate || statusFilter || candidateSearch) && (
              <button 
                onClick={() => {
                  setSelectedDate(null);
                  setStatusFilter('');
                  setCandidateSearch('');
                }} 
                className="btn btn-secondary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
              >
                <FiRefreshCw size={14} /> Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Slot listings */}
        <div className="col-12 col-lg-8 d-flex flex-column gap-3">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <h3 className="h4 mb-0">
              {selectedDate 
                ? `Slots for ${new Date(selectedDate).toLocaleDateString()}` 
                : 'All Created Slots'}
              <span style={styles.countText}>({filteredSlots.length})</span>
            </h3>
          </div>

          {loading ? (
            <div style={styles.centerContainer}><p>Loading interview slots...</p></div>
          ) : filteredSlots.length === 0 ? (
            <div className="card glass-panel p-5 text-center d-flex flex-column align-items-center gap-3">
              <FiInbox size={48} style={{ color: '#64748b' }} />
              <h4>No Slots Found</h4>
              <p className="mb-0">Try clearing your filters or create a new slot to get started!</p>
            </div>
          ) : (
            <div className="row g-3 mx-auto w-100">
              {filteredSlots.map(slot => {
                // Find candidate booking details if booked
                const booking = slot.isBooked 
                  ? bookings.find(b => b.slotId?._id === slot._id && b.status !== 'cancelled')
                  : null;

                return (
                  <div key={slot._id} className="col-12 col-sm-6 col-xxl-4 d-flex flex-column">
                    <SlotCard 
                      slot={slot} 
                      user={user} 
                      onAction={handleSlotAction}
                      actionLoading={actionLoading}
                    />
                    
                    {/* If slot is booked, render Candidate Info Banner below it */}
                    {slot.isBooked && booking && (
                      <div className="card glass-panel border-top-0 rounded-top-0 p-3" style={styles.candidateBanner}>
                        <div className="d-flex justify-content-between align-items-center">
                          <span>Candidate:</span>
                          <strong>{booking.candidateId?.name}</strong>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mt-1">
                          <span>Meeting:</span>
                          <a href={booking.meetingLink} target="_blank" rel="noopener noreferrer" style={{ ...styles.meetLink, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <FiVideo size={14} /> Join Google Meet
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CREATE/EDIT SLOT MODAL */}
      {showCreateModal && (
        <div className="custom-modal-overlay" style={styles.modalOverlay}>
          <div className="glass-panel animate-fade-in custom-modal-content" style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3>{editingSlotId ? 'Edit Interview Slot' : 'Create Interview Slot'}</h3>
              <button onClick={handleCloseModal} style={styles.closeBtn}>✕</button>
            </div>

            <form onSubmit={handleCreateOrUpdateSlot} style={styles.modalForm}>
              <div className="form-group">
                <label className="form-label">Interview Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newSlot.date}
                  onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                  min={editingSlotId ? undefined : new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input
                  type="time"
                  className="form-input"
                  value={newSlot.time}
                  onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Duration (Minutes)</label>
                <select
                  className="form-input form-select"
                  value={newSlot.duration}
                  onChange={(e) => setNewSlot({ ...newSlot, duration: Number(e.target.value) })}
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Meeting Mode</label>
                <select
                  className="form-input form-select"
                  value={newSlot.meetingMode}
                  onChange={(e) => setNewSlot({ ...newSlot, meetingMode: e.target.value })}
                >
                  <option value="Online">Online (Google Meet)</option>
                  <option value="In-Person">In-Person Office</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Instruction Notes for Candidate</label>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="E.g., Please bring a copy of your resume and set up in a quiet room."
                  value={newSlot.notes}
                  onChange={(e) => setNewSlot({ ...newSlot, notes: e.target.value })}
                  style={{ resize: 'none' }}
                />
              </div>

              <div style={styles.modalActions}>
                <button 
                  type="button" 
                  onClick={handleCloseModal} 
                  className="btn btn-secondary"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={actionLoading}
                >
                  {actionLoading ? (editingSlotId ? 'Saving...' : 'Creating...') : (editingSlotId ? 'Save Changes' : 'Create Slot')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    width: '100%'
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
    flexWrap: 'wrap',
    gap: '16px'
  },
  alert: {
    border: '1px solid',
    borderRadius: '10px',
    padding: '16px',
    marginBottom: '24px',
    fontSize: '0.9rem'
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px'
  },
  statCard: {
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  statIcon: {
    fontSize: '2.2rem',
    color: '#6366f1'
  },
  statDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  statLabel: {
    fontSize: '0.825rem',
    color: '#94a3b8',
    fontWeight: '500'
  },
  statValue: {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: '#f1f5f9'
  },
  sidebarColumn: {
    gridColumn: 'span 4',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  mainColumn: {
    gridColumn: 'span 8',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  filterCard: {
    padding: '20px'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  countText: {
    fontSize: '1rem',
    color: '#64748b',
    marginLeft: '10px',
    fontWeight: '500'
  },
  slotsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px'
  },
  candidateBanner: {
    marginTop: '-8px',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderTop: 'none',
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    padding: '12px 16px',
    fontSize: '0.8rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  bannerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  meetLink: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '600'
  },
  centerContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '60px 0',
    color: '#94a3b8'
  },
  emptyContainer: {
    padding: '60px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    gap: '12px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(11, 15, 25, 0.85)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '24px'
  },
  modalContent: {
    width: '100%',
    maxWidth: '540px',
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '12px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '1.25rem',
    outline: 'none'
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '16px'
  }
};

export default RecruiterDashboard;
