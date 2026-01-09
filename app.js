const dotenv = require("dotenv");
dotenv.config();

const express = require("express");

const app = express();
const cors = require("cors");
const { connectDB } = require("./config/db.config");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const heroSectionRoute = require("./routes/homepage/sections/heroSection.route");
const aboutCompanyRoute = require("./routes/homepage/sections/aboutCompany.route");
const servicesRoute = require("./routes/homepage/sections/services.route");
const portfolioRoute = require("./routes/homepage/sections/portfolio.route");
const homePageRoute = require("./routes/homepage/homePage.route");
const { keys } = require("./keys");
const clientRoutes = require("./routes/homepage/sections/clients.route");
const settings = require("./routes/global/settings.route");
const themeSettings = require("./routes/global/themeSettings.route");
const blogsRoute = require("./routes/blog/blog.route");

app.use("/api/clients", clientRoutes);
app.use("/api/home-page", homePageRoute);
app.use("/api/portfolio", portfolioRoute);
app.use("/api/home-page-hero", heroSectionRoute);
app.use("/api/about-company", aboutCompanyRoute);
app.use("/api/services", servicesRoute);
app.use("/api/settings", settings);
app.use("/api/theme-settings", themeSettings);
app.use("/api/blog", blogsRoute);

app.use("/uploads", express.static("uploads"));

connectDB();

app.listen(keys.port, () => {
  console.log(`Server is running on http://localhost:${keys.port}`);
});
