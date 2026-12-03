import { defineAuth } from '@aws-amplify/backend';

/**
 * Define and configure AWS Cognito authentication
 * for university student verification and login
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
  userAttributes: {
    // Additional custom attributes for student profiles
    'custom:studentId': {
      mutable: false, // Cannot be changed after sign-up
      required: true,
    },
    'custom:hostelBlock': {
      mutable: true,
      required: true,
    },
    phoneNumber: {
      mutable: true,
      required: true,
    },
    name: {
      mutable: true,
      required: true,
    },
  },
});
