/**
 * Extract initials from email address
 * @param {string} email - Email address to extract initials from
 * @returns {string} First letter of email username (before @ symbol)
 */
export function getInitials(email) {
  if (!email || typeof email !== 'string') {
    return '';
  }
  
  // Extract username part before @ symbol
  const username = email.split('@')[0];
  
  // Return first letter, uppercase
  return username.charAt(0).toUpperCase();
}