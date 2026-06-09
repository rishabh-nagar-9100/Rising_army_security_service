/**
 * Simple logging utility for tracking activities
 */

export const logActivity = async (message, data = {}) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`, data);
  
  // You can extend this to write to a file or database
  // For now, we're just using console.log
};

export default { logActivity };
