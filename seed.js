const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const write = (file, data) => fs.writeFileSync(path.join(DATA_DIR, `${file}.json`), JSON.stringify(data, null, 2));

const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

// --- DOCTORS ---
const doctors = [
  { id: uuidv4(), doctorId: 'DOC-001', name: 'Dr. Priya Sharma', specialization: 'General Medicine', phone: '9876543210', email: 'priya.sharma@hospital.com', qualification: 'MBBS, MD', experience: 12, consultationFee: 500, available: true, schedule: { mon:true,tue:true,wed:true,thu:true,fri:true,sat:true,sun:false }, createdAt: new Date().toISOString() },
  { id: uuidv4(), doctorId: 'DOC-002', name: 'Dr. Rajesh Kumar', specialization: 'Cardiology', phone: '9876543211', email: 'rajesh.kumar@hospital.com', qualification: 'MBBS, DM', experience: 18, consultationFee: 1000, available: true, schedule: { mon:true,tue:true,wed:false,thu:true,fri:true,sat:false,sun:false }, createdAt: new Date().toISOString() },
  { id: uuidv4(), doctorId: 'DOC-003', name: 'Dr. Meena Patel', specialization: 'Pediatrics', phone: '9876543212', email: 'meena.patel@hospital.com', qualification: 'MBBS, DCH', experience: 9, consultationFee: 600, available: true, schedule: { mon:true,tue:false,wed:true,thu:false,fri:true,sat:true,sun:false }, createdAt: new Date().toISOString() },
  { id: uuidv4(), doctorId: 'DOC-004', name: 'Dr. Anil Verma', specialization: 'Orthopedics', phone: '9876543213', email: 'anil.verma@hospital.com', qualification: 'MBBS, MS', experience: 15, consultationFee: 800, available: false, schedule: { mon:true,tue:true,wed:true,thu:false,fri:false,sat:false,sun:false }, createdAt: new Date().toISOString() },
  { id: uuidv4(), doctorId: 'DOC-005', name: 'Dr. Sunita Reddy', specialization: 'Gynecology', phone: '9876543214', email: 'sunita.reddy@hospital.com', qualification: 'MBBS, MS', experience: 11, consultationFee: 700, available: true, schedule: { mon:false,tue:true,wed:true,thu:true,fri:true,sat:true,sun:false }, createdAt: new Date().toISOString() },
  { id: uuidv4(), doctorId: 'DOC-006', name: 'Dr. Vikram Singh', specialization: 'Neurology', phone: '9876543215', email: 'vikram.singh@hospital.com', qualification: 'MBBS, DM', experience: 20, consultationFee: 1200, available: true, schedule: { mon:true,tue:true,wed:true,thu:true,fri:false,sat:false,sun:false }, createdAt: new Date().toISOString() },
];

