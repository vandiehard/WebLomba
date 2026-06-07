const express = require('express');
const router = express.Router();
const ExcelJS = require('exceljs');
const db = require('../db');
const { authenticateToken } = require('./auth');

// POST /api/participants/register - Public registration
router.post('/register', async (req, res) => {
  const { name, age, rt_rw, contest_id } = req.body;

  if (!name || !age || !rt_rw || !contest_id) {
    return res.status(400).json({ message: 'Semua field (Nama, Umur, RT/RW, Lomba) wajib diisi' });
  }

  try {
    // Check if contest exists
    const [contestRows] = await db.query('SELECT id FROM contests WHERE id = ?', [contest_id]);
    if (contestRows.length === 0) {
      return res.status(400).json({ message: 'Lomba yang dipilih tidak valid' });
    }

    // Insert participant
    const [result] = await db.query(
      'INSERT INTO participants (name, age, rt_rw, contest_id, status) VALUES (?, ?, ?, ?, ?)',
      [name, parseInt(age), rt_rw, contest_id, 'pending']
    );

    res.status(201).json({
      message: 'Pendaftaran berhasil! Menunggu verifikasi panitia.',
      participantId: result.insertId
    });
  } catch (error) {
    console.error('Error registering participant:', error);
    res.status(500).json({ message: 'Gagal melakukan pendaftaran' });
  }
});

// GET /api/participants - List participants with filter and search (Admin only)
router.get('/', authenticateToken, async (req, res) => {
  const { search, contest_id, status } = req.query;

  let query = `
    SELECT p.*, c.name AS contest_name 
    FROM participants p 
    JOIN contests c ON p.contest_id = c.id
    WHERE 1=1
  `;
  const queryParams = [];

  if (search) {
    query += ' AND (p.name LIKE ? OR c.name LIKE ?)';
    queryParams.push(`%${search}%`, `%${search}%`);
  }

  if (contest_id) {
    query += ' AND p.contest_id = ?';
    queryParams.push(contest_id);
  }

  if (status) {
    query += ' AND p.status = ?';
    queryParams.push(status);
  }

  query += ' ORDER BY p.id DESC';

  try {
    const [rows] = await db.query(query, queryParams);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ message: 'Gagal mengambil data peserta' });
  }
});

// PUT /api/participants/:id/verify - Verify participant status (Admin only)
router.put('/:id/verify', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query(
      'UPDATE participants SET status = "verified" WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Peserta tidak ditemukan' });
    }

    res.json({ message: 'Peserta berhasil diverifikasi' });
  } catch (error) {
    console.error('Error verifying participant:', error);
    res.status(500).json({ message: 'Gagal memverifikasi peserta' });
  }
});

// DELETE /api/participants/:id - Delete a participant (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM participants WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Peserta tidak ditemukan' });
    }
    res.json({ message: 'Peserta berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting participant:', error);
    res.status(500).json({ message: 'Gagal menghapus peserta' });
  }
});

// GET /api/participants/export - Export verified participants to Excel (Admin only)
// Note: We bypass token check in query param for easier download or we can keep it depending on frontend.
// Let's allow JWT via query param `token` for the export link to verify authentication.
router.get('/export', async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(401).json({ message: 'Token diperlukan' });
  }

  const jwt = require('jsonwebtoken');
  try {
    jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(403).json({ message: 'Sesi kedaluwarsa atau token tidak valid' });
  }

  try {
    const [rows] = await db.query(`
      SELECT p.id, p.name, p.age, p.rt_rw, c.name AS contest_name, p.created_at
      FROM participants p
      JOIN contests c ON p.contest_id = c.id
      WHERE p.status = 'verified'
      ORDER BY c.name, p.name
    `);

    // Create Excel Workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Peserta Terverifikasi');

    // Add columns headers
    worksheet.columns = [
      { header: 'No', key: 'no', width: 8 },
      { header: 'Nama Lengkap', key: 'name', width: 30 },
      { header: 'Umur', key: 'age', width: 10 },
      { header: 'RT/RW', key: 'rt_rw', width: 15 },
      { header: 'Lomba', key: 'contest_name', width: 25 },
      { header: 'Tanggal Daftar', key: 'created_at', width: 22 }
    ];

    // Format header style
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'DE2027' } // Red background
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Add data rows
    rows.forEach((row, index) => {
      worksheet.addRow({
        no: index + 1,
        name: row.name,
        age: row.age,
        rt_rw: row.rt_rw,
        contest_name: row.contest_name,
        created_at: new Date(row.created_at).toLocaleString('id-ID', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })
      });
    });

    // Auto fit row heights and apply borders
    worksheet.eachRow((row, rowNumber) => {
      row.height = 24;
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'E2E8F0' } },
          left: { style: 'thin', color: { argb: 'E2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'E2E8F0' } },
          right: { style: 'thin', color: { argb: 'E2E8F0' } }
        };
        if (rowNumber > 1) {
          cell.alignment = { vertical: 'middle' };
        }
      });
    });

    // Write excel file response
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Data_Peserta_Lomba_17_Agustus.xlsx"'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error exporting participants:', error);
    res.status(500).json({ message: 'Gagal mengekspor data ke Excel' });
  }
});

module.exports = router;
