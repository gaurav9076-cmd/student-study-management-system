import React, { useState, useEffect, useCallback } from 'react';
import ReminderService from '../services/reminderService';
import uploadService from '../services/uploadService';

const Calendar = ({ user }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('view'); // 'view' or 'add'
  const [formData, setFormData] = useState({
    topic: '',
    subject: '',
    reminderAt: '',
    reminderTime: '09:00',
    notes: '',
    youtubeLinks: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pendingFiles, setPendingFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchReminders = useCallback(async () => {
    try {
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const remindersData = await ReminderService.getReminders(
        firstDay.toISOString().split('T')[0],
        lastDay.toISOString().split('T')[0]
      );
      
      setReminders(remindersData);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch reminders:', err);
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(date);
    setModalMode('view');
    setShowModal(true);
  };

  const openAddModal = () => {
    const dateStr = selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    setFormData({
      topic: '',
      subject: '',
      reminderAt: dateStr,
      reminderTime: '09:00',
      notes: '',
      youtubeLinks: ''
    });
    setPendingFiles([]);
    setModalMode('add');
    setError('');
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      // Combine date and time, convert to UTC
      const localDateTime = new Date(`${formData.reminderAt}T${formData.reminderTime}:00`);
      const reminderAtUTC = localDateTime.toISOString();

      // Parse YouTube links
      const youtubeLinks = formData.youtubeLinks
        .split('\n')
        .map(link => link.trim())
        .filter(link => link.length > 0);

      const newReminder = await ReminderService.createReminder({
        topic: formData.topic,
        subject: formData.subject,
        reminderAt: reminderAtUTC,
        notes: formData.notes,
        youtubeLinks
      });

      // If there are pending files, upload them
      if (pendingFiles.length > 0 && newReminder._id) {
        await uploadService.uploadFiles(newReminder._id, pendingFiles);
      }

      // Refresh reminders and close modal
      await fetchReminders();
      setShowModal(false);
      setFormData({
        topic: '',
        subject: '',
        reminderAt: '',
        reminderTime: '09:00',
        notes: '',
        youtubeLinks: ''
      });
      setPendingFiles([]);
    } catch (err) {
      setError(err.message || 'Failed to create reminder');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkDone = async (reminderId) => {
    try {
      await ReminderService.markReminderDone(reminderId);
      await fetchReminders();
    } catch (err) {
      console.error('Failed to mark reminder as done:', err);
    }
  };

  const handleDelete = async (reminderId) => {
    try {
      await ReminderService.deleteReminder(reminderId);
      await fetchReminders();
    } catch (err) {
      console.error('Failed to delete reminder:', err);
    }
  };

  const handleFileUpload = async (reminderId, files) => {
    if (!files || files.length === 0) return;
    
    setUploading(true);
    try {
      await uploadService.uploadFiles(reminderId, Array.from(files));
      await fetchReminders();
    } catch (err) {
      console.error('Failed to upload files:', err);
      setError('Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  const handlePendingFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setPendingFiles(prev => [...prev, ...files]);
  };

  const removePendingFile = (index) => {
    setPendingFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getRemindersForDate = (dateStr) => {
    return reminders.filter(r => {
      const reminderDate = new Date(r.reminderAt).toISOString().split('T')[0];
      return reminderDate === dateStr;
    });
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = getFirstDayOfMonth(year, month);
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    const days = [];
    
    // Previous month's days
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = prevMonthDays - firstDayOfMonth + 1; i <= prevMonthDays; i++) {
      days.push(
        <div key={`prev-${i}`} className="calendar-cell text-muted bg-light">
          <span className="day-number">{i}</span>
        </div>
      );
    }
    
    // Current month's days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = new Date(year, month, i).toISOString().split('T')[0];
      const dayReminders = getRemindersForDate(dateStr);
      const isToday = dateStr === todayStr;
      
      days.push(
        <div 
          key={`curr-${i}`} 
          className={`calendar-cell ${isToday ? 'today' : ''} ${dayReminders.length > 0 ? 'has-reminders' : ''}`}
          onClick={() => handleDateClick(i)}
        >
          <span className={`day-number ${isToday ? 'bg-primary text-white rounded-circle' : ''}`}>
            {i}
          </span>
          <div className="reminders-preview">
            {dayReminders.slice(0, 2).map(reminder => (
              <div 
                key={reminder._id} 
                className={`reminder-badge ${reminder.status === 'done' ? 'bg-success' : 'bg-primary'}`}
                title={reminder.topic}
              >
                {reminder.topic.substring(0, 15)}{reminder.topic.length > 15 ? '...' : ''}
              </div>
            ))}
            {dayReminders.length > 2 && (
              <div className="reminder-badge bg-secondary">+{dayReminders.length - 2} more</div>
            )}
          </div>
        </div>
      );
    }
    
    // Next month's days
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      days.push(
        <div key={`next-${i}`} className="calendar-cell text-muted bg-light">
          <span className="day-number">{i}</span>
        </div>
      );
    }
    
    return days;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const selectedDateReminders = selectedDate ? 
    getRemindersForDate(selectedDate.toISOString().split('T')[0]) : [];

  return (
    <div className="container-fluid mt-4 px-4">
      <style>{`
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          border: 1px solid #dee2e6;
        }
        .calendar-header {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          background: #f8f9fa;
          border: 1px solid #dee2e6;
          border-bottom: none;
        }
        .calendar-header > div {
          padding: 10px;
          text-align: center;
          font-weight: bold;
          border-right: 1px solid #dee2e6;
        }
        .calendar-header > div:last-child {
          border-right: none;
        }
        .calendar-cell {
          min-height: 100px;
          padding: 5px;
          border-right: 1px solid #dee2e6;
          border-bottom: 1px solid #dee2e6;
          cursor: pointer;
          transition: background-color 0.2s;
          position: relative;
        }
        .calendar-cell:hover {
          background-color: #e9ecef;
        }
        .calendar-cell:nth-child(7n) {
          border-right: none;
        }
        .calendar-cell.today {
          background-color: #fff3cd;
        }
        .calendar-cell.has-reminders {
          background-color: #e7f3ff;
        }
        .day-number {
          display: inline-block;
          width: 28px;
          height: 28px;
          line-height: 28px;
          text-align: center;
          font-weight: 500;
        }
        .reminders-preview {
          margin-top: 5px;
        }
        .reminder-badge {
          font-size: 11px;
          padding: 2px 6px;
          margin-bottom: 2px;
          border-radius: 3px;
          color: white;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .modal-backdrop-custom {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.5);
          z-index: 1040;
        }
        .reminder-item {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 12px;
          margin-bottom: 10px;
        }
        .reminder-item.done {
          opacity: 0.7;
          text-decoration: line-through;
        }
      `}</style>

      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <h2>Calendar</h2>
            <div className="d-flex align-items-center gap-3">
              <button className="btn btn-outline-primary" onClick={prevMonth}>
                &lt; Prev
              </button>
              <h4 className="mb-0 mx-3">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h4>
              <button className="btn btn-outline-primary" onClick={nextMonth}>
                Next &gt;
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="calendar-header">
            {dayNames.map(day => (
              <div key={day}>{day}</div>
            ))}
          </div>
          <div className="calendar-grid">
            {renderCalendar()}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <>
          <div className="modal-backdrop-custom" onClick={() => setShowModal(false)}></div>
          <div className="modal show d-block" tabIndex="-1" style={{zIndex: 1050}}>
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    {modalMode === 'add' ? 'Add New Reminder' : `Reminders for ${selectedDate?.toDateString()}`}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body">
                  {modalMode === 'view' ? (
                    <>
                      {selectedDateReminders.length === 0 ? (
                        <p className="text-muted text-center py-4">No reminders for this date. Click "Add Reminder" to create one.</p>
                      ) : (
                        selectedDateReminders.map(reminder => (
                          <div key={reminder._id} className={`reminder-item ${reminder.status === 'done' ? 'done' : ''}`}>
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <h5 className="mb-1">{reminder.topic}</h5>
                                {reminder.subject && (
                                  <span className="badge bg-secondary me-2">{reminder.subject}</span>
                                )}
                                <small className="text-muted">
                                  {new Date(reminder.reminderAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </small>
                              </div>
                              <div>
                                {reminder.status !== 'done' && (
                                  <button 
                                    className="btn btn-sm btn-success me-1"
                                    onClick={() => handleMarkDone(reminder._id)}
                                  >
                                    Done
                                  </button>
                                )}
                                <button 
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleDelete(reminder._id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            {reminder.notes && (
                              <p className="mt-2 mb-1">{reminder.notes}</p>
                            )}
                            {reminder.youtubeLinks && reminder.youtubeLinks.length > 0 && (
                              <div className="mt-2">
                                <small className="text-muted">YouTube Links:</small>
                                {reminder.youtubeLinks.map((link, idx) => (
                                  <a key={idx} href={link} target="_blank" rel="noopener noreferrer" className="d-block small">
                                    {link}
                                  </a>
                                ))}
                              </div>
                            )}
                            {reminder.attachments && reminder.attachments.length > 0 && (
                              <div className="mt-2">
                                <small className="text-muted d-block mb-1">Attachments:</small>
                                <div className="d-flex flex-wrap gap-2">
                                  {reminder.attachments.map((att) => (
                                    <a 
                                      key={att._id} 
                                      href={uploadService.getFileUrl(att.path)} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="badge bg-info text-decoration-none"
                                    >
                                      {att.mimetype.includes('image') ? '🖼️' : '📄'} {att.originalName}
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                            <div className="mt-2">
                              <input
                                type="file"
                                id={`upload-${reminder._id}`}
                                className="d-none"
                                multiple
                                accept="image/*,.pdf,.doc,.docx"
                                onChange={(e) => handleFileUpload(reminder._id, e.target.files)}
                              />
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => document.getElementById(`upload-${reminder._id}`).click()}
                                disabled={uploading}
                              >
                                {uploading ? 'Uploading...' : '📎 Add Files'}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  ) : (
                    <form onSubmit={handleSubmit}>
                      {error && <div className="alert alert-danger">{error}</div>}
                      
                      <div className="mb-3">
                        <label className="form-label">Topic *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="topic"
                          value={formData.topic}
                          onChange={handleFormChange}
                          placeholder="e.g., Chapter 5 - Calculus"
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Subject</label>
                        <input
                          type="text"
                          className="form-control"
                          name="subject"
                          value={formData.subject}
                          onChange={handleFormChange}
                          placeholder="e.g., Mathematics"
                        />
                      </div>

                      <div className="row mb-3">
                        <div className="col-md-6">
                          <label className="form-label">Date *</label>
                          <input
                            type="date"
                            className="form-control"
                            name="reminderAt"
                            value={formData.reminderAt}
                            onChange={handleFormChange}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Time *</label>
                          <input
                            type="time"
                            className="form-control"
                            name="reminderTime"
                            value={formData.reminderTime}
                            onChange={handleFormChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Notes</label>
                        <textarea
                          className="form-control"
                          name="notes"
                          value={formData.notes}
                          onChange={handleFormChange}
                          rows="3"
                          placeholder="Add any notes or details about this revision topic..."
                        ></textarea>
                      </div>

                      <div className="mb-3">
                        <label className="form-label">YouTube Links (one per line)</label>
                        <textarea
                          className="form-control"
                          name="youtubeLinks"
                          value={formData.youtubeLinks}
                          onChange={handleFormChange}
                          rows="2"
                          placeholder="https://youtube.com/watch?v=..."
                        ></textarea>
                        <small className="text-muted">Add helpful video links for your revision</small>
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Attachments (Photos, PDFs, Documents)</label>
                        <div className="border rounded p-3 bg-light">
                          <input
                            type="file"
                            id="add-reminder-files"
                            className="d-none"
                            multiple
                            accept="image/*,.pdf,.doc,.docx"
                            onChange={handlePendingFileSelect}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => document.getElementById('add-reminder-files').click()}
                          >
                            📎 Choose Files
                          </button>
                          {pendingFiles.length > 0 && (
                            <div className="mt-2">
                              <small className="text-muted d-block mb-1">Selected files:</small>
                              {pendingFiles.map((file, idx) => (
                                <span key={idx} className="badge bg-secondary me-1 mb-1">
                                  {file.name}
                                  <button
                                    type="button"
                                    className="btn-close btn-close-white ms-1"
                                    style={{fontSize: '0.5rem'}}
                                    onClick={() => removePendingFile(idx)}
                                  ></button>
                                </span>
                              ))}
                            </div>
                          )}
                          <small className="text-muted d-block mt-2">Max 5 files, 10MB each (Images, PDF, Word)</small>
                        </div>
                      </div>

                      <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                          {saving ? 'Saving...' : 'Save Reminder'}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={() => setModalMode('view')}>
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
                {modalMode === 'view' && (
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                      Close
                    </button>
                    <button type="button" className="btn btn-primary" onClick={openAddModal}>
                      + Add Reminder
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Calendar;