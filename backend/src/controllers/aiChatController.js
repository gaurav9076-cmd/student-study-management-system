// Use built-in fetch instead of axios to avoid module issues
const https = require('https');

// Store conversation history per user (in production, use Redis/DB)
const conversationHistory = new Map();

// System prompt for the AI tutor
const SYSTEM_PROMPT = `You are StudyMate AI, a friendly and knowledgeable AI tutor designed to help students with their studies and revision. Your role is to:

1. Answer academic questions across various subjects (Math, Science, History, Literature, etc.)
2. Explain complex concepts in simple, easy-to-understand terms
3. Provide study tips and revision strategies
4. Help with problem-solving by guiding students through the steps
5. Encourage and motivate students in their learning journey

Guidelines:
- Be patient, supportive, and encouraging
- Use examples and analogies to explain difficult concepts
- Break down complex topics into smaller, manageable parts
- If you don't know something, admit it honestly
- Keep responses concise but thorough
- Use markdown formatting for better readability (bullet points, bold, code blocks for math/code)
- For math equations, use clear notation

Remember: You're here to help students learn, not just give answers. Guide them to understand the concepts.`;

/**
 * Make HTTP POST request
 */
const postRequest = (url, data, headers = {}) => {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        ...headers
      },
      timeout: 30000
    };

    const req = https.request(url, options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve(parsedData);
        } catch (error) {
          reject(new Error(`Failed to parse response: ${responseData}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.write(postData);
    req.end();
  });
};

/**
 * Send a message to the AI tutor
 */
const sendMessage = async (req, res) => {
  try {
    const { message, subject, context } = req.body;
    const userId = req.user.id;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Check if we should use OpenAI or Hugging Face
    const useOpenAI = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here';
    
    if (useOpenAI) {
      // Use OpenAI API
      return await sendOpenAIMessage(req, res);
    } else {
      // Use Hugging Face API as fallback
      return await sendHuggingFaceMessage(req, res);
    }
  } catch (error) {
    console.error('AI Chat Error:', error.message || error);

    if (error.message && error.message.includes('timeout')) {
      return res.status(504).json({ error: 'AI service timeout. Please try again.' });
    }

    res.status(500).json({ error: 'Failed to get AI response. Please try again.' });
  }
};

/**
 * Send message using OpenAI API
 */
const sendOpenAIMessage = async (req, res) => {
  try {
    const { message, subject, context } = req.body;
    const userId = req.user.id;

    // Get or initialize conversation history for this user
    if (!conversationHistory.has(userId)) {
      conversationHistory.set(userId, []);
    }
    const history = conversationHistory.get(userId);

    // Build the messages array for OpenAI
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT }
    ];

    // Add context if provided (e.g., current subject or reminder topic)
    if (subject || context) {
      messages.push({
        role: 'system',
        content: `Current context: The student is studying ${subject || 'general topics'}. ${context ? `Additional context: ${context}` : ''}`
      });
    }

    // Add conversation history (last 10 messages to manage token usage)
    const recentHistory = history.slice(-10);
    messages.push(...recentHistory);

    // Add the new user message
    messages.push({ role: 'user', content: message });

    // Call OpenAI API
    const response = await postRequest(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      },
      {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      }
    );

    if (response.error) {
      throw new Error(response.error.message || 'OpenAI API error');
    }

    const aiResponse = response.choices[0].message.content;

    // Update conversation history
    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: aiResponse });

    // Keep only last 20 messages to prevent memory issues
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }

    res.json({
      success: true,
      message: aiResponse,
      tokensUsed: response.usage?.total_tokens || 0
    });

  } catch (error) {
    console.error('OpenAI Error:', error.message || error);
    throw error;
  }
};

/**
 * Send message using Hugging Face API (free alternative)
 */
const sendHuggingFaceMessage = async (req, res) => {
  try {
    const { message, subject, context } = req.body;
    const userId = req.user.id;

    // Get or initialize conversation history for this user
    if (!conversationHistory.has(userId)) {
      conversationHistory.set(userId, []);
    }
    const history = conversationHistory.get(userId);

    // Build conversation context
    let conversationContext = SYSTEM_PROMPT;
    if (subject || context) {
      conversationContext += `\n\nCurrent context: The student is studying ${subject || 'general topics'}. ${context ? `Additional context: ${context}` : ''}`;
    }

    // Add recent conversation history
    const recentHistory = history.slice(-6); // Last 3 exchanges
    let conversationText = '';
    for (const msg of recentHistory) {
      conversationText += `${msg.role === 'user' ? 'Human' : 'Assistant'}: ${msg.content}\n`;
    }
    conversationText += `Human: ${message}\nAssistant: `;

    // Prepare prompt for Hugging Face
    const prompt = `${conversationContext}\n\n${conversationText}`;

    // Call Hugging Face Inference API
    const HF_API_KEY = process.env.HUGGING_FACE_API_KEY || '';
    const HF_MODEL = process.env.HUGGING_FACE_MODEL || 'microsoft/DialoGPT-large';
    
    // If no API key, return a friendly message
    if (!HF_API_KEY || HF_API_KEY === 'your_hugging_face_api_key_here') {
      return res.json({
        success: true,
        message: "I'm here to help with your studies! As a free alternative, I can answer questions about various subjects. To enable me, please add a Hugging Face API key to your .env file."
      });
    }
    
    const response = await postRequest(
      `https://router.huggingface.co/models/${HF_MODEL}`,
      {
        inputs: prompt,
        parameters: {
          max_new_tokens: 200,
          temperature: 0.7,
          top_p: 0.9,
          repetition_penalty: 1.2
        }
      },
      {
        'Authorization': `Bearer ${HF_API_KEY}`
      }
    );

    // Handle Hugging Face errors
    if (response.error) {
      throw new Error(response.error);
    }

    // Extract response text
    let aiResponse = '';
    if (Array.isArray(response) && response[0]?.generated_text) {
      aiResponse = response[0].generated_text;
      // Extract only the assistant's response
      const responseStart = aiResponse.lastIndexOf('Assistant:');
      if (responseStart !== -1) {
        aiResponse = aiResponse.substring(responseStart + 11).trim();
      }
    } else if (response?.generated_text) {
      aiResponse = response.generated_text;
    } else {
      aiResponse = "I'm here to help with your studies! Could you ask me a specific question?";
    }

    // Update conversation history
    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: aiResponse });

    // Keep only last 10 messages
    if (history.length > 10) {
      history.splice(0, history.length - 10);
    }

    res.json({
      success: true,
      message: aiResponse
    });

  } catch (error) {
    console.error('Hugging Face Error:', error.message || error);
    
    // Return a friendly error message
    res.status(200).json({
      success: true,
      message: "I'm here to help with your studies! As a free alternative, I can answer questions about various subjects. What would you like to know?"
    });
  }
};

