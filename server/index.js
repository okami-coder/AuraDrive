require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- Supabase (optional, real integration) ---
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = (SUPABASE_URL && SUPABASE_SERVICE_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
  : null;

const useSupabase = () => !!supabase;

// --- In-memory fallback store (used when Supabase is not configured) ---
const store = {
  users: [
    { id: 'u-admin', name: 'Aura Admin', email: 'admin@auradrive.ma', password: 'admin123', role: 'admin', phone: '+212 5 24 00 00 00', created_at: new Date().toISOString() }
  ],
  vehicles: [
    { id: 'v1', brand: 'Mercedes-Benz', model: 'S 580 4MATIC', category: 'Luxury Sedans', price_mad: 3200, transmission: 'Automatic', fuel: 'Petrol', seats: 5, status: 'available', year: 2024, engine: '4.0L V8 Biturbo', power: '496 hp', acceleration: '4.4s 0-100 km/h', top_speed: '250 km/h', drivetrain: 'AWD', color: 'Obsidian Black', image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=1600&auto=format&fit=crop'], description: 'The pinnacle of refined travel. The Mercedes-Benz S 580 combines effortless power with a sanctuary-like cabin, delivering an experience that is serene, commanding, and unmistakably prestigious.', featured: true },
    { id: 'v2', brand: 'Porsche', model: '911 Carrera S', category: 'Sports Cars', price_mad: 4500, transmission: 'PDK Automatic', fuel: 'Petrol', seats: 4, status: 'available', year: 2024, engine: '3.0L Twin-Turbo Flat-6', power: '443 hp', acceleration: '3.5s 0-100 km/h', top_speed: '308 km/h', drivetrain: 'RWD', color: 'GT Silver', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1580274455191-1c62238fa333?q=80&w=1600&auto=format&fit=crop'], description: 'An icon perfected. The 911 Carrera S delivers razor-sharp response and timeless design, turning every road into a personal statement of performance and taste.', featured: true },
    { id: 'v3', brand: 'Range Rover', model: 'Autobiography LWB', category: 'SUVs', price_mad: 3800, transmission: 'Automatic', fuel: 'Petrol', seats: 5, status: 'available', year: 2024, engine: '4.4L V8 Twin-Turbo', power: '523 hp', acceleration: '4.8s 0-100 km/h', top_speed: '250 km/h', drivetrain: 'AWD', color: 'Santorini Black', image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1600&auto=format&fit=crop'], description: 'Effortless authority in any terrain. The Range Rover Autobiography offers peerless comfort, commanding presence, and a cabin crafted for those who expect the exceptional.', featured: true },
    { id: 'v4', brand: 'Lamborghini', model: 'Huracán EVO', category: 'Supercars', price_mad: 9500, transmission: 'Automatic', fuel: 'Petrol', seats: 2, status: 'available', year: 2023, engine: '5.2L V10 NA', power: '631 hp', acceleration: '2.9s 0-100 km/h', top_speed: '325 km/h', drivetrain: 'AWD', color: 'Nero Noctis', image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1544636331-e26879cd4d9b?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1621135802920-133df287f89c?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1566473965997-3de9c817e938?q=80&w=1600&auto=format&fit=crop'], description: 'A visceral masterpiece. The Huracán EVO is pure theatre — a naturally aspirated V10 that awakens the senses and commands every glance.', featured: true },
    { id: 'v5', brand: 'Bentley', model: 'Continental GT', category: 'Luxury Sedans', price_mad: 6800, transmission: 'Automatic', fuel: 'Petrol', seats: 4, status: 'available', year: 2024, engine: '6.0L W12 Twin-Turbo', power: '650 hp', acceleration: '3.6s 0-100 km/h', top_speed: '335 km/h', drivetrain: 'AWD', color: 'Onyx', image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=1600&auto=format&fit=crop'], description: 'Grand touring, redefined. The Continental GT blends handcrafted British luxury with breathtaking performance for journeys without compromise.', featured: false },
    { id: 'v6', brand: 'BMW', model: 'M4 Competition', category: 'Sports Cars', price_mad: 2900, transmission: 'Automatic', fuel: 'Petrol', seats: 4, status: 'available', year: 2024, engine: '3.0L Twin-Turbo I6', power: '503 hp', acceleration: '3.5s 0-100 km/h', top_speed: '290 km/h', drivetrain: 'RWD', color: 'Isle of Man Green', image: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1600&auto=format&fit=crop'], description: 'Precision engineered for the driver who demands more. The M4 Competition is an unapologetic expression of motorsport heritage and everyday usability.', featured: false },
    { id: 'v7', brand: 'Mercedes-Benz', model: 'G 63 AMG', category: 'SUVs', price_mad: 5500, transmission: 'Automatic', fuel: 'Petrol', seats: 5, status: 'reserved', year: 2024, engine: '4.0L V8 Biturbo', power: '577 hp', acceleration: '4.5s 0-100 km/h', top_speed: '240 km/h', drivetrain: 'AWD', color: 'Matte Black', image: 'https://images.unsplash.com/photo-1520031441872-265e4ff70366?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1520031441872-265e4ff70366?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?q=80&w=1600&auto=format&fit=crop'], description: 'An icon of power and presence. The G 63 AMG commands respect with its unmistakable silhouette and thunderous handcrafted performance.', featured: true },
    { id: 'v8', brand: 'Porsche', model: 'Taycan Turbo S', category: 'Electric Vehicles', price_mad: 4200, transmission: 'Automatic', fuel: 'Electric', seats: 4, status: 'available', year: 2024, engine: 'Dual Electric Motors', power: '750 hp', acceleration: '2.8s 0-100 km/h', top_speed: '260 km/h', drivetrain: 'AWD', color: 'Frozen Black', image: 'https://images.unsplash.com/photo-1614200187524-dc4b892acf16?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1614200187524-dc4b892acf16?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop'], description: 'The future of performance, unmistakably Porsche. The Taycan Turbo S delivers electric exhilaration with soul-stirring acceleration and precision.', featured: true },
    { id: 'v9', brand: 'Audi', model: 'RS e-tron GT', category: 'Electric Vehicles', price_mad: 3600, transmission: 'Automatic', fuel: 'Electric', seats: 5, status: 'available', year: 2024, engine: 'Dual Electric Motors', power: '637 hp', acceleration: '3.3s 0-100 km/h', top_speed: '250 km/h', drivetrain: 'AWD', color: 'Daytona Grey', image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=1600&auto=format&fit=crop'], description: 'Electric grand touring with a progressive edge. The RS e-tron GT marries striking design with instant, silent power.', featured: false },
    { id: 'v10', brand: 'Ferrari', model: 'Roma', category: 'Supercars', price_mad: 8800, transmission: 'Automatic', fuel: 'Petrol', seats: 2, status: 'available', year: 2023, engine: '3.9L V8 Twin-Turbo', power: '612 hp', acceleration: '3.4s 0-100 km/h', top_speed: '320 km/h', drivetrain: 'RWD', color: 'Rosso Corsa', image: 'https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=1600&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=1600&auto=format&fit=crop','https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=1600&auto=format&fit=crop'], description: 'La Nuova Dolce Vita. The Ferrari Roma is a timeless expression of elegance and exhilarating performance, crafted for the discerning few.', featured: false }
  ],
  reservations: [],
  contacts: [],
  newsletter: []
};

const uid = () => 'id-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// --- Helpers ---
async function dbGetVehicles(filters = {}) {
  if (useSupabase()) {
    let q = supabase.from('vehicles').select('*');
    if (filters.category) q = q.eq('category', filters.category);
    if (filters.status) q = q.eq('status', filters.status);
    if (filters.featured) q = q.eq('featured', true);
    const { data, error } = await q.order('featured', { ascending: false });
    if (error) throw error;
    return data;
  }
  let items = [...store.vehicles];
  if (filters.category) items = items.filter(v => v.category === filters.category);
  if (filters.status) items = items.filter(v => v.status === filters.status);
  if (filters.featured) items = items.filter(v => v.featured);
  return items;
}

// --- API: Vehicles ---
app.get('/api/vehicles', async (req, res) => {
  try {
    const { category, status, featured, q, minPrice, maxPrice, sort } = req.query;
    let items = await dbGetVehicles({ category: category || undefined, status: status || undefined, featured: featured === 'true' });
    if (q) {
      const s = q.toLowerCase();
      items = items.filter(v => (v.brand + ' ' + v.model + ' ' + v.category).toLowerCase().includes(s));
    }
    if (minPrice) items = items.filter(v => v.price_mad >= Number(minPrice));
    if (maxPrice) items = items.filter(v => v.price_mad <= Number(maxPrice));
    if (sort === 'price-asc') items.sort((a,b) => a.price_mad - b.price_mad);
    if (sort === 'price-desc') items.sort((a,b) => b.price_mad - a.price_mad);
    if (sort === 'name') items.sort((a,b) => (a.brand+a.model).localeCompare(b.brand+b.model));
    res.json({ data: items });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/vehicles/:id', async (req, res) => {
  try {
    if (useSupabase()) {
      const { data, error } = await supabase.from('vehicles').select('*').eq('id', req.params.id).single();
      if (error) throw error;
      return res.json({ data });
    }
    const v = store.vehicles.find(x => x.id === req.params.id);
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ data: v });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- API: Auth ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required.' });
    if (useSupabase()) {
      const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name, phone } });
      if (error) return res.status(400).json({ error: error.message });
      // also mirror in profiles table if exists (best-effort)
      await supabase.from('profiles').upsert({ id: data.user.id, name, email, phone, role: 'customer' }).catch(()=>{});
      return res.json({ data: { user: { id: data.user.id, name, email, phone, role: 'customer' } } });
    }
    const exists = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return res.status(400).json({ error: 'An account with this email already exists.' });
    const user = { id: uid(), name, email, phone: phone || '', password, role: 'customer', created_at: new Date().toISOString() };
    store.users.push(user);
    const { password: _, ...safe } = user;
    res.json({ data: { user: safe, token: 'demo-' + user.id } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
    if (useSupabase()) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return res.status(401).json({ error: error.message });
      const meta = data.user.user_metadata || {};
      return res.json({ data: { user: { id: data.user.id, email: data.user.email, name: meta.name || data.user.email, phone: meta.phone || '', role: meta.role || 'customer' }, session: data.session } });
    }
    const user = store.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });
    const { password: _, ...safe } = user;
    res.json({ data: { user: safe, token: 'demo-' + user.id } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- API: Reservations ---
app.get('/api/reservations', async (req, res) => {
  try {
    const { email, user_id } = req.query;
    if (useSupabase()) {
      let q = supabase.from('reservations').select('*, vehicles(*)').order('created_at', { ascending: false });
      if (user_id) q = q.eq('user_id', user_id);
      if (email) q = q.eq('email', email);
      const { data, error } = await q;
      if (error) throw error;
      return res.json({ data });
    }
    let items = [...store.reservations].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    if (user_id) items = items.filter(r => r.user_id === user_id);
    if (email) items = items.filter(r => r.email === email);
    // attach vehicle
    items = items.map(r => ({ ...r, vehicle: store.vehicles.find(v => v.id === r.vehicle_id) || null }));
    res.json({ data: items });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/reservations', async (req, res) => {
  try {
    const { vehicle_id, name, email, phone, pickup_location, pickup_date, pickup_time, return_date, return_time, notes, user_id } = req.body;
    if (!vehicle_id || !name || !email || !pickup_location || !pickup_date || !return_date) {
      return res.status(400).json({ error: 'Please complete all required booking fields.' });
    }
    const pickup = new Date(pickup_date);
    const ret = new Date(return_date);
    if (ret < pickup) return res.status(400).json({ error: 'Return date must be after pickup date.' });

    if (useSupabase()) {
      const payload = { vehicle_id, name, email, phone, pickup_location, pickup_date, pickup_time, return_date, return_time, notes, user_id: user_id || null, status: 'pending' };
      const { data, error } = await supabase.from('reservations').insert(payload).select().single();
      if (error) throw error;
      return res.json({ data });
    }
    const vehicle = store.vehicles.find(v => v.id === vehicle_id);
    if (!vehicle) return res.status(404).json({ error: 'Selected vehicle was not found.' });
    const days = Math.max(1, Math.ceil((ret - pickup) / (1000*60*60*24)));
    const reservation = {
      id: uid(), vehicle_id, user_id: user_id || null, name, email, phone: phone || '',
      pickup_location, pickup_date, pickup_time: pickup_time || '', return_date, return_time: return_time || '',
      notes: notes || '', status: 'pending', total_mad: days * vehicle.price_mad, days,
      created_at: new Date().toISOString()
    };
    store.reservations.unshift(reservation);
    res.json({ data: { ...reservation, vehicle } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.patch('/api/reservations/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending','confirmed','completed','cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
    if (useSupabase()) {
      const { data, error } = await supabase.from('reservations').update({ status }).eq('id', req.params.id).select().single();
      if (error) throw error;
      return res.json({ data });
    }
    const r = store.reservations.find(x => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'Reservation not found.' });
    r.status = status;
    res.json({ data: r });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- API: Contact & Newsletter ---
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ error: 'Name, email and message are required.' });
    if (useSupabase()) {
      const { data, error } = await supabase.from('contacts').insert({ name, email, phone, subject, message }).select().single();
      if (error) throw error;
      return res.json({ data });
    }
    const entry = { id: uid(), name, email, phone: phone || '', subject: subject || '', message, created_at: new Date().toISOString() };
    store.contacts.unshift(entry);
    res.json({ data: entry });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please provide a valid email address.' });
    if (useSupabase()) {
      const { data, error } = await supabase.from('newsletter_subscribers').insert({ email }).select().single();
      if (error) throw error;
      return res.json({ data });
    }
    if (store.newsletter.find(n => n.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: 'This email is already subscribed.' });
    }
    const entry = { id: uid(), email, created_at: new Date().toISOString() };
    store.newsletter.push(entry);
    res.json({ data: entry });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- API: Stats (admin) ---
app.get('/api/stats', async (req, res) => {
  try {
    if (useSupabase()) {
      const [v, r, c] = await Promise.all([
        supabase.from('vehicles').select('id, status, price_mad'),
        supabase.from('reservations').select('id, status, total_mad, created_at'),
        supabase.from('profiles').select('id', { count: 'exact', head: true })
      ]);
      const vehicles = v.data || [];
      const reservations = r.data || [];
      return res.json({ data: {
        totalVehicles: vehicles.length,
        availableVehicles: vehicles.filter(x=>x.status==='available').length,
        activeReservations: reservations.filter(x=>['pending','confirmed'].includes(x.status)).length,
        totalReservations: reservations.length,
        revenue: reservations.filter(x=>x.status!=='cancelled').reduce((s,x)=>s+(Number(x.total_mad)||0),0),
        customers: c.count || 0
      }});
    }
    const revenue = store.reservations.filter(r=>r.status!=='cancelled').reduce((s,r)=>s+(r.total_mad||0),0);
    res.json({ data: {
      totalVehicles: store.vehicles.length,
      availableVehicles: store.vehicles.filter(v=>v.status==='available').length,
      activeReservations: store.reservations.filter(r=>['pending','confirmed'].includes(r.status)).length,
      totalReservations: store.reservations.length,
      revenue,
      customers: store.users.filter(u=>u.role==='customer').length
    }});
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- API: Vehicle management (admin) ---
app.post('/api/vehicles', async (req, res) => {
  try {
    const v = req.body || {};
    if (!v.brand || !v.model || !v.category || !v.price_mad) {
      return res.status(400).json({ error: 'Brand, model, category and daily price are required.' });
    }
    const payload = {
      brand: v.brand, model: v.model, category: v.category,
      price_mad: Number(v.price_mad), transmission: v.transmission || 'Automatic',
      fuel: v.fuel || 'Petrol', seats: Number(v.seats) || 4,
      status: v.status || 'available', year: Number(v.year) || new Date().getFullYear(),
      engine: v.engine || '', power: v.power || '', acceleration: v.acceleration || '',
      top_speed: v.top_speed || '', drivetrain: v.drivetrain || '', color: v.color || '',
      image: v.image || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop',
      gallery: Array.isArray(v.gallery) && v.gallery.length ? v.gallery : [v.image || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop'],
      description: v.description || '', featured: !!v.featured
    };
    if (useSupabase()) {
      const { data, error } = await supabase.from('vehicles').insert(payload).select().single();
      if (error) throw error;
      return res.json({ data });
    }
    const vehicle = { id: uid(), ...payload };
    store.vehicles.unshift(vehicle);
    res.json({ data: vehicle });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/vehicles/:id', async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.id;
    if (updates.price_mad !== undefined) updates.price_mad = Number(updates.price_mad);
    if (updates.seats !== undefined) updates.seats = Number(updates.seats);
    if (updates.year !== undefined) updates.year = Number(updates.year);
    if (useSupabase()) {
      const { data, error } = await supabase.from('vehicles').update(updates).eq('id', req.params.id).select().single();
      if (error) throw error;
      return res.json({ data });
    }
    const idx = store.vehicles.findIndex(v => v.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Vehicle not found.' });
    store.vehicles[idx] = { ...store.vehicles[idx], ...updates };
    res.json({ data: store.vehicles[idx] });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/vehicles/:id', async (req, res) => {
  try {
    if (useSupabase()) {
      const { error } = await supabase.from('vehicles').delete().eq('id', req.params.id);
      if (error) throw error;
      return res.json({ data: { ok: true } });
    }
    const idx = store.vehicles.findIndex(v => v.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Vehicle not found.' });
    store.vehicles.splice(idx, 1);
    res.json({ data: { ok: true } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- API: Customers (admin, fallback) ---
app.get('/api/customers', async (req, res) => {
  try {
    if (useSupabase()) {
      const { data, error } = await supabase.from('profiles').select('id,name,email,phone,role,created_at').order('created_at', { ascending: false });
      if (error) throw error;
      return res.json({ data });
    }
    const customers = store.users.map(({password, ...u}) => u);
    res.json({ data: customers });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Page routes (clean URLs)
const pages = ['fleet','vehicle','about','services','contact','login','register','dashboard','admin'];
pages.forEach(p => {
  app.get('/' + p, (req, res) => res.sendFile(path.join(__dirname, '..', 'public', p + '.html')));
});

app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AURA DRIVE running on http://localhost:${PORT}`);
    console.log(`Supabase: ${useSupabase() ? 'connected' : 'not configured (using in-memory store)'}`);
  });
}

module.exports = app;



