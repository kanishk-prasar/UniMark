# UniMark Pre-Registered Authentication System

## Overview

UniMark now uses a **Pre-Registered University Student Login** system similar to university ERP/UMS portals. Students do NOT need to sign up - they log in directly with their university-issued Registration Number and password.

## Features

✅ **100 Pre-Registered LPU Students**
- Registration Numbers: `12301001` to `12301100`
- Realistic Indian student names
- LPU email addresses: `<regNo>@lpu.in`
- Hostel blocks: BH-1, BH-2, BH-3, GH-1, GH-2, Apartments
- All students are pre-verified

✅ **Default Password Format**
- Pattern: `Lpu@<registrationNumber>`
- Example: For RegNo `12301001`, password is `Lpu@12301001`

✅ **Change Password Feature**
- Students can update their password in "My Profile"
- Custom passwords persist in localStorage (local mode)
- Minimum 6 characters required

✅ **No Sign-Up Required**
- Removed registration routes and UI
- Single "Student Login" button on landing page
- Clean, university-portal-like experience

## Local/Sandbox Mode

In local development, authentication works **entirely in-memory** using the pre-registered student dataset:

### Quick Test Login

**Registration Number:** `12301001`  
**Password:** `Lpu@12301001`

### How It Works

1. Student dataset is loaded from `src/data/students.ts`
2. Login validates credentials against the in-memory dataset
3. User session stored in localStorage
4. Password changes stored in localStorage (`unimark_custom_passwords`)

### Available Test Accounts

You can log in with any registration number from `12301001` to `12301100` using the default password format `Lpu@<regNo>`.

Examples:
- RegNo: `12301005`, Password: `Lpu@12301005`
- RegNo: `12301050`, Password: `Lpu@12301050`
- RegNo: `12301099`, Password: `Lpu@12301099`

## AWS Deployment Mode

For production deployment on AWS, the system supports bulk-seeding students into:

### 1. Amazon Cognito (Authentication)
- User Pool for authentication
- Username = Registration Number
- Pre-verified email addresses
- Default temporary passwords set

### 2. DynamoDB (Profile Storage)
- `StudentProfile` table stores profile data
- Indexed by `registrationNumber`
- Stores: name, email, hostel, phone, verification status

### AWS Free Tier Compatibility

✅ **Cognito:** 50,000 MAUs free (100 users well within limits)  
✅ **DynamoDB:** 25 GB storage, 25 RCU/WCU free (100 records is minimal)

### Seeding Script

To bulk-seed all 100 students into AWS:

```bash
npm run seed:students
```

**Prerequisites:**
1. AWS credentials configured (AWS CLI or environment variables)
2. Cognito User Pool created
3. DynamoDB `StudentProfile` table created
4. Install AWS SDK dependencies:
   ```bash
   npm install @aws-sdk/client-cognito-identity-provider @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
   ```

**Configuration:**
Set these environment variables or update `scripts/seedStudentsToAWS.ts`:
- `AWS_REGION` (default: us-east-1)
- `COGNITO_USER_POOL_ID`
- `DYNAMODB_TABLE_NAME` (default: StudentProfile)

**What the script does:**
1. Creates users in Cognito with default passwords
2. Sets passwords to permanent (no forced change)
3. Stores profile data in DynamoDB
4. Rate-limited to avoid AWS throttling
5. Provides detailed progress and summary

## File Structure

```
src/
├── data/
│   └── students.ts              # Pre-registered student dataset
├── context/
│   └── AuthContext.jsx          # Updated auth logic (regNo login)
├── components/
│   ├── auth/
│   │   └── LoginForm.jsx        # Updated login form (regNo input)
│   └── profile/
│       ├── ProfileHeader.jsx    # Updated with Change Password button
│       └── ChangePasswordModal.jsx  # Password change modal
├── pages/
│   └── LandingPage.jsx          # Removed Sign Up, single Student Login

scripts/
└── seedStudentsToAWS.ts         # AWS seeding utility
```

## Development Workflow

### Local Development
```bash
npm run dev
```
- Login uses in-memory student dataset
- No AWS connection needed
- Perfect for rapid testing and development

### Production Deployment
1. Deploy backend (Amplify/CDK)
2. Create Cognito User Pool & DynamoDB table
3. Run seeding script: `npm run seed:students`
4. Update frontend to use Cognito SDK for auth
5. Deploy frontend

## Security Notes

⚠️ **Local Mode (Demo Only):**
- Passwords stored in localStorage (not production-safe)
- For demonstration and development purposes

✅ **AWS Production Mode:**
- Cognito handles secure authentication
- Passwords hashed and managed by AWS
- MFA and advanced security policies available
- DynamoDB with IAM-based access control

## Migration from Old Auth System

If you have existing test users from the old signup system:

1. Clear localStorage:
   ```javascript
   localStorage.removeItem('unimark_user');
   localStorage.removeItem('unimark_users');
   localStorage.removeItem('unimark_custom_passwords');
   ```

2. Use pre-registered credentials to log in

## API Integration (Future)

When connecting to AWS Amplify backend:

### Cognito Integration
```javascript
import { Auth } from 'aws-amplify';

// Login
await Auth.signIn(registrationNumber, password);

// Change Password
await Auth.changePassword(user, oldPassword, newPassword);
```

### DynamoDB Integration
```javascript
import { DataStore } from 'aws-amplify';

// Fetch student profile
const profile = await DataStore.query(StudentProfile, 
  sp => sp.registrationNumber.eq(regNo)
);
```

## Troubleshooting

### "Invalid registration number or password"
- Ensure RegNo is between 12301001-12301100
- Check password follows format: `Lpu@<regNo>`
- Try clearing localStorage and re-login

### Password change not persisting
- In local mode: Check browser localStorage
- In AWS mode: Verify Cognito permissions

### Seeding script fails
- Verify AWS credentials: `aws sts get-caller-identity`
- Check Cognito User Pool ID is correct
- Ensure DynamoDB table exists
- Review IAM permissions for Cognito and DynamoDB

## Support

For issues or questions:
1. Check this documentation
2. Review console errors in browser DevTools
3. Check seeding script logs for AWS deployment issues
