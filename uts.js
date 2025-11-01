// Preloaded products - sesuaikan path gambar di folder images/
let PRODUCTS = [
  { id: 'p_abaya', name: 'Abaya', price: 150000, stock: 50, img: 'gambar 3.jpg' },
  { id: 'p_paris', name: 'Paris Premium', price: 25000, stock: 40, img: 'gambar 2.jpg' },
  { id: 'p_pashmina', name: 'Pashmina', price: 30000, stock: 60, img: 'gambar 5.jpg' },
  { id: 'p_gamis', name: 'Gamis Rayon', price: 160000, stock: 30, img: 'gambar 1.jpg' },
  { id: 'p_baju_kapelan', name: 'Baju Kapelan', price: 150000, stock: 45, img: 'gambar 4.jpg' },
  { id: 'p_rok korean ', name: 'Rok korean', price: 35000, stock: 30, img: 'gambar 6.jpg' },
  { id: 'p_atasan wanita cute ', name: 'atasan wanita cute', price: 50000, stock: 25, img: 'gambar 7.jpg' },
  { id: 'p_kaftan mesir ', name: 'kaftan mesir', price: 120000, stock: 30, img: 'gambar 8.jpg' },
  { id: 'p_atasan batik kece ', name: 'atasan batik kece', price: 80000, stock: 15, img: 'gambar 9.jpg' },

];

// Load saved products from localStorage (admin changes persist)
const savedProducts = JSON.parse(localStorage.getItem('uts_products') || 'null');
if (savedProducts) PRODUCTS = savedProducts;

// Cart, orders
let cart = JSON.parse(localStorage.getItem('uts_cart') || '{}');
let orders = JSON.parse(localStorage.getItem('uts_orders') || '[]');

const rupiah = (n) => 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function saveProducts() { localStorage.setItem('uts_products', JSON.stringify(PRODUCTS)); }
function saveCart() { localStorage.setItem('uts_cart', JSON.stringify(cart)); renderCartCount(); }
function saveOrders() { localStorage.setItem('uts_orders', JSON.stringify(orders)); }

function renderProducts() {
  const area = document.getElementById('productsArea'); area.innerHTML = '';
  PRODUCTS.forEach(p => {
    const col = document.createElement('div'); col.className = 'col-12 col-sm-6 col-md-4';
    col.innerHTML = `
      <div class="card h-100">
        <img src="${p.img}" class="card-img-top product-img" alt="${p.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.name}</h5>
          <p class="mb-1 price">${rupiah(p.price)}</p>
          <p class="mb-2 small text-muted">Stok: ${p.stock}</p>
          <div class="mt-auto d-flex gap-2">
            <input type="number" min="1" max="${p.stock}" value="1" class="form-control form-control-sm quantity-input" id="qty-${p.id}">
            <button class="btn btn-primary btn-sm w-100" onclick="addToCart('${p.id}')">Tambah</button>
          </div>
        </div>
      </div>
    `;
    area.appendChild(col);
  });
}

function addToCart(pid) {
  const q = parseInt(document.getElementById('qty-' + pid).value) || 1;
  const prod = PRODUCTS.find(x => x.id === pid); if (!prod) return alert('Produk tidak ditemukan');
  if (q < 1) return;
  if (!cart[pid]) cart[pid] = { ...prod, qty: 0 };
  cart[pid].qty += q; if (cart[pid].qty > prod.stock) cart[pid].qty = prod.stock;
  saveCart(); showToast(prod.name + ' ditambahkan (x' + q + ')');
}

function renderCartCount() { const count = Object.values(cart).reduce((s,i)=>s+i.qty,0); document.getElementById('cartCount').innerText = count; }

