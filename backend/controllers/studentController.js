const Student = require('../models/Student');
const { isDatabaseConnected, getLastDbError } = require('../config/db');
const { sampleStudents } = require('../seed/seedStudents');

const ensureDbConnected = (res) => {
  if (!isDatabaseConnected()) {
    res.status(503).json({
      success: false,
      message: 'Database is currently unavailable. Please check MONGODB_URI and MongoDB Atlas connectivity.',
      database: 'disconnected',
      error: getLastDbError(),
    });
    return false;
  }
  return true;
};

// @desc    Get all students (with optional search query)
// @route   GET /api/students
const getStudents = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { search } = req.query;
    let query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query = {
        $or: [
          { studentId: regex },
          { name: regex },
          { email: regex },
          { department: regex },
        ],
      };
    }

    const students = await Student.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student by ID
// @route   GET /api/students/:id
const getStudentById = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student not found with id ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new student
// @route   POST /api/students
const createStudent = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { studentId, name, email, department, yearOfStudy } = req.body;

    if (!studentId || !name || !email || !department || yearOfStudy === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: studentId, name, email, department, yearOfStudy.',
      });
    }

    const existingEmail = await Student.findOne({ email: String(email).trim().toLowerCase() });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: `A student with email '${email}' already exists.`,
      });
    }

    const existingId = await Student.findOne({ studentId: String(studentId).trim().toUpperCase() });
    if (existingId) {
      return res.status(409).json({
        success: false,
        message: `A student with Student ID '${studentId}' already exists.`,
      });
    }

    const student = await Student.create({
      studentId,
      name,
      email,
      department,
      yearOfStudy: Number(yearOfStudy),
    });

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a student (full replacement)
// @route   PUT /api/students/:id
const updateStudent = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { studentId, name, email, department, yearOfStudy } = req.body;

    if (!studentId || !name || !email || !department || yearOfStudy === undefined) {
      return res.status(400).json({
        success: false,
        message: 'PUT requires all fields: studentId, name, email, department, yearOfStudy.',
      });
    }

    const duplicateEmail = await Student.findOne({
      email: String(email).trim().toLowerCase(),
      _id: { $ne: req.params.id },
    });
    if (duplicateEmail) {
      return res.status(409).json({
        success: false,
        message: `Another student with email '${email}' already exists.`,
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        studentId,
        name,
        email,
        department,
        yearOfStudy: Number(yearOfStudy),
      },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student not found with id ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Partially update a student
// @route   PATCH /api/students/:id
const patchStudent = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const allowedFields = ['studentId', 'name', 'email', 'department', 'yearOfStudy'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = field === 'yearOfStudy' ? Number(req.body[field]) : req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid field to update.',
      });
    }

    if (updates.email) {
      const duplicateEmail = await Student.findOne({
        email: String(updates.email).trim().toLowerCase(),
        _id: { $ne: req.params.id },
      });
      if (duplicateEmail) {
        return res.status(409).json({
          success: false,
          message: `Another student with email '${updates.email}' already exists.`,
        });
      }
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student not found with id ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student partially updated successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
const deleteStudent = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student not found with id ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Seed sample students for seminar demonstration
// @route   POST /api/students/seed
const seedStudentsHandler = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    let insertedCount = 0;
    const insertedStudents = [];

    for (const item of sampleStudents) {
      const exists = await Student.findOne({
        $or: [{ email: item.email }, { studentId: item.studentId }],
      });
      if (!exists) {
        const created = await Student.create(item);
        insertedCount += 1;
        insertedStudents.push(created);
      }
    }

    res.status(201).json({
      success: true,
      message:
        insertedCount > 0
          ? `Seeded ${insertedCount} sample students.`
          : 'Sample students already exist in the database.',
      insertedCount,
      data: insertedStudents,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
  seedStudentsHandler,
};
