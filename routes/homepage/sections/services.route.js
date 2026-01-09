const express = require("express");
const Service = require("../../../models/Service.models");
const upload = require("../../../config/multer")("services");
const fs = require("fs");
const path = require("path");
const { keys } = require("../../../keys");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const services = await Service.aggregate([
      { $match: { isActive: true } },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          count: [{ $count: "total" }],
          data: [{ $skip: 0 }, { $limit: 100 }],
        },
      },
    ]);

    const count = services[0]?.count[0]?.total || 0;
    const data = services[0]?.data || [];

    res.json({
      status: true,
      count: count,
      data: data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: false,
      error: "Internal Server Error",
    });
  }
});

router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { title, description, icon, imageUrl } = req.body;
    const serviceData = {
      title,
      description,
      icon,
    };

    if (req.file) {
      serviceData.image = `${keys.base_url}/services/${req.file.filename}`;
    } else if (imageUrl) {
      serviceData.image = imageUrl;
    }

    const service = new Service(serviceData);
    await service.save();

    res.status(201).json({
      status: true,
      data: service,
      message: "Service created successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({
      status: false,
      error: err.message,
    });
  }
});

router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { title, description, icon, imageUrl } = req.body;
    let service = await Service.findById(req.params.id);

    if (!service) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        status: false,
        error: "Service not found",
      });
    }

    if (title) service.title = title;
    if (description) service.description = description;
    if (icon) service.icon = icon;

    if (req.file) {
      if (service.image && !service.image.startsWith("http")) {
        const oldImagePath = path.join(__dirname, "..", "..", service.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      service.image = `${req.protocol}://${req.get("host")}/uploads/services/${
        req.file.filename
      }`;
    } else if (imageUrl) {
      if (service.image && !service.image.startsWith("http")) {
        const oldImagePath = path.join(__dirname, "..", "..", service.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      service.image = imageUrl;
    }

    await service.save();
    res.json({
      status: true,
      data: service,
      message: "Service updated successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({
      status: false,
      error: err.message,
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        status: false,
        error: "Service not found",
      });
    }

    // حذف الصورة المحلية
    if (service.image && !service.image.startsWith("http")) {
      const imagePath = path.join(__dirname, "..", "..", service.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({
      status: true,
      message: "Service deleted successfully",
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
