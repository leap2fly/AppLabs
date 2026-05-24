import shopify from "./shopify.js";

/**
 * Script to create mock orders for testing.
 * Run this after importing the test_products.csv and ensuring you have some products.
 */
export async function createMockOrders(shop) {
  const sessions = await shopify.config.sessionStorage.findSessionsByShop(shop);
  const session = sessions.find(s => !s.isOnline) || sessions[0];
  const client = new shopify.api.clients.Graphql({ session });

  // 1. Get some product variant IDs
  const productsQuery = `
    {
      products(first: 5) {
        edges {
          node {
            title
            variants(first: 1) {
              edges {
                node {
                  id
                }
              }
            }
          }
        }
      }
    }
  `;

  const pResponse = await client.request(productsQuery);
  const variants = pResponse.data.products.edges.map(e => ({
    id: e.node.variants.edges[0].node.id,
    title: e.node.title
  }));

  if (variants.length === 0) {
    console.error("No products found. Please import test_products.csv first.");
    return;
  }

  // 2. Create a few orders
  const createOrderMutation = `
    mutation orderCreate($lineItems: [OrderLineItemInput!]!) {
      orderCreate(input: {
        lineItems: $lineItems,
        financialStatus: PAID
      }) {
        order {
          id
          name
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const orderSets = [
    [
      { variantId: variants[0].id, quantity: 12 }, // e.g. Tomatoes
      { variantId: variants[1].id, quantity: 5 }
    ],
    [
      { variantId: variants[2].id, quantity: 8 }
    ]
  ];

  for (const items of orderSets) {
    const response = await client.request(createOrderMutation, {
      variables: { lineItems: items }
    });
    if (response.data.orderCreate.userErrors.length > 0) {
      console.error("Order creation error:", response.data.orderCreate.userErrors);
    } else {
      console.log(`Created order: ${response.data.orderCreate.order.name}`);
    }
  }
}
