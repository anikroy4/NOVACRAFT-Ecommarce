import express from 'express';
import {
  addProductReview,
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
} from '../controllers/productController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/:id/reviews', protect, addProductReview);

router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
