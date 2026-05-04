const Lecture = require('../models/Lecture');

const getAllLectures = async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.role === 'student') {
      query = {
        $or: [
          { publishToAll: true },
          { 
            batches: { $in: [req.user.batch] }, 
            $or: [
              { course: req.user.course },
              { course: { $in: [null, ""] } }
            ] 
          }
        ]
      };
    }
    const lectures = await Lecture.find(query).sort({ createdAt: -1 });
    res.json(lectures);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getLectureById = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });
    res.json(lecture);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createLecture = async (req, res) => {
  try {
    const lecture = new Lecture(req.body);
    const newLecture = await lecture.save();
    res.status(201).json(newLecture);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateLecture = async (req, res) => {
  try {
    const lecture = await Lecture.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });
    res.json(lecture);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteLecture = async (req, res) => {
  try {
    const lecture = await Lecture.findByIdAndDelete(req.params.id);
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });
    res.json({ message: 'Lecture deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllLectures,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture
};
