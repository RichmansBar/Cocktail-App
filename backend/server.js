const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();

const port = process.env.PORT || 5000;
app.use(cors({ origin: '*' }));
app.use(express.json());

// Render: Schreibbares Verzeichnis verwenden
const DATA_DIR = process.env.DATA_DIR || '/var/tmp';
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DATA_PATH = path.join(DATA_DIR, 'data.json');

function loadData(){
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({cocktails:[], events:[]}, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
}
function saveData(data){
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

// --- Cocktails ---
app.get('/cocktails', (req,res)=>{ res.json(loadData().cocktails); });
app.post('/cocktails', (req,res)=>{
  const data = loadData();
  data.cocktails.push(req.body);
  saveData(data);
  res.json({ok:true});
});
app.post('/cocktails/overwrite', (req,res)=>{
  const data = loadData();
  data.cocktails = req.body;
  saveData(data);
  res.json({ok:true});
});

// --- Events ---
app.get('/events', (req,res)=>{ res.json(loadData().events); });
app.post('/events', (req,res)=>{
  const data = loadData();
  data.events.push(req.body);
  saveData(data);
  res.json({ok:true});
});
app.post('/events/add-cocktail', (req,res)=>{
  const { eventName, cocktail, anzahl } = req.body;
  const data = loadData();
  const ev = data.events.find(e=>e.name===eventName);
  if(!ev){ return res.status(404).json({error:'Event nicht gefunden'}); }
  if(!ev.cocktails) ev.cocktails = [];
  const existing = ev.cocktails.find(ec=>ec.name===cocktail);
  if(existing){ existing.anzahl += anzahl; } else { ev.cocktails.push({name: cocktail, anzahl}); }
  saveData(data);
  res.json({ok:true});
});

// --- Einkaufsliste ---
app.get('/einkaufsliste', (req,res)=>{
  const data = loadData();
  const map = {};
  for(const ev of (data.events||[])){
    for(const ec of (ev.cocktails||[])){
      const co = (data.cocktails||[]).find(c=>c.name===ec.name);
      if(!co) continue;
      for(const z of (co.zutaten||[])){
        const key = `${z.name}|${z.einheit}`;
        if(!map[key]) map[key] = { zutat: z.name, einheit: z.einheit, menge: 0 };
        map[key].menge += Number(z.menge||0) * Number(ec.anzahl||0);
      }
    }
  }
  res.json(Object.values(map));
});

app.listen(port, ()=> console.log(`Backend läuft auf :${port}`));