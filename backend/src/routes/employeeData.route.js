const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload.middleware');
const authenticate = require('../middlewares/auth.middleware'); // ✅ import auth
const controller = require('../controllers/employeeData.controller');

// ✅ PROTECT this route so req.user is available
router.post('/', authenticate, upload.single('profileImage'), controller.create);

router.put('/update/:userId', upload.single('profileImage'), controller.update);
router.get('/data/:userId', controller.getOne);
router.get('/employee/:userId', controller.getEmployeeByUserId);
router.get('/all-data', controller.getAll);
router.delete('/delete/:userId', controller.delete);

module.exports = router;
