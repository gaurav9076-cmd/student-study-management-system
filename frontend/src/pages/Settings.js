import React, { useState, useEffect } from 'react';
import UserService from '../services/userService';

const Settings = ({ user }) => {
  const [formData, setFormData] = useState({
    timezone: user.timezone || 'UTC',
    notifyByPush: user.preferences?.notifyByPush ?? true,
    notifyByEmail: user.preferences?.notifyByEmail ?? true,
    defaultReminderTime: user.preferences?.defaultReminderTime || '09:00',
    language: user.preferences?.language || 'en'
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    
    try {
      const updatedUser = await UserService.updateUserProfile({
        timezone: formData.timezone,
        notifyByPush: formData.notifyByPush,
        notifyByEmail: formData.notifyByEmail,
        defaultReminderTime: formData.defaultReminderTime,
        language: formData.language
      });
      
      setSuccess('Settings updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <h1>Settings</h1>
          <p className="lead">Manage your account preferences</p>
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5>Preferences</h5>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="alert alert-success" role="alert">
                  {success}
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="timezone" className="form-label">Timezone</label>
                  <select
                    className="form-control"
                    id="timezone"
                    name="timezone"
                    value={formData.timezone}
                    onChange={handleChange}
                    required
                  >
                    <option value="America/New_York">Eastern Time (US & Canada)</option>
                    <option value="America/Chicago">Central Time (US & Canada)</option>
                    <option value="America/Denver">Mountain Time (US & Canada)</option>
                    <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                    <option value="Europe/London">London</option>
                    <option value="Europe/Paris">Paris</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                    <option value="Asia/Kolkata">Kolkata</option>
                    <option value="Australia/Sydney">Sydney</option>
                  </select>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="defaultReminderTime" className="form-label">Default Reminder Time</label>
                  <input
                    type="time"
                    className="form-control"
                    id="defaultReminderTime"
                    name="defaultReminderTime"
                    value={formData.defaultReminderTime}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="mb-3">
                  <label className="form-label">Notifications</label>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="notifyByPush"
                      name="notifyByPush"
                      checked={formData.notifyByPush}
                      onChange={handleChange}
                    />
                    <label className="form-check-label" htmlFor="notifyByPush">
                      Notify by Push Notifications
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="notifyByEmail"
                      name="notifyByEmail"
                      checked={formData.notifyByEmail}
                      onChange={handleChange}
                    />
                    <label className="form-check-label" htmlFor="notifyByEmail">
                      Notify by Email
                    </label>
                  </div>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="language" className="form-label">Language</label>
                  <select
                    className="form-control"
                    id="language"
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                    required
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="ja">Japanese</option>
                  </select>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5>Account</h5>
            </div>
            <div className="card-body">
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Member since:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
              
              <div className="mt-4">
                <h6>Export Data</h6>
                <p className="small text-muted">
                  Download a copy of your personal data and revision history.
                </p>
                <button className="btn btn-outline-primary btn-sm">
                  Export Data
                </button>
              </div>
              
              <div className="mt-4">
                <h6>Delete Account</h6>
                <p className="small text-muted">
                  Permanently delete your account and all associated data.
                </p>
                <button className="btn btn-outline-danger btn-sm">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;