import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

class ReminderService {
  async createReminder(reminderData) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/reminders`, reminderData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }

  async getReminders(from, to) {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;
      
      const response = await axios.get(`${API_BASE_URL}/reminders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }

  async getReminderById(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/reminders/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }

  async updateReminder(id, reminderData) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API_BASE_URL}/reminders/${id}`, reminderData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }

  async deleteReminder(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_BASE_URL}/reminders/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }

  async markReminderDone(id, doneAt = null) {
    try {
      const token = localStorage.getItem('token');
      const data = doneAt ? { doneAt } : {};
      const response = await axios.post(`${API_BASE_URL}/reminders/${id}/mark-done`, data, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }

  async snoozeReminder(id, snoozeUntil) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/reminders/${id}/snooze`, 
        { snoozeUntil },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }
}

export default new ReminderService();