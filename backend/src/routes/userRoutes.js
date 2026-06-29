const express = require('express');
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  updateProfileValidation,
  addressValidation,
  changePasswordValidation,
} = require('../validators/userValidator');

const router = express.Router();

router.use(protect);

router.get('/profile', userController.getProfile);
router.put('/profile', updateProfileValidation, validate, userController.updateProfile);
router.put('/change-password', changePasswordValidation, validate, userController.changePassword);
router.post('/addresses', addressValidation, validate, userController.addAddress);
router.put('/addresses/:addressId', addressValidation, validate, userController.updateAddress);
router.delete('/addresses/:addressId', userController.deleteAddress);

router.get('/', authorize('admin', 'super_admin'), userController.getAllUsers);
router.get('/:id', authorize('admin', 'super_admin'), userController.getUserById);
router.put('/:id', authorize('admin', 'super_admin'), userController.updateUser);
router.delete('/:id', authorize('super_admin'), userController.deleteUser);

module.exports = router;
