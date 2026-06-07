const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('--- STARTING INTEGRATION TESTS ---');

  try {
    // 1. Get Contests
    console.log('1. Testing GET /api/contests...');
    const contestsRes = await axios.get(`${API_BASE}/contests`);
    console.log(`Success: Found ${contestsRes.data.length} contests.`);
    const firstContest = contestsRes.data[0];
    console.log(`First contest: ${firstContest.name} (ID: ${firstContest.id})`);

    // 2. Register Participant
    console.log('\n2. Testing POST /api/participants/register...');
    const regPayload = {
      name: 'Budi Santoso',
      age: 25,
      rt_rw: '02/05',
      contest_id: firstContest.id
    };
    const regRes = await axios.post(`${API_BASE}/participants/register`, regPayload);
    console.log(`Success: ${regRes.data.message}`);
    const testParticipantId = regRes.data.participantId;
    console.log(`Registered Participant ID: ${testParticipantId}`);

    // 3. Admin Login
    console.log('\n3. Testing POST /api/auth/login...');
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    console.log(`Success: Admin logged in.`);
    const token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // 4. Verify Participant
    console.log('\n4. Testing PUT /api/participants/:id/verify...');
    const verifyRes = await axios.put(`${API_BASE}/participants/${testParticipantId}/verify`, {}, { headers });
    console.log(`Success: ${verifyRes.data.message}`);

    // 5. Register more participants to satisfy bracket generation requirements (min 2)
    console.log('\n5. Seeding second participant for bracket test...');
    const regRes2 = await axios.post(`${API_BASE}/participants/register`, {
      name: 'Andi Pratama',
      age: 24,
      rt_rw: '02/05',
      contest_id: firstContest.id
    });
    const testParticipantId2 = regRes2.data.participantId;
    await axios.put(`${API_BASE}/participants/${testParticipantId2}/verify`, {}, { headers });
    console.log('Success: Second participant verified.');

    // 6. Generate Bracket
    console.log(`\n6. Testing POST /api/bracket/generate/${firstContest.id}...`);
    const bracketRes = await axios.post(`${API_BASE}/bracket/generate/${firstContest.id}`, {}, { headers });
    console.log(`Success: ${bracketRes.data.message}`);

    // 7. Get Bracket
    console.log(`\n7. Testing GET /api/bracket/${firstContest.id}...`);
    const getBracketRes = await axios.get(`${API_BASE}/bracket/${firstContest.id}`);
    console.log(`Success: Found ${getBracketRes.data.matches.length} matches in tournament tree.`);
    console.log('Matches list:');
    getBracketRes.data.matches.forEach(m => {
      console.log(`Match #${m.match_number} (Round ${m.round}): ${m.player1_name || 'TBD'} vs ${m.player2_name || 'TBD'} -> Winner: ${m.winner_name || 'None'}`);
    });

    console.log('\n--- ALL INTEGRATION TESTS PASSED ---');
  } catch (error) {
    console.error('\n❌ TEST FAILED:');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

runTests();
