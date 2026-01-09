const keys = {
  url_db: process.env.MONGODB_URI,
  base_url: process.env.BASE_URL || "http://localhost:3000", // ✅ URL فقط
  upload_dir: "uploads", // ✅ مسار مجلد محلي
  port: process.env.PORT || 3000,
};

module.exports = { keys };

// const keys = {
//   url_db: process.env.MONGODB_URI,
//   base_url: `${process.env.BASE_URL}/uploads`,
//   upload_dire: `${process.env.BASE_URL}/uploads`,
//   port: process.env.PORT || 3000,
// };

// module.exports = { keys };
