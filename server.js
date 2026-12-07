const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');

app.get('/', (req,res) => res.sendFile(__dirname + '/index.html'));

app.get('/pair', async (req,res) => {
  let num = (req.query.num || '').replace(/[^0-9]/g,'');
  if(!num) return res.json({error:'Weka namba sahihi'});
  if(num.startsWith('0')) num = '255' + num.slice(1);
  try {
    const { state, saveCreds } = await useMultiFileAuthState('./auth_' + num);
    const sock = makeWASocket({ auth: state, printQRInTerminal: false, logger: pino({level:'silent'}), browser: ['Tarick MD','Chrome','1.0'] });
    sock.ev.on('creds.update', saveCreds);
    await new Promise(r => setTimeout(r, 2000));
    if(!sock.authState.creds.registered) {
      const code = await sock.requestPairingCode(num);
      return res.json({ code: code });
    } else {
      return res.json({ error: 'Namba hii tayari imesajiliwa' });
    }
  } catch(e) {
    console.log(e);
    return res.json({ error: 'Jaribu tena: ' + e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("TARICK MD Running " + PORT));
