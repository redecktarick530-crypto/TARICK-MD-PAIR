const express = require('express');
const cors = require('cors');
const fs = require('fs');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, Browsers } = require('@whiskeysockets/baileys');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

let sock;
async function startSock() {
  const { state, saveCreds } = await useMultiFileAuthState('./tarick-session');
  sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
  });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u) => {
    if (u.connection === 'open') {
      const creds = fs.readFileSync('./tarick-session/creds.json');
      const session = 'TARICK-MD~' + Buffer.from(creds).toString('base64');
      fs.writeFileSync('./session.txt', session);
      fs.rmSync('./tarick-session', { recursive: true, force: true });
      startSock();
    }
  });
}
startSock();

app.post('/code', async (req, res) => {
  const num = req.body.number.replace(/[^0-9]/g, '');
  try {
    const code = await sock.requestPairingCode(num);
    res.json({ code });
  } catch (e) { res.json({ error: 'Jaribu tena' }); }
});

app.get('/session', (req, res) => {
  if (fs.existsSync('./session.txt')) {
    res.json({ session: fs.readFileSync('./session.txt', 'utf8') });
  } else res.json({ session: null });
});

app.listen(3000, () => console.log('TARICK MD Pair iko live'));
