const { keys } = require("../../../keys");
const AboutCompany = require("../../../models/AboutCompany.models");
const fs = require("fs");
const path = require("path");

const getAboutCompany = async (req, res) => {
  try {
    const aboutCompany = await AboutCompany.findOne();

    if (!aboutCompany) {
      return res.status(404).json({
        status: false,
        error: "About Company data not found",
        data: null,
      });
    }

    res.json({
      status: true,
      data: aboutCompany,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: false,
      error: "Internal Server Error",
    });
  }
};

const createAboutCompany = async (req, res) => {
  try {
    const existingAbout = await AboutCompany.findOne();
    if (existingAbout) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        status: false,
        error: "AboutCompany already exists. Use PUT to update.",
      });
    }

    const { title, description, features, imageUrl } = req.body;
    const aboutCompanyData = {
      title,
      description,
      features: features ? JSON.parse(features) : [],
    };

    // ✅ الأولوية: ملف > URL > null
    if (req.file) {
      aboutCompanyData.image = `${keys.base_url}/about/${req.file.filename}`;
    } else if (imageUrl) {
      aboutCompanyData.image = imageUrl;
    }

    const aboutCompany = new AboutCompany(aboutCompanyData);
    await aboutCompany.save();

    res.status(201).json({
      status: true,
      data: aboutCompany,
      message: "About Company created successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({ status: false, error: err.message });
  }
};

const updateAboutCompany = async (req, res) => {
  try {
    const { title, description, features, imageUrl } = req.body;
    let aboutCompany = await AboutCompany.findOne();

    if (!aboutCompany) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        status: false,
        error: "AboutCompany not found. Create one first.",
      });
    }

    if (title) aboutCompany.title = title;
    if (description) aboutCompany.description = description;
    if (features) {
      try {
        if (typeof features === "string") {
          aboutCompany.features = JSON.parse(features);
        } else {
          aboutCompany.features = features;
        }
      } catch (parseError) {
        return res.status(400).json({
          status: false,
          error: "Invalid features format. Use JSON array.",
        });
      }
    }

    // ✅ تحديث الصورة: ملف > URL > الحفاظ على القديمة
    if (req.file) {
      if (aboutCompany.image && !aboutCompany.image.startsWith("http")) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          "..",
          aboutCompany.image
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      aboutCompany.image = `${keys.base_url}/about/${req.file.filename}`;
    } else if (imageUrl) {
      if (aboutCompany.image && !aboutCompany.image.startsWith("http")) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          "..",
          aboutCompany.image
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      aboutCompany.image = imageUrl;
    }

    await aboutCompany.save();
    res.json({
      status: true,
      data: aboutCompany,
      message: "About Company updated successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({ status: false, error: err.message });
  }
};

const deleteAboutCompany = async (req, res) => {
  try {
    const aboutCompany = await AboutCompany.findOneAndDelete();

    if (!aboutCompany) {
      return res.status(404).json({
        status: false,
        error: "AboutCompany not found",
      });
    }

    if (aboutCompany.image) {
      const imagePath = path.join(__dirname, "..", "..", aboutCompany.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({
      status: true,
      message: "About Company deleted successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: false,
      error: "Internal Server Error",
    });
  }
};

module.exports = {
  createAboutCompany,
  getAboutCompany,
  updateAboutCompany,
  deleteAboutCompany,
};
