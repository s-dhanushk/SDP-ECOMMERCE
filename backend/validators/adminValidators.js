const Joi = require("joi");

const sellerDecisionSchema = Joi.object({
  sellerStatus: Joi.string().valid("approved", "rejected").required(),
});

module.exports = {
  sellerDecisionSchema,
};
