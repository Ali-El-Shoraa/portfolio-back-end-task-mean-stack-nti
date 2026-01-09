const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema(
  {
    // بيانات Home Page (المعرض)
    title: {
      type: String,
      required: [true, "عنوان المشروع مطلوب"],
      trim: true,
      maxlength: [100, "العنوان لا يتجاوز 100 حرف"],
    },
    slug: {
      type: String,
      required: [true, "الـ slug مطلوب"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, "الوصف القصير مطلوب"],
      trim: true,
      maxlength: [200, "الوصف القصير لا يتجاوز 200 حرف"],
    },
    image: { type: String, default: null },

    // بيانات صفحة التفاصيل
    fullDescription: { type: String, default: null },
    client: { type: String, default: null },
    category: { type: String, default: null },
    // galleryImages: [{ type: String }],

    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["planned", "in-progress", "completed", "on-hold"],
      default: "planned",
    },

    duration: {
      type: String,
      default: null,
    },

    dateDisplay: { type: String, default: null },

    technologies: [
      {
        name: { type: String, required: true },
        icon: String,
      },
    ],
    liveUrl: { type: String, default: null },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

// ✅ حساب duration و dateDisplay تلقائياً
portfolioSchema.pre("save", function () {
  // حساب duration
  if (this.startDate && this.endDate) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 30) {
      this.duration = `${diffDays} يوم`;
    } else if (diffDays < 365) {
      const weeks = Math.round(diffDays / 7);
      this.duration = `${weeks} أسبوع`;
    } else {
      const months = Math.round(diffDays / 30);
      this.duration = `${months} شهر`;
    }
  }

  if (this.startDate) {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    this.dateDisplay = new Date(this.startDate).toLocaleDateString(
      "ar-EG",
      options
    );
  }
});

const Portfolio = mongoose.model("Portfolio", portfolioSchema);
module.exports = Portfolio;
