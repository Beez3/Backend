const express = require('express');
const router = express.Router();
const { getAllBills, getBillById, createBill, updateBill } = require('../controllers/billingController');

router.get('/', getAllBills);
router.get('/:id', getBillById);
router.post('/', createBill);
router.put('/:id', updateBill);

module.exports = router;
