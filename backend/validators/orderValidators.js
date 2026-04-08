const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createOrderSchema = Joi.object({
  shippingAddress: Joi.object({
    fullName: Joi.string().trim().required(),
    address: Joi.string().trim().required(),
    city: Joi.string().trim().required(),
    state: Joi.string().trim().required(),
    postalCode: Joi.string().trim().required(),
    country: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),
  }).required(),
  paymentMethod: Joi.string().valid("dummy", "stripe").required(),
});

const paymentSchema = Joi.object({
  status: Joi.string().required(),
  id: Joi.string().allow("").optional(),
  email: Joi.string().email().allow("").optional(),
});

const sellerStatusSchema = Joi.object({
  sellerOrderStatus: Joi.string().valid("Pending", "Processing", "Shipped", "Delivered").required(),
});

const idParamSchema = Joi.object({
  id: objectId.required(),
});

module.exports = {
  createOrderSchema,
  paymentSchema,
  sellerStatusSchema,
  idParamSchema,
};
