const express = require("express");
const Portfolio = require("../../../models/Portfolio.models");
const upload = require("../../../config/multer")("portfolio");
const fs = require("fs");
const path = require("path");
const { keys } = require("../../../keys");

const router = express.Router();

// ✅ GET List - isActive: true فقط
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 6,
      category,
      status,
      search,
      sort = "createdAt:-1",
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [field, order] = sort.split(":");

    // ✅ دائماً isActive: true
    const matchStage = { isActive: true };

    if (category) matchStage.category = category;
    if (status) matchStage.status = status;
    if (search) {
      matchStage.$or = [
        { title: { $regex: search, $options: "i" } },
        { shortDescription: { $regex: search, $options: "i" } },
      ];
    }

    const result = await Portfolio.aggregate([
      { $match: matchStage },
      { $sort: { [field]: order === "-1" ? -1 : 1 } },
      {
        $facet: {
          count: [{ $count: "total" }],
          data: [
            { $skip: skip },
            { $limit: parseInt(limit) },
            {
              $project: {
                title: 1,
                slug: 1,
                shortDescription: 1,
                image: 1,
                status: 1,
                duration: 1,
                dateDisplay: 1,
                technologies: 1,
                liveUrl: 1,
              },
            },
          ],
        },
      },
    ]);

    const count = result?.[0]?.count?.[0]?.total || 0;
    const portfolios = result?.[0]?.data || [];

    res.json({
      status: true,
      filters: req.query,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit),
        hasNext: skip + portfolios.length < count,
      },
      data: portfolios,
      count: count,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: false, error: "Internal Server Error" });
  }
});

// ✅ GET Details by Slug + isActive: true
router.get("/details/:slug", async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({
      slug: req.params.slug,
      isActive: true, // ✅ شرط أساسي
    });

    if (!portfolio) {
      return res.status(404).json({
        status: false,
        error: "Project not found or inactive",
      });
    }

    res.json({
      status: true,
      data: portfolio,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: false, error: "Internal Server Error" });
  }
});

// POST - إنشاء مشروع جديد ✅ isActive: true افتراضي
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const {
      title,
      slug,
      shortDescription,
      fullDescription,
      technologies,
      startDate,
      endDate,
      status,
      client,
      category,
      liveUrl,
      imageUrl,
      duration,
    } = req.body;

    const portfolioData = {
      title,
      slug,
      shortDescription,
      fullDescription,
      client,
      category,
      liveUrl: liveUrl || null,
      status: status || "planned",
      isActive: true, // ✅ افتراضي نشط
    };

    if (startDate) portfolioData.startDate = new Date(startDate);
    if (endDate) portfolioData.endDate = new Date(endDate);
    if (duration) portfolioData.duration = duration;

    if (technologies) {
      try {
        portfolioData.technologies =
          typeof technologies === "string"
            ? JSON.parse(technologies)
            : technologies;
      } catch {
        portfolioData.technologies = [];
      }
    }

    if (req.file) {
      portfolioData.image = `${keys.base_url}/portfolio/${req.file.filename}`;
    } else if (imageUrl) {
      portfolioData.image = imageUrl;
    }

    const portfolio = new Portfolio(portfolioData);
    await portfolio.save();

    res.status(201).json({
      status: true,
      data: portfolio,
      message: "Portfolio created successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({ status: false, error: err.message });
  }
});

// ✅ PUT - تحديث بـ SLUG بدلاً من ID
router.put("/:slug", upload.single("image"), async (req, res) => {
  try {
    // ✅ ابحث بـ slug وليس ID
    const portfolio = await Portfolio.findOne({ slug: req.params.slug });
    if (!portfolio) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res
        .status(404)
        .json({ status: false, error: "Project not found" });
    }

    const {
      title,
      slug: newSlug, // ✅ slug جديد اختياري
      shortDescription,
      fullDescription,
      technologies,
      startDate,
      endDate,
      status,
      client,
      category,
      liveUrl,
      imageUrl,
      duration,
      isActive,
    } = req.body;

    // تحديث البيانات
    if (title) portfolio.title = title;
    if (newSlug) portfolio.slug = newSlug; // ✅ تحديث slug
    if (shortDescription) portfolio.shortDescription = shortDescription;
    if (fullDescription) portfolio.fullDescription = fullDescription;
    if (client) portfolio.client = client;
    if (category) portfolio.category = category;
    if (liveUrl !== undefined) portfolio.liveUrl = liveUrl;
    if (status) portfolio.status = status;
    if (isActive !== undefined) portfolio.isActive = isActive === "true"; // ✅ تحكم في isActive

    if (startDate) portfolio.startDate = new Date(startDate);
    else if (startDate === null) portfolio.startDate = null;

    if (endDate) portfolio.endDate = new Date(endDate);
    else if (endDate === null) portfolio.endDate = null;

    if (duration !== undefined) portfolio.duration = duration;

    if (technologies) {
      try {
        portfolio.technologies =
          typeof technologies === "string"
            ? JSON.parse(technologies)
            : technologies;
      } catch {
        portfolio.technologies = [];
      }
    }

    // تحديث الصورة
    if (req.file) {
      if (portfolio.image && !portfolio.image.startsWith("http")) {
        const oldImagePath = path.join(__dirname, "..", "..", portfolio.image);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }
      portfolio.image = `${keys.base_url}/portfolio/${req.file.filename}`;
    } else if (imageUrl !== undefined) {
      if (portfolio.image && !portfolio.image.startsWith("http")) {
        const oldImagePath = path.join(__dirname, "..", "..", portfolio.image);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }
      portfolio.image = imageUrl;
    }

    await portfolio.save();
    res.json({
      status: true,
      data: portfolio,
      message: "Project updated successfully",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error(err);
    res.status(400).json({ status: false, error: err.message });
  }
});

// ✅ DELETE - Soft Delete بـ SLUG (isActive: false)
router.delete("/:slug", async (req, res) => {
  try {
    // ✅ ابحث بـ slug
    const portfolio = await Portfolio.findOne({ slug: req.params.slug });
    if (!portfolio) {
      return res
        .status(404)
        .json({ status: false, error: "Project not found" });
    }

    // ✅ Soft Delete - لا نحذف، نُخفي فقط
    portfolio.isActive = false;
    await portfolio.save();

    // ✅ حذف الصورة اختياري - يمكن الاحتفاظ بها للـ restore
    /*
    if (portfolio.image && !portfolio.image.startsWith("http")) {
      const imagePath = path.join(__dirname, "..", "..", portfolio.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }
    */

    res.json({
      status: true,
      message: "Project archived successfully (Soft Delete)",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: false, error: "Internal Server Error" });
  }
});

module.exports = router;
