import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Get authorization header with JWT token
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
};

/**
 * Send a message to the AI tutor
 * @param {string} message - User's message
 * @param {string} subject - Optional subject context
 * @param {string} context - Optional additional context
 */
const sendMessage = async (message, subject = '', context = '') => {
  try {
    const response = await axios.post(
      `${API_URL}/ai/chat`,
      { message, subject, context },
      getAuthHeader()
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to send message' };
  }
};

/**
 * Clear conversation history
 */
const clearHistory = async () => {
  try {
    const response = await axios.delete(
      `${API_URL}/ai/history`,
      getAuthHeader()
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to clear history' };
  }
};

/**
 * Get suggested questions for a subject
 * @param {string} subject - Subject name
 */
const getSuggestions = async (subject = '') => {
  try {
    const response = await axios.get(
      `${API_URL}/ai/suggestions`,
      {
        ...getAuthHeader(),
        params: { subject }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to get suggestions' };
  }
};

/**
 * Get a quick explanation of a topic
 * @param {string} topic - Topic to explain
 * @param {string} level - Explanation level (simple, normal, detailed)
 */
const quickExplain = async (topic, level = 'normal') => {
  try {
    const response = await axios.post(
      `${API_URL}/ai/explain`,
      { topic, level },
      getAuthHeader()
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to get explanation' };
  }
};

const aiChatService = {
  sendMessage,
  clearHistory,
  getSuggestions,
  quickExplain
};

export default aiChatService;
