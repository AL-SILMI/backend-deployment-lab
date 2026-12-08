const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const { connectDB } = require('../config/db');

dotenv.config();

const sampleStudents = [
  {
    studentId: 'CSE2026001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@university.edu',
    department: 'Computer Science',
    yearOfStudy: 3,
  },
  {
    studentId: 'CSE2026002',
    name: 'Diya Nair',
    email: 'diya.nair@university.edu',
    department: 'Computer Science',
    yearOfStudy: 2,
  },
  {
    studentId: 'ECE2026003',
    name: 'Rohan Verma',
    email: 'rohan.verma@university.edu',
    department: 'Electronics & Communication',
    yearOfStudy: 4,
  },
  {
    studentId: 'IT2026004',
    name: 'Meera Krishnan',
    email: 'meera.krishnan@university.edu',
    department: 'Information Technology',
    yearOfStudy: 1,
  },
  {
    studentId: 'AI2026005',
    name: 'Kabir Patel',
    email: 'kabir.patel@university.edu',
    department: 'Artificial Intelligence',
    yearOfStudy: 3,
  },
];

const runSeed = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Cannot seed database: MongoDB is not connected.');
    process.exit(1);
  }

  try {
    let inserted = 0;
    for (const student of sampleStudents) {
      const exists = await Student.findOne({
        $or: [{ email: student.email }, { studentId: student.studentId }],
      });
      if (!exists) {
        await Student.create(student);
        inserted += 1;
      }
    }
    console.log(`[Seed] Completed. Inserted ${inserted} sample students.`);
  } catch (error) {
    console.error('[Seed] Error seeding students:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

if (require.main === module) {
  runSeed();
}

module.exports = { sampleStudents };
