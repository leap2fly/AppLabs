import prisma from "./prisma.js";
import { initScheduler } from "./scheduler.js";
import { generateAndSendReport } from "./report-service.js";
import { createMockOrders } from "./populate-mock-orders.js";

export default function categoryRoutes(app) {
  // ... existing routes ...

  // TEST DATA: Create mock orders
  app.post("/api/test/populate-orders", async (_req, res) => {
    try {
      await createMockOrders(res.locals.shopify.session.shop);
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get all categories for the current shop
  app.get("/api/categories", async (_req, res) => {
    try {
      const { shop } = res.locals.shopify.session;
      const categories = await prisma.category.findMany({
        where: { shop },
        include: { mappings: true },
      });
      res.status(200).json(categories);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create category for the current shop
  app.post("/api/categories", async (req, res) => {
    const { name, cartonWeight, includedInCarton, mappings } = req.body;
    const { shop } = res.locals.shopify.session;
    try {
      const category = await prisma.category.create({
        data: {
          shop,
          name,
          cartonWeight: parseFloat(cartonWeight),
          includedInCarton,
          mappings: {
            create: mappings.map((m) => ({
              type: m.type,
              value: m.value,
            })),
          },
        },
        include: { mappings: true },
      });
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update category for the current shop
  app.put("/api/categories/:id", async (req, res) => {
    const { id } = req.params;
    const { name, cartonWeight, includedInCarton, mappings } = req.body;
    const { shop } = res.locals.shopify.session;
    try {
      const existing = await prisma.category.findFirst({
        where: { id: parseInt(id), shop },
      });
      if (!existing) return res.status(403).json({ error: "Unauthorized" });

      await prisma.productMapping.deleteMany({
        where: { categoryId: parseInt(id) },
      });

      const category = await prisma.category.update({
        where: { id: parseInt(id) },
        data: {
          name,
          cartonWeight: parseFloat(cartonWeight),
          includedInCarton,
          mappings: {
            create: mappings.map((m) => ({
              type: m.type,
              value: m.value,
            })),
          },
        },
        include: { mappings: true },
      });
      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete category for the current shop
  app.delete("/api/categories/:id", async (req, res) => {
    const { id } = req.params;
    const { shop } = res.locals.shopify.session;
    try {
      const existing = await prisma.category.findFirst({
        where: { id: parseInt(id), shop },
      });
      if (!existing) return res.status(403).json({ error: "Unauthorized" });

      await prisma.category.delete({
        where: { id: parseInt(id) },
      });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get App Settings for the current shop
  app.get("/api/settings", async (_req, res) => {
    const { shop } = res.locals.shopify.session;
    try {
      let settings = await prisma.appSettings.findUnique({
        where: { shop },
      });
      if (!settings) {
        settings = await prisma.appSettings.create({
          data: { shop },
        });
      }
      res.status(200).json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Manual trigger for current shop
  app.post("/api/reports/trigger", async (_req, res) => {
    try {
      await generateAndSendReport(res.locals.shopify.session.shop);
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update App Settings for the current shop
  app.put("/api/settings", async (req, res) => {
    const { shop } = res.locals.shopify.session;
    try {
      const settings = await prisma.appSettings.upsert({
        where: { shop },
        update: req.body,
        create: { ...req.body, shop },
      });
      await initScheduler();
      res.status(200).json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
}
