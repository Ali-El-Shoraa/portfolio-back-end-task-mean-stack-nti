const express = require("express");
const Hero = require("../../../models/Hero.models");
const upload = require("../../../config/multer")("hero");
const fs = require("fs");
const path = require("path");
const { keys } = require("../../../keys");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const hero = await Hero.findOne();

    if (!hero) {
      return res.status(404).json({
        status: false,
        error: "Hero data not found",
        data: null,
      });
    }

    res.json({
      status: true,
      data: hero,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: false,
      error: "Internal Server Error",
    });
  }
});

router.post("/", upload.single("backgroundImage"), async (req, res) => {
  try {
    const existingHero = await Hero.findOne();
    if (existingHero) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        status: false,
        error: "Hero already exists. Use PUT to update.",
      });
    }

    const { title, subtitle, backgroundImageUrl } = req.body; // ✅ إضافة URL field
    const heroData = { title, subtitle };

    // ✅ الأولوية: ملف > URL > null
    if (req.file) {
      heroData.backgroundImage = `${keys.base_url}/hero/${req.file.filename}`;
    } else if (backgroundImageUrl) {
      heroData.backgroundImage = backgroundImageUrl; // URL خارجي
    }

    const hero = new Hero(heroData);
    await hero.save();

    res.status(201).json({
      status: true,
      data: hero,
      message: "Hero created successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({ status: false, error: err.message });
  }
});

router.put("/", upload.single("backgroundImage"), async (req, res) => {
  try {
    const { title, subtitle, backgroundImageUrl } = req.body;
    let hero = await Hero.findOne();

    if (!hero) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        status: false,
        error: "Hero not found. Create one first.",
      });
    }

    if (title) hero.title = title;
    if (subtitle) hero.subtitle = subtitle;

    // ✅ تحديث الصورة: ملف > URL > الحفاظ على القديمة
    if (req.file) {
      // حذف القديمة سواء كانت ملف أو URL (لا يؤثر)
      if (hero.backgroundImage && !hero.backgroundImage.startsWith("http")) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          "..",
          hero.backgroundImage
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      hero.backgroundImage = `${keys.base_url}/hero/${req.file.filename}`;
    } else if (backgroundImageUrl) {
      // حذف الملف القديم إذا كان موجوداً (ليس URL)
      if (hero.backgroundImage && !hero.backgroundImage.startsWith("http")) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          "..",
          hero.backgroundImage
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      hero.backgroundImage = backgroundImageUrl;
    }

    await hero.save();
    res.json({
      status: true,
      data: hero,
      message: "Hero updated successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({ status: false, error: err.message });
  }
});

router.delete("/", async (req, res) => {
  try {
    const hero = await Hero.findOneAndDelete();

    if (!hero) {
      return res.status(404).json({
        status: false,
        error: "Hero not found",
      });
    }

    if (hero.backgroundImage) {
      const imagePath = path.join(__dirname, "..", "..", hero.backgroundImage);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({
      status: true,
      message: "Hero deleted successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: false,
      error: "Internal Server Error",
    });
  }
});

module.exports = router;
