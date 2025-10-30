import React, { useState, useEffect } from 'react';
import axios from 'axios';

// HINWEIS: Für Online-Betrieb hier die Render-URL eintragen, z.B.:
// const API = 'https://cocktail-backend.onrender.com';
const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function App(){
  const [cocktails, setCocktails] = useState([]);
  const [events, setEvents] = useState([]);
  const [einkaufsliste, setEinkaufsliste] = useState([]);

  const [newCocktailName, setNewCocktailName] = useState('');
  const [newZutatName, setNewZutatName] = useState('');
  const [newZutatMenge, setNewZutatMenge] = useState('');
  const [newZutatEinheit, setNewZutatEinheit] = useState('');

  const [newEventName, setNewEventName] = useState('');
  const [eventCocktailName, setEventCocktailName] = useState('');
  const [eventCocktailAnzahl, setEventCocktailAnzahl] = useState('');

  useEffect(()=>{
    fetchAll();
  },[]);

  async function fetchAll(){
    const [c,e,el] = await Promise.all([
      axios.get(`${API}/cocktails`),
      axios.get(`${API}/events`),
      axios.get(`${API}/einkaufsliste`)
    ]);
    setCocktails(c.data);
    setEvents(e.data);
    setEinkaufsliste(el.data);
  }

  async function addCocktail(){
    if(!newCocktailName.trim()) return;
    await axios.post(`${API}/cocktails`, { name: newCocktailName.trim(), zutaten: [] });
    setNewCocktailName('');
    await fetchAll();
  }

  async function addZutat(cocktailName){
    if(!newZutatName || !newZutatMenge || !newZutatEinheit) return;
    const c = cocktails.find(x=>x.name===cocktailName);
    if(!c) return;
    const updated = cocktails.map(x=> x.name===cocktailName ? {...x, zutaten:[...(x.zutaten||[]), {name:newZutatName, menge: Number(newZutatMenge), einheit:newZutatEinheit}]} : x);
    // save whole cocktails array back (simple demo approach)
    await axios.post(`${API}/cocktails/overwrite`, updated);
    setNewZutatName(''); setNewZutatMenge(''); setNewZutatEinheit('');
    await fetchAll();
  }

  async function addEvent(){
    if(!newEventName.trim()) return;
    await axios.post(`${API}/events`, { name: newEventName.trim(), cocktails: [] });
    setNewEventName('');
    await fetchAll();
  }

  async function addEventCocktail(eventName){
    if(!eventCocktailName || !eventCocktailAnzahl) return;
    await axios.post(`${API}/events/add-cocktail`, { eventName, cocktail: eventCocktailName, anzahl: Number(eventCocktailAnzahl) });
    setEventCocktailName(''); setEventCocktailAnzahl('');
    await fetchAll();
  }

  function toggleErledigt(i){
    const copy=[...einkaufsliste];
    copy[i].erledigt = !copy[i].erledigt;
    setEinkaufsliste(copy);
  }
  function deleteItem(i){
    const copy=[...einkaufsliste];
    copy.splice(i,1);
    setEinkaufsliste(copy);
  }

  return (<div style={{maxWidth:900, margin:'20px auto', fontFamily:'system-ui, Arial'}}>
    <h1>Cocktail App</h1>

    <section style={{border:'1px solid #ddd', padding:16, borderRadius:12, marginBottom:16}}>
      <h2>Cocktails</h2>
      <div style={{display:'flex', gap:8, marginBottom:8}}>
        <input placeholder='Cocktailname' value={newCocktailName} onChange={e=>setNewCocktailName(e.target.value)} />
        <button onClick={addCocktail}>Cocktail anlegen</button>
      </div>
      <ul>
        {cocktails.map((c,i)=>(
          <li key={i} style={{marginBottom:8}}>
            <b>{c.name}</b>
            <div style={{margin:'6px 0'}}>Zutaten: {(c.zutaten||[]).length ? c.zutaten.map(z=>`${z.name} (${z.menge} ${z.einheit})`).join(', ') : '–'}</div>
            <div style={{display:'flex', gap:8}}>
              <input placeholder='Zutat' value={newZutatName} onChange={e=>setNewZutatName(e.target.value)} />
              <input placeholder='Menge' type='number' step='0.01' value={newZutatMenge} onChange={e=>setNewZutatMenge(e.target.value)} />
              <input placeholder='Einheit (z.B. cl, Stück)' value={newZutatEinheit} onChange={e=>setNewZutatEinheit(e.target.value)} />
              <button onClick={()=>addZutat(c.name)}>Zutat hinzufügen</button>
            </div>
          </li>
        ))}
      </ul>
    </section>

    <section style={{border:'1px solid #ddd', padding:16, borderRadius:12, marginBottom:16}}>
      <h2>Events</h2>
      <div style={{display:'flex', gap:8, marginBottom:8}}>
        <input placeholder='Eventname' value={newEventName} onChange={e=>setNewEventName(e.target.value)} />
        <button onClick={addEvent}>Event anlegen</button>
      </div>
      <ul>
        {events.map((ev,i)=>(
          <li key={i} style={{marginBottom:8}}>
            <b>{ev.name}</b>
            <div style={{display:'flex', gap:8, marginTop:6}}>
              <select value={eventCocktailName} onChange={e=>setEventCocktailName(e.target.value)}>
                <option value=''>Cocktail wählen</option>
                {cocktails.map(c=><option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              <input placeholder='Anzahl' type='number' value={eventCocktailAnzahl} onChange={e=>setEventCocktailAnzahl(e.target.value)} />
              <button onClick={()=>addEventCocktail(ev.name)}>Zum Event hinzufügen</button>
            </div>
            <div style={{marginTop:6}}>
              {(ev.cocktails||[]).length ? ev.cocktails.map(ec=>`${ec.name} x ${ec.anzahl}`).join(', ') : 'Noch keine Cocktails hinzugefügt'}
            </div>
          </li>
        ))}
      </ul>
    </section>

    <section style={{border:'1px solid #ddd', padding:16, borderRadius:12}}>
      <h2>Einkaufsliste</h2>
      <ul>
        {einkaufsliste.map((item,i)=>(
          <li key={i}>
            <label style={{display:'flex', alignItems:'center', gap:8}}>
              <input type='checkbox' checked={!!item.erledigt} onChange={()=>toggleErledigt(i)} />
              <span>{item.zutat}: {item.menge} {item.einheit}</span>
              <button onClick={()=>deleteItem(i)} style={{marginLeft:'auto'}}>Löschen</button>
            </label>
          </li>
        ))}
      </ul>
    </section>
  </div>);
}
