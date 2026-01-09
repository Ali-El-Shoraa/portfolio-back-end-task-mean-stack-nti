const mongoose = require("mongoose");

const SettingsSchema = new mongoose.Schema(
  {
    email: String,
    phone: String,
    address: String,
    googleMapsLink: String,

    socialMedia: [
      {
        name: String,
        link: String,
        icon: String,
        logoType: {
          type: String,
          required: true,
          enum: ["icon", "url", "upload"],
          default: null,
        },
      },
    ],

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", SettingsSchema);
