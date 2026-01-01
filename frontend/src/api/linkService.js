import axios from './axios';

export const linkService = {
  // Create short link (anonymous or authenticated)
  createLink: async (data) => {
    const response = await axios.post('/shorten', data);
    return response.data;
  },

  // Get user's links (requires auth)
  getMyLinks: async () => {
    const response = await axios.get('/links');
    return response.data.links;
  },

  // Get link analytics
  getAnalytics: async (shortCode) => {
    const response = await axios.get(`/links/${shortCode}/analytics`);
    return response.data;
  },

  // Delete link
  deleteLink: async (shortCode) => {
    const response = await axios.delete(`/links/${shortCode}`);
    return response.data;
  },

  // Get QR code URL
  getQRCodeUrl: (shortCode) => {
    return `http://localhost:8083/api/qr/${shortCode}`;
  },
};