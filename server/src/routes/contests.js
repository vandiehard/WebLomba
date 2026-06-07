const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('./auth');

// GET /api/contests - Get all contests
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM contests ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching contests:', error);
    res.status(500).json({ message: 'Gagal mengambil data lomba' });
  }
});

// GET /api/contests/:id - Get single contest details
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM contests WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Lomba tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching contest:', error);
    res.status(500).json({ message: 'Gagal mengambil detail lomba' });
  }
});

// POST /api/contests - Create a new contest (Admin only)
router.post('/', authenticateToken, async (req, res) => {
  const { name, description, category } = req.body;

  if (!name || !category) {
    return res.status(400).json({ message: 'Nama lomba dan kategori harus diisi' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO contests (name, description, category) VALUES (?, ?, ?)',
      [name, description || '', category]
    );
    res.status(201).json({
      message: 'Lomba berhasil ditambahkan',
      contestId: result.insertId
    });
  } catch (error) {
    console.error('Error creating contest:', error);
    res.status(500).json({ message: 'Gagal menambahkan lomba' });
  }
});

// PUT /api/contests/:id - Update contest details (Admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, description, category } = req.body;

  if (!name || !category) {
    return res.status(400).json({ message: 'Nama lomba dan kategori harus diisi' });
  }

  try {
    const [result] = await db.query(
      'UPDATE contests SET name = ?, description = ?, category = ? WHERE id = ?',
      [name, description || '', category, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Lomba tidak ditemukan' });
    }

    res.json({ message: 'Lomba berhasil diperbarui' });
  } catch (error) {
    console.error('Error updating contest:', error);
    res.status(500).json({ message: 'Gagal memperbarui lomba' });
  }
});

// DELETE /api/contests/:id - Delete a contest (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM contests WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Lomba tidak ditemukan' });
    }
    res.json({ message: 'Lomba berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting contest:', error);
    res.status(500).json({ message: 'Gagal menghapus lomba' });
  }
});

module.exports = router;
