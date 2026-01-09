const fs = require("fs");
const path = require("path");
const { keys } = require("../../../keys");
const Client = require("../../../models/Client.models");

// @desc    تعديل عميل مع صورة أو URL
// @route   PUT /api/clients/:id

const addClient = async (req, res) => {
  try {
    let logo = null;
    let logoType = null;

    // ✅ إذا تم رفع صورة
    if (req.file) {
      logo = `${keys.base_url}/clients/${req.file.filename}`;
      logoType = "upload";
    }
    // ✅ إذا تم إرسال URL
    else if (req.body.logo && !req.body.logo.startsWith("http")) {
      return res.status(400).json({
        success: false,
        message: "يجب أن يكون الـ URL صالح",
      });
    } else if (req.body.logo) {
      logo = req.body.logo;
      logoType = "url";
    }

    const clientData = {
      company: req.body.company,
      logo,
      logoType,
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
    };

    const existingClient = await Client.findOne({ company: req.body.company });
    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: "الشركة موجودة مسبقاً",
      });
    }

    const client = await Client.create(clientData);

    res.status(201).json({
      success: true,
      message: "تم إضافة العميل بنجاح",
      data: client,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    جلب جميع العملاء
// @route   GET /api/clients
// @access  Public
const getClients = async (req, res) => {
  try {
    const { isActive = true } = req.query;

    const clients = await Client.find({ isActive }).sort({ createdAt: -1 });

    const count = await Client.countDocuments({ isActive });

    res.status(200).json({
      success: true,
      count: count,
      data: clients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    جلب عميل واحد
// @route   GET /api/clients/:id
// @access  Public
const getClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "العميل غير موجود",
      });
    }

    res.status(200).json({
      success: true,
      data: client,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "معرف غير صحيح",
    });
  }
};

// @desc    تعديل عميل
// @route   PUT /api/clients/:id
// @access  Public
const updateClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: "العميل غير موجود",
      });
    }

    let logo = client.logo;
    let logoType = client.logoType;

    // ✅ تحديث الصورة أو URL
    if (req.file) {
      // حذف الصورة القديمة إذا كانت upload
      if (client.logoType === "upload" && client.logo) {
        const oldImagePath = path.join(__dirname, "..", client.logo);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      logo = `${keys.base_url}/uploads/clients/${req.file.filename}`;
      logoType = "upload";
    } else if (req.body.logo !== undefined) {
      // إذا تم إرسال URL جديد
      if (req.body.logo && !req.body.logo.startsWith("http")) {
        return res.status(400).json({
          success: false,
          message: "يجب أن يكون الـ URL صالح",
        });
      }
      logo = req.body.logo || null;
      logoType = req.body.logo ? "url" : null;
    }

    const updatedClient = await Client.findByIdAndUpdate(
      req.params.id,
      {
        company: req.body.company,
        logo,
        logoType,
        isActive:
          req.body.isActive !== undefined ? req.body.isActive : client.isActive,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "تم تعديل العميل بنجاح",
      data: updatedClient,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    حذف عميل
// @route   DELETE /api/clients/:id
// @access  Public
const deleteClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "العميل غير موجود",
      });
    }

    await Client.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "تم حذف العميل بنجاح",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addClient,
  getClients,
  getClient,
  updateClient,
  deleteClient,
};
