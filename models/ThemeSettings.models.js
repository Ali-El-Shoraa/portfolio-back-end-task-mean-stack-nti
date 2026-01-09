const mongoose = require("mongoose");
const ImageUtils = require("../utils/imageUtils");

const ThemeSettingsSchema = new mongoose.Schema(
  {
    headerLogo: { type: String, default: null },
    headerLogoType: {
      type: String,
      enum: ["url", "upload", "icon"],
      default: null,
    },
    headerTitle: String,
    headerDescription: String,

    footerLogo: { type: String, default: null },
    footerLogoType: {
      type: String,
      enum: ["url", "upload", "icon"],
      default: null,
    },
    footerTitle: String,
    footerDescription: String,

    themes:
      //  [
      {
        name: String,
        colors: {
          primary: String,
          secondary: String,
          success: String,
          danger: String,
          background: String,
          text: String,
        },
        // isActive: { type: Boolean, default: false },
      },
    // ],
    // activeTheme: { type: String, default: "primary" },
    activeTheme: {
      type: String,
      enum: ["primary", "dark", "light"], // ✅ قائمة ثابتة
      default: "primary",
    },
  },
  { timestamps: true }
);

// // ✅ Virtuals صحيحة
// ThemeSettingsSchema.virtual("headerLogoUrl").get(function () {
//   if (!this.headerLogo) return null;
//   return ImageUtils.toFullUrl(this.headerLogo);
// });

// ThemeSettingsSchema.virtual("footerLogoUrl").get(function () {
//   if (!this.footerLogo) return null;
//   return ImageUtils.toFullUrl(this.footerLogo);
// });

// // ✅ تضمين Virtuals
// ThemeSettingsSchema.set("toJSON", { virtuals: true });
// ThemeSettingsSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("ThemeSettings", ThemeSettingsSchema);
