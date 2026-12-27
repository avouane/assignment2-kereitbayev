const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const dataFile = path.join(__dirname, '..', '..', 'data', 'products.json');

const fields = {
  name: {
    required: true,
    check: (value) => typeof value === 'string' && value.trim().length > 0,
    message: 'name must be a non-empty string',
  },
  category: {
    required: true,
    check: (value) => typeof value === 'string' && value.trim().length > 0,
    message: 'category must be a non-empty string',
  },
  price: {
    required: true,
    check: (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0,
    message: 'price must be a number greater than or equal to 0',
  },
  inStock: {
    check: (value) => typeof value === 'boolean',
    message: 'inStock must be a boolean',
  },
};

function validateProduct(body, { partial = false } = {}) {
  const errors = [];
  const value = {};

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'], value };
  }

  for (const [field, rule] of Object.entries(fields)) {
    if (!Object.hasOwn(body, field)) {
      if (rule.required && !partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }

    if (!rule.check(body[field])) {
      errors.push(rule.message);
      continue;
    }

    value[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
  }

  return { errors, value };
}

async function readAll() {
  const text = await fs.readFile(dataFile, 'utf8');
  return JSON.parse(text);
}

async function writeAll(products) {
  const temporaryFile = `${dataFile}.tmp`;
  await fs.writeFile(temporaryFile, JSON.stringify(products, null, 2), 'utf8');
  await fs.rename(temporaryFile, dataFile);
}

// Keep changes in order so two requests cannot overwrite each other.
let queue = Promise.resolve();

function withLock(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function findAll(category) {
  const products = await readAll();
  if (typeof category !== 'string') {
    return products;
  }
  return products.filter((product) => product.category.toLowerCase() === category.toLowerCase());
}

async function findById(id) {
  const products = await readAll();
  return products.find((product) => product.id === id) || null;
}

async function create(value) {
  return withLock(async () => {
    const products = await readAll();
    const now = new Date().toISOString();
    const product = { id: randomUUID(), ...value, createdAt: now, updatedAt: now };
    products.push(product);
    await writeAll(products);
    return product;
  });
}

async function update(id, value, partial) {
  return withLock(async () => {
    const products = await readAll();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) {
      return null;
    }

    const current = products[index];
    const base = partial ? current : { id: current.id, createdAt: current.createdAt };
    const updated = { ...base, ...value, updatedAt: new Date().toISOString() };
    products[index] = updated;
    await writeAll(products);
    return updated;
  });
}

async function remove(id) {
  return withLock(async () => {
    const products = await readAll();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) {
      return false;
    }
    products.splice(index, 1);
    await writeAll(products);
    return true;
  });
}

module.exports = { validateProduct, findAll, findById, create, update, remove };
