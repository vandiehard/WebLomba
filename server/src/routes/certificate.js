const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { authenticateToken } = require('./auth');

// Setup Multer storage for uploading certificate templates
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'template-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Hanya mendukung file gambar (JPG, JPEG, PNG)'));
  }
});

// GET /api/certificate/template/:contestId - Get certificate template configuration for a contest
router.get('/template/:contestId', async (req, res) => {
  const { contestId } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT * FROM certificate_templates WHERE contest_id = ?',
      [contestId]
    );

    if (rows.length === 0) {
      // Return default configuration
      return res.json({
        contest_id: parseInt(contestId),
        image_path: '',
        name_x: 400,
        name_y: 300,
        name_font_size: 36,
        name_color: '#DE2027',
        contest_x: 400,
        contest_y: 400,
        contest_font_size: 28,
        contest_color: '#000000',
        is_default: true
      });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ message: 'Gagal mengambil template sertifikat' });
  }
});

// POST /api/certificate/upload-template - Upload background template (Admin only)
router.post('/upload-template', authenticateToken, upload.single('template_image'), async (req, res) => {
  const { contestId } = req.body;

  if (!contestId) {
    return res.status(400).json({ message: 'Contest ID wajib diisi' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'File gambar template wajib diunggah' });
  }

  const relativePath = `uploads/${req.file.filename}`;

  try {
    // Check if template already exists
    const [existing] = await db.query(
      'SELECT id FROM certificate_templates WHERE contest_id = ?',
      [contestId]
    );

    if (existing.length > 0) {
      // Update existing
      await db.query(
        'UPDATE certificate_templates SET image_path = ? WHERE contest_id = ?',
        [relativePath, contestId]
      );
    } else {
      // Insert new with defaults
      await db.query(
        `INSERT INTO certificate_templates 
          (contest_id, image_path, name_x, name_y, name_font_size, name_color, contest_x, contest_y, contest_font_size, contest_color) 
         VALUES (?, ?, 400, 300, 36, '#DE2027', 400, 400, 28, '#000000')`,
        [contestId, relativePath]
      );
    }

    res.json({
      message: 'Template sertifikat berhasil diunggah',
      imagePath: relativePath
    });
  } catch (error) {
    console.error('Error uploading template:', error);
    res.status(500).json({ message: 'Gagal memproses template sertifikat' });
  }
});

// POST /api/certificate/template/:contestId - Save certificate text layout coordinates (Admin only)
router.post('/template/:contestId', authenticateToken, async (req, res) => {
  const { contestId } = req.params;
  const {
    name_x,
    name_y,
    name_font_size,
    name_color,
    contest_x,
    contest_y,
    contest_font_size,
    contest_color
  } = req.body;

  try {
    const [existing] = await db.query(
      'SELECT id FROM certificate_templates WHERE contest_id = ?',
      [contestId]
    );

    if (existing.length > 0) {
      // Update
      await db.query(
        `UPDATE certificate_templates 
         SET name_x = ?, name_y = ?, name_font_size = ?, name_color = ?, 
             contest_x = ?, contest_y = ?, contest_font_size = ?, contest_color = ? 
         WHERE contest_id = ?`,
        [
          parseInt(name_x),
          parseInt(name_y),
          parseInt(name_font_size),
          name_color,
          parseInt(contest_x),
          parseInt(contest_y),
          parseInt(contest_font_size),
          contest_color,
          contestId
        ]
      );
    } else {
      // Insert without image path (should upload later, but save coordinates now)
      await db.query(
        `INSERT INTO certificate_templates 
          (contest_id, image_path, name_x, name_y, name_font_size, name_color, contest_x, contest_y, contest_font_size, contest_color) 
         VALUES (?, '', ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          contestId,
          parseInt(name_x),
          parseInt(name_y),
          parseInt(name_font_size),
          name_color,
          parseInt(contest_x),
          parseInt(contest_y),
          parseInt(contest_font_size),
          contest_color
        ]
      );
    }

    res.json({ message: 'Konfigurasi sertifikat berhasil disimpan!' });
  } catch (error) {
    console.error('Error saving template settings:', error);
    res.status(500).json({ message: 'Gagal menyimpan konfigurasi sertifikat' });
  }
});

module.exports = router;
