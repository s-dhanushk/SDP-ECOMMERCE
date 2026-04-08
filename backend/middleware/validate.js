const ErrorResponse = require("../utils/errorResponse");

const validate = (schema, source = "body") => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return next(
      new ErrorResponse(
        error.details.map((detail) => detail.message).join(", "),
        400,
      ),
    );
  }

  req[source] = value;
  next();
};

module.exports = validate;
