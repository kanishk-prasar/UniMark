/**
 * Pre-Registered LPU Student Dataset
 * 
 * This module contains 100 pre-registered students for the UniMark platform.
 * All students are verified and have default passwords following the format: Lpu@<registrationNumber>
 * 
 * This dataset serves dual purposes:
 * 1. Local/sandbox mode: Direct authentication against this in-memory dataset
 * 2. AWS deployment: Source data for bulk-seeding Cognito + DynamoDB StudentProfile table
 */

export interface Student {
  registrationNumber: string;
  fullName: string;
  email: string;
  hostelBlock: string;
  phoneNumber: string;
  isVerified: boolean;
  password: string; // Default format: Lpu@<registrationNumber>
  createdAt: string;
}

// Indian first names
const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Arnav', 'Ayaan', 'Krishna', 'Ishaan',
  'Shaurya', 'Atharv', 'Advait', 'Pranav', 'Ved', 'Devansh', 'Reyansh', 'Aarush', 'Kabir', 'Rudra',
  'Aadhya', 'Ananya', 'Pari', 'Anika', 'Diya', 'Ira', 'Myra', 'Sara', 'Navya', 'Kiara',
  'Saanvi', 'Avni', 'Riya', 'Shanaya', 'Prisha', 'Anvi', 'Nisha', 'Ishita', 'Meera', 'Tanvi',
  'Rohan', 'Karan', 'Rahul', 'Rajat', 'Kunal', 'Nikhil', 'Varun', 'Harsh', 'Yash', 'Sahil',
  'Priya', 'Neha', 'Pooja', 'Anjali', 'Kritika', 'Ritu', 'Sakshi', 'Simran', 'Swati', 'Divya',
  'Akash', 'Amit', 'Deepak', 'Gaurav', 'Mohit', 'Pankaj', 'Rishabh', 'Shubham', 'Sumit', 'Vishal',
  'Aditi', 'Bhavya', 'Ekta', 'Jyoti', 'Kavya', 'Mansi', 'Nidhi', 'Pallavi', 'Rachit', 'Sneha',
  'Abhishek', 'Ashish', 'Dev', 'Hardik', 'Jay', 'Karthik', 'Mayank', 'Naman', 'Pranay', 'Ritesh',
  'Arpita', 'Gargi', 'Hrithik', 'Ishani', 'Jatin', 'Lakshmi', 'Madhav', 'Namita', 'Omkar', 'Parth'
];

// Indian last names
const lastNames = [
  'Sharma', 'Verma', 'Gupta', 'Kumar', 'Singh', 'Patel', 'Reddy', 'Rao', 'Iyer', 'Joshi',
  'Nair', 'Menon', 'Kapoor', 'Malhotra', 'Sethi', 'Chopra', 'Agarwal', 'Bansal', 'Mittal', 'Jain',
  'Pandey', 'Mishra', 'Tiwari', 'Dubey', 'Yadav', 'Thakur', 'Chauhan', 'Rajput', 'Desai', 'Mehta',
  'Shah', 'Gandhi', 'Bhatt', 'Trivedi', 'Jha', 'Sinha', 'Chaudhary', 'Saxena', 'Mathur', 'Bhatnagar',
  'Khan', 'Ali', 'Ahmed', 'Ansari', 'Qureshi', 'Siddiqui', 'Malik', 'Hussain', 'Bose', 'Das'
];

// Hostel blocks
const hostelBlocks = [
  'BH-1', 'BH-1', 'BH-1', 'BH-2', 'BH-2', 'BH-2', 'BH-3', 'BH-3', 'BH-3',
  'GH-1', 'GH-1', 'GH-1', 'GH-2', 'GH-2', 'GH-2', 'Apartments', 'Apartments'
];

// Generate random phone number (Indian format)
const generatePhoneNumber = (index: number): string => {
  const baseNumber = 9000000000 + index * 123456;
  return baseNumber.toString().slice(0, 10);
};

// Generate a random but realistic name
const generateName = (index: number): string => {
  const firstName = firstNames[index % firstNames.length];
  const lastName = lastNames[Math.floor(index / 2) % lastNames.length];
  return `${firstName} ${lastName}`;
};

// Generate hostel block based on index
const getHostelBlock = (index: number): string => {
  return hostelBlocks[index % hostelBlocks.length];
};

/**
 * Pre-registered student dataset (100 students)
 * Registration Numbers: 12301001 to 12301100
 */
export const preRegisteredStudents: Student[] = Array.from({ length: 100 }, (_, index) => {
  const regNo = (12301001 + index).toString();
  return {
    registrationNumber: regNo,
    fullName: generateName(index),
    email: `${regNo}@lpu.in`,
    hostelBlock: getHostelBlock(index),
    phoneNumber: generatePhoneNumber(index),
    isVerified: true,
    password: `Lpu@${regNo}`, // Default password format
    createdAt: new Date().toISOString(),
  };
});

/**
 * Find a student by registration number
 */
export const findStudentByRegNo = (regNo: string): Student | undefined => {
  return preRegisteredStudents.find(
    student => student.registrationNumber === regNo
  );
};

/**
 * Validate student credentials
 */
export const validateStudentCredentials = (
  regNo: string,
  password: string
): Student | null => {
  const student = findStudentByRegNo(regNo);
  if (student && student.password === password) {
    return student;
  }
  return null;
};

/**
 * Get all students (for admin/seeding purposes)
 */
export const getAllStudents = (): Student[] => {
  return preRegisteredStudents;
};

/**
 * Helper: Format student data for Cognito user creation
 * Returns the format needed for AWS Cognito bulk import or SDK calls
 */
export const formatForCognito = (student: Student) => {
  return {
    Username: student.registrationNumber,
    UserAttributes: [
      { Name: 'email', Value: student.email },
      { Name: 'email_verified', Value: 'true' },
      { Name: 'custom:fullName', Value: student.fullName },
      { Name: 'custom:hostelBlock', Value: student.hostelBlock },
      { Name: 'custom:phoneNumber', Value: student.phoneNumber },
      { Name: 'custom:registrationNumber', Value: student.registrationNumber },
    ],
    TemporaryPassword: student.password,
    MessageAction: 'SUPPRESS', // Don't send welcome email
  };
};

/**
 * Helper: Format student data for DynamoDB StudentProfile table
 */
export const formatForDynamoDB = (student: Student) => {
  return {
    registrationNumber: student.registrationNumber,
    fullName: student.fullName,
    email: student.email,
    hostelBlock: student.hostelBlock,
    phoneNumber: student.phoneNumber,
    isVerified: student.isVerified,
    createdAt: student.createdAt,
    updatedAt: student.createdAt,
  };
};

export default preRegisteredStudents;
