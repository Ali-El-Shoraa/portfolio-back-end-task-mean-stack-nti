const mongoose = require("mongoose");

const aboutCompanySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "العنوان مطلوب"],
      trim: true,
      maxlength: [100, "العنوان لا يتجاوز 100 حرف"],
      default: "عن شركتنا",
    },
    description: {
      type: String,
      required: [true, "الوصف مطلوب"],
      trim: true,
      maxlength: [2000, "الوصف لا يتجاوز 2000 حرف"],
    },
    features: [
      {
        title: {
          type: String,
          required: [true, "عنوان الميزة مطلوب"],
          trim: true,
          maxlength: [100, "عنوان الميزة لا يتجاوز 100 حرف"],
        },
      },
    ],
    image: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const AboutCompany = mongoose.model("AboutCompany", aboutCompanySchema);
module.exports = AboutCompany;
