const express = require("express");
const upload = require("../../../config/multer")("about");
const {
  createAboutCompany,
  getAboutCompany,
  updateAboutCompany,
  deleteAboutCompany,
} = require("../../../controllers/homePage/sections/aboutCompany.controller");

const router = express.Router();

router.get("/", getAboutCompany);

// POST AboutCompany
router.post("/", upload.single("image"), createAboutCompany);

// PUT AboutCompany
router.put("/", upload.single("image"), updateAboutCompany);

router.delete("/", deleteAboutCompany);

module.exports = router;
