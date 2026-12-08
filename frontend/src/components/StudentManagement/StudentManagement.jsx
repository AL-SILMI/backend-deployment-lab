import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Database,
  RefreshCw,
  AlertCircle,
  X,
  CheckCircle2,
} from 'lucide-react';
import './StudentManagement.css';

const EMPTY_FORM = {
  studentId: '',
  name: '',
  email: '',
  department: '',
  yearOfStudy: 1,
};

export default function StudentManagement({ onExecuteRequest, onStudentCountChange }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingStudent, setViewingStudent] = useState(null);

  const fetchStudents = useCallback(
    async (query = '') => {
      setLoading(true);
      setError(null);
      const endpoint = query.trim()
        ? `/api/students?search=${encodeURIComponent(query.trim())}`
        : '/api/students';
      const res = await onExecuteRequest({ method: 'GET', endpoint });
      if (res.ok && Array.isArray(res.data?.data)) {
        setStudents(res.data.data);
        if (!query.trim()) {
          onStudentCountChange(res.data.data.length, null);
        }
      } else {
        setStudents([]);
        const msg = res.error || 'Failed to load students from backend.';
        setError(msg);
        if (!query.trim()) {
          onStudentCountChange(null, msg);
        }
      }
      setLoading(false);
    },
    [onExecuteRequest, onStudentCountChange]
  );

  useEffect(() => {
    fetchStudents('');
  }, [fetchStudents]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents(searchQuery);
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
    setShowFormModal(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      studentId: student.studentId,
      name: student.name,
      email: student.email,
      department: student.department,
      yearOfStudy: student.yearOfStudy,
    });
    setFormError(null);
    setShowFormModal(true);
  };

  const handleViewStudent = async (id) => {
    setError(null);
    const res = await onExecuteRequest({
      method: 'GET',
      endpoint: `/api/students/${id}`,
    });
    if (res.ok && res.data?.data) {
      setViewingStudent(res.data.data);
    } else {
      setError(res.error || 'Could not retrieve student details.');
    }
  };

  const validateForm = () => {
    if (!formData.studentId.trim() || formData.studentId.trim().length < 3) {
      return 'Student ID must be at least 3 characters.';
    }
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      return 'Name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!formData.department.trim()) {
      return 'Department is required.';
    }
    const year = Number(formData.yearOfStudy);
    if (!Number.isInteger(year) || year < 1 || year > 5) {
      return 'Year of study must be a number between 1 and 5.';
    }
    return null;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validateForm();
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const payload = {
      studentId: formData.studentId.trim().toUpperCase(),
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      department: formData.department.trim(),
      yearOfStudy: Number(formData.yearOfStudy),
    };

    const res = editingStudent
      ? await onExecuteRequest({
          method: 'PUT',
          endpoint: `/api/students/${editingStudent._id}`,
          body: payload,
        })
      : await onExecuteRequest({
          method: 'POST',
          endpoint: '/api/students',
          body: payload,
        });

    setSubmitting(false);

    if (res.ok) {
      setShowFormModal(false);
      setFeedback(
        editingStudent
          ? `Updated student ${payload.name} (${res.status} OK)`
          : `Created student ${payload.name} (${res.status} Created)`
      );
      fetchStudents(searchQuery);
    } else {
      setFormError(res.error || 'Operation failed.');
    }
  };

  const handleDelete = async (student) => {
    setError(null);
    setFeedback(null);
    const res = await onExecuteRequest({
      method: 'DELETE',
      endpoint: `/api/students/${student._id}`,
    });
    if (res.ok) {
      setFeedback(`Deleted student ${student.name} (${res.status} OK)`);
      fetchStudents(searchQuery);
    } else {
      setError(res.error || 'Failed to delete student.');
    }
  };

  const handleSeed = async () => {
    setError(null);
    setFeedback(null);
    const res = await onExecuteRequest({
      method: 'POST',
      endpoint: '/api/students/seed',
    });
    if (res.ok) {
      setFeedback(res.data?.message || 'Sample students seeded.');
      fetchStudents('');
    } else {
      setError(res.error || 'Failed to seed sample students.');
    }
  };

  return (
    <div className="students-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Management</h1>
          <p className="page-subtitle">
            Full-stack CRUD operations backed by Express REST APIs and MongoDB Atlas.
          </p>
        </div>
        <div className="students-actions">
          <button type="button" className="btn" onClick={handleSeed}>
            <Database size={15} />
            Seed Sample Data
          </button>
          <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={15} />
            Add Student
          </button>
        </div>
      </div>

      {feedback && (
        <div className="students-feedback">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="students-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="panel">
        <form className="students-toolbar" onSubmit={handleSearchSubmit}>
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Student ID, name, email, or department..."
              className="input-control search-input"
            />
          </div>
          <button type="submit" className="btn">
            Search
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSearchQuery('');
              fetchStudents('');
            }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </form>

        {loading ? (
          <div className="students-empty">Loading students from MongoDB...</div>
        ) : students.length === 0 ? (
          <div className="students-empty">
            No students found. Click <strong>Add Student</strong> or{' '}
            <strong>Seed Sample Data</strong> to populate records.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="students-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="mono">{student.studentId}</td>
                    <td className="student-name">{student.name}</td>
                    <td className="text-secondary">{student.email}</td>
                    <td>{student.department}</td>
                    <td>Year {student.yearOfStudy}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View Student"
                          onClick={() => handleViewStudent(student._id)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit Student"
                          onClick={() => handleOpenEdit(student)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete Student"
                          onClick={() => handleDelete(student)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showFormModal && (
        <div className="modal-backdrop" onClick={() => setShowFormModal(false)}>
          <div className="modal-card panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingStudent ? 'Edit Student' : 'Add New Student'}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowFormModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="modal-form">
              <div className="form-group">
                <label>Student ID</label>
                <input
                  type="text"
                  className="input-control mono"
                  placeholder="e.g. CSE2026010"
                  value={formData.studentId}
                  onChange={(e) =>
                    setFormData({ ...formData, studentId: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Priya Menon"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="input-control"
                  placeholder="e.g. priya.menon@university.edu"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Computer Science"
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Year of Study (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    className="input-control"
                    value={formData.yearOfStudy}
                    onChange={(e) =>
                      setFormData({ ...formData, yearOfStudy: e.target.value })
                    }
                  />
                </div>
              </div>

              {formError && (
                <div className="students-error">
                  <AlertCircle size={15} />
                  <span>{formError}</span>
                </div>
              )}

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowFormModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving...'
                    : editingStudent
                    ? 'Update Student'
                    : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingStudent && (
        <div className="modal-backdrop" onClick={() => setViewingStudent(null)}>
          <div className="modal-card panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Student Record</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setViewingStudent(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="detail-grid">
              <div className="detail-item">
                <span>MongoDB _id</span>
                <code className="mono">{viewingStudent._id}</code>
              </div>
              <div className="detail-item">
                <span>Student ID</span>
                <code className="mono">{viewingStudent.studentId}</code>
              </div>
              <div className="detail-item">
                <span>Name</span>
                <strong>{viewingStudent.name}</strong>
              </div>
              <div className="detail-item">
                <span>Email</span>
                <span>{viewingStudent.email}</span>
              </div>
              <div className="detail-item">
                <span>Department</span>
                <span>{viewingStudent.department}</span>
              </div>
              <div className="detail-item">
                <span>Year of Study</span>
                <span>Year {viewingStudent.yearOfStudy}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
