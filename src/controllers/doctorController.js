const { v4: uuidv4 } = require('uuid');
const supabase = require('../utils/supabase');

// GET /api/doctors
const getAllDoctors = async (req, res) => {
  try {
    const { search, specialization, available } = req.query;
    let query = supabase.from('doctors').select('*', { count: 'exact' });

    if (specialization) {
      query = query.eq('specialization', specialization);
    }
    if (available !== undefined) {
      query = query.eq('available', available === 'true');
    }
    if (search) {
      const q = `%${search}%`;
      query = query.or(`name.ilike.${q},specialization.ilike.${q}`);
    }

    const { data, count, error } = await query;
    if (error) throw error;

    res.json({ success: true, data, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/doctors/:id
const getDoctorById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Doctor not found' });
      throw error;
    }
    
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/doctors
const createDoctor = async (req, res) => {
  try {
    const { name, specialization, phone, email, qualification, experience, consultationFee, schedule, available } = req.body;

    if (!name || !specialization || !phone) {
      return res.status(400).json({ success: false, message: 'Name, specialization, and phone are required' });
    }

    const { count, error: countError } = await supabase.from('doctors').select('*', { count: 'exact', head: true });
    if (countError) throw countError;

    const doctorCount = (count || 0) + 1;
    const newDoctor = {
      doctorId: `DOC-${String(doctorCount).padStart(3, '0')}`,
      name, specialization, phone,
      email: email || '',
      qualification: qualification || '',
      experience: experience || 0,
      consultationFee: consultationFee || 500,
      schedule: schedule || { mon: true, tue: true, wed: true, thu: true, fri: true, sat: false, sun: false },
      available: available !== undefined ? available : true,
    };

    const { data, error } = await supabase.from('doctors').insert([newDoctor]).select().single();
    if (error) throw error;

    res.status(201).json({ success: true, data, message: 'Doctor added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/doctors/:id
const updateDoctor = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('doctors')
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Doctor not found' });
      throw error;
    }

    res.json({ success: true, data, message: 'Doctor updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/doctors/:id
const deleteDoctor = async (req, res) => {
  try {
    const { error } = await supabase
      .from('doctors')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
