const { validateProduct } = require('../models/products.model');

function validate(options = {}) {
  return (req, res, next) => {
    const { errors, value } = validateProduct(req.body, options);

    if (errors.length > 0) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: errors },
      });
    }

    req.productData = value;
    next();
  };
}

module.exports = validate;
