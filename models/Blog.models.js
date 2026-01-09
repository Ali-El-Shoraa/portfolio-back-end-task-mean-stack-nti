const mongoose = require("mongoose");
const { keys } = require("../keys");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "عنوان المقال مطلوب"],
      trim: true,
      maxlength: [200, "العنوان لا يتجاوز 200 حرف"],
    },
    slug: {
      type: String,
      required: [true, "الـ slug مطلوب"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      required: [true, "المقتطف مطلوب"],
      trim: true,
      maxlength: [160, "المقتطف لا يتجاوز 160 حرف"],
    },
    content: {
      type: String,
      required: [true, "محتوى المقال مطلوب"],
    },
    image: { type: String, default: null }, // ✅ relative path فقط
    category: {
      type: String,
      required: [true, "التصنيف مطلوب"],
      lowercase: true,
      enum: [
        "تطوير-الويب",
        "تصميم-ux-ui",
        "تطبيقات-الجوال",
        "التسويق-الرقمي",
        "تحليل-البيانات",
        "تقنيات-حديثة",
      ],
    },
    author: {
      type: String,
      required: [true, "اسم الكاتب مطلوب"],
      trim: true,
    },
    tags: [{ type: String, lowercase: true }],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ✅ Virtual imageUrl - يعمل تلقائياً بدون map
blogSchema.virtual("imageUrl").get(function () {
  if (!this.image) return null;
  if (this.image.startsWith("http")) return this.image;
  return `${keys.base_url}/${this.image}`;
});

// ✅ إخفاء image الأصلي وإبقاء imageUrl فقط
blogSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.image; // ✅ حذف relative path
  return obj;
};

module.exports = mongoose.model("Blog", blogSchema);
