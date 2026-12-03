/**
 * Validates if email belongs to an approved university domain
 * @param {string} email - Email address to validate
 * @returns {boolean}
 */
export const isValidUniversityEmail = (email) => {
  const universityDomains = [
    '@university.edu',
    '@campus.ac.in',
    '@student.university.edu',
    '@uni.edu',
  ];
  
  return universityDomains.some(domain => email.toLowerCase().endsWith(domain));
};

/**
 * Validates phone number format (10 digits)
 * @param {string} phone - Phone number to validate
 * @returns {boolean}
 */
export const isValidPhoneNumber = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
};

/**
 * Validates student ID format (alphanumeric, 4-15 characters)
 * @param {string} studentId - Student ID to validate
 * @returns {boolean}
 */
export const isValidStudentId = (studentId) => {
  const idRegex = /^[A-Za-z0-9]{4,15}$/;
  return idRegex.test(studentId);
};

/**
 * Validates image file type and size
 * @param {File} file - Image file to validate
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateImageFile = (file) => {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPEG and PNG files are allowed' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 5MB' };
  }

  return { valid: true };
};

/**
 * Validates all signup form fields
 * @param {Object} formData - Form data to validate
 * @returns {{ valid: boolean, errors: Object }}
 */
export const validateSignupForm = (formData) => {
  const errors = {};

  if (!formData.fullName || formData.fullName.trim().length < 3) {
    errors.fullName = 'Full name must be at least 3 characters';
  }

  if (!formData.email || !isValidUniversityEmail(formData.email)) {
    errors.email = 'Please use your university email address';
  }

  if (!formData.studentId || !isValidStudentId(formData.studentId)) {
    errors.studentId = 'Invalid student ID format';
  }

  if (!formData.hostelBlock || formData.hostelBlock.trim().length < 2) {
    errors.hostelBlock = 'Please enter your hostel/block name';
  }

  if (!formData.phoneNumber || !isValidPhoneNumber(formData.phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid 10-digit phone number';
  }

  if (!formData.password || formData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (!formData.idCardImage) {
    errors.idCardImage = 'Please upload your student ID card';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};
