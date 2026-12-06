
import request from 'supertest';
import app from '../app.js'; // Assuming you have an Express app instance

describe('Product Controller', () => {
  it('should fetch all products', async () => {
    const res = await request(app).get('/api/products/AllProducts');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toBeInstanceOf(Array);
  });

  it('should create a new product', async () => {
    const newProduct = {
      name: 'Test Product',
      description: 'Test Description',
      price: 10.99,
      categoryId: 1
    };
    const res = await request(app).post('/api/products').send(newProduct);
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
  });
});