const { Router } = require("express");
const router = Router();
const {
  getThemeSettings,
  saveThemeSettings,
} = require("../../controllers/global/themeSettings.controller");
const multer = require("../../config/multer")("themeSettings");

router.get("/", getThemeSettings);
router.post(
  "/",
  multer.fields([
    { name: "headerLogo", maxCount: 1 },
    { name: "footerLogo", maxCount: 1 },
  ]),
  saveThemeSettings
);

module.exports = router;