function renderCartItems() {
  const area = document.getElementById('cartItems'); area.innerHTML = '';
  if (Object.keys(cart).length === 0) { area.innerHTML = '<div class="alert alert-info">Keranjang kosong.</div>'; document.getElementById('cartSubtotal').innerText = rupiah(0); return; }
  let subtotal = 0; const table = document.createElement('div'); table.className = 'table-responsive';
  table.innerHTML = `<table class="table"><thead><tr><th>Produk</th><th>Harga</th><th>Jumlah</th><th>Subtotal</th><th></th></tr></thead><tbody id="ctbody"></tbody></table>`;
  area.appendChild(table); const tbody = document.getElementById('ctbody');
  Object.values(cart).forEach(item => {
    const row = document.createElement('tr'); const sub = item.price * item.qty; subtotal += sub;
    row.innerHTML = `<td>${item.name}</td><td>${rupiah(item.price)}</td><td><div class="d-flex gap-2 align-items-center"><button class="btn btn-sm btn-outline-secondary" onclick="changeQty('${item.id}', -1)">-</button><input type="number" value="${item.qty}" min="1" max="${item.stock}" class="form-control form-control-sm" style="width:70px" onchange="setQtyFromInput(event,'${item.id}')"><button class="btn btn-sm btn-outline-secondary" onclick="changeQty('${item.id}', 1)">+</button></div></td><td>${rupiah(sub)}</td><td><button class="btn btn-sm btn-danger" onclick="removeFromCart('${item.id}')">Hapus</button></td>`;
    tbody.appendChild(row);
  });
  document.getElementById('cartSubtotal').innerText = rupiah(subtotal);
}

function changeQty(id, delta) { if (!cart[id]) return; cart[id].qty += delta; if (cart[id].qty < 1) cart[id].qty = 1; if (cart[id].qty > cart[id].stock) cart[id].qty = cart[id].stock; saveCart(); renderCartItems(); }
function setQtyFromInput(e,id){ const v=parseInt(e.target.value)||1; if(!cart[id]) return; cart[id].qty=Math.min(Math.max(v,1),cart[id].stock); saveCart(); renderCartItems(); }
function removeFromCart(id){ delete cart[id]; saveCart(); renderCartItems(); }
function clearCart(){ if(!confirm('Kosongkan keranjang?')) return; cart={}; saveCart(); renderCartItems(); }

function openCheckout(){ if(Object.keys(cart).length===0) return alert('Keranjang kosong.'); const summary=document.getElementById('orderSummary'); summary.innerHTML=''; let total=0; Object.values(cart).forEach(i=>{ const sub=i.price*i.qty; total+=sub; const row=document.createElement('div'); row.className='d-flex justify-content-between border-bottom py-1'; row.innerHTML=`<div>${i.name} x${i.qty}</div><div>${rupiah(sub)}</div>`; summary.appendChild(row); }); const tot=document.createElement('div'); tot.className='d-flex justify-content-between pt-2 fw-bold'; tot.innerHTML=`<div>Total</div><div>${rupiah(total)}</div>`; summary.appendChild(tot); new bootstrap.Modal(document.getElementById('checkoutModal')).show(); }

function submitOrder(e){ e.preventDefault(); const name=document.getElementById('custName').value.trim(); const phone=document.getElementById('custPhone').value.trim(); const addr=document.getElementById('custAddress').value.trim(); const pay=document.getElementById('paymentMethod').value; if(!name||!phone||!addr||!pay) return alert('Lengkapi form.'); const ord={ id:'ORD'+Date.now(), name, phone, addr, payment:pay, note:document.getElementById('note').value.trim(), items:Object.values(cart), total:Object.values(cart).reduce((s,i)=>s+i.price*i.qty,0), date:new Date().toISOString(), status:'new' }; orders.push(ord); saveOrders(); cart={}; saveCart(); renderCartItems(); bootstrap.Modal.getInstance(document.getElementById('checkoutModal')).hide(); alert('Pesanan terkirim. ID: '+ord.id); renderAdminOrders(); }

// Admin functions
let isAdmin=false; const ADMIN_USER='alfina', ADMIN_PASS='utsweb';