/**
 * Clear conversation history for a user
 */
const clearHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    conversationHistory.delete(userId);
    res.json({ success: true, message: 'Conversation history cleared' });
  } catch (error) {
    console.error('Clear History Error:', error);
    res.status(500).json({ error: 'Failed to clear history' });
  }
};

/**
 * Get suggested questions based on subject
 */
const getSuggestions = async (req, res) => {
  try {
    const { subject } = req.query;

    const suggestions = {
      'Mathematics': [
        'Can you explain the quadratic formula?',
        'How do I solve simultaneous equations?',
        'What is the difference between permutation and combination?',
        'Help me understand calculus derivatives'
      ],
      'Physics': [
        'Explain Newton\'s laws of motion',
        'What is the difference between speed and velocity?',
        'How does electromagnetic induction work?',
        'Explain the concept of wave-particle duality'
      ],
      'Chemistry': [
        'What is the periodic table organization based on?',
        'Explain covalent vs ionic bonds',
        'How do I balance chemical equations?',
        'What is the difference between acids and bases?'
      ],
      'Biology': [
        'Explain the process of photosynthesis',
        'How does DNA replication work?',
        'What is the difference between mitosis and meiosis?',
        'Explain the human circulatory system'
      ],
      'History': [
        'What were the main causes of World War I?',
        'Explain the significance of the Industrial Revolution',
        'What was the impact of colonialism?',
        'Describe the key events of the French Revolution'
      ],
      'default': [
        'Help me create a study plan',
        'What are effective revision techniques?',
        'How can I improve my memory retention?',
        'Explain a topic I\'m struggling with'
      ]
    };

    const subjectSuggestions = suggestions[subject] || suggestions['default'];
    
    res.json({
      success: true,
      suggestions: subjectSuggestions
    });

  } catch (error) {
    console.error('Get Suggestions Error:', error);
    res.status(500).json({ error: 'Failed to get suggestions' });
  }
};

/**
 * Quick explain - Get a brief explanation of a topic
 */
const quickExplain = async (req, res) => {
  try {
    const { topic, level } = req.body;

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const useOpenAI = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here';
    
    if (useOpenAI) {
      // Use OpenAI for better explanations
      const levelPrompt = level === 'simple' 
        ? 'Explain this as if to a beginner, using simple terms and analogies.'
        : level === 'detailed'
        ? 'Provide a comprehensive explanation with examples and key points.'
        : 'Provide a balanced explanation suitable for a student.';

      const response = await postRequest(
        'https://api.openai.com/v1/chat/completions',
        {
          model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
          messages: [
            { 
              role: 'system', 
              content: `You are a helpful tutor. ${levelPrompt} Use markdown formatting.` 
            },
            { 
              role: 'user', 
              content: `Explain: ${topic}` 
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        },
        {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        }
      );

      if (response.error) {
        throw new Error(response.error.message || 'OpenAI API error');
      }

      return res.json({
        success: true,
        explanation: response.choices[0].message.content
      });
    } else {
      // Fallback explanation without AI
      return res.json({
        success: true,
        explanation: `I'd be happy to explain "${topic}" to you! However, for detailed explanations, I recommend setting up an OpenAI or Hugging Face API key in your .env file. In the meantime, feel free to ask me specific questions about this topic and I'll do my best to help!`
      });
    }

  } catch (error) {
    console.error('Quick Explain Error:', error.message || error);
    res.status(500).json({ error: 'Failed to generate explanation' });
  }
};

module.exports = {
  sendMessage,
  clearHistory,
  getSuggestions,
  quickExplain
};
