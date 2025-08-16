'use client';
import React, { useState } from 'react';
import Card from '../../components/Card';
import { DataProvider, useData } from '../../lib/store';

type Product = 'Print & Cut Vinyl' | 'Vinyl on Substrate';

function mmToM(mm: number){ return mm / 1000; }

function calcSheetsNeeded(w: number, h: number, qty: number, sheetW: number, sheetH: number){
  const perRow = Math.max(1, Math.floor(sheetW / w));
  const rows = Math.max(1, Math.floor(sheetH / h));
  const perSheet = perRow * rows || 1;
  const sheetsNeeded = Math.ceil(qty / perSheet);
  const usedSheets = qty / perSheet;
  return { perSheet, sheetsNeeded, usedSheets };
}

function calcVinylLm(widthMm: number, heightMm: number, qty: number, usableMm: number){
  if(!usableMm || usableMm<=0) return 0;
  const dropsPerItem = Math.ceil(widthMm / usableMm);
  const lmPerItem = dropsPerItem * mmToM(heightMm);
  return lmPerItem * qty;
}

function Inner(){
  const { vinyls, substrates } = useData();
  const [product, setProduct] = useState<Product>('Print & Cut Vinyl');
  const [vinylIndex, setVinylIndex] = useState<number>(0);
  const [substrateIndex, setSubstrateIndex] = useState<number>(0);
  const [finishing, setFinishing] = useState<string>('None'); // Finishing (Vinyl Only)
  const [printedSides, setPrintedSides] = useState<'Single Sided' | 'Double Sided'>('Single Sided');
  const [qty, setQty] = useState<number>(1);
  const [w, setW] = useState<number>(500);
  const [h, setH] = useState<number>(500);
  const delivery = 0;

  const selectedVinyl = vinyls[vinylIndex];
  const selectedSub = substrates[substrateIndex];

  const substrateDisabled = product === 'Print & Cut Vinyl';
  const finishingDisabled = !substrateDisabled ? true : false; // if substrate selected => grey-out finishing
  const printedSidesDisabled = substrateDisabled ? true : false;

  const vinylLm = selectedVinyl ? calcVinylLm(w, h, qty, selectedVinyl.usableWidth) : 0;
  const vinylCost = selectedVinyl ? vinylLm * selectedVinyl.pricePerLm : 0;

  const sheetCalc = selectedSub && !substrateDisabled ? calcSheetsNeeded(w, h, qty, selectedSub.width, selectedSub.height) : {perSheet:0, sheetsNeeded:0, usedSheets:0};
  const substrateCost = selectedSub && !substrateDisabled ? selectedSub.pricePerSheet * sheetCalc.sheetsNeeded : 0;

  const materialsCost = vinylCost + substrateCost;
  const sellPreDelivery = materialsCost * 1.5; // simple markup
  const total = sellPreDelivery + delivery;

  return (
    <div style={{display:'grid', gap:12}}>
      <Card>
        <h2 style={{fontWeight:600, fontSize:18, marginBottom:8}}>Product</h2>
        <div style={{display:'grid', gap:12, gridTemplateColumns:'1fr 1fr'}}>
          <div>
            <div className="label">Product</div>
            <select value={product} onChange={e=>setProduct(e.target.value as Product)}>
              <option>Print & Cut Vinyl</option>
              <option>Vinyl on Substrate</option>
            </select>
          </div>
          <div>
            <div className="label">Quantity</div>
            <input type="number" min={1} value={qty} onChange={e=>setQty(parseInt(e.target.value||'1'))} />
          </div>
        </div>

        <div style={{display:'grid', gap:12, gridTemplateColumns:'1fr 1fr', marginTop:12}}>
          <div>
            <div className="label">Width (mm)</div>
            <input type="number" min={1} value={w} onChange={e=>setW(parseFloat(e.target.value||'0'))} />
          </div>
          <div>
            <div className="label">Height (mm)</div>
            <input type="number" min={1} value={h} onChange={e=>setH(parseFloat(e.target.value||'0'))} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 style={{fontWeight:600, fontSize:18, marginBottom:8}}>Materials</h2>
        <div style={{display:'grid', gap:12}}>
          <div>
            <div className="label">Vinyl / Media</div>
            <select value={vinylIndex} onChange={e=>setVinylIndex(parseInt(e.target.value||'0'))}>
              {vinyls.map((v, i)=> (
                <option key={i} value={i}>{v.name} — {v.usableWidth}mm — £{v.pricePerLm}/lm</option>
              ))}
            </select>
          </div>

          <div>
            <div className="label">Substrate</div>
            <select value={substrateIndex} onChange={e=>setSubstrateIndex(parseInt(e.target.value||'0'))} disabled={substrateDisabled}>
              {substrates.map((s, i)=> (
                <option key={i} value={i}>{s.name} — {s.width}×{s.height} — £{s.pricePerSheet}/sheet</option>
              ))}
            </select>
          </div>

          <div>
            <div className="label">Printed Sides</div>
            <select value={printedSides} onChange={e=>setPrintedSides(e.target.value as any)} disabled={printedSidesDisabled}>
              <option>Single Sided</option>
              <option>Double Sided</option>
            </select>
          </div>

          <div>
            <div className="label">Finishing (Vinyl Only)</div>
            <select value={finishing} onChange={e=>setFinishing(e.target.value)} disabled={finishingDisabled}>
              <option>None</option>
              <option>Laminate</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <h2 style={{fontWeight:600, fontSize:18, marginBottom:8}}>Costs</h2>
        <div style={{display:'grid', gap:8}}>
          <div style={{fontWeight:700}}>Materials Cost: £{materialsCost.toFixed(2)}</div>
          <div style={{fontWeight:700}}>Sell Cost (pre-delivery): £{sellPreDelivery.toFixed(2)}</div>
          <div style={{fontWeight:700}}>Delivery: £{delivery.toFixed(2)}</div>
          <div style={{fontWeight:800, fontSize:28}}>Total (Sell Price): £{total.toFixed(2)}</div>
          <hr />
          <div style={{fontSize:12, color:'#4b5563'}}>Vinyl usage: {vinylLm.toFixed(2)} lm at £{(selectedVinyl?.pricePerLm ?? 0).toFixed(2)}/lm → £{vinylCost.toFixed(2)}</div>
          {!substrateDisabled && selectedSub ? (
            <div style={{fontSize:12, color:'#4b5563'}}>
              Substrate: {sheetCalc.sheetsNeeded} × {selectedSub.width}×{selectedSub.height} (used {sheetCalc.usedSheets.toFixed(2)} sheets) → £{substrateCost.toFixed(2)}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

export default function Page(){
  return <DataProvider><Inner/></DataProvider>
}
