const { v4: uuidv4 } = require('uuid');
const supabase = require('../utils/supabase');

// GET /api/queue
const getQueue = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { date = today, doctorId, status } = req.query;

    let query = supabase.from('queue').select(`
      *,
      patients(id, name, phone),
      doctors(id, name)
    `, { count: 'exact' }).eq('date', date);

    if (doctorId) query = query.eq('doctorId', doctorId);
    if (status) query = query.eq('status', status);

    query = query.order('tokenNumber', { ascending: true });

    const { data, count, error } = await query;
    if (error) throw error;

    const enriched = data.map(q => ({
      ...q,
      patientName: q.patients?.name || 'Unknown',
      patientPhone: q.patients?.phone || '',
      doctorName: q.doctors?.name || 'Unknown'
    }));

    res.json({ success: true, data: enriched, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/queue/:id — update queue item status
const updateQueueStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const { data, error } = await supabase
      .from('queue')
      .update({ status, updatedAt: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Queue item not found' });
      throw error;
    }

    res.json({ success: true, data, message: 'Queue status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/queue — add walk-in to queue
const addToQueue = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    if (!patientId || !doctorId) {
      return res.status(400).json({ success: false, message: 'Patient and doctor are required' });
    }

    const today = new Date().toISOString().split('T')[0];
    
    const { count, error: countError } = await supabase
      .from('queue')
      .select('*', { count: 'exact', head: true })
      .eq('date', today);

    if (countError) throw countError;

    const tokenNumber = (count || 0) + 1;

    const newItem = {
      appointmentId: null,
      patientId, 
      doctorId,
      tokenNumber,
      status: 'Waiting',
      date: today
    };

    const { data, error } = await supabase.from('queue').insert([newItem]).select().single();
    if (error) throw error;

    res.status(201).json({ success: true, data, message: 'Added to queue' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getQueue, updateQueueStatus, addToQueue };
