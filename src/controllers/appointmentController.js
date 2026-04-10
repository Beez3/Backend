const { v4: uuidv4 } = require('uuid');
const supabase = require('../utils/supabase');

// GET /api/appointments
const getAllAppointments = async (req, res) => {
  try {
    const { date, status, doctorId, patientId } = req.query;

    let query = supabase.from('appointments').select(`
      *,
      patients(id, name),
      doctors(id, name, specialization)
    `, { count: 'exact' });

    if (date) query = query.eq('date', date);
    if (status) query = query.eq('status', status);
    if (doctorId) query = query.eq('doctorId', doctorId);
    if (patientId) query = query.eq('patientId', patientId);

    query = query.order('date', { ascending: false }).order('time', { ascending: false });

    const { data, count, error } = await query;
    if (error) throw error;

    // Enrich to match frontend expectations
    const enriched = data.map(a => ({
      ...a,
      patientName: a.patients?.name || 'Unknown',
      doctorName: a.doctors?.name || 'Unknown',
      doctorSpecialization: a.doctors?.specialization || ''
    }));

    res.json({ success: true, data: enriched, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/appointments/:id
const getAppointmentById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Appointment not found' });
      throw error;
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/appointments
const createAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, time, reason, type } = req.body;

    if (!patientId || !doctorId || !date || !time) {
      return res.status(400).json({ success: false, message: 'Patient, doctor, date, and time are required' });
    }

    const { count, error: countError } = await supabase.from('appointments').select('*', { count: 'exact', head: true });
    if (countError) throw countError;

    const currentCount = (count || 0) + 1;
    const newAppt = {
      appointmentId: `APT-${String(currentCount).padStart(4, '0')}`,
      patientId, doctorId, date, time,
      reason: reason || 'General Checkup',
      type: type || 'OPD',
      status: 'Scheduled',
      tokenNumber: currentCount,
      notes: ''
    };

    const { data, error } = await supabase.from('appointments').insert([newAppt]).select().single();
    if (error) throw error;

    // Also add to queue if date is today
    const today = new Date().toISOString().split('T')[0];
    if (date === today) {
      await supabase.from('queue').insert([{
        appointmentId: data.id,
        patientId, doctorId,
        tokenNumber: currentCount,
        status: 'Waiting',
        date
      }]);
    }

    res.status(201).json({ success: true, data, message: 'Appointment booked successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/appointments/:id
const updateAppointment = async (req, res) => {
  try {
    const updateData = { ...req.body, updatedAt: new Date().toISOString() };
    
    const { data, error } = await supabase
      .from('appointments')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Appointment not found' });
      throw error;
    }

    res.json({ success: true, data, message: 'Appointment updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/appointments/:id
const deleteAppointment = async (req, res) => {
  try {
    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllAppointments, getAppointmentById, createAppointment, updateAppointment, deleteAppointment };
