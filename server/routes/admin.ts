/**
 * Maps admin API URLs + HTTP verbs to controller functions — no logic
 * lives here, just the routing table. Mounted at /api/admin in app.ts,
 * so e.g. the route below for '/products' actually serves
 * /api/admin/products.
 */
import express from 'express';

import * as adminController from '../controllers/admin.ts';

const router = express.Router();

router.get('/products', adminController.getProducts);

router.post('/products', adminController.postProduct);

router.put('/products/:productId', adminController.putProduct);

router.delete('/products/:productId', adminController.deleteProduct);

export default router;
