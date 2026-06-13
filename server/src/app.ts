import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth.routes';
import categoriesRoutes from './routes/categories.routes';
import productsRoutes from './routes/products.routes';
import floorsRoutes from './routes/floors.routes';
import tablesRoutes from './routes/tables.routes';
import paymentMethodsRoutes from './routes/paymentMethods.routes';
import couponsRoutes from './routes/coupons.routes';
import customersRoutes from './routes/customers.routes';
import sessionsRoutes from './routes/sessions.routes';
import ordersRoutes from './routes/orders.routes';
import employeesRoutes from './routes/employees.routes';
import reportsRoutes from './routes/reports.routes';
import paymentRoutes from './routes/payment.routes';
import kdsRoutes from './routes/kds.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/floors', floorsRoutes);
app.use('/api/tables', tablesRoutes);
app.use('/api/paymentMethods', paymentMethodsRoutes);
app.use('/api/coupons', couponsRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/employees', employeesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/kds', kdsRoutes);
app.use('/api', paymentRoutes);

app.use(errorHandler);

export default app;
