const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Initialize Database (Seeding Default Admin and Contests)
async function initDb() {
  try {
    // 1. Seed Admin User
    const [users] = await db.query('SELECT * FROM users LIMIT 1');
    if (users.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      await db.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hashedPassword]);
      console.log('Seeded default admin user (admin / admin123)');
    }

    // 2. Seed Default Contests
    const [contests] = await db.query('SELECT * FROM contests LIMIT 1');
    if (contests.length === 0) {
      const defaultContests = [
        { name: 'Balap Karung', description: 'Lomba lari cepat di dalam karung goni.', category: 'Anak-anak' },
        { name: 'Makan Kerupuk', description: 'Lomba memakan kerupuk yang digantung dengan mata tertutup.', category: 'Anak-anak' },
        { name: 'Tarik Tambang', description: 'Lomba kekuatan tarik menarik tali tambang antar regu.', category: 'Dewasa' },
        { name: 'Balap Kelereng', description: 'Lomba berjalan cepat membawa kelereng di atas sendok.', category: 'Anak-anak' },
        { name: 'Panjat Pinang', description: 'Lomba memanjat pohon pinang yang dilumuri oli untuk mengambil hadiah.', category: 'Dewasa' }
      ];

      for (const contest of defaultContests) {
        await db.query(
          'INSERT INTO contests (name, description, category) VALUES (?, ?, ?)',
          [contest.name, contest.description, contest.category]
        );
      }
      console.log('Seeded default contests');
    }
    console.log('Database initialized and verified.');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

// Routes
const authRoutes = require('./routes/auth').router;
const contestRoutes = require('./routes/contests');
const participantRoutes = require('./routes/participants');
const bracketRoutes = require('./routes/bracket');
const certificateRoutes = require('./routes/certificate');

app.use('/api/auth', authRoutes);
app.use('/api/contests', contestRoutes);
app.use('/api/participants', participantRoutes);
app.use('/api/bracket', bracketRoutes);
app.use('/api/certificate', certificateRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Lomba 17 Agustus API Server' });
});

// Start Server
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  await initDb();
});
