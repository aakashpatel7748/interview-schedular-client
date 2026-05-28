import React, { useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const CalendarView = ({ slots, onSelectDate, selectedDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Get first day of the month
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Get total days in the month
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Prev month filler days
  const prevMonthDays = new Date(year, month, 0).getDate();

  const days = [];

  // Previous month padding days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    days.push({
      day: prevMonthDays - i,
      month: month === 0 ? 11 : month - 1,
      year: month === 0 ? year - 1 : year,
      isCurrentMonth: false
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      day: i,
      month: month,
      year: year,
      isCurrentMonth: true
    });
  }

  // Next month padding days to complete a 6-row grid if necessary (42 cells)
  const totalCells = 42;
  const nextMonthFillerCount = totalCells - days.length;
  for (let i = 1; i <= nextMonthFillerCount; i++) {
    days.push({
      day: i,
      month: month === 11 ? 0 : month + 1,
      year: month === 11 ? year + 1 : year,
      isCurrentMonth: false
    });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Helper to check if a day has slots
  const getSlotsForDay = (d) => {
    return slots.filter(slot => {
      const slotDate = new Date(slot.date || slot.slotId?.date);
      return (
        slotDate.getDate() === d.day &&
        slotDate.getMonth() === d.month &&
        slotDate.getFullYear() === d.year
      );
    });
  };

  const handleDayClick = (d) => {
    const clickedDate = new Date(d.year, d.month, d.day);
    onSelectDate(clickedDate);
  };

  const isToday = (d) => {
    const today = new Date();
    return (
      today.getDate() === d.day &&
      today.getMonth() === d.month &&
      today.getFullYear() === d.year
    );
  };

  const isSelected = (d) => {
    if (!selectedDate) return false;
    const sel = new Date(selectedDate);
    return (
      sel.getDate() === d.day &&
      sel.getMonth() === d.month &&
      sel.getFullYear() === d.year
    );
  };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="glass-panel calendar-view-container" style={styles.calendar}>
      <div style={styles.header}>
        <button onClick={handlePrevMonth} style={{ ...styles.navBtn, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <FiChevronLeft size={16} />
        </button>
        <h3 style={styles.title}>{monthNames[month]} {year}</h3>
        <button onClick={handleNextMonth} style={{ ...styles.navBtn, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <FiChevronRight size={16} />
        </button>
      </div>

      <div style={styles.weekdaysGrid}>
        {weekdays.map(wd => (
          <div key={wd} style={styles.weekday}>{wd}</div>
        ))}
      </div>

      <div style={styles.daysGrid}>
        {days.map((d, index) => {
          const daySlots = getSlotsForDay(d);
          const hasSlots = daySlots.length > 0;
          const allBooked = hasSlots && daySlots.every(s => s.isBooked || s.status === 'confirmed' || s.status === 'rescheduled');
          const daySelected = isSelected(d);
          const currentDay = isToday(d);

          return (
            <button
              key={index}
              onClick={() => handleDayClick(d)}
              className="calendar-day-cell"
              style={{
                ...styles.dayCell,
                opacity: d.isCurrentMonth ? 1 : 0.35,
                border: daySelected ? '2px solid #6366f1' : '1px solid rgba(255, 255, 255, 0.03)',
                background: daySelected 
                  ? 'rgba(99, 102, 241, 0.15)' 
                  : currentDay 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : 'transparent',
                fontWeight: currentDay || daySelected ? '700' : '400'
              }}
            >
              <span style={{ 
                color: currentDay && !daySelected ? '#6366f1' : '#f1f5f9',
                fontSize: '0.9rem' 
              }}>
                {d.day}
              </span>
              
              {hasSlots && (
                <div style={{
                  ...styles.slotDot,
                  backgroundColor: allBooked ? '#ef4444' : '#10b981'
                }} title={`${daySlots.length} slots`} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  calendar: {
    padding: '20px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  navBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '6px 12px',
    fontSize: '0.85rem',
    borderRadius: '6px',
    transition: 'background 0.2s, color 0.2s',
    outline: 'none'
  },
  title: {
    fontSize: '1.05rem',
    fontWeight: '700',
    color: '#f1f5f9'
  },
  weekdaysGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    textAlign: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    paddingBottom: '8px'
  },
  weekday: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#64748b'
  },
  daysGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '6px'
  },
  dayCell: {
    aspectRatio: '1',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    position: 'relative',
    transition: 'all 0.2s',
    outline: 'none',
    padding: '4px'
  },
  slotDot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    position: 'absolute',
    bottom: '6px'
  }
};

export default CalendarView;
