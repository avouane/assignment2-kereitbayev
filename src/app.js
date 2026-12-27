const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const productsRouter = require('./routes/products.routes');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const { info } = require('./controllers/products.controller');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.route('/')
  .get(info)
  .head(methodNotAllowed('GET'))
  .all(methodNotAllowed('GET'));
app.use('/api/products', productsRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
