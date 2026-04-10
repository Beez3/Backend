const { v4: uuidv4 } = require('uuid');
const supabase = require('../utils/supabase');

// GET /api/billing
const getAllBills = async (req, res) => {
  try {
    const { patientId, status, date } = req.query;
    let query = supabase.from('bills').select(`
      *,
      patients(id, name)
    `, { count: 'exact' });

    if (patientId) query = query.eq('patientId', patientId);
    if (status) query = query.eq('status', status);
    if (date) query = query.eq('date', date);

    query = query.order('createdAt', { ascending: false });

    const { data, count, error } = await query;
    if (error) throw error;

    const enriched = data.map(b => ({
      ...b,
      patientName: b.patients?.name || 'Unknown'
    }));

    res.json({ success: true, data: enriched, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/billing/:id
const getBillById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bills')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Bill not found' });
      throw error;
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/billing
const createBill = async (req, res) => {
  try {
    const { patientId, appointmentId, services, discount = 0, paymentMethod = 'Cash' } = req.body;

    if (!patientId || !services || !services.length) {
      return res.status(400).json({ success: false, message: 'Patient and services are required' });
    }

    const subtotal = services.reduce((sum, s) => sum + (s.amount * (s.quantity || 1)), 0);
    const discountAmount = (subtotal * discount) / 100;
    const total = subtotal - discountAmount;

    const { count, error: countError } = await supabase.from('bills').select('*', { count: 'exact', head: true });
    if (countError) throw countError;

    const currentCount = (count || 0) + 1;

    const newBill = {
      billNumber: `BILL-${String(currentCount).padStart(5, '0')}`,
      patientId,
      appointmentId: appointmentId || null,
      services,
      subtotal,
      discount,
      discountAmount,
      total,
      paymentMethod,
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
    };

    const { data, error } = await supabase.from('bills').insert([newBill]).select().single();
    if (error) throw error;

    res.status(201).json({ success: true, data, message: 'Bill generated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/billing/:id
const updateBill = async (req, res) => {
  try {
    // Exclude relations from request body if any, only update core fields
    const { patients, ...updateData } = req.body; 

    const { data, error } = await supabase
      .from('bills')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Bill not found' });
      throw error;
    }

    res.json({ success: true, data, message: 'Bill updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllBills, getBillById, createBill, updateBill };
