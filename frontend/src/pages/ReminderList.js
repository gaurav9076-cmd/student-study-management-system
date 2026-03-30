import React, { useState, useEffect } from 'react';
import ReminderService from '../services/reminderService';

const ReminderList = ({ user }) => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, today, week, month, subject
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    fetchReminders();
  }, [filter, selectedSubject]);

  const fetchReminders = async () => {
    try {
      let fromDate, toDate;
      const today = new Date();
      
      switch (filter) {
        case 'today':
          fromDate = new Date(today.setHours(0, 0, 0, 0));
          toDate = new Date(today.setHours(23, 59, 59, 999));
          break;
        case 'week':
          fromDate = new Date(today);
          fromDate.setDate(today.getDate() - today.getDay());
          toDate = new Date(fromDate);
          toDate.setDate(fromDate.getDate() + 6);
          break;
        case 'month':
          fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
          toDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
          break;
        default:
          // For 'all' or 'subject', we don't set date filters here
          break;
      }
      
      const remindersData = await ReminderService.getReminders(
        fromDate ? fromDate.toISOString().split('T')[0] : undefined,
        toDate ? toDate.toISOString().split('T')[0] : undefined
      );
      
      // Apply subject filter if selected
      let filteredReminders = remindersData;
      if (filter === 'subject' && selectedSubject) {
        filteredReminders = remindersData.filter(r => r.subject === selectedSubject);
      }
      
      setReminders(filteredReminders);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch reminders:', error);
      setLoading(false);
    }
  };

  const handleMarkDone = async (reminderId) => {
    try {
      await ReminderService.markReminderDone(reminderId);
      // Refresh the list
      fetchReminders();
    } catch (error) {
      console.error('Failed to mark reminder as done:', error);
    }
  };

  const handleDelete = async (reminderId) => {
    try {
      await ReminderService.deleteReminder(reminderId);
      // Refresh the list
      fetchReminders();
    } catch (error) {
      console.error('Failed to delete reminder:', error);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get unique subjects for the filter dropdown
  const subjects = [...new Set(reminders.map(r => r.subject).filter(Boolean))];

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1>Reminders</h1>
            <a href="/calendar" className="btn btn-primary">
              <i className="fas fa-plus"></i> Add Reminder
            </a>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="d-flex flex-wrap gap-2">
                <button 
                  className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setFilter('all')}
                >
                  All
                </button>
                <button 
                  className={`btn ${filter === 'today' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setFilter('today')}
                >
                  Today
                </button>
                <button 
                  className={`btn ${filter === 'week' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setFilter('week')}
                >
                  This Week
                </button>
                <button 
                  className={`btn ${filter === 'month' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setFilter('month')}
                >
                  This Month
                </button>
                
                {subjects.length > 0 && (
                  <div className="dropdown">
                    <button 
                      className={`btn ${filter === 'subject' ? 'btn-primary' : 'btn-outline-primary'} dropdown-toggle`}
                      type="button"
                      data-bs-toggle="dropdown"
                    >
                      By Subject
                    </button>
                    <ul className="dropdown-menu">
                      {subjects.map(subject => (
                        <li key={subject}>
                          <button 
                            className="dropdown-item"
                            onClick={() => {
                              setFilter('subject');
                              setSelectedSubject(subject);
                            }}
                          >
                            {subject}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reminders List */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              {loading ? (
                <p>Loading reminders...</p>
              ) : reminders.length === 0 ? (
                <div className="text-center py-5">
                  <i className="fas fa-bell-slash fa-3x text-muted mb-3"></i>
                  <h4>No reminders found</h4>
                  <p className="text-muted">Try changing your filters or add a new reminder.</p>
                  <a href="/calendar" className="btn btn-primary">Add Reminder</a>
                </div>
              ) : (
                <div className="list-group">
                  {reminders.map(reminder => (
                    <div key={reminder._id} className="list-group-item reminder-card">
                      <div className="d-flex justify-content-between">
                        <div>
                          <h5 className={reminder.status === 'done' ? 'text-decoration-line-through text-muted' : ''}>
                            {reminder.topic}
                          </h5>
                          <p className="mb-1">{reminder.notes}</p>
                          <div className="d-flex gap-2">
                            {reminder.subject && (
                              <span className="badge bg-secondary">{reminder.subject}</span>
                            )}
                            <small className="text-muted">
                              {formatDate(reminder.reminderAt)}
                            </small>
                          </div>
                        </div>
                        <div className="d-flex gap-2">
                          {reminder.status !== 'done' && (
                            <button 
                              className="btn btn-sm btn-success"
                              onClick={() => handleMarkDone(reminder._id)}
                            >
                              <i className="fas fa-check"></i> Done
                            </button>
                          )}
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(reminder._id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                      
                      {reminder.youtubeLinks && reminder.youtubeLinks.length > 0 && (
                        <div className="mt-2">
                          <small className="text-muted">YouTube Links:</small>
                          <div className="d-flex gap-2 flex-wrap">
                            {reminder.youtubeLinks.map((link, index) => (
                              <a 
                                key={index} 
                                href={link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="small"
                              >
                                Link {index + 1}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReminderList;