const express = require('express');
const router = express.Router();
const { getQueue, updateQueueStatus, addToQueue } = require('../controllers/queueController');

router.get('/', getQueue);
router.post('/', addToQueue);
router.put('/:id', updateQueueStatus);

module.exports = router;
