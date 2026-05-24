import shopify from "./shopify.js";
import prisma from "./prisma.js";
import { getProvider } from "./messaging-providers.js";
import { formatInTimeZone } from "date-fns-tz";

export async function generateAndSendReport(shop) {
  console.log(`Generating report for ${shop}`);

  const settings = await prisma.appSettings.findUnique({
    where: { shop },
  });

  if (!settings) {
    console.error(`No settings found for shop ${shop}`);
    return;
  }

  // Get categories for THIS shop
  const categories = await prisma.category.findMany({
    where: { shop },
    include: { mappings: true },
  });

  const sessions = await shopify.config.sessionStorage.findSessionsByShop(shop);
  if (!sessions || sessions.length === 0) {
    console.error(`No session found for shop ${shop}`);
    return;
  }
  // Find an offline session if possible
  const session = sessions.find(s => !s.isOnline) || sessions[0];

  const client = new shopify.api.clients.Graphql({ session });

  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const startTime = yesterday.toISOString();

  const ordersQuery = `
    query getOrders($query: String!) {
      orders(first: 100, query: $query) {
        edges {
          node {
            id
            name
            lineItems(first: 50) {
              edges {
                node {
                  title
                  quantity
                  variant {
                    id
                    product {
                      id
                      tags
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await client.request(ordersQuery, {
        variables: {
          query: `created_at:>=${startTime}`,
        },
      });

      const orders = response.data.orders.edges;
      const categoryCounts = {};
      categories.forEach((cat) => {
        categoryCounts[cat.id] = {
          name: cat.name,
          totalWeight: 0,
          cartonWeight: cat.cartonWeight,
          included: cat.includedInCarton,
        };
      });

      orders.forEach((orderEdge) => {
        const order = orderEdge.node;
        order.lineItems.edges.forEach((itemEdge) => {
          const item = itemEdge.node;
          const variantId = item.variant?.id;
          const productId = item.variant?.product?.id;
          const tags = item.variant?.product?.tags || [];
          const title = item.title;

          categories.forEach((cat) => {
            let matched = false;
            cat.mappings.forEach((mapping) => {
              if (mapping.type === "PRODUCT" && mapping.value === productId) matched = true;
              if (mapping.type === "VARIANT" && mapping.value === variantId) matched = true;
              if (mapping.type === "TAG" && tags.includes(mapping.value)) matched = true;
              if (mapping.type === "KEYWORD" && mapping.value.length >= 3 && title.toLowerCase().includes(mapping.value.toLowerCase())) matched = true;
            });

            if (matched) {
              categoryCounts[cat.id].totalWeight += item.quantity;
            }
          });
        });
      });

      let message = `*Daily Order Report - ${formatInTimeZone(now, settings.timezone, "yyyy-MM-dd")}*\n\n`;
      message += `Total Orders: ${orders.length}\n\n`;
      message += `*Carton Calculations:*\n`;

      let hasCalculations = false;
      Object.values(categoryCounts).forEach((cat) => {
        if (!cat.included || cat.totalWeight === 0) return;
        hasCalculations = true;
        const cartons = Math.ceil(cat.totalWeight / (cat.cartonWeight || 1));
        message += `- ${cat.name}: ${cat.totalWeight} units => *${cartons} cartons*\n`;
      });

      if (!hasCalculations) message += "_No items matching carton categories found today._\n";

      const provider = getProvider(settings);
      if (settings.whatsappGroupId) {
        await provider.sendMessage(settings.whatsappGroupId, message);
      }

      await prisma.appSettings.update({
        where: { shop },
        data: { lastReportSentAt: now },
      });
  } catch (error) {
    console.error(`Error generating report for ${shop}:`, error.message);
  }
}