// --- PATIENTS ---
const patients = [
  { id: uuidv4(), patientId: 'PAT-0001', name: 'Amit Thakur', age: 45, gender: 'Male', phone: '9123456789', email: 'amit@example.com', address: '12 MG Road, Delhi', bloodGroup: 'O+', allergies: 'Penicillin', emergencyContact: '9123456780', registeredAt: new Date(Date.now()-30*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0002', name: 'Sunita Devi', age: 32, gender: 'Female', phone: '9123456790', email: '', address: '45 Lajpat Nagar, Delhi', bloodGroup: 'A+', allergies: '', emergencyContact: '9123456791', registeredAt: new Date(Date.now()-20*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0003', name: 'Rohit Malhotra', age: 28, gender: 'Male', phone: '9123456792', email: 'rohit@example.com', address: '7 Karol Bagh, Delhi', bloodGroup: 'B+', allergies: 'Sulfa', emergencyContact: '9123456793', registeredAt: new Date(Date.now()-15*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0004', name: 'Priya Joshi', age: 55, gender: 'Female', phone: '9123456794', email: '', address: '88 Rohini, Delhi', bloodGroup: 'AB+', allergies: '', emergencyContact: '9123456795', registeredAt: new Date(Date.now()-10*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0005', name: 'Deepak Gupta', age: 60, gender: 'Male', phone: '9123456796', email: 'deepak@example.com', address: '3 Dwarka, Delhi', bloodGroup: 'O-', allergies: 'Aspirin', emergencyContact: '9123456797', registeredAt: new Date(Date.now()-5*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0006', name: 'Kavya Rao', age: 8, gender: 'Female', phone: '9123456798', email: '', address: '21 Janakpuri, Delhi', bloodGroup: 'A-', allergies: '', emergencyContact: '9123456799', registeredAt: new Date(Date.now()-3*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0007', name: 'Suresh Nair', age: 40, gender: 'Male', phone: '9123456700', email: '', address: '5 Saket, Delhi', bloodGroup: 'B-', allergies: '', emergencyContact: '9123456701', registeredAt: new Date(Date.now()-2*86400000).toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), patientId: 'PAT-0008', name: 'Ananya Mishra', age: 22, gender: 'Female', phone: '9123456702', email: 'ananya@example.com', address: '9 Vasant Kunj, Delhi', bloodGroup: 'O+', allergies: '', emergencyContact: '9123456703', registeredAt: yesterday, updatedAt: new Date().toISOString() },
];

// --- APPOINTMENTS ---
const appointments = [
  { id: uuidv4(), appointmentId: 'APT-0001', patientId: patients[0].id, doctorId: doctors[0].id, date: today, time: '09:00', reason: 'Fever and Cold', type: 'OPD', status: 'Completed', tokenNumber: 1, notes: 'Patient responded well to medication', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0002', patientId: patients[1].id, doctorId: doctors[1].id, date: today, time: '09:30', reason: 'Chest Pain', type: 'OPD', status: 'In Progress', tokenNumber: 2, notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0003', patientId: patients[2].id, doctorId: doctors[0].id, date: today, time: '10:00', reason: 'Back Pain', type: 'OPD', status: 'Scheduled', tokenNumber: 3, notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0004', patientId: patients[3].id, doctorId: doctors[4].id, date: today, time: '10:30', reason: 'Regular Checkup', type: 'OPD', status: 'Scheduled', tokenNumber: 4, notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0005', patientId: patients[4].id, doctorId: doctors[5].id, date: today, time: '11:00', reason: 'Headache', type: 'OPD', status: 'Scheduled', tokenNumber: 5, notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0006', patientId: patients[5].id, doctorId: doctors[2].id, date: today, time: '11:30', reason: 'Vaccination', type: 'OPD', status: 'Scheduled', tokenNumber: 6, notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0007', patientId: patients[6].id, doctorId: doctors[3].id, date: yesterday, time: '09:00', reason: 'Knee Pain', type: 'OPD', status: 'Completed', tokenNumber: 1, notes: 'Referred for X-ray', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), appointmentId: 'APT-0008', patientId: patients[7].id, doctorId: doctors[1].id, date: yesterday, time: '10:00', reason: 'ECG Checkup', type: 'OPD', status: 'Completed', tokenNumber: 2, notes: 'Normal ECG', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

// --- QUEUE ---
const queue = appointments
  .filter(a => a.date === today)
  .map(a => ({
    id: uuidv4(),
    appointmentId: a.id,
    patientId: a.patientId,
    doctorId: a.doctorId,
    tokenNumber: a.tokenNumber,
    status: a.status === 'Completed' ? 'Done' : a.status === 'In Progress' ? 'In Progress' : 'Waiting',
    date: today,
    createdAt: new Date().toISOString(),
  }));

// --- BILLING ---
const billing = [
  { id: uuidv4(), billNumber: 'BILL-00001', patientId: patients[0].id, appointmentId: appointments[0].id, services: [{ name: 'Consultation Fee', amount: 500, quantity: 1 }, { name: 'Medicine', amount: 250, quantity: 1 }], subtotal: 750, discount: 0, discountAmount: 0, total: 750, paymentMethod: 'Cash', status: 'Paid', date: today, createdAt: new Date().toISOString() },
  { id: uuidv4(), billNumber: 'BILL-00002', patientId: patients[6].id, appointmentId: appointments[6].id, services: [{ name: 'Consultation Fee', amount: 800, quantity: 1 }, { name: 'X-Ray', amount: 1200, quantity: 1 }], subtotal: 2000, discount: 10, discountAmount: 200, total: 1800, paymentMethod: 'Card', status: 'Paid', date: yesterday, createdAt: new Date().toISOString() },
  { id: uuidv4(), billNumber: 'BILL-00003', patientId: patients[7].id, appointmentId: appointments[7].id, services: [{ name: 'Consultation Fee', amount: 1000, quantity: 1 }, { name: 'ECG', amount: 500, quantity: 1 }], subtotal: 1500, discount: 0, discountAmount: 0, total: 1500, paymentMethod: 'UPI', status: 'Paid', date: yesterday, createdAt: new Date().toISOString() },
];

write('doctors', doctors);
write('patients', patients);
write('appointments', appointments);
write('queue', queue);
write('billing', billing);

console.log('✅ Seed data created successfully!');
console.log(`   👨‍⚕️ ${doctors.length} Doctors`);
console.log(`   🧑‍🤝‍🧑 ${patients.length} Patients`);
console.log(`   📅 ${appointments.length} Appointments`);
console.log(`   🔢 ${queue.length} Queue items`);
console.log(`   💰 ${billing.length} Bills`);
