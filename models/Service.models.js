const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "عنوان الخدمة مطلوب"],
      trim: true,
      maxlength: [100, "العنوان لا يتجاوز 100 حرف"],
    },
    description: {
      type: String,
      required: [true, "الوصف مطلوب"],
      trim: true,
      maxlength: [500, "الوصف لا يتجاوز 500 حرف"],
    },
    icon: {
      type: String,
      required: [true, "الأيقونة مطلوبة"],
      trim: true,
    },
    image: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.model("Service", serviceSchema);
module.exports = Service;