function showAdminLogin(){ new bootstrap.Modal(document.getElementById('adminLoginModal')).show(); }
function loginAdmin(e){ e.preventDefault(); const u=document.getElementById('adminUser').value.trim(); const p=document.getElementById('adminPass').value; if(u===ADMIN_USER && p===ADMIN_PASS){ isAdmin=true; document.getElementById('adminToggle').innerText='Admin (aktif)'; bootstrap.Modal.getInstance(document.getElementById('adminLoginModal'))?.hide(); toggleViews(); renderAdminProducts(); renderAdminOrders(); showToast('Masuk sebagai admin'); } else { alert('Credential salah (demo: alfina / utsweb)'); } }

function logoutAdmin(){ isAdmin=false; document.getElementById('adminToggle').innerText='Masuk Admin'; toggleViews(); }

function toggleViews(){ if(isAdmin){ document.getElementById('customerView').style.display='none'; document.getElementById('adminView').style.display=''; } else { document.getElementById('customerView').style.display=''; document.getElementById('adminView').style.display='none'; } }

// Admin product management
function renderAdminProducts(){ const area=document.getElementById('adminProductsList'); area.innerHTML=''; if(PRODUCTS.length===0) area.innerHTML='<div class="text-muted">Belum ada produk.</div>';
 PRODUCTS.forEach(p=>{ const row=document.createElement('div'); row.className='d-flex justify-content-between align-items-center border-bottom py-2'; row.innerHTML=`<div><strong>${p.name}</strong> — ${rupiah(p.price)} • stok: ${p.stock}</div><div class="btn-group"><button class="btn btn-sm btn-outline-primary" onclick="editProduct('${p.id}')">Edit</button><button class="btn btn-sm btn-danger" onclick="deleteProduct('${p.id}')">Hapus</button></div>`; area.appendChild(row); }); }

function editProduct(id){ const p=PRODUCTS.find(x=>x.id===id); if(!p) return; document.getElementById('prodId').value=p.id; document.getElementById('prodName').value=p.name; document.getElementById('prodPrice').value=(p.price/1000); document.getElementById('prodStock').value=p.stock; }

function deleteProduct(id){ if(!confirm('Hapus produk ini?')) return; PRODUCTS=PRODUCTS.filter(x=>x.id!==id); saveProducts(); renderProducts(); renderAdminProducts(); }

function generateId(name){ return 'p_'+name.toLowerCase().replace(/\s+/g,'_')+'_'+Math.floor(Math.random()*10000); }

function adminProductFormSubmit(e){ e.preventDefault(); const id=document.getElementById('prodId').value; const name=document.getElementById('prodName').value.trim(); const priceInput=parseFloat(document.getElementById('prodPrice').value); const stock=parseInt(document.getElementById('prodStock').value)||0; if(!name || !priceInput) return alert('Lengkapi data produk.'); const price = Math.round(priceInput*1000); // admin enters price in thousands
 if(id){ // update
   const p=PRODUCTS.find(x=>x.id===id); if(p){ p.name=name; p.price=price; p.stock=stock; }
 } else {
   const newP={ id: generateId(name), name, price, stock, img:'https://picsum.photos/seed/'+encodeURIComponent(name)+'/400/300' };
   PRODUCTS.push(newP);
 }
 saveProducts(); renderProducts(); renderAdminProducts(); document.getElementById('adminProductForm').reset(); document.getElementById('prodId').value=''; }

document.getElementById('adminProductForm').addEventListener('submit', adminProductFormSubmit);
document.getElementById('cancelEdit').addEventListener('click', ()=>{ document.getElementById('adminProductForm').reset(); document.getElementById('prodId').value=''; });

document.getElementById('adminToggle').addEventListener('click', ()=>{ if(!isAdmin) new bootstrap.Modal(document.getElementById('adminLoginModal')).show(); else { if(confirm('Logout admin?')) logoutAdmin(); } });

document.getElementById('adminLoginForm').addEventListener('submit', loginAdmin);
document.getElementById('logoutAdmin').addEventListener('click', ()=>{ if(confirm('Logout admin?')) logoutAdmin(); });

