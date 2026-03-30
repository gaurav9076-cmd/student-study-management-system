import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

class UploadService {
  async uploadFiles(reminderId, files) {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      
      files.forEach(file => {
        formData.append('files', file);
      });
      
      const response = await axios.post(
        `${API_BASE_URL}/uploads/${reminderId}`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  async deleteAttachment(reminderId, attachmentId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `${API_BASE_URL}/uploads/${reminderId}/${attachmentId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  getFileUrl(path) {
    return `http://localhost:5000${path}`;
  }
}

const uploadService = new UploadService();
export default uploadService;