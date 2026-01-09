const { Router } = require("express");
const {
  getHomePageData,
} = require("../../controllers/homePage/homePage.controller");

const router = Router();

router.get("/", getHomePageData);

module.exports = router;