function renderAdminOrders(){ const area=document.getElementById('adminOrdersList'); area.innerHTML=''; if(orders.length===0) return area.innerHTML='<div class="text-muted">Belum ada pesanan.</div>';
 orders.slice().reverse().forEach(o=>{ const card=document.createElement('div'); card.className='card mb-2'; const body=document.createElement('div'); body.className='card-body'; let itemsHtml=''; o.items.forEach(it=> itemsHtml += `<div>${it.name} x${it.qty} — ${rupiah(it.price*it.qty)}</div>`);
 body.innerHTML = `<div class="d-flex justify-content-between"><div><strong>${o.id}</strong><div class="small text-muted">${new Date(o.date).toLocaleString()}</div></div><div><span class="badge bg-${o.status==='new'?'warning':'success'}">${o.status}</span></div></div><div class="mt-2">${itemsHtml}</div><div class="mt-2">Total: <strong>${rupiah(o.total)}</strong></div><div class="mt-2 small">${o.name} • ${o.phone} • ${o.addr}</div><div class="mt-2 d-flex gap-2"><button class="btn btn-sm btn-success" onclick="markFulfilled('${o.id}')">Tandai Selesai</button><button class="btn btn-sm btn-outline-secondary" onclick="deleteOrder('${o.id}')">Hapus</button></div>`;
 card.appendChild(body); area.appendChild(card);
 }); }

function markFulfilled(id){ const o=orders.find(x=>x.id===id); if(!o) return; o.status='done'; saveOrders(); renderAdminOrders(); }
function deleteOrder(id){ if(!confirm('Hapus pesanan?')) return; orders=orders.filter(x=>x.id!==id); saveOrders(); renderAdminOrders(); }

// UI wiring for customer view buttons
document.getElementById('productsBtn').addEventListener('click', ()=>{ document.getElementById('productsArea').style.display=''; document.getElementById('cartArea').style.display='none'; });
document.getElementById('cartBtn').addEventListener('click', ()=>{ document.getElementById('productsArea').style.display='none'; document.getElementById('cartArea').style.display=''; renderCartItems(); });

document.getElementById('clearCartBtn').addEventListener('click', clearCart);
document.getElementById('checkoutBtn').addEventListener('click', openCheckout);
document.getElementById('checkoutForm').addEventListener('submit', submitOrder);

// Toast
function showToast(msg){ const el=document.createElement('div'); el.className='position-fixed bottom-0 end-0 p-3'; el.style.zIndex=9999; el.innerHTML=`<div class="toast show" role="alert" aria-live="assertive" aria-atomic="true"><div class="toast-body">${msg}</div></div>`; document.body.appendChild(el); setTimeout(()=>el.remove(),2000); }

// Initial render
renderProducts(); renderCartCount(); renderCartItems(); renderAdminProducts(); renderAdminOrders();
// 🌸 Loading Aesthetic saat halaman pertama kali dibuka
document.body.insertAdjacentHTML('afterbegin', `
  <div id="loadingScreen" style="
    position:fixed; top:0; left:0; width:100%; height:100%;
    display:flex; align-items:center; justify-content:center;
    background:linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
    z-index:9999; flex-direction:column; font-family:'Poppins',sans-serif;">
    <div class="spinner-border text-primary mb-3" role="status"></div>
    <div style="font-weight:500; color:#444;">Memuat toko estetik...</div>
  </div>
`);

window.addEventListener('load', ()=>{
  const loader = document.getElementById('loadingScreen');
  if(loader){
    loader.style.opacity='0';
    loader.style.transition='opacity 0.8s ease';
    setTimeout(()=> loader.remove(), 800);
  }
  
});
const navLinks = document.querySelectorAll('nav a');
const halaman = document.querySelectorAll('.halaman');

navLinks.forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const target = this.getAttribute('href').substring(1);
    halaman.forEach(h => h.classList.remove('aktif'));
    document.getElementById(target).classList.add('aktif');
  });
});
// Event untuk tombol "Mulai Belanja"
const tombolMulai = document.getElementById('mulai-belanja');

if (tombolMulai) {
  tombolMulai.addEventListener('click', () => {
    // Hilangkan aktif dari semua halaman
    halaman.forEach(h => h.classList.remove('aktif'));
    // Tampilkan bagian produk
    document.getElementById('produk').classList.add('aktif');
  });
}


