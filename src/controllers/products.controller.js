const products = require('../models/products.model');

const basePath = '/api/products';

function info(req, res) {
  res.json({
    data: {
      fullName: 'Kereitbayev Ayan',
      group: 'SE-2531',
      variant: 4,
      resource: 'products',
      endpoints: [
        'GET /',
        `GET ${basePath}`,
        `GET ${basePath}/:id`,
        `POST ${basePath}`,
        `PUT ${basePath}/:id`,
        `PATCH ${basePath}/:id`,
        `DELETE ${basePath}/:id`,
      ],
    },
  });
}

function productNotFound(res) {
  return res.status(404).json({
    error: { status: 404, message: 'Product not found' },
  });
}

async function list(req, res) {
  const data = await products.findAll(req.query.category);
  res.json({ count: data.length, data });
}

async function getOne(req, res) {
  const product = await products.findById(req.params.id);
  if (!product) {
    return productNotFound(res);
  }
  res.json({ data: product });
}

async function create(req, res) {
  const product = await products.create(req.productData);
  res.status(201).set('Location', `${basePath}/${product.id}`).json({ data: product });
}

async function replace(req, res) {
  const product = await products.update(req.params.id, req.productData, false);
  if (!product) {
    return productNotFound(res);
  }
  res.json({ data: product });
}

async function patch(req, res) {
  const product = await products.update(req.params.id, req.productData, true);
  if (!product) {
    return productNotFound(res);
  }
  res.json({ data: product });
}

async function remove(req, res) {
  const removed = await products.remove(req.params.id);
  if (!removed) {
    return productNotFound(res);
  }
  res.status(204).end();
}

module.exports = { info, list, getOne, create, replace, patch, remove };
