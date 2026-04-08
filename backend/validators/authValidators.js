const Joi = require("joi");

const basePassword = Joi.string().min(6).max(50).required();

const registerUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().email().required(),
  password: basePassword,
  phone: Joi.string().trim().allow("").optional(),
});

const registerSellerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().email().required(),
  password: basePassword,
  phone: Joi.string().trim().allow("").optional(),
  artisanProfile: Joi.object({
    displayName: Joi.string().trim().max(80).allow("").optional(),
    story: Joi.string().trim().max(1000).allow("").optional(),
    location: Joi.string().trim().max(120).allow("").optional(),
    image: Joi.string().uri().allow("").optional(),
  }).default({}),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).optional(),
  phone: Joi.string().trim().allow("").optional(),
  avatar: Joi.string().uri().allow("").optional(),
  artisanProfile: Joi.object({
    displayName: Joi.string().trim().max(80).allow("").optional(),
    story: Joi.string().trim().max(1000).allow("").optional(),
    location: Joi.string().trim().max(120).allow("").optional(),
    image: Joi.string().uri().allow("").optional(),
  }).optional(),
})
  .min(1)
  .required();

module.exports = {
  registerUserSchema,
  registerSellerSchema,
  loginSchema,
  updateProfileSchema,
};
