const supabase = require('../utils/supabase');

// GET /api/dashboard/stats
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Parallel fetch
    const [
      { count: totalPatients, error: e1 },
      { count: totalDoctors, error: e2 },
      { data: todayAppointments, error: e3 },
      { data: todayQueue, error: e4 },
      { data: todayBills, error: e5 },
      { data: doctorsData, error: e6 },
      { data: allAppointments, error: e7 },
      { data: allBills, error: e8 },
      { data: recentPatients, error: e9 }
    ] = await Promise.all([
      supabase.from('patients').select('*', { count: 'exact', head: true }),
      supabase.from('doctors').select('*', { count: 'exact', head: true }),
      supabase.from('appointments').select('*').eq('date', today),
      supabase.from('queue').select('*').eq('date', today),
      supabase.from('bills').select('total').eq('date', today),
      supabase.from('doctors').select('id, name, specialization, available'),
      supabase.from('appointments').select('date, status, doctorId'),
      supabase.from('bills').select('date, total'),
      supabase.from('patients').select('*').order('registeredAt', { ascending: false }).limit(5)
    ]);

    if (e1 || e2 || e3 || e4 || e5 || e6 || e7 || e8 || e9) {
      throw (e1 || e2 || e3 || e4 || e5 || e6 || e7 || e8 || e9);
    }

    const todayRevenue = todayBills.reduce((sum, b) => sum + Number(b.total), 0);

    // Monthly stats (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthStr = d.toISOString().slice(0, 7); // YYYY-MM
      const monthLabel = d.toLocaleString('default', { month: 'short' });
      monthlyData.push({
        month: monthLabel,
        patients: allAppointments.filter(a => a.date && a.date.startsWith(monthStr)).length,
        revenue: allBills.filter(b => b.date && b.date.startsWith(monthStr)).reduce((s, b) => s + Number(b.total), 0),
      });
    }

    // Status breakdown
    const appointmentStatus = {
      scheduled: allAppointments.filter(a => a.status === 'Scheduled').length,
      completed: allAppointments.filter(a => a.status === 'Completed').length,
      cancelled: allAppointments.filter(a => a.status === 'Cancelled').length,
      'no-show': allAppointments.filter(a => a.status === 'No Show').length,
    };

    // Doctor workload
    const doctorStats = doctorsData.map(d => ({
      name: d.name,
      specialization: d.specialization,
      appointments: allAppointments.filter(a => a.doctorId === d.id).length,
      todayAppointments: todayAppointments.filter(a => a.doctorId === d.id).length,
    }));

    res.json({
      success: true,
      data: {
        overview: {
          totalPatients: totalPatients || 0,
          totalDoctors: totalDoctors || 0,
          todayAppointments: todayAppointments.length,
          waitingPatients: todayQueue.filter(q => q.status === 'Waiting').length,
          todayRevenue,
          availableDoctors: doctorsData.filter(d => d.available).length,
        },
        monthlyData,
        appointmentStatus,
        doctorStats,
        recentPatients,
        todayQueue: todayQueue.length,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboardStats };
