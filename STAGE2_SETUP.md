# UniMark Stage 2 - AWS Amplify Setup Guide

## 🚀 Prerequisites

Before deploying Stage 2, ensure you have:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **npm** (comes with Node.js)
3. **AWS Account** (Free Tier eligible) - [Sign up](https://aws.amazon.com/free/)
4. **AWS CLI** (optional but recommended) - [Install](https://aws.amazon.com/cli/)

---

## 📦 Installation Steps

### Step 1: Install Dependencies

```bash
cd unimark
npm install
```

This will install:
- `aws-amplify` - AWS SDK for frontend
- `@aws-amplify/ui-react` - Amplify UI components
- `@aws-amplify/backend` - Amplify Gen 2 backend tools
- `@aws-amplify/backend-cli` - CLI for deployment

### Step 2: Configure AWS Credentials

You need AWS credentials to deploy the backend.

**Option A: AWS CLI (Recommended)**
```bash
aws configure
```
Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., `us-east-1`)
- Default output format: `json`

**Option B: Manual Configuration**
Create `~/.aws/credentials`:
```ini
[default]
aws_access_key_id = YOUR_ACCESS_KEY
aws_secret_access_key = YOUR_SECRET_KEY
```

Create `~/.aws/config`:
```ini
[default]
region = us-east-1
```

---

## 🏗️ Deploy Backend to AWS

### Option 1: Sandbox Environment (Development)

For local development with cloud backend:

```bash
npm run amplify:sandbox
```

This command:
- Creates temporary cloud resources
- Generates `amplify_outputs.json`
- Auto-syncs changes (hot reload)
- Deletes resources when stopped (no cost accumulation)

**Perfect for:** Testing Stage 2 features during development

### Option 2: Production Deployment

For permanent deployment:

```bash
npm run amplify:deploy
```

This command:
- Creates production-ready resources
- Generates `amplify_outputs.json`
- Resources persist until manually deleted
- Recommended after Stage 2 is stable

---

## 🔧 Backend Resources Created

When you deploy, AWS Amplify will create:

### 1. **Amazon Cognito User Pool**
- Purpose: User authentication (pre-registered students)
- Free Tier: 50,000 monthly active users
- Configuration:
  - Username login (Registration Number)
  - Custom attributes (fullName, registrationNumber, hostelBlock, phoneNumber)
  - Password policies
  - **100 pre-registered students seeded**

### 2. **Amazon DynamoDB Table**
- Purpose: Store product listings
- Free Tier: 25GB storage, 25 RCU, 25 WCU
- Schema:
  - Product model with owner-based permissions
  - Indexed by owner for efficient queries

### 3. **Amazon S3 Bucket**
- Purpose: Store product images
- Free Tier: 5GB storage, 20K GET, 2K PUT requests
- Access rules:
  - Authenticated read (all users)
  - Owner write/delete only
- Path structure:
  ```
  products/{userId}/{productId}.jpg
  profiles/{userId}/id-card.jpg
  ```

### 4. **AWS AppSync API** (Auto-generated)
- Purpose: GraphQL API for data operations
- Free Tier: 250K query/mutation requests
- Real-time subscriptions included

---

## 🔐 Update Frontend Auth

**🚨 IMPORTANT:** UniMark now uses a **Pre-Registered Student Login** system. Students do NOT sign up - they log in with university-issued credentials.

See [AUTH_SYSTEM.md](./AUTH_SYSTEM.md) for complete authentication documentation.

### Authentication Overview

- **100 Pre-registered LPU Students** (RegNo: 12301001-12301100)
- **Default Password Format:** `Lpu@<registrationNumber>`
- **No Sign-Up Required** - Direct login with Registration Number
- **Change Password Feature** in My Profile

### Quick Test Login

**Registration Number:** `12301001`  
**Password:** `Lpu@12301001`

After backend is deployed, you'll have `amplify_outputs.json`. Now update the frontend:

### Step 1: Configure Amplify in Main App

Update `src/main.jsx`:

```jsx
import { Amplify } from 'aws-amplify';
import outputs from '../amplify_outputs.json';

Amplify.configure(outputs);

// Rest of your code...
```

### Step 2: Seed Pre-Registered Students to Cognito

Before migrating auth, seed the 100 pre-registered students:

```bash
# Install AWS SDK dependencies
npm install @aws-sdk/client-cognito-identity-provider @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb

# Configure environment variables
export COGNITO_USER_POOL_ID=your-user-pool-id
export AWS_REGION=us-east-1
export DYNAMODB_TABLE_NAME=StudentProfile

# Run seeding script
npm run seed:students
```

This creates all 100 students in Cognito with their default passwords and stores profiles in DynamoDB.

### Step 3: Migrate AuthContext to Use Amplify

Replace the in-memory auth in `src/context/AuthContext.jsx` with real Amplify Auth:

```jsx
import { signIn, signOut, getCurrentUser, updatePassword } from 'aws-amplify/auth';

// Login with Registration Number
await signIn({
  username: registrationNumber, // Use RegNo as username
  password: password,
});

// Get current user attributes
const user = await getCurrentUser();
const attributes = await fetchUserAttributes();

// Change password
await updatePassword({
  oldPassword: currentPassword,
  newPassword: newPassword,
});

// Logout
await signOut();
```

### Step 4: Update Backend Schema for Pre-Registered Users

Update `amplify/auth/resource.ts` to use custom attributes:

```typescript
export const auth = defineAuth({
  loginWith: {
    username: true, // Registration Number as username
    email: false,
  },
  userAttributes: {
    email: {
      required: true,
      mutable: false,
    },
    'custom:fullName': {
      dataType: 'String',
      mutable: false,
    },
    'custom:registrationNumber': {
      dataType: 'String',
      mutable: false,
    },
    'custom:hostelBlock': {
      dataType: 'String',
      mutable: true,
    },
    'custom:phoneNumber': {
      dataType: 'String',
      mutable: true,
    },
  },
});
```

### Step 5: Implement Product CRUD Operations

Use Amplify Data client:

```jsx
import { generateClient } from 'aws-amplify/data';
import { type Schema } from '../amplify/data/resource';

const client = generateClient<Schema>();

// Create product
const { data: newProduct } = await client.models.Product.create({
  title: 'iPhone Charger',
  description: 'Fast charging cable',
  category: 'ELECTRONICS',
  rentPerDay: 50,
  securityDeposit: 0,
  imageKey: 'products/user123/product456.jpg',
  hostelBlock: 'Block A',
  status: 'AVAILABLE',
});

// List user's products
const { data: products } = await client.models.Product.list({
  filter: { owner: { eq: userId } },
});

// Update product status
await client.models.Product.update({
  id: productId,
  status: 'UNAVAILABLE',
});

// Delete product
await client.models.Product.delete({ id: productId });
```

### Step 6: Implement S3 Image Upload

Use Amplify Storage:

```jsx
import { uploadData, getUrl, remove } from 'aws-amplify/storage';

// Upload compressed image
const result = await uploadData({
  key: `products/${userId}/${productId}.jpg`,
  data: compressedImageFile,
  options: {
    contentType: 'image/jpeg',
  },
}).result;

// Get image URL for display
const urlResult = await getUrl({
  key: `products/${userId}/${productId}.jpg`,
});
const imageUrl = urlResult.url.toString();

// Delete image
await remove({ key: `products/${userId}/${productId}.jpg` });
```

---

## 🧪 Testing Stage 2

### 1. Test Authentication
```bash
npm run dev
```
- Login with pre-registered credentials (RegNo: 12301001, Password: Lpu@12301001)
- Verify session and profile display
- Test Change Password feature in My Profile
- Verify Cognito user exists in AWS Console
- Try logging in with updated password

### 2. Test Product Listing
- Navigate to /give
- Select category
- Fill product form
- Upload image (watch compression in console)
- Submit and verify:
  - Image appears in S3 bucket
  - Product record in DynamoDB table
  - Shows in My Products tab

### 3. Test Product Management
- Toggle product availability
- Delete product (verify S3 cleanup)
- Check DynamoDB for updates

---

## 💰 Monitor Free-Tier Usage

### Check Usage in AWS Console

1. **Cognito**: CloudWatch → Metrics → Cognito
2. **DynamoDB**: DynamoDB → Tables → Metrics
3. **S3**: S3 → Bucket → Metrics
4. **Overall**: Billing Dashboard → Free Tier

### Expected Usage (100 Products)

| Service | Usage | Free Tier Limit | % Used |
|---------|-------|----------------|--------|
| S3 Storage | ~25MB | 5GB | 0.5% |
| DynamoDB Storage | ~1MB | 25GB | 0.004% |
| Cognito MAU | ~50 users | 50,000 | 0.1% |
| AppSync Requests | ~1K/month | 250K | 0.4% |

**Verdict: Well within free-tier limits! ✅**

---

## 🐛 Troubleshooting

### "Module not found: aws-amplify"
```bash
npm install aws-amplify @aws-amplify/ui-react
```

### "Authentication failed"
- Verify AWS credentials in `~/.aws/credentials`
- Check IAM permissions (need: Cognito, DynamoDB, S3, AppSync)

### "amplify_outputs.json not found"
- Run `npm run amplify:sandbox` first
- Wait for deployment to complete

### "Access Denied" on S3 upload
- Check S3 access rules in `amplify/storage/resource.ts`
- Verify user is authenticated
- Check entity_id matches user ID

### "Cannot find module '@aws-amplify/backend'"
```bash
npm install --save-dev @aws-amplify/backend @aws-amplify/backend-cli
```

---

## 🔄 Development Workflow

### During Development
1. Run sandbox: `npm run amplify:sandbox`
2. Start frontend: `npm run dev` (in another terminal)
3. Make changes
4. Sandbox auto-syncs backend changes
5. Frontend hot-reloads

### Before Production
1. Test all features in sandbox
2. Verify free-tier usage
3. Deploy: `npm run amplify:deploy`
4. Test production build: `npm run build && npm run preview`

---

## 🧹 Cleanup (To Stop Costs)

### Stop Sandbox
```bash
# Press Ctrl+C in sandbox terminal
```
Resources are automatically deleted.

### Delete Production Resources
```bash
npx ampx delete
```
Or manually delete from AWS Console:
- Amplify app
- Cognito User Pool
- DynamoDB tables
- S3 buckets
- AppSync API

---

## 📚 Useful Commands

```bash
# Install dependencies
npm install

# Run local dev server (frontend only)
npm run dev

# Start Amplify sandbox (backend + auto-sync)
npm run amplify:sandbox

# Deploy to production
npm run amplify:deploy

# Build for production
npm run build

# Preview production build
npm run preview

# Check Amplify status
npx ampx info

# View Amplify logs
npx ampx logs

# Delete all AWS resources
npx ampx delete
```

---

## 📖 Additional Resources

- [AWS Amplify Gen 2 Docs](https://docs.amplify.aws/)
- [Amplify Auth Guide](https://docs.amplify.aws/react/build-a-backend/auth/)
- [Amplify Storage Guide](https://docs.amplify.aws/react/build-a-backend/storage/)
- [Amplify Data Guide](https://docs.amplify.aws/react/build-a-backend/data/)
- [AWS Free Tier](https://aws.amazon.com/free/)

---

## ✅ Verification Checklist

Before moving to Stage 3:

- [ ] AWS account created
- [ ] AWS CLI configured
- [ ] Dependencies installed (`npm install`)
- [ ] Backend deployed (`npm run amplify:sandbox`)
- [ ] Frontend configured with `amplify_outputs.json`
- [ ] Auth migrated from mock to Cognito
- [ ] Product CRUD operations working
- [ ] S3 image upload/delete working
- [ ] Image compression working (~250KB)
- [ ] My Products tab displays real data
- [ ] Toggle availability working
- [ ] Delete product working (with S3 cleanup)
- [ ] Free-tier usage monitored and within limits

---

**Stage 2 is ready when all checklist items are ✅!**
