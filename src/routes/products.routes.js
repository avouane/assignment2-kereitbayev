const express = require('express');
const products = require('../controllers/products.controller');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router.route('/')
  .get(products.list)
  .post(validate(), products.create)
  .head(methodNotAllowed('GET, POST'))
  .all(methodNotAllowed('GET, POST'));

router.route('/:id')
  .get(products.getOne)
  .put(validate(), products.replace)
  .patch(validate({ partial: true }), products.patch)
  .delete(products.remove)
  .head(methodNotAllowed('GET, PUT, PATCH, DELETE'))
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
