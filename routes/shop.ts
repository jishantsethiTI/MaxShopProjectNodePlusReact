/**
 * Maps public shop API URLs + HTTP verbs to controller functions — no
 * logic lives here, just the routing table. Mounted at /api in app.ts,
 * so e.g. the route below for '/products' actually serves /api/products.
 */
import express from 'express';

import * as shopController from '../controllers/shop.ts';

const router = express.Router();

router.get('/products', shopController.getProducts);

router.get('/products/:productId', shopController.getProduct);

router.get('/cart', shopController.getCart);

router.post('/cart', shopController.postCart);

router.delete('/cart/:productId', shopController.deleteCartProduct);

router.get('/orders', shopController.getOrders);

export default router;
