/**
 * AWS Cognito + DynamoDB Student Seeding Script
 * 
 * This script bulk-seeds the 100 pre-registered students into:
 * 1. Amazon Cognito User Pool (authentication)
 * 2. DynamoDB StudentProfile table (profile data)
 * 
 * Usage:
 *   npm run seed:students
 * 
 * Prerequisites:
 *   - AWS credentials configured (AWS CLI or environment variables)
 *   - Cognito User Pool created
 *   - DynamoDB StudentProfile table created
 *   - Install dependencies: npm install @aws-sdk/client-cognito-identity-provider @aws-sdk/client-dynamodb
 * 
 * AWS Free Tier Notes:
 *   - Cognito: 50,000 MAUs free (100 users well within limits)
 *   - DynamoDB: 25 GB storage, 25 RCU/WCU free (100 records is minimal)
 */

import { 
  CognitoIdentityProviderClient, 
  AdminCreateUserCommand,
  AdminSetUserPasswordCommand 
} from '@aws-sdk/client-cognito-identity-provider';
import { 
  DynamoDBClient 
} from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  PutCommand 
} from '@aws-sdk/lib-dynamodb';
import { preRegisteredStudents, formatForCognito, formatForDynamoDB } from '../src/data/students';

// Configuration - Update these with your AWS resource IDs
const CONFIG = {
  region: process.env.AWS_REGION || 'us-east-1',
  cognitoUserPoolId: process.env.COGNITO_USER_POOL_ID || 'YOUR_USER_POOL_ID',
  dynamoDBTableName: process.env.DYNAMODB_TABLE_NAME || 'StudentProfile',
};

// Initialize AWS clients
const cognitoClient = new CognitoIdentityProviderClient({ region: CONFIG.region });
const dynamoClient = new DynamoDBClient({ region: CONFIG.region });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

/**
 * Seed a single student to Cognito
 */
async function seedStudentToCognito(student: any) {
  const cognitoData = formatForCognito(student);
  
  try {
    // Create user in Cognito
    const createUserCommand = new AdminCreateUserCommand({
      UserPoolId: CONFIG.cognitoUserPoolId,
      Username: cognitoData.Username,
      UserAttributes: cognitoData.UserAttributes,
      TemporaryPassword: cognitoData.TemporaryPassword,
      MessageAction: 'SUPPRESS',
    });
    
    await cognitoClient.send(createUserCommand);
    
    // Set permanent password (no forced change required)
    const setPasswordCommand = new AdminSetUserPasswordCommand({
      UserPoolId: CONFIG.cognitoUserPoolId,
      Username: cognitoData.Username,
      Password: student.password,
      Permanent: true,
    });
    
    await cognitoClient.send(setPasswordCommand);
    
    console.log(`✓ Cognito: Created user ${student.registrationNumber}`);
    return true;
  } catch (error: any) {
    if (error.name === 'UsernameExistsException') {
      console.log(`⚠ Cognito: User ${student.registrationNumber} already exists`);
      return true;
    }
    console.error(`✗ Cognito: Failed to create ${student.registrationNumber}:`, error.message);
    return false;
  }
}

/**
 * Seed a single student to DynamoDB
 */
async function seedStudentToDynamoDB(student: any) {
  const dynamoData = formatForDynamoDB(student);
  
  try {
    const command = new PutCommand({
      TableName: CONFIG.dynamoDBTableName,
      Item: dynamoData,
    });
    
    await docClient.send(command);
    console.log(`✓ DynamoDB: Inserted record ${student.registrationNumber}`);
    return true;
  } catch (error: any) {
    console.error(`✗ DynamoDB: Failed to insert ${student.registrationNumber}:`, error.message);
    return false;
  }
}

/**
 * Seed all students with rate limiting to stay within AWS quotas
 */
async function seedAllStudents() {
  console.log('🚀 Starting student seeding process...\n');
  console.log(`Configuration:
  - Region: ${CONFIG.region}
  - Cognito User Pool: ${CONFIG.cognitoUserPoolId}
  - DynamoDB Table: ${CONFIG.dynamoDBTableName}
  - Total Students: ${preRegisteredStudents.length}\n`);
  
  if (CONFIG.cognitoUserPoolId === 'YOUR_USER_POOL_ID') {
    console.error('❌ Error: Please configure COGNITO_USER_POOL_ID in environment or script');
    process.exit(1);
  }
  
  let cognitoSuccess = 0;
  let cognitoFailed = 0;
  let dynamoSuccess = 0;
  let dynamoFailed = 0;
  
  for (let i = 0; i < preRegisteredStudents.length; i++) {
    const student = preRegisteredStudents[i];
    
    console.log(`\n[${i + 1}/${preRegisteredStudents.length}] Processing ${student.registrationNumber} (${student.fullName})...`);
    
    // Seed to Cognito
    const cognitoResult = await seedStudentToCognito(student);
    if (cognitoResult) cognitoSuccess++;
    else cognitoFailed++;
    
    // Seed to DynamoDB
    const dynamoResult = await seedStudentToDynamoDB(student);
    if (dynamoResult) dynamoSuccess++;
    else dynamoFailed++;
    
    // Rate limiting: Wait 100ms between requests to avoid throttling
    if (i < preRegisteredStudents.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 Seeding Summary:');
  console.log('='.repeat(60));
  console.log(`Cognito: ${cognitoSuccess} success, ${cognitoFailed} failed`);
  console.log(`DynamoDB: ${dynamoSuccess} success, ${dynamoFailed} failed`);
  console.log('='.repeat(60) + '\n');
  
  if (cognitoFailed > 0 || dynamoFailed > 0) {
    console.log('⚠️  Some students failed to seed. Check errors above.');
    process.exit(1);
  } else {
    console.log('✅ All students seeded successfully!');
  }
}

// Run the seeding process
seedAllStudents()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Fatal error during seeding:', error);
    process.exit(1);
  });
