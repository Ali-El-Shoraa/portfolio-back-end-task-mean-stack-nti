const Client = require("../../models/Client.models");
const AboutCompany = require("../../models/AboutCompany.models");
const Hero = require("../../models/Hero.models");
const Portfolio = require("../../models/Portfolio.models");
const Service = require("../../models/Service.models");

const getHomePageData = async (req, res) => {
  try {
    const results = await Promise.all([
      // Hero & About (findOne بسيط)
      Hero.findOne().select("title subtitle backgroundImage").lean(),
      AboutCompany.findOne().select("title description features image").lean(),

      // Services مع aggregate ($facet)
      Service.aggregate([
        {
          $facet: {
            data: [
              { $match: { isActive: true } },
              { $sort: { createdAt: -1 } },
              { $limit: 6 },
              { $project: { title: 1, description: 1, icon: 1, image: 1 } },
            ],
            count: [{ $match: { isActive: true } }, { $count: "total" }],
          },
        },
      ]),

      // Portfolio مع aggregate ($facet)
      Portfolio.aggregate([
        {
          $facet: {
            data: [
              { $match: { isActive: true } },
              { $sort: { createdAt: -1 } },
              { $limit: 6 },
              {
                $project: {
                  title: 1,
                  slug: 1,
                  shortDescription: 1,
                  image: 1,
                },
              },
            ],
            count: [
              { $match: { isActive: true } },
              { $limit: 6 },
              { $count: "total" },
            ],
          },
        },
      ]),

      Client.aggregate([
        {
          $facet: {
            data: [
              {
                $match: { isActive: true },
              },
              { $sort: { createdAt: -1 } },
              { $project: { company: 1, logo: 1 } },
            ],
            count: [{ $match: { isActive: true } }, { $count: "total" }],
          },
        },
      ]),
    ]);

    const [hero, about, servicesResult, portfolioResult, clients] = results;

    res.json({
      status: true,
      data: {
        hero: hero || null,
        services: {
          data: servicesResult?.[0]?.data || [],
          count: servicesResult?.[0]?.count?.[0]?.total || 0,
        },
        portfolio: {
          data: portfolioResult?.[0]?.data || [],
          count: portfolioResult?.[0]?.count?.[0]?.total || 0,
        },
        about: about || null,
        clients: {
          data: clients?.[0]?.data || [],
          count: clients?.[0]?.count?.[0]?.total || 0,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ status: false, error: "Server Error" });
  }
};

module.exports = { getHomePageData };
