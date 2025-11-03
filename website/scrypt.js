// Simple demo JS: assets, price simulation, order handling (client-side only)
const assets = [
  { id: 'BTC', name: 'Bitcoin', price: 56000 },
  { id: 'ETH', name: 'Ethereum', price: 3400 },
  { id: 'AAPL', name: 'Apple Inc.', price: 172 },
  { id: 'TSLA', name: 'Tesla', price: 235 }
];

let balance = 100000;
let positions = {};
let orders = [];

function el(id){return document.getElementById(id)}

// render assets table and select
function renderAssets(){
  const tbody = el('assets-tbody');
  const sel = el('asset-select');
  tbody.innerHTML = '';
  sel.innerHTML = '';
  assets.forEach(a=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${a.id}</td><td>${a.name}</td><td>$${a.price.toLocaleString()}</td>`;
    tbody.appendChild(tr);
    const opt = document.createElement('option');
    opt.value = a.id; opt.textContent = `${a.id} — ${a.name} ($${a.price})`;
    sel.appendChild(opt);
  })
  el('balance').textContent = balance.toFixed(2)
  renderPositions();
}

// small random price movement
setInterval(()=>{
  assets.forEach(a=> {
    const change = (Math.random()-0.5)*0.02;
    a.price = Math.max(0.01, Math.round(a.price*(1+change)*100)/100);
  });
  renderAssets();
}, 3500);

// order form
const form = el('order-form');
form.addEventListener('submit', function(e){
  e.preventDefault();
  const symbol = el('asset-select').value;
  const side = el('side-select').value;
  const qty = Number(el('qty-input').value) || 1;
  const asset = assets.find(x=>x.id===symbol);
  if(!asset){ showMsg('Order failed: asset not found', false); return;}
  const cost = +(asset.price * qty).toFixed(2);

  if(side === 'Buy' && cost > balance){
    showMsg('Insufficient balance', false); return;
  }

  const id = 'ORD-' + Math.random().toString(36).substr(2,8).toUpperCase();
  const order = { id, symbol, side, qty, price: asset.price, time: new Date().toLocaleString() };
  orders.unshift(order);
  if(side === 'Buy'){
    balance = +(balance - cost).toFixed(2);
    if(!positions[symbol]) positions[symbol] = { qty:0, avg:0 };
    const p = positions[symbol];
    const newQty = p.qty + qty;
    p.avg = newQty===0? 0 : +(((p.avg * p.qty) + cost)/newQty).toFixed(4);
    p.qty = newQty;
  } else { // Sell
    const p = positions[symbol];
    if(!p || p.qty < qty){
      showMsg('Not enough position to sell', false); return;
    }
    balance = +(balance + cost).toFixed(2);
    p.qty = p.qty - qty;
    if(p.qty === 0) delete positions[symbol];
  }
  showMsg(`Order executed: ${id}`, true);
  renderOrders();
  renderPositions();
  el('qty-input').value = 1;
});

// reset
el('reset-btn').addEventListener('click', ()=>{
  el('qty-input').value = 1; el('order-msg').textContent = ''; 
})

// helpers
function showMsg(text, ok=true){
  const m = el('order-msg'); m.textContent = text;
  m.style.color = ok? 'green':'#c0392b';
  setTimeout(()=>{ if(m.textContent===text) m.textContent=''; }, 5000);
}

function renderOrders(){
  const list = el('orders-list');
  if(orders.length===0) { list.textContent = 'No orders yet.'; return; }
  list.innerHTML = '';
  orders.slice(0,10).forEach(o=>{
    const d = document.createElement('div');
    d.className = 'order-item';
    d.innerHTML = `<div><strong>${o.symbol}</strong> — ${o.side} ${o.qty} @ $${o.price}</div><div class="muted small">${o.time}</div>`;
    list.appendChild(d);
  });
}

function renderPositions(){
  const box = el('positions-list');
  box.innerHTML = '';
  const keys = Object.keys(positions);
  if(keys.length===0){ box.textContent = 'No positions'; return; }
  keys.forEach(k=>{
    const p = positions[k];
    const row = document.createElement('div');
    row.textContent = `${k}: ${p.qty} (avg $${p.avg})`;
    box.appendChild(row);
  })
}

// init
renderAssets();
renderOrders();
