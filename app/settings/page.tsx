'use client';
import React, { useState } from 'react';
import Card from '../../components/Card';
import { DataProvider, useData } from '../../lib/store';

function toCSV(rows: any[], headers: string[]){
  const lines = [headers.join(',')];
  for(const r of rows){ lines.push(headers.map(h=> r[h] ?? '').join(',')); }
  return lines.join('\n');
}

function Uploaders(){
  const { vinyls, substrates, solids, setVinyls, setSubstrates, setSolids } = useData();
  const [message, setMessage] = useState<string>('');

  function parseCSV(file: File, kind: 'vinyl'|'substrate'|'solid'){
    const reader = new FileReader();
    reader.onload = () => {
      try{
        const text = String(reader.result || '');
        const lines = text.trim().split(/\r?\n/);
        const headers = lines.shift()!.split(',').map(s=>s.trim());
        const rows = lines.map(line=>{
          const cols = line.split(',').map(s=>s.trim());
          const obj: any = {}; headers.forEach((h,i)=> obj[h] = cols[i]);
          return obj;
        });
        if(kind==='vinyl'){
          setVinyls(rows.map(r=>({ 
            name: r['Vinyl Name'] ?? r['Name'],
            pricePerLm: parseFloat(r['Price per lm'] ?? r['Price_Per_LM'] ?? '0'),
            rollWidth: parseFloat(r['Roll Width mm'] ?? r['Roll_Width_MM'] ?? '0'),
            usableWidth: parseFloat(r['Roll Width usable mm'] ?? r['Usable_Width_MM'] ?? r['Max_Print_Width_MM'] ?? '0'),
          })));
        }else if(kind==='substrate'){
          setSubstrates(rows.map(r=>({
            name: r['Substrate'] ?? r['Name'],
            width: parseFloat(r['Sheet Size (W) mm'] ?? r['Sheet_Width_MM'] ?? '0'),
            height: parseFloat(r['Sheet Size (H) mm'] ?? r['Sheet_Height_MM'] ?? '0'),
            pricePerSheet: parseFloat(r['Cost Per Sheet'] ?? r['Price_Per_Sheet'] ?? '0'),
          })));
        }else{
          setSolids(rows.map(r=>({ 
            name: r['MD7 Coloured Sign Vinyl Name'] ?? r['Name'],
            pricePerLm: parseFloat(r['Price per lm'] ?? r['Price_Per_LM'] ?? '0'),
            rollWidth: parseFloat(r['Roll Width mm'] ?? r['Roll_Width_MM'] ?? '0'),
            usableWidth: parseFloat(r['Roll Width usable mm'] ?? r['Usable_Width_MM'] ?? r['Max_Print_Width_MM'] ?? '0'),
          })));
        }
        setMessage('Imported '+rows.length+' rows for '+kind);
      }catch(e){ console.error(e); setMessage('Failed to import CSV'); }
    };
    reader.readAsText(file);
  }

  function download(kind: 'vinyl'|'substrate'|'solid'){
    if(kind==='vinyl'){
      const headers = ['Vinyl Name','Roll Width mm','Roll Width usable mm','Price per lm'];
      const rows = vinyls.map(v=>({ 'Vinyl Name': v.name, 'Roll Width mm': v.rollWidth, 'Roll Width usable mm': v.usableWidth, 'Price per lm': v.pricePerLm }));
      const blob = new Blob([toCSV(rows, headers)], {type:'text/csv'});
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='vinyl.csv'; a.click(); URL.revokeObjectURL(url);
    }else if(kind==='substrate'){
      const headers = ['Substrate','Sheet Size (W) mm','Sheet Size (H) mm','Cost Per Sheet'];
      const rows = substrates.map(s=>({ 'Substrate': s.name, 'Sheet Size (W) mm': s.width, 'Sheet Size (H) mm': s.height, 'Cost Per Sheet': s.pricePerSheet }));
      const blob = new Blob([toCSV(rows, headers)], {type:'text/csv'});
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='substrates.csv'; a.click(); URL.revokeObjectURL(url);
    }else{
      const headers = ['MD7 Coloured Sign Vinyl Name','Roll Width mm','Roll Width usable mm','Price per lm'];
      const rows = solids.map(v=>({ 'MD7 Coloured Sign Vinyl Name': v.name, 'Roll Width mm': v.rollWidth, 'Roll Width usable mm': v.usableWidth, 'Price per lm': v.pricePerLm }));
      const blob = new Blob([toCSV(rows, headers)], {type:'text/csv'});
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='solid-vinyl.csv'; a.click(); URL.revokeObjectURL(url);
    }
  }

  return (
    <div style={{display:'grid', gap:12}}>
      <Card>
        <h2 style={{fontWeight:600, fontSize:18, marginBottom:8}}>Settings</h2>
        <p style={{fontSize:12, color:'#4b5563'}}>Upload or download CSVs for pricing data. (3 separate files)</p>
        <div style={{display:'grid', gap:12}}>
          <div style={{display:'flex', gap:12, alignItems:'center'}}>
            <strong style={{width:160}}>Print Vinyls</strong>
            <input type="file" accept=".csv" onChange={e=> e.target.files && parseCSV(e.target.files[0], 'vinyl')} />
            <button className="btn" onClick={()=>download('vinyl')}>Download CSV</button>
          </div>
          <div style={{display:'flex', gap:12, alignItems:'center'}}>
            <strong style={{width:160}}>Substrates</strong>
            <input type="file" accept=".csv" onChange={e=> e.target.files && parseCSV(e.target.files[0], 'substrate')} />
            <button className="btn" onClick={()=>download('substrate')}>Download CSV</button>
          </div>
          <div style={{display:'flex', gap:12, alignItems:'center'}}>
            <strong style={{width:160}}>Solid Vinyls</strong>
            <input type="file" accept=".csv" onChange={e=> e.target.files && parseCSV(e.target.files[0], 'solid')} />
            <button className="btn" onClick={()=>download('solid')}>Download CSV</button>
          </div>
        </div>
        {message && <p style={{fontSize:12, color:'#4b5563', marginTop:8}}>{message}</p>}
      </Card>
    </div>
  );
}

export default function Page(){
  return <DataProvider><Uploaders/></DataProvider>
}
