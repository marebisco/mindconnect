const { body, validationResult } = require("express-validator");

// Runs after the rule chains below; collects and returns any validation errors
function checkValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
}

// Strong password policy: min 8 chars, at least one uppercase, one lowercase, one number
const passwordRules = body("password")
  .isLength({ min: 8 }).withMessage("Password must be at least 8 characters.")
  .matches(/[A-Z]/).withMessage("Password must include at least one uppercase letter.")
  .matches(/[a-z]/).withMessage("Password must include at least one lowercase letter.")
  .matches(/[0-9]/).withMessage("Password must include at least one number.");

const registerValidation = [
  body("email").isEmail().withMessage("Please enter a valid email address.").normalizeEmail(),
  body("firstName").trim().notEmpty().withMessage("First name is required.").escape(),
  body("lastName").trim().notEmpty().withMessage("Last name is required.").escape(),
  body("role").isIn(["student", "counselor"]).withMessage("Invalid role."),
  passwordRules,
  checkValidation,
];

const loginValidation = [
  body("email").isEmail().withMessage("Please enter a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required."),
  checkValidation,
];

const resetPasswordValidation = [
  body("token").notEmpty().withMessage("Reset token is required."),
  passwordRules.withMessage("New password must be at least 8 characters, with an uppercase letter, a lowercase letter, and a number."),
  checkValidation,
];

module.exports = { registerValidation, loginValidation, resetPasswordValidation };