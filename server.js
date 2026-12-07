const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Pair route - hapa ndipo code ya pairing itakaa
app.get('/pair', async (req, res) => {
  let num = req.query.num;
  if(!num) return res.json({ error: 'Weka namba' });
  // Kwa sasa tunarudisha mfano, baadaye tunaunganisha na Baileys
  res.json({ error: 'Bot bado inaunganishwa, jaribu tena baadaye' });
});

app.listen(PORT, () => console.log('TARICK MD Live on ' + PORT));
