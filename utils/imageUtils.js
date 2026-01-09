// utils/imageUtils.js
const fs = require("fs");
const path = require("path");
const { keys } = require("../keys");

const UPLOAD_DIR = keys.upload_dir; // ✅ مسار الحفظ المحلي

class ImageUtils {
  // ✅ حذف صورة (يعمل مع relative أو full URL)
  static deleteImage(imagePath) {
    try {
      if (!imagePath) return false;

      // استخراج اسم الملف من أي مسار
      const filename = path.basename(imagePath);
      const fullPath = path.join(UPLOAD_DIR, filename);

      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        console.log(`🗑️ Deleted: ${filename}`);
        return true;
      }
      console.log(`ℹ️ File not found: ${filename}`);
      return false;
    } catch (error) {
      console.error("❌ Delete error:", error.message);
      return false;
    }
  }

  // ✅ حفظ RELATIVE PATH في DB (آمن للـ deploy)
  static saveImagePath(type, filename) {
    return `${keys.upload_dir}/${type}/${filename}`; // ✅ بدون base_url
  }

  // ✅ إنشاء Full URL للـ API Response
  static getImageUrl(type, filename) {
    return `${keys.base_url}/${keys.upload_dir}/${type}/${filename}`;
  }

  // ✅ تحويل relative path إلى full URL
  static toFullUrl(relativePath) {
    if (!relativePath) return "";
    return `${keys.base_url}/${keys.upload_dir}/${relativePath}`;
  }
}

module.exports = ImageUtils;
