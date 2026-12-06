import express from 'express';
import { authenticateUser, authenticateAdmin } from '../middleware/auth.js';
import { 
    getAllCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer
} from '../controllers/customerController.js';

const router = express.Router();

// Customer routes
router.get('/', authenticateUser, getAllCustomers);
router.get('/:id', authenticateUser, getCustomerById);
router.post('/', authenticateUser, createCustomer);
router.put('/:id', authenticateUser, updateCustomer);
router.delete('/:id', authenticateUser, authenticateAdmin, deleteCustomer);

export default router;