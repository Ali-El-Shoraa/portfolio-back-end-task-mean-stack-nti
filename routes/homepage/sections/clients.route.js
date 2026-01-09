const { Router } = require("express");
const router = Router();

const {
  addClient,
  getClients,
  getClient,
  updateClient,
  deleteClient,
} = require("../../../controllers/homePage/sections/clients.controller");
const createUploadConfig = require("../../../config/multer")("clients");

// POST /api/clients
router.post("/", createUploadConfig.single("logo"), addClient);

// GET /api/clients
router.get("/", getClients);

// GET /api/clients/:id
router.get("/:id", getClient);

// PUT /api/clients/:id
router.put("/:id", createUploadConfig.single("logo"), updateClient);

// DELETE /api/clients/:id
router.delete("/:id", deleteClient);

module.exports = router;
