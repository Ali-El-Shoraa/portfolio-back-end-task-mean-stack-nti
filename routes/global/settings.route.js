const { Router } = require("express");
const router = Router();

const multer = require("../../config/multer")("settings");
const {
  //   getSettings,
  saveSettings,
  getSettings,
  //   saveSettings,
} = require("../../controllers/homePage/sections/settings.controller");

router.get("/", getSettings);

router.post(
  "/",
  multer.fields([
    { name: "icon_facebook", maxCount: 1 },
    { name: "icon_instagram", maxCount: 1 },
    { name: "icon_twitter", maxCount: 1 },
    { name: "icon_linkedin", maxCount: 1 },
    { name: "icon_whatsapp", maxCount: 1 },
    { name: "icon_custom", maxCount: 1 },
  ]),
  saveSettings
);

module.exports = router;
