import { useEffect, useState } from 'react';
import {
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiInbox,
  FiMapPin,
  FiRefreshCw,
  FiUser,
  FiVideo,
  FiX,
  FiXCircle
} from 'react-icons/fi';
import CalendarView from '../components/CalendarView';
import SlotCard from '../components/SlotCard';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI, slotsAPI } from '../services/api';

const CandidateDashboard = () => {
  const { user } = useAuth();
  
  const [availableSlots, setAvailableSlots] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ text: '', type: '' });

  // Filter states
  const [selectedDate, setSelectedDate] = useState(null);

  // Reschedule state
  const [rescheduleBooking, setRescheduleBooking] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Candidates see slots that are NOT booked (available)
      const slots = await slotsAPI.getAll({ isBooked: false });
      const bookings = await bookingsAPI.getAll();
      
      setAvailableSlots(slots);
      setMyBookings(bookings);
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

  const handleBookSlot = async (slot) => {
    const confirmBook = window.confirm(`Confirm booking for interview on ${new Date(slot.date).toLocaleDateString()} at ${slot.time}?`);
    if (!confirmBook) return;

    try {
      setActionLoading(true);
      await bookingsAPI.create(slot._id);
      showFeedback('Interview booked successfully! Notification sent.', 'success');
      fetchData();
    } catch (err) {
      // Handles race condition errors (e.g. 409 Conflict)
      showFeedback(err.response?.data?.error || 'Failed to book slot. It might have just been booked by someone else!', 'error');
      fetchData(); // Refresh slots
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm('Are you sure you want to cancel this interview booking? This will release the slot and notify the recruiter.');
    if (!confirmCancel) return;

    try {
      setActionLoading(true);
      await bookingsAPI.cancel(bookingId);
      showFeedback('Booking cancelled successfully.', 'success');
      fetchData();
    } catch (err) {
      showFeedback(err.response?.data?.error || 'Failed to cancel booking.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRescheduleSubmit = async (newSlotId) => {
    if (!rescheduleBooking) return;
    
    try {
      setActionLoading(true);
      await bookingsAPI.reschedule(rescheduleBooking._id, newSlotId);
      showFeedback('Interview rescheduled successfully! Recruiter notified.', 'success');
      setRescheduleBooking(null);
      fetchData();
    } catch (err) {
      showFeedback(err.response?.data?.error || 'Failed to reschedule. The slot may have been taken.', 'error');
      fetchData();
    } finally {
      setActionLoading(false);
    }
  };

  const handleSelectDate = (date) => {
    if (selectedDate && new Date(selectedDate).toDateString() === date.toDateString()) {
      setSelectedDate(null);
    } else {
      setSelectedDate(date);
    }
  };

  // Filter available slots list
  const filteredSlots = availableSlots.filter(slot => {
    if (selectedDate) {
      const sDate = new Date(slot.date);
      if (sDate.toDateString() !== selectedDate.toDateString()) return false;
    }
    return true;
  });

  // Split bookings into upcoming vs past
  const upcomingBookings = myBookings.filter(b => b.status !== 'cancelled' && new Date(b.slotId?.date) >= new Date().setHours(0,0,0,0));
  const pastBookings = myBookings.filter(b => b.status === 'cancelled' || new Date(b.slotId?.date) < new Date().setHours(0,0,0,0));

  const statsUpcomingCount = upcomingBookings.length;
  const statsPastCount = pastBookings.filter(b => b.status === 'confirmed').length;

  return (
    <div className="container-xl py-4 animate-fade-in">
      <div className="row align-items-center g-3 mb-4">
        <div className="col-12">
          <h2>Candidate Dashboard</h2>
          <p className="mb-0">Book interview slots, view notifications, and manage scheduled calls</p>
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
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiCalendar style={styles.statIcon} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Upcoming Interviews</span>
              <span style={styles.statValue}>{statsUpcomingCount}</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiCheckCircle style={{ ...styles.statIcon, color: '#10b981' }} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Completed Interviews</span>
              <span style={{ ...styles.statValue, color: '#10b981' }}>{statsPastCount}</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card glass-panel h-100 p-3 d-flex flex-row align-items-center gap-3">
            <FiXCircle style={{ ...styles.statIcon, color: '#ef4444' }} />
            <div style={styles.statDetails}>
              <span style={styles.statLabel}>Cancelled Slots</span>
              <span style={{ ...styles.statValue, color: '#ef4444' }}>{myBookings.filter(b => b.status === 'cancelled').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MY BOOKINGS PANEL (HIGH PRIORITY) */}
      <div className="mb-4">
        <h3 className="h4 mb-3">Your Booked Interviews</h3>
        {loading ? (
          <p style={{ color: '#94a3b8' }}>Loading bookings...</p>
        ) : upcomingBookings.length === 0 ? (
          <div className="card glass-panel p-4 text-center d-flex flex-column align-items-center gap-2">
            <FiCalendar size={48} style={{ color: '#6366f1', marginBottom: '8px' }} />
            <p className="mb-0">You don't have any upcoming interviews scheduled. Choose a slot below to book!</p>
          </div>
        ) : (
          <div className="row g-3">
            {upcomingBookings.map(booking => (
              <div key={booking._id} className="col-12 col-md-6 col-xl-4 d-flex">
                <div className="card glass-panel animate-fade-in p-4 w-100 d-flex flex-column gap-3">
                  <div className="d-flex justify-content-between align-items-start border-bottom border-white border-opacity-10 pb-2">
                    <div>
                      <span className="h4 d-block mb-1 text-white">{booking.slotId?.time || 'Pending'}</span>
                      <span className="small text-muted">
                        {booking.slotId ? new Date(booking.slotId.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                      </span>
                    </div>
                    <span className="badge badge-confirmed">{booking.status}</span>
                  </div>
                  
                  <div className="d-flex flex-column gap-2 small flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted d-inline-flex align-items-center gap-1">
                        <FiUser size={13} style={{ color: '#6366f1' }} /> Recruiter:
                      </span>
                      <strong className="text-white text-end">{booking.recruiterId?.name}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted d-inline-flex align-items-center gap-1">
                        <FiClock size={13} style={{ color: '#6366f1' }} /> Duration:
                      </span>
                      <strong className="text-white">{booking.slotId?.duration} mins</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted d-inline-flex align-items-center gap-1">
                        <FiMapPin size={13} style={{ color: '#6366f1' }} /> Mode:
                      </span>
                      <strong className="text-white">{booking.slotId?.meetingMode}</strong>
                    </div>
                    {booking.slotId?.notes && (
                      <div className="bg-black bg-opacity-25 p-2 rounded mt-2 text-muted">
                        <span>Notes:</span>
                        <p className="mb-0 small">{booking.slotId.notes}</p>
                      </div>
                    )}
                    <div className="d-flex justify-content-between mt-2 border-top border-white border-opacity-10 pt-2 align-items-center">
                      <span className="text-muted">Link:</span>
                      <a href={booking.meetingLink} target="_blank" rel="noopener noreferrer" style={{ ...styles.meetLink, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FiVideo size={14} /> Join Google Meet
                      </a>
                    </div>
                  </div>

                  <div className="row g-2 mt-auto">
                    <div className="col-6">
                      <button 
                        onClick={() => setRescheduleBooking(booking)} 
                        className="btn btn-secondary w-100 py-2 small d-flex align-items-center justify-content-center gap-1"
                        style={{ fontSize: '0.85rem' }}
                        disabled={actionLoading}
                      >
                        <FiRefreshCw size={13} /> Reschedule
                      </button>
                    </div>
                    <div className="col-6">
                      <button 
                        onClick={() => handleCancelBooking(booking._id)} 
                        className="btn btn-danger w-100 py-2 small d-flex align-items-center justify-content-center gap-1"
                        style={{ fontSize: '0.85rem' }}
                        disabled={actionLoading}
                      >
                        <FiX size={13} /> Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BOOKING SECTION */}
      <div className="row g-4 mt-2">
        
        {/* Left column - Calendar & Filters */}
        <div className="col-12 col-lg-4 d-flex flex-column gap-3">
          <h3 className="h5 mb-0">Visual Calendar</h3>
          <p className="small text-muted mb-0">Highlighting dates with active open interview slots</p>
          <CalendarView 
            slots={availableSlots} 
            onSelectDate={handleSelectDate} 
            selectedDate={selectedDate} 
          />

          {selectedDate && (
            <button 
              onClick={() => setSelectedDate(null)} 
              className="btn btn-secondary w-100 py-2"
            >
               Clear Date Filter
            </button>
          )}
        </div>

        {/* Right column - Available Slot Listings */}
        <div className="col-12 col-lg-8 d-flex flex-column gap-3">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <h3 className="h4 mb-0">
              {selectedDate 
                ? `Available Slots for ${new Date(selectedDate).toLocaleDateString()}` 
                : 'Available Interview Slots'}
              <span style={styles.countText}>({filteredSlots.length})</span>
            </h3>
          </div>

          {loading ? (
            <p style={{ color: '#94a3b8' }}>Loading slots...</p>
          ) : filteredSlots.length === 0 ? (
            <div className="card glass-panel p-5 text-center d-flex flex-column align-items-center gap-3">
              <FiInbox size={48} style={{ color: '#64748b' }} />
              <h4>No Available Slots</h4>
              <p className="mb-0 text-muted">There are no open interview slots matching your date filter right now.</p>
            </div>
          ) : (
            <div className="row g-3">
              {filteredSlots.map(slot => (
                <div key={slot._id} className="col-12 col-sm-6 col-xxl-4 d-flex">
                  <SlotCard 
                    slot={slot} 
                    user={user} 
                    onAction={() => handleBookSlot(slot)}
                    actionLoading={actionLoading}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PAST INTERVIEWS ACCORDION */}
      {pastBookings.length > 0 && (
        <div style={{ marginTop: '40px', paddingBottom: '60px' }}>
          <h3>Past Interviews & Status Logs</h3>
          <div className="glass-panel" style={{ marginTop: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {pastBookings.map(pb => (
              <div key={pb._id} style={styles.pastRow}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    {pb.status === 'cancelled' ? (
                      <FiXCircle size={18} style={{ color: '#ef4444' }} />
                    ) : (
                      <FiCheckCircle size={18} style={{ color: '#10b981' }} />
                    )}
                  </span>
                  <div>
                    <strong style={{ color: pb.status === 'cancelled' ? '#94a3b8' : '#f1f5f9' }}>
                      Interview on {pb.slotId ? new Date(pb.slotId.date).toLocaleDateString() : 'N/A'} at {pb.slotId?.time || 'Pending'}
                    </strong>
                    <p style={{ fontSize: '0.75rem', margin: 0 }}>With recruiter {pb.recruiterId?.name}</p>
                  </div>
                </div>
                <span className={`badge ${pb.status === 'cancelled' ? 'badge-cancelled' : 'badge-confirmed'}`}>
                  {pb.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {rescheduleBooking && (
        <div className="custom-modal-overlay" style={styles.modalOverlay}>
          <div className="glass-panel animate-fade-in custom-modal-content" style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3>Reschedule Interview</h3>
              <button onClick={() => setRescheduleBooking(null)} style={styles.closeBtn}>✕</button>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              Select a new available slot below to reschedule your interview currently set for{' '}
              <strong>
                {new Date(rescheduleBooking.slotId?.date).toLocaleDateString()} at {rescheduleBooking.slotId?.time}
              </strong>:
            </p>

            <div style={styles.rescheduleList}>
              {availableSlots.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px 0' }}>
                  No alternative available slots found. Ask the recruiter to add more slots.
                </p>
              ) : (
                availableSlots.map(slot => (
                  <div key={slot._id} className="glass-panel" style={styles.rescheduleItem}>
                    <div>
                      <strong>{slot.time}</strong>
                      <p style={{ fontSize: '0.75rem', margin: 0 }}>{new Date(slot.date).toLocaleDateString()}</p>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Recruiter: {slot.recruiterId?.name}</span>
                    </div>
                    <button 
                      onClick={() => handleRescheduleSubmit(slot._id)}
                      className="btn btn-primary"
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                      disabled={actionLoading}
                    >
                      Choose Slot
                    </button>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button onClick={() => setRescheduleBooking(null)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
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
  emptyBookings: {
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '0.875rem',
    marginTop: '12px'
  },
  bookingsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
    gap: '20px',
    marginTop: '14px'
  },
  bookingCard: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  bookingHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '10px'
  },
  bookingTime: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#f1f5f9'
  },
  bookingDate: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    display: 'block'
  },
  bookingDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    fontSize: '0.85rem'
  },
  bookingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    color: '#94a3b8'
  },
  bookingNotes: {
    background: 'rgba(0, 0, 0, 0.15)',
    padding: '8px 12px',
    borderRadius: '8px',
    marginTop: '4px'
  },
  meetLink: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '600'
  },
  bookingActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px',
    width: '100%'
  },
  sidebarColumn: {
    gridColumn: 'span 4',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  mainColumn: {
    gridColumn: 'span 8',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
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
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px'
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
  pastRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
    width: '100%'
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
    maxWidth: '500px',
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '10px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '1.25rem',
    outline: 'none'
  },
  rescheduleList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    maxHeight: '260px',
    overflowY: 'auto',
    paddingRight: '6px'
  },
  rescheduleItem: {
    padding: '12px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  }
};

export default CandidateDashboard;
