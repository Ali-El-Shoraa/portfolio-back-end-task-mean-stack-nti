const mongoose = require("mongoose");
const multer = require("multer"); // لرفع الصور
const path = require("path");

const clientSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "اسم الشركة مطلوب"],
      trim: true,
      maxlength: [150, "اسم الشركة لا يتجاوز 150 حرف"],
    },
    logo: {
      type: String, // URL أو مسار الصورة
      default: null,
    },
    logoType: {
      type: String, // "url" أو "upload"
      enum: ["url", "upload"],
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

const Client = mongoose.model("Client", clientSchema);
module.exports = Client;
