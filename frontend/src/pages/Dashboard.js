import React, { useState, useEffect } from 'react';
import ReminderService from '../services/reminderService';

const Dashboard = ({ user }) => {
  const [upcomingReminders, setUpcomingReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalReminders: 0,
    completedReminders: 0,
    upcomingReminders: 0
  });

  useEffect(() => {
    fetchUpcomingReminders();
    calculateStats();
  }, []);

  const fetchUpcomingReminders = async () => {
    try {
      // Get reminders for the next 7 days
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      
      const reminders = await ReminderService.getReminders(
        today.toISOString().split('T')[0],
        nextWeek.toISOString().split('T')[0]
      );
      
      setUpcomingReminders(reminders.slice(0, 5)); // Show only first 5
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch reminders:', error);
      setLoading(false);
    }
  };

  const calculateStats = async () => {
    try {
      // Get all reminders for stats calculation
      const reminders = await ReminderService.getReminders();
      
      const totalReminders = reminders.length;
      const completedReminders = reminders.filter(r => r.status === 'done').length;
      const upcomingReminders = reminders.filter(r => 
        r.status === 'pending' && new Date(r.reminderAt) > new Date()
      ).length;
      
      setStats({
        totalReminders,
        completedReminders,
        upcomingReminders
      });
    } catch (error) {
      console.error('Failed to calculate stats:', error);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <h1>Welcome, {user.name}!</h1>
          <p className="lead">Track your revision progress and stay on top of your studies.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mt-4">
        <div className="col-md-4">
          <div className="card text-white bg-primary mb-3">
            <div className="card-body">
              <h5 className="card-title">Total Reminders</h5>
              <p className="card-text display-4">{stats.totalReminders}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-white bg-success mb-3">
            <div className="card-body">
              <h5 className="card-title">Completed</h5>
              <p className="card-text display-4">{stats.completedReminders}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-white bg-info mb-3">
            <div className="card-body">
              <h5 className="card-title">Upcoming</h5>
              <p className="card-text display-4">{stats.upcomingReminders}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Reminders */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h3>Upcoming Reminders</h3>
              <a href="/reminders" className="btn btn-primary">View All</a>
            </div>
            <div className="card-body">
              {loading ? (
                <p>Loading reminders...</p>
              ) : upcomingReminders.length === 0 ? (
                <p>No upcoming reminders. <a href="/calendar">Add a new reminder</a>.</p>
              ) : (
                <div className="list-group">
                  {upcomingReminders.map(reminder => (
                    <div key={reminder._id} className="list-group-item reminder-card">
                      <div className="d-flex justify-content-between">
                        <h5>{reminder.topic}</h5>
                        <span className="badge bg-secondary">{reminder.subject}</span>
                      </div>
                      <p className="mb-1">{reminder.notes}</p>
                      <small className="text-muted">
                        {formatDate(reminder.reminderAt)}
                      </small>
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

export default Dashboard;