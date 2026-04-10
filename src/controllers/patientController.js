const { v4: uuidv4 } = require('uuid');
const supabase = require('../utils/supabase');

// GET /api/patients
const getAllPatients = async (req, res) => {
  try {
    const { search, gender, page = 1, limit = 20 } = req.query;
    
    let query = supabase.from('patients').select('*', { count: 'exact' });

    if (gender) {
      query = query.eq('gender', gender);
    }
    
    if (search) {
      const q = `%${search}%`;
      query = query.or(`name.ilike.${q},patientId.ilike.${q},phone.ilike.${q}`);
    }

    const start = (page - 1) * limit;
    const end = start + Number(limit) - 1;

    query = query.range(start, end).order('registeredAt', { ascending: false });

    const { data, count, error } = await query;

    if (error) throw error;

    res.json({ success: true, data, total: count, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/patients/:id
const getPatientById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Patient not found' });
      throw error;
    }
    
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/patients
const createPatient = async (req, res) => {
  try {
    const { name, age, gender, phone, email, address, bloodGroup, allergies, emergencyContact } = req.body;

    if (!name || !age || !gender || !phone) {
      return res.status(400).json({ success: false, message: 'Name, age, gender, and phone are required' });
    }

    // Generate consecutive ID
    const { count, error: countError } = await supabase.from('patients').select('*', { count: 'exact', head: true });
    if (countError) throw countError;

    const patientCount = (count || 0) + 1;
    const newPatient = {
      patientId: `PAT-${String(patientCount).padStart(4, '0')}`,
      name, age, gender, phone,
      email: email || '',
      address: address || '',
      bloodGroup: bloodGroup || 'Unknown',
      allergies: allergies || '',
      emergencyContact: emergencyContact || ''
    };

    const { data, error } = await supabase.from('patients').insert([newPatient]).select().single();
    
    if (error) throw error;

    res.status(201).json({ success: true, data, message: 'Patient registered successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/patients/:id
const updatePatient = async (req, res) => {
  try {
    const updateData = { ...req.body, updatedAt: new Date().toISOString() };
    
    const { data, error } = await supabase
      .from('patients')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ success: false, message: 'Patient not found' });
      throw error;
    }

    res.json({ success: true, data, message: 'Patient updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/patients/:id
const deletePatient = async (req, res) => {
  try {
    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ success: true, message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllPatients, getPatientById, createPatient, updatePatient, deletePatient };
