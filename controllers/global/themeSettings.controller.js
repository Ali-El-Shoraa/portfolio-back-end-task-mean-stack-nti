const ThemeSettingsModels = require("../../models/ThemeSettings.models");
const { PREDEFINED_THEMES } = require("../../config/constants");
const ImageUtils = require("../../utils/imageUtils");

// ✅ احذف .lean() ليعمل Virtuals
const getThemeSettings = async (req, res) => {
  try {
    const settings = await ThemeSettingsModels.findOne().lean(); // ✅ بدون .lean()
    res.json({
      success: true,
      data:
        {
          ...settings,
          headerLogo: settings?.headerLogo
            ? ImageUtils.toFullUrl(settings.headerLogo)
            : null,
          footerLogo: settings?.footerLogo
            ? ImageUtils.toFullUrl(settings.footerLogo)
            : null,
          themes: PREDEFINED_THEMES[settings?.activeTheme] || {},
        } || {},
      availableThemes: PREDEFINED_THEMES,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ POST - إصلاح footerLogo null
const saveThemeSettings = async (req, res) => {
  try {
    let updateData = req.body;

    if (req.files) {
      ["headerLogo", "footerLogo"].forEach((field) => {
        if (req.files[field]) {
          updateData[`${field}Type`] = "upload";
          updateData[field] = ImageUtils.saveImagePath(
            "themes",
            req.files[field][0].filename
          );
          console.log(`📸 ${field}: ${updateData[field]}`);
        }
      });
    }

    // ✅ حذف القديم (تحقق من وجود الصورة)
    const oldSettings = await ThemeSettingsModels.findOne();
    if (oldSettings) {
      ["headerLogo", "footerLogo"].forEach((field) => {
        const oldImage = oldSettings[field];
        const hasNewImage = req.files[field];

        if (
          oldSettings[`${field}Type`] === "upload" &&
          oldImage &&
          !hasNewImage
        ) {
          ImageUtils.deleteImage(oldImage);
        }
      });
    }

    const settings = await ThemeSettingsModels.findOneAndUpdate(
      {},
      updateData,
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      message: "تم حفظ الإعدادات ✅",
      data: settings,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getThemeSettings, saveThemeSettings };
