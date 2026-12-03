import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { storage } from './storage/resource';

/**
 * UniMark AWS Amplify Gen 2 Backend
 * 
 * Resources:
 * - Cognito User Pool (Authentication)
 * - DynamoDB (Product data)
 * - S3 (Product images)
 * 
 * All configured for AWS Free-Tier limits
 */
defineBackend({
  auth,
  data,
  storage,
});
