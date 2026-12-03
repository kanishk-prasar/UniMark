import { defineStorage } from '@aws-amplify/backend';

/**
 * Configure S3 bucket for product images
 * Free-tier optimized: 5GB storage limit
 * Access rules: authenticated read, owner write/delete
 */
export const storage = defineStorage({
  name: 'unimarkProductImages',
  access: (allow) => ({
    // Product images path
    'products/{entity_id}/*': [
      // All authenticated users can read (for browsing marketplace)
      allow.authenticated.to(['read']),
      // Only the owner (entity_id = userId) can write and delete their images
      allow.entity('identity').to(['read', 'write', 'delete']),
    ],
    // Profile images path (ID cards, avatars)
    'profiles/{entity_id}/*': [
      // Only the owner can upload and manage profile images
      allow.entity('identity').to(['read', 'write', 'delete']),
    ],
  }),
});
