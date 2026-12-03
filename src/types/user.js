/**
 * @typedef {Object} User
 * @property {string} id - Unique user identifier
 * @property {string} fullName - Student's full name
 * @property {string} email - University email address
 * @property {string} studentId - Student registration/ID number
 * @property {string} hostelBlock - Hostel or block name
 * @property {string} phoneNumber - Contact phone number
 * @property {string} idCardImage - Student ID card image URL/path
 * @property {boolean} isVerified - Verification status
 * @property {Date} createdAt - Account creation timestamp
 */

/**
 * @typedef {Object} AuthContextType
 * @property {User | null} user - Current authenticated user
 * @property {boolean} isAuthenticated - Authentication status
 * @property {boolean} loading - Loading state
 * @property {(email: string, password: string) => Promise<void>} login - Login function
 * @property {(userData: Omit<User, 'id' | 'isVerified' | 'createdAt'>) => Promise<void>} signup - Signup function
 * @property {() => void} logout - Logout function
 */

export const USER_TYPES = {};
