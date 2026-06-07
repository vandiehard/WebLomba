const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('./auth');

// GET /api/bracket/:contestId - Fetch tournament bracket matches
router.get('/:contestId', async (req, res) => {
  const { contestId } = req.params;

  try {
    // Check if contest exists
    const [contestRows] = await db.query('SELECT * FROM contests WHERE id = ?', [contestId]);
    if (contestRows.length === 0) {
      return res.status(404).json({ message: 'Lomba tidak ditemukan' });
    }

    // Fetch matches
    const [matchRows] = await db.query(`
      SELECT m.*, 
             p1.name AS player1_name, p1.rt_rw AS player1_rt_rw,
             p2.name AS player2_name, p2.rt_rw AS player2_rt_rw,
             pw.name AS winner_name
      FROM matches m
      LEFT JOIN participants p1 ON m.player1_id = p1.id
      LEFT JOIN participants p2 ON m.player2_id = p2.id
      LEFT JOIN participants pw ON m.winner_id = pw.id
      WHERE m.contest_id = ?
      ORDER BY m.round ASC, m.match_number ASC
    `, [contestId]);

    // Fetch verified participants for general details
    const [participantRows] = await db.query(
      'SELECT id, name, rt_rw, status FROM participants WHERE contest_id = ? AND status = "verified"',
      [contestId]
    );

    res.json({
      contest: contestRows[0],
      matches: matchRows,
      participantsCount: participantRows.length
    });
  } catch (error) {
    console.error('Error fetching bracket:', error);
    res.status(500).json({ message: 'Gagal mengambil data bagan tanding' });
  }
});

// POST /api/bracket/generate/:contestId - Generate tournament bracket (Admin only)
router.post('/generate/:contestId', authenticateToken, async (req, res) => {
  const { contestId } = req.params;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Fetch all verified participants for this contest
    const [participants] = await connection.query(
      'SELECT id, name FROM participants WHERE contest_id = ? AND status = "verified"',
      [contestId]
    );

    const N = participants.length;
    if (N < 2) {
      await connection.rollback();
      return res.status(400).json({ message: 'Jumlah peserta terverifikasi minimal 2 orang untuk membuat bagan tanding' });
    }

    // 2. Shuffle participants (Fisher-Yates Shuffle)
    const shuffled = [...participants];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // 3. Clear existing matches for this contest
    await connection.query('DELETE FROM matches WHERE contest_id = ?', [contestId]);

    // 4. Calculate rounds details
    // Find smallest power of 2 >= N
    let M = 2;
    let k = 1; // number of rounds
    while (M < N) {
      M *= 2;
      k++;
    }

    // Map to keep track of inserted match IDs by [round][match_number]
    const matchMap = {};

    // 5. Create empty matches from Final Round (k) down to Round 1
    for (let r = k; r >= 1; r--) {
      matchMap[r] = {};
      const numMatchesInRound = Math.pow(2, k - r);

      for (let m = 1; m <= numMatchesInRound; m++) {
        // Insert empty match
        const [result] = await connection.query(
          `INSERT INTO matches (contest_id, round, match_number, player1_id, player2_id, winner_id, next_match_id, player1_from_match_id, player2_from_match_id) 
           VALUES (?, ?, ?, NULL, NULL, NULL, NULL, NULL, NULL)`,
          [contestId, r, m]
        );
        const matchId = result.insertId;
        matchMap[r][m] = matchId;

        // If not the final round, link to parent match in next round
        if (r < k) {
          const parentMatchNumber = Math.ceil(m / 2);
          const parentMatchId = matchMap[r + 1][parentMatchNumber];

          // Update child with next_match_id
          await connection.query(
            'UPDATE matches SET next_match_id = ? WHERE id = ?',
            [parentMatchId, matchId]
          );

          // Update parent with child link
          if (m % 2 !== 0) {
            // Odd child index -> player 1 source
            await connection.query(
              'UPDATE matches SET player1_from_match_id = ? WHERE id = ?',
              [matchId, parentMatchId]
            );
          } else {
            // Even child index -> player 2 source
            await connection.query(
              'UPDATE matches SET player2_from_match_id = ? WHERE id = ?',
              [matchId, parentMatchId]
            );
          }
        }
      }
    }

    // 6. Populate Round 1 matches
    const numMatchesRound1 = M / 2;
    const numActiveMatches = N - numMatchesRound1; // Matches in R1 with 2 players
    const numByes = M - N;                         // Participants receiving a BYE

    // Distribute participants to active matches in Round 1
    for (let i = 1; i <= numActiveMatches; i++) {
      const matchId = matchMap[1][i];
      const player1 = shuffled[2 * i - 2];
      const player2 = shuffled[2 * i - 1];

      await connection.query(
        'UPDATE matches SET player1_id = ?, player2_id = ? WHERE id = ?',
        [player1.id, player2.id, matchId]
      );
    }

    // Distribute BYE participants (each BYE takes one match in Round 1 with only player1 set, and player2 = NULL)
    for (let j = 1; j <= numByes; j++) {
      const r1MatchNum = numActiveMatches + j;
      const matchId = matchMap[1][r1MatchNum];
      const player = shuffled[2 * numActiveMatches + j - 1];

      // Insert BYE player
      await connection.query(
        'UPDATE matches SET player1_id = ? WHERE id = ?',
        [player.id, matchId]
      );

      // Auto-promote BYE player to next round
      const [r1MatchRows] = await connection.query('SELECT next_match_id FROM matches WHERE id = ?', [matchId]);
      const nextMatchId = r1MatchRows[0].next_match_id;

      if (nextMatchId) {
        // Find if player is left (player1) or right (player2) in parent match
        const [parentMatchRows] = await connection.query(
          'SELECT player1_from_match_id, player2_from_match_id FROM matches WHERE id = ?',
          [nextMatchId]
        );
        const parent = parentMatchRows[0];

        if (parent.player1_from_match_id === matchId) {
          await connection.query('UPDATE matches SET player1_id = ? WHERE id = ?', [player.id, nextMatchId]);
        } else if (parent.player2_from_match_id === matchId) {
          await connection.query('UPDATE matches SET player2_id = ? WHERE id = ?', [player.id, nextMatchId]);
        }
      }

      // Mark the BYE match as completed
      await connection.query(
        'UPDATE matches SET winner_id = ? WHERE id = ?',
        [player.id, matchId]
      );
    }

    await connection.commit();
    res.json({ message: 'Bagan tanding berhasil diacak dan dibuat!' });
  } catch (error) {
    await connection.rollback();
    console.error('Error generating bracket:', error);
    res.status(500).json({ message: 'Gagal membuat bagan tanding' });
  } finally {
    connection.release();
  }
});

