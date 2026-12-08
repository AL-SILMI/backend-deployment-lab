const express = require('express');
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
  seedStudentsHandler,
} = require('../controllers/studentController');

const router = express.Router();

router.post('/seed', seedStudentsHandler);

router.route('/').get(getStudents).post(createStudent);

router
  .route('/:id')
  .get(getStudentById)
  .put(updateStudent)
  .patch(patchStudent)
  .delete(deleteStudent);

module.exports = router;
