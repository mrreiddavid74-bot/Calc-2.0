'use client';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Vinyl = { name: string; pricePerLm: number; rollWidth: number; usableWidth: number; };
export type Substrate = { name: string; width: number; height: number; pricePerSheet: number; };
export type SolidVinyl = { name: string; pricePerLm: number; rollWidth: number; usableWidth: number; };

type DataState = {
  vinyls: Vinyl[]; substrates: Substrate[]; solids: SolidVinyl[];
  setVinyls: (v: Vinyl[]) => void; setSubstrates: (s: Substrate[]) => void; setSolids: (s: SolidVinyl[]) => void;
};

const DataContext = createContext<DataState | null>(null);

function parseCSV(text: string){
  const lines = text.trim().split(/\r?\n/);
  const headers = (lines.shift()||'').split(',').map(h=>h.trim());
  const rows = lines.map(line=>{
    const cols = line.split(',').map(c=>c.trim());
    const obj:any = {}; headers.forEach((h,i)=> obj[h] = cols[i]); return obj;
  });
  return { headers, rows };
}

export function DataProvider({ children }:{ children: React.ReactNode }){
  const [vinyls, setVinyls] = useState<Vinyl[]>([]);
  const [substrates, setSubstrates] = useState<Substrate[]>([]);
  const [solids, setSolids] = useState<SolidVinyl[]>([]);

  useEffect(()=>{(async ()=>{
    try{
      const v = await fetch('/data/vinyl.csv').then(r=>r.text());
      const s = await fetch('/data/substrates.csv').then(r=>r.text());
      const c = await fetch('/data/solid-vinyl.csv').then(r=>r.text());
      const pv = parseCSV(v).rows.map(r=>({ 
        name: r['Vinyl Name'] ?? r['Name'],
        pricePerLm: parseFloat(r['Price per lm'] ?? r['Price_Per_LM'] ?? '0'),
        rollWidth: parseFloat(r['Roll Width mm'] ?? r['Roll_Width_MM'] ?? '0'),
        usableWidth: parseFloat(r['Roll Width usable mm'] ?? r['Usable_Width_MM'] ?? r['Max_Print_Width_MM'] ?? '0'),
      })).filter(x=>x.name);
      const ps = parseCSV(s).rows.map(r=>({
        name: r['Substrate'] ?? r['Name'],
        width: parseFloat(r['Sheet Size (W) mm'] ?? r['Sheet_Width_MM'] ?? '0'),
        height: parseFloat(r['Sheet Size (H) mm'] ?? r['Sheet_Height_MM'] ?? '0'),
        pricePerSheet: parseFloat(r['Cost Per Sheet'] ?? r['Price_Per_Sheet'] ?? '0'),
      })).filter(x=>x.name);
      const pc = parseCSV(c).rows.map(r=>({ 
        name: r['MD7 Coloured Sign Vinyl Name'] ?? r['Name'],
        pricePerLm: parseFloat(r['Price per lm'] ?? r['Price_Per_LM'] ?? '0'),
        rollWidth: parseFloat(r['Roll Width mm'] ?? r['Roll_Width_MM'] ?? '0'),
        usableWidth: parseFloat(r['Roll Width usable mm'] ?? r['Usable_Width_MM'] ?? r['Max_Print_Width_MM'] ?? '0'),
      })).filter(x=>x.name);
      setVinyls(pv); setSubstrates(ps); setSolids(pc);
    }catch(e){ console.error(e); }
  })()}, []);

  const value = useMemo(()=>({vinyls, substrates, solids, setVinyls, setSubstrates, setSolids}),[vinyls,substrates,solids]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(){
  const ctx = useContext(DataContext);
  if(!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