// PUT /api/bracket/match/:matchId/winner - Set match winner and advance (Admin only)
router.put('/match/:matchId/winner', authenticateToken, async (req, res) => {
  const { matchId } = req.params;
  const { winnerId } = req.body;

  if (!winnerId) {
    return res.status(400).json({ message: 'Winner ID harus ditentukan' });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Fetch current match details
    const [matchRows] = await connection.query('SELECT * FROM matches WHERE id = ?', [matchId]);
    if (matchRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Pertandingan tidak ditemukan' });
    }

    const match = matchRows[0];

    // Verify winnerId is one of the players
    if (winnerId !== match.player1_id && winnerId !== match.player2_id) {
      await connection.rollback();
      return res.status(400).json({ message: 'Pemenang harus salah satu dari peserta pertandingan' });
    }

    // 2. Save winner for current match
    await connection.query('UPDATE matches SET winner_id = ? WHERE id = ?', [winnerId, matchId]);

    // 3. Auto-promote to next match
    if (match.next_match_id) {
      const nextMatchId = match.next_match_id;

      // Find if current match is left (player1) or right (player2) of next match
      const [nextMatchRows] = await connection.query(
        'SELECT player1_from_match_id, player2_from_match_id FROM matches WHERE id = ?',
        [nextMatchId]
      );

      const nextMatch = nextMatchRows[0];

      if (nextMatch.player1_from_match_id === parseInt(matchId)) {
        await connection.query('UPDATE matches SET player1_id = ? WHERE id = ?', [winnerId, nextMatchId]);
      } else if (nextMatch.player2_from_match_id === parseInt(matchId)) {
        await connection.query('UPDATE matches SET player2_id = ? WHERE id = ?', [winnerId, nextMatchId]);
      }
    }

    await connection.commit();
    res.json({ message: 'Pemenang pertandingan berhasil disimpan dan peserta dinaikkan ke babak berikutnya.' });
  } catch (error) {
    await connection.rollback();
    console.error('Error updating match winner:', error);
    res.status(500).json({ message: 'Gagal memperbarui pemenang pertandingan' });
  } finally {
    connection.release();
  }
});

module.exports = router;
