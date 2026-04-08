const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const productSchema = Joi.object({
  name: Joi.string().trim().min(3).max(120).required(),
  description: Joi.string().trim().min(20).max(2500).required(),
  category: Joi.string()
    .valid("Handicrafts", "Jewelry", "Textiles", "Paintings", "Sculptures", "Pottery", "Home Decor")
    .required(),
  subcategory: Joi.string().trim().allow("").optional(),
  price: Joi.number().min(0).required(),
  compareAtPrice: Joi.number().min(0).optional(),
  stockQuantity: Joi.number().integer().min(0).required(),
  images: Joi.array().items(Joi.string().uri()).min(1).required(),
  materials: Joi.array().items(Joi.string().trim()).optional(),
  tags: Joi.array().items(Joi.string().trim()).optional(),
  featured: Joi.boolean().optional(),
  isActive: Joi.boolean().optional(),
});

const wishlistSchema = Joi.object({
  productId: objectId.required(),
});

const reviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required(),
  title: Joi.string().trim().max(120).allow("").optional(),
  comment: Joi.string().trim().min(3).max(1000).required(),
});

module.exports = {
  productSchema,
  wishlistSchema,
  reviewSchema,
};
