import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * Define DynamoDB data schema for UniMark
 * Product and RentalRequest models with owner-based permissions
 */
const schema = a.schema({
  Product: a
    .model({
      title: a.string().required(),
      description: a.string().required(),
      category: a.enum([
        'ELECTRONICS',
        'BOOKS_NOTES',
        'LAB_GEAR',
        'CYCLES_MOBILITY',
        'SPORTS_FITNESS',
        'HOSTEL_ESSENTIALS',
        'OTHER',
      ]),
      rentPerDay: a.float().required(),
      securityDeposit: a.float().default(0),
      imageKey: a.string().required(),
      hostelBlock: a.string().required(),
      status: a.enum(['AVAILABLE', 'RENTED', 'UNAVAILABLE']).default('AVAILABLE'),
    })
    .authorization((allow) => [
      allow.owner(),
      allow.authenticated().to(['read']),
    ]),

  RentalRequest: a
    .model({
      // Product info (snapshot at request time)
      productId: a.string().required(),
      productTitle: a.string().required(),
      productImageKey: a.string(),

      // Borrower info
      borrowerRegNo: a.string().required(),
      borrowerName: a.string().required(),
      borrowerHostel: a.string().required(),
      borrowerPhone: a.string().required(),

      // Owner info
      ownerRegNo: a.string().required(),
      ownerName: a.string().required(),
      ownerHostel: a.string().required(),
      ownerPhone: a.string().required(),

      // Rental terms
      startDate: a.string().required(),
      endDate: a.string().required(),
      totalDays: a.integer().required(),
      totalRent: a.float().required(),
      message: a.string(),

      // Status
      status: a.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'RETURNED']).default('PENDING'),
    })
    .authorization((allow) => [
      // Borrower (owner of the record) can create and read
      allow.owner(),
      // All authenticated users can read (owner needs to see incoming requests)
      allow.authenticated().to(['read']),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
