const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { reviewValidation } = require('../validators/reviewValidator');

const router = express.Router();

router.get('/product/:productId', reviewController.getProductReviews);

router.use(protect);

router.post('/product/:productId', reviewValidation, validate, reviewController.addReview);
router.put('/product/:productId/:reviewId', reviewController.updateReview);
router.delete('/product/:productId/:reviewId', reviewController.deleteReview);

module.exports = router;
