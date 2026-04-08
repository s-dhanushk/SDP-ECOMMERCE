const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const addToCartSchema = Joi.object({
  productId: objectId.required(),
  quantity: Joi.number().integer().min(1).required(),
});

const updateCartSchema = Joi.object({
  quantity: Joi.number().integer().min(0).required(),
});

module.exports = {
  addToCartSchema,
  updateCartSchema,
};
