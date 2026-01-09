const Settings = require("../../../models/Settings.models");
const fs = require("fs");
const path = require("path");
const { keys } = require("../../../keys");

// @desc    جلب الإعدادات
// @route   GET /api/settings
const getSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne({ isActive: true }).lean();
    res.json({
      success: true,
      data: settings || {},
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    حفظ/تحديث الإعدادات مع الصور
// @route   POST /api/settings
const saveSettings = async (req, res) => {
  try {
    let settingsData = req.body;

    // ✅ معالجة الصور المرفوعة
    if (req.files) {
      const files = Array.isArray(req.files) ? req.files : [req.files];

      files.forEach((file) => {
        // البحث عن socialMedia item بالـ name
        const socialIndex = settingsData.socialMedia?.findIndex(
          (sm) => sm.name === file.fieldname.replace("icon_", "")
        );

        if (socialIndex !== -1) {
          settingsData.socialMedia[
            socialIndex
          ].icon = `${keys.base_url}/social/${file.filename}`;
          settingsData.socialMedia[socialIndex].logoType = "upload";
        }
      });
    }

    // حذف الصور القديمة
    const oldSettings = await Settings.findOne({ isActive: true });
    if (oldSettings?.socialMedia) {
      oldSettings.socialMedia.forEach((social, index) => {
        if (social.logoType === "upload" && social.icon) {
          const newIconField = req.files?.[`icon_${social.name}`];
          if (!newIconField) {
            const oldPath = path.join(__dirname, "../public", social.icon);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
          }
        }
      });
    }

    const settings = await Settings.findOneAndUpdate(
      { isActive: true },
      settingsData,
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      message: "تم حفظ الإعدادات بنجاح",
      data: settings,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getSettings, saveSettings };
