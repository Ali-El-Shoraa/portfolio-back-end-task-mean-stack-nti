const { Router } = require("express");
const Blog = require("../../models/Blog.models");
const upload = require("../../config/multer")("blog");
const fs = require("fs");
// const path = require("path");
// const { keys } = require("../../keys");
// const ImageUtils = require("../../utils/imageUtils");

const router = Router();

// ✅ GET List - مع Featured + Filters + Pagination
// ✅ GET List - بدون أي map أو transform يدوي
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 9,
      category,
      search,
      featured,
      sort = "createdAt:-1",
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [field, order] = sort.split(":");

    const query = { isActive: true };
    if (featured === "true") query.isFeatured = true;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    // ✅ toJSON يعمل تلقائياً
    const blogs = await Blog.find(query)
      .select(
        "title slug excerpt image category author tags isFeatured createdAt"
      )
      .sort({ [field]: order === "-1" ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const count = await Blog.countDocuments(query);

    const categories = await Blog.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    res.json({
      status: true,
      data: blogs, // ✅ image هي full URL الآن
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit),
        hasNext: skip + blogs.length < count,
      },
      categories,
      filters: req.query,
    });
  } catch (err) {
    res.status(500).json({ status: false, error: "خطأ في الخادم" });
  }
});

// ✅ GET Single
router.get("/details/:slug", async (req, res) => {
  try {
    const blog = await Blog.findOne({
      slug: req.params.slug,
      isActive: true,
    });

    if (!blog) {
      return res.status(404).json({ status: false, error: "المقال غير موجود" });
    }

    res.json({ status: true, data: blog }); // ✅ image full URL
  } catch (err) {
    res.status(500).json({ status: false, error: "خطأ في الخادم" });
  }
});

// ✅ POST - بدون تغيير
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const blogData = {
      title: req.body.title,
      slug: req.body.slug,
      excerpt: req.body.excerpt,
      content: req.body.content,
      category: req.body.category,
      author: req.body.author,
      tags: req.body.tags ? JSON.parse(req.body.tags) : [],
      isFeatured: req.body.isFeatured === "true",
      isActive: true,
    };

    if (req.file) {
      blogData.image = `uploads/blog/${req.file.filename}`; // ✅ relative path
    }

    const blog = await Blog.create(blogData);

    res.status(201).json({
      status: true,
      data: blog, // ✅ image full URL تلقائياً
      message: "تم إنشاء المقال بنجاح",
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(400).json({ status: false, error: err.message });
  }
});

module.exports = router;
