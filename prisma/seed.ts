import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ZESTORA database...");

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Users (4 roles)
  const admin = await prisma.user.upsert({
    where: { email: "admin@zestora.app" },
    update: {},
    create: {
      fullName: "Jordan Malik",
      email: "admin@zestora.app",
      phone: "+1 555-0100",
      passwordHash,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@zestora.app" },
    update: {},
    create: {
      fullName: "Ayesha Rahman",
      email: "customer@zestora.app",
      phone: "+1 555-0124",
      passwordHash,
      role: "CUSTOMER",
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "sam@zestora.app" },
    update: {},
    create: {
      fullName: "Samira Patel",
      email: "sam@zestora.app",
      phone: "+1 555-0155",
      passwordHash,
      role: "CUSTOMER",
    },
  });

  const partner1 = await prisma.user.upsert({
    where: { email: "burger@zestora.app" },
    update: {},
    create: {
      fullName: "Marcus Sterling",
      email: "burger@zestora.app",
      phone: "+1 555-0190",
      passwordHash,
      role: "RESTAURANT",
    },
  });

  const partner2 = await prisma.user.upsert({
    where: { email: "spice@zestora.app" },
    update: {},
    create: {
      fullName: "Tariq Hassan",
      email: "spice@zestora.app",
      phone: "+1 555-0191",
      passwordHash,
      role: "RESTAURANT",
    },
  });

  const rider1 = await prisma.user.upsert({
    where: { email: "rider@zestora.app" },
    update: {},
    create: {
      fullName: "Alex Vance",
      email: "rider@zestora.app",
      phone: "+1 555-0177",
      passwordHash,
      role: "RIDER",
    },
  });

  const rider2 = await prisma.user.upsert({
    where: { email: "rider2@zestora.app" },
    update: {},
    create: {
      fullName: "Maya Chen",
      email: "rider2@zestora.app",
      phone: "+1 555-0178",
      passwordHash,
      role: "RIDER",
    },
  });

  // 2. Categories
  const categoryData = [
    { name: "Burgers", slug: "burgers", imageUrl: "/images/cat-burgers.jpg", sortOrder: 1 },
    { name: "Pizza", slug: "pizza", imageUrl: "/images/cat-pizza.jpg", sortOrder: 2 },
    { name: "Sushi", slug: "sushi", imageUrl: "/images/cat-sushi.jpg", sortOrder: 3 },
    { name: "Biryani", slug: "biryani", imageUrl: "/images/cat-biryani.jpg", sortOrder: 4 },
    { name: "Tacos", slug: "tacos", imageUrl: "/images/cat-tacos.jpg", sortOrder: 5 },
    { name: "Chicken", slug: "chicken", imageUrl: "/images/cat-chicken.jpg", sortOrder: 6 },
    { name: "Bowls", slug: "bowls", imageUrl: "/images/cat-bowls.jpg", sortOrder: 7 },
    { name: "Pasta", slug: "pasta", imageUrl: "/images/cat-pasta.jpg", sortOrder: 8 },
    { name: "Desserts", slug: "desserts", imageUrl: "/images/cat-desserts.jpg", sortOrder: 9 },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, imageUrl: cat.imageUrl, sortOrder: cat.sortOrder },
      create: cat,
    });
    categories[cat.slug] = created.id;
  }

  // 3. Restaurants (8 approved + 1 pending for admin approval demo)
  const restaurantDefs = [
    {
      ownerId: partner1.id,
      name: "SmashLab Kitchen",
      slug: "smashlab-kitchen",
      description:
        "Crispy-edged double smash burgers, house pickles, toasted brioche, and truffle loaded fries made hot to order.",
      cuisine: "Burgers • American",
      address: "245 Neon Avenue, Downtown",
      phone: "+1 555-2201",
      imageUrl: "/images/cat-burgers.jpg",
      rating: 4.9,
      reviewCount: 342,
      deliveryTime: "18-25 min",
      deliveryFee: 1.99,
      minOrder: 10,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: true,
      promoTag: "20% OFF",
      items: [
        {
          category: "burgers",
          name: "Double Lime Smash Burger",
          description: "Two seared Angus patties, aged cheddar, lime-chili aioli, pickles on brioche.",
          price: 11.99,
          originalPrice: 14.49,
          imageUrl: "/images/cat-burgers.jpg",
          isPopular: true,
          prepTime: "12 min",
          calories: 740,
        },
        {
          category: "burgers",
          name: "Truffle Mushroom Melt",
          description: "Swiss cheese, caramelized onions, garlic truffle sauce, toasted potato bun.",
          price: 13.49,
          imageUrl: "/images/cat-burgers.jpg",
          isPopular: true,
          prepTime: "14 min",
          calories: 810,
        },
        {
          category: "chicken",
          name: "Nashville Crispy Tenders",
          description: "4 buttermilk hot chicken tenders served with cooling herb ranch & slaw.",
          price: 10.99,
          imageUrl: "/images/cat-chicken.jpg",
          isPopular: false,
          prepTime: "15 min",
          calories: 620,
        },
        {
          category: "desserts",
          name: "Warm Choco Lava Cookie",
          description: "Baked-to-order dark chocolate skillet cookie with berry drizzle.",
          price: 6.99,
          imageUrl: "/images/cat-desserts.jpg",
          isPopular: false,
          prepTime: "10 min",
          calories: 480,
        },
      ],
    },
    {
      ownerId: partner1.id,
      name: "FireCrust Pizzeria",
      slug: "firecrust-pizzeria",
      description:
        "72-hour fermented sourdough crusts blistered at 900°F with San Marzano tomatoes and creamy fior di latte.",
      cuisine: "Pizza • Italian",
      address: "88 Artisan Lane, Midtown",
      phone: "+1 555-2202",
      imageUrl: "/images/cat-pizza.jpg",
      rating: 4.8,
      reviewCount: 289,
      deliveryTime: "22-30 min",
      deliveryFee: 2.49,
      minOrder: 12,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: true,
      promoTag: "FREE DRINK",
      items: [
        {
          category: "pizza",
          name: "Hot Honey Pepperoni Pie",
          description: "Crispy cup-and-char pepperoni, basil, mozzarella, and spicy wildflower honey.",
          price: 16.99,
          originalPrice: 19.99,
          imageUrl: "/images/cat-pizza.jpg",
          isPopular: true,
          prepTime: "15 min",
          calories: 980,
        },
        {
          category: "pizza",
          name: "Classic Burrata Margherita",
          description: "Hand-crushed tomatoes, fresh burrata, olive oil, and torn sweet basil.",
          price: 14.99,
          imageUrl: "/images/cat-pizza.jpg",
          isPopular: false,
          prepTime: "14 min",
          calories: 820,
        },
        {
          category: "pasta",
          name: "Creamy Garlic Parm Fettuccine",
          description: "Silky parmesan cream sauce, roasted garlic, cracked black pepper, basil.",
          price: 13.99,
          imageUrl: "/images/cat-pasta.jpg",
          isPopular: true,
          prepTime: "14 min",
          calories: 710,
        },
        {
          category: "desserts",
          name: "Espresso Lava Cake",
          description: "Molten dark chocolate center infused with Italian espresso & raspberries.",
          price: 7.49,
          imageUrl: "/images/cat-desserts.jpg",
          isPopular: false,
          prepTime: "10 min",
          calories: 460,
        },
      ],
    },
    {
      ownerId: partner2.id,
      name: "Nori Wave Sushi",
      slug: "nori-wave-sushi",
      description:
        "Modern sashimi-grade sushi bar crafting vibrant nigiri platters, dragon rolls, and crisp poke bowls daily.",
      cuisine: "Sushi • Japanese",
      address: "19 Harbor Walk, Bayside",
      phone: "+1 555-2203",
      imageUrl: "/images/cat-sushi.jpg",
      rating: 4.9,
      reviewCount: 198,
      deliveryTime: "25-35 min",
      deliveryFee: 2.99,
      minOrder: 15,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: true,
      promoTag: "TOP RATED",
      items: [
        {
          category: "sushi",
          name: "Zestora Chef Platter (16pc)",
          description: "Salmon & tuna nigiri, spicy avocado maki, edamame, pickled ginger & wasabi.",
          price: 22.99,
          originalPrice: 26.99,
          imageUrl: "/images/cat-sushi.jpg",
          isPopular: true,
          prepTime: "18 min",
          calories: 640,
        },
        {
          category: "bowls",
          name: "Citrus Salmon Poke Bowl",
          description: "Warm sushi rice, fresh salmon, mango, avocado, cucumber, and lime ponzu.",
          price: 15.99,
          imageUrl: "/images/cat-bowls.jpg",
          isPopular: true,
          prepTime: "12 min",
          calories: 560,
        },
        {
          category: "sushi",
          name: "Crunch Tempura Dragon Roll",
          description: "Shrimp tempura topped with torched avocado, eel glaze, and sesame.",
          price: 14.49,
          imageUrl: "/images/cat-sushi.jpg",
          isPopular: false,
          prepTime: "15 min",
          calories: 510,
        },
      ],
    },
    {
      ownerId: partner2.id,
      name: "Saffron & Ember",
      slug: "saffron-and-ember",
      description:
        "Slow-cooked royal dum biryani layered with aged basmati rice, toasted spices, fresh mint, and house raita.",
      cuisine: "Biryani • South Asian",
      address: "312 Spice Market Rd, Central",
      phone: "+1 555-2204",
      imageUrl: "/images/cat-biryani.jpg",
      rating: 4.8,
      reviewCount: 416,
      deliveryTime: "25-35 min",
      deliveryFee: 1.49,
      minOrder: 10,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: true,
      promoTag: "BESTSELLER",
      items: [
        {
          category: "biryani",
          name: "Hyderabadi Chicken Dum Biryani",
          description: "Aromatic saffron basmati, tender spiced chicken, crispy onions & cucumber raita.",
          price: 13.49,
          originalPrice: 15.99,
          imageUrl: "/images/cat-biryani.jpg",
          isPopular: true,
          prepTime: "15 min",
          calories: 780,
        },
        {
          category: "biryani",
          name: "Smoky Charcoal Mutton Biryani",
          description: "Slow-braised lamb chunks sealed in fragrant herb rice with masala gravy.",
          price: 16.99,
          imageUrl: "/images/cat-biryani.jpg",
          isPopular: true,
          prepTime: "18 min",
          calories: 860,
        },
        {
          category: "chicken",
          name: "Peri-Peri Grill Strips",
          description: "Flame-charred citrus spiced chicken strips with lime mint dip.",
          price: 11.49,
          imageUrl: "/images/cat-chicken.jpg",
          isPopular: false,
          prepTime: "14 min",
          calories: 530,
        },
      ],
    },
    {
      ownerId: partner1.id,
      name: "Verde Street Tacos",
      slug: "verde-street-tacos",
      description:
        "Fresh heirloom corn tortillas piled high with charred carne asada, bright salsa verde, and squeezed key lime.",
      cuisine: "Tacos • Mexican",
      address: "54 Fiesta Plaza, West End",
      phone: "+1 555-2205",
      imageUrl: "/images/cat-tacos.jpg",
      rating: 4.7,
      reviewCount: 164,
      deliveryTime: "20-28 min",
      deliveryFee: 1.99,
      minOrder: 8,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: false,
      promoTag: "HOT DEAL",
      items: [
        {
          category: "tacos",
          name: "Carne Asada Street Trio",
          description: "Three grilled steak tacos, onion, cilantro, roasted red salsa & lime wedges.",
          price: 11.99,
          imageUrl: "/images/cat-tacos.jpg",
          isPopular: true,
          prepTime: "12 min",
          calories: 590,
        },
        {
          category: "bowls",
          name: "Zesty Lime Burrito Bowl",
          description: "Cilantro-lime rice, black beans, charred corn, avocado & grilled chicken.",
          price: 12.99,
          imageUrl: "/images/cat-bowls.jpg",
          isPopular: false,
          prepTime: "12 min",
          calories: 650,
        },
        {
          category: "tacos",
          name: "Crispy Baja Chicken Tacos",
          description: "Crunchy spiced tenders, lime crema, pickled cabbage, fresh herbs.",
          price: 10.99,
          imageUrl: "/images/cat-tacos.jpg",
          isPopular: false,
          prepTime: "13 min",
          calories: 560,
        },
      ],
    },
    {
      ownerId: partner2.id,
      name: "Golden Crisp Co.",
      slug: "golden-crisp-co",
      description:
        "Double-dipped buttermilk fried chicken, crinkle fries, garlic butter toast, and signature dipping sauces.",
      cuisine: "Chicken • Comfort",
      address: "718 Parkside Blvd, Northside",
      phone: "+1 555-2206",
      imageUrl: "/images/cat-chicken.jpg",
      rating: 4.6,
      reviewCount: 229,
      deliveryTime: "20-30 min",
      deliveryFee: 2.29,
      minOrder: 10,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: false,
      promoTag: null,
      items: [
        {
          category: "chicken",
          name: "Crispy Crunch Family Box",
          description: "8pc golden wings & tenders with 3 house dipping sauces and lime wedges.",
          price: 18.99,
          originalPrice: 22.49,
          imageUrl: "/images/cat-chicken.jpg",
          isPopular: true,
          prepTime: "16 min",
          calories: 1120,
        },
        {
          category: "burgers",
          name: "Spicy Crunch Chicken Burger",
          description: "Crispy thigh fillet, slaw, jalapeño pickles & zesty mayo on brioche.",
          price: 9.99,
          imageUrl: "/images/cat-burgers.jpg",
          isPopular: false,
          prepTime: "12 min",
          calories: 670,
        },
      ],
    },
    {
      ownerId: partner1.id,
      name: "Pasta Atelier",
      slug: "pasta-atelier",
      description:
        "Fresh extruded artisanal pasta tossed in silky butter emulsions, aged parmesan, and wild roasted herbs.",
      cuisine: "Pasta • Italian",
      address: "102 Gallery Row, Arts District",
      phone: "+1 555-2207",
      imageUrl: "/images/cat-pasta.jpg",
      rating: 4.7,
      reviewCount: 141,
      deliveryTime: "25-35 min",
      deliveryFee: 2.99,
      minOrder: 12,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: false,
      promoTag: "NEW",
      items: [
        {
          category: "pasta",
          name: "Truffle Alfredo Fettuccine",
          description: "Hand-cut ribbons in velvety parmesan-garlic sauce with cracked pepper.",
          price: 15.49,
          imageUrl: "/images/cat-pasta.jpg",
          isPopular: true,
          prepTime: "15 min",
          calories: 790,
        },
        {
          category: "desserts",
          name: "Triple Ganache Lava Cake",
          description: "Warm chocolate core, glossy ganache glaze, raspberries & mint.",
          price: 8.49,
          imageUrl: "/images/cat-desserts.jpg",
          isPopular: false,
          prepTime: "10 min",
          calories: 520,
        },
      ],
    },
    {
      ownerId: partner2.id,
      name: "Velvet Crumb Bakery",
      slug: "velvet-crumb-bakery",
      description:
        "Late-night dessert studio serving molten lava cakes, artisanal tarts, and chilled berry bowls.",
      cuisine: "Desserts • Bakery",
      address: "44 Sugar Street, Uptown",
      phone: "+1 555-2208",
      imageUrl: "/images/cat-desserts.jpg",
      rating: 4.9,
      reviewCount: 278,
      deliveryTime: "15-25 min",
      deliveryFee: 1.99,
      minOrder: 8,
      isOpen: true,
      approvalStatus: "APPROVED",
      isFeatured: true,
      promoTag: "SWEET 15%",
      items: [
        {
          category: "desserts",
          name: "Signature Raspberry Lava Cake",
          description: "Dark Belgian chocolate cake bursting with warm ganache & fresh berries.",
          price: 8.99,
          originalPrice: 10.49,
          imageUrl: "/images/cat-desserts.jpg",
          isPopular: true,
          prepTime: "10 min",
          calories: 490,
        },
        {
          category: "bowls",
          name: "Fresh Glow Fruit & Grain Bowl",
          description: "Chilled seasonal fruit, avocado honey drizzle, crisp seeds & greens.",
          price: 10.49,
          imageUrl: "/images/cat-bowls.jpg",
          isPopular: false,
          prepTime: "8 min",
          calories: 380,
        },
      ],
    },
    {
      ownerId: partner1.id,
      name: "Seoul Spark Grill",
      slug: "seoul-spark-grill",
      description: "Crispy Korean street bites and sweet-spicy glazed bowls — awaiting admin approval.",
      cuisine: "Bowls • Korean",
      address: "900 Market Street, Eastside",
      phone: "+1 555-2209",
      imageUrl: "/images/cat-bowls.jpg",
      rating: 4.5,
      reviewCount: 12,
      deliveryTime: "30-40 min",
      deliveryFee: 2.49,
      minOrder: 12,
      isOpen: false,
      approvalStatus: "PENDING",
      isFeatured: false,
      promoTag: null,
      items: [],
    },
  ];

  const createdRestaurants: Record<string, { id: string; items: { id: string; name: string; price: number; imageUrl: string }[] }> = {};

  for (const rDef of restaurantDefs) {
    const existing = await prisma.restaurant.findUnique({ where: { slug: rDef.slug } });
    let restaurantId: string;
    if (existing) {
      restaurantId = existing.id;
    } else {
      const created = await prisma.restaurant.create({
        data: {
          ownerId: rDef.ownerId,
          name: rDef.name,
          slug: rDef.slug,
          description: rDef.description,
          cuisine: rDef.cuisine,
          address: rDef.address,
          phone: rDef.phone,
          imageUrl: rDef.imageUrl,
          rating: rDef.rating,
          reviewCount: rDef.reviewCount,
          deliveryTime: rDef.deliveryTime,
          deliveryFee: rDef.deliveryFee,
          minOrder: rDef.minOrder,
          isOpen: rDef.isOpen,
          approvalStatus: rDef.approvalStatus,
          isFeatured: rDef.isFeatured,
          promoTag: rDef.promoTag,
        },
      });
      restaurantId = created.id;
    }

    const existingItems = await prisma.menuItem.findMany({ where: { restaurantId } });
    if (existingItems.length === 0 && rDef.items.length > 0) {
      const createdItems = [];
      for (const item of rDef.items) {
        const mi = await prisma.menuItem.create({
          data: {
            restaurantId,
            categoryId: categories[item.category],
            name: item.name,
            description: item.description,
            price: item.price,
            originalPrice: item.originalPrice ?? null,
            imageUrl: item.imageUrl,
            isAvailable: true,
            isPopular: item.isPopular,
            prepTime: item.prepTime,
            calories: item.calories,
          },
        });
        createdItems.push(mi);
      }
      createdRestaurants[rDef.slug] = { id: restaurantId, items: createdItems };
    } else {
      createdRestaurants[rDef.slug] = { id: restaurantId, items: existingItems };
    }
  }

  // 4. Customer Addresses
  const existingAddr = await prisma.address.count({ where: { customerId: customer.id } });
  let defaultAddressId: string;
  if (existingAddr === 0) {
    const addr1 = await prisma.address.create({
      data: {
        customerId: customer.id,
        label: "Home",
        fullAddress: "421 Greenline Residency, Apt 4B",
        city: "Metro City",
        instructions: "Ring buzzer #4B, leave at door if no answer.",
        isDefault: true,
      },
    });
    await prisma.address.create({
      data: {
        customerId: customer.id,
        label: "Campus Studio",
        fullAddress: "78 Innovation Hub, North Wing",
        city: "Metro City",
        instructions: "Meet at main reception desk.",
        isDefault: false,
      },
    });
    defaultAddressId = addr1.id;
  } else {
    const first = await prisma.address.findFirst({ where: { customerId: customer.id } });
    defaultAddressId = first!.id;
  }

  // 5. Coupons
  const coupons = [
    {
      code: "ZEST20",
      description: "20% off orders over $15 (up to $8)",
      discountType: "PERCENT",
      discountValue: 20,
      minOrder: 15,
      maxDiscount: 8,
      isActive: true,
    },
    {
      code: "WELCOME5",
      description: "$5 flat discount on your order over $12",
      discountType: "FLAT",
      discountValue: 5,
      minOrder: 12,
      maxDiscount: 5,
      isActive: true,
    },
    {
      code: "LIMEFREESHIP",
      description: "$3 off any order over $10",
      discountType: "FLAT",
      discountValue: 3,
      minOrder: 10,
      maxDiscount: 3,
      isActive: true,
    },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({ where: { code: c.code }, update: {}, create: c });
  }

  // 6. Platform Settings
  const settings = [
    { key: "default_delivery_fee", value: "2.99" },
    { key: "commission_rate", value: "15" },
    { key: "free_delivery_threshold", value: "35" },
    { key: "platform_name", value: "ZESTORA" },
    { key: "support_email", value: "support@zestora.app" },
  ];
  for (const s of settings) {
    await prisma.platformSetting.upsert({ where: { key: s.key }, update: {}, create: s });
  }

  // 7. Sample Orders across lifecycle
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const smash = createdRestaurants["smashlab-kitchen"];
    const pizza = createdRestaurants["firecrust-pizzeria"];
    const sushi = createdRestaurants["nori-wave-sushi"];
    const biryani = createdRestaurants["saffron-and-ember"];

    // Order 1: DELIVERED (with review)
    const ord1 = await prisma.order.create({
      data: {
        orderNumber: "ZST-10021",
        customerId: customer.id,
        restaurantId: smash.id,
        riderId: rider1.id,
        addressId: defaultAddressId,
        deliveryAddressSnapshot: "421 Greenline Residency, Apt 4B, Metro City",
        subtotal: 23.98,
        deliveryFee: 1.99,
        discount: 4.8,
        totalAmount: 21.17,
        couponCode: "ZEST20",
        paymentMethod: "CARD",
        paymentStatus: "PAID",
        orderStatus: "DELIVERED",
        items: {
          create: [
            {
              itemId: smash.items[0].id,
              itemNameSnapshot: smash.items[0].name,
              itemImageSnapshot: smash.items[0].imageUrl,
              quantity: 2,
              unitPrice: smash.items[0].price,
              totalPrice: smash.items[0].price * 2,
            },
          ],
        },
        payments: {
          create: {
            paymentMethod: "CARD",
            transactionReference: "TXN-ZST-98102",
            amount: 21.17,
            paymentStatus: "PAID",
            cardLast4: "4242",
          },
        },
        deliveryAssignment: {
          create: {
            riderId: rider1.id,
            pickedUpAt: new Date(Date.now() - 1000 * 60 * 50),
            deliveredAt: new Date(Date.now() - 1000 * 60 * 30),
            deliveryStatus: "DELIVERED",
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        customerId: customer.id,
        restaurantId: smash.id,
        orderId: ord1.id,
        rating: 5,
        comment: "Crispy edges were unreal and arrived piping hot in under 20 minutes!",
      },
    });

    // Order 2: OUT_FOR_DELIVERY (assigned to rider1)
    await prisma.order.create({
      data: {
        orderNumber: "ZST-10022",
        customerId: customer.id,
        restaurantId: pizza.id,
        riderId: rider1.id,
        addressId: defaultAddressId,
        deliveryAddressSnapshot: "421 Greenline Residency, Apt 4B, Metro City",
        subtotal: 30.98,
        deliveryFee: 2.49,
        discount: 0,
        totalAmount: 33.47,
        paymentMethod: "COD",
        paymentStatus: "PENDING",
        orderStatus: "OUT_FOR_DELIVERY",
        notes: "Extra chili flakes please!",
        items: {
          create: [
            {
              itemId: pizza.items[0].id,
              itemNameSnapshot: pizza.items[0].name,
              itemImageSnapshot: pizza.items[0].imageUrl,
              quantity: 1,
              unitPrice: pizza.items[0].price,
              totalPrice: pizza.items[0].price,
            },
            {
              itemId: pizza.items[2].id,
              itemNameSnapshot: pizza.items[2].name,
              itemImageSnapshot: pizza.items[2].imageUrl,
              quantity: 1,
              unitPrice: pizza.items[2].price,
              totalPrice: pizza.items[2].price,
            },
          ],
        },
        payments: {
          create: {
            paymentMethod: "COD",
            transactionReference: "COD-ZST-10022",
            amount: 33.47,
            paymentStatus: "PENDING",
          },
        },
        deliveryAssignment: {
          create: {
            riderId: rider1.id,
            pickedUpAt: new Date(Date.now() - 1000 * 60 * 10),
            deliveryStatus: "OUT_FOR_DELIVERY",
          },
        },
      },
    });

    // Order 3: READY_FOR_PICKUP (needs rider assignment in Admin!)
    await prisma.order.create({
      data: {
        orderNumber: "ZST-10023",
        customerId: customer2.id,
        restaurantId: sushi.id,
        deliveryAddressSnapshot: "90 Lakeside Towers, Suite 12, Metro City",
        subtotal: 38.98,
        deliveryFee: 0,
        discount: 0,
        totalAmount: 38.98,
        paymentMethod: "CARD",
        paymentStatus: "PAID",
        orderStatus: "READY_FOR_PICKUP",
        items: {
          create: [
            {
              itemId: sushi.items[0].id,
              itemNameSnapshot: sushi.items[0].name,
              itemImageSnapshot: sushi.items[0].imageUrl,
              quantity: 1,
              unitPrice: sushi.items[0].price,
              totalPrice: sushi.items[0].price,
            },
            {
              itemId: sushi.items[1].id,
              itemNameSnapshot: sushi.items[1].name,
              itemImageSnapshot: sushi.items[1].imageUrl,
              quantity: 1,
              unitPrice: sushi.items[1].price,
              totalPrice: sushi.items[1].price,
            },
          ],
        },
        payments: {
          create: {
            paymentMethod: "CARD",
            transactionReference: "TXN-ZST-98109",
            amount: 38.98,
            paymentStatus: "PAID",
            cardLast4: "8819",
          },
        },
      },
    });

    // Order 4: PENDING (for restaurant partner1 to accept!)
    await prisma.order.create({
      data: {
        orderNumber: "ZST-10024",
        customerId: customer2.id,
        restaurantId: smash.id,
        deliveryAddressSnapshot: "15 Beacon Court, Unit 3, Metro City",
        subtotal: 24.48,
        deliveryFee: 1.99,
        discount: 0,
        totalAmount: 26.47,
        paymentMethod: "COD",
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        items: {
          create: [
            {
              itemId: smash.items[1].id,
              itemNameSnapshot: smash.items[1].name,
              itemImageSnapshot: smash.items[1].imageUrl,
              quantity: 1,
              unitPrice: smash.items[1].price,
              totalPrice: smash.items[1].price,
            },
            {
              itemId: smash.items[2].id,
              itemNameSnapshot: smash.items[2].name,
              itemImageSnapshot: smash.items[2].imageUrl,
              quantity: 1,
              unitPrice: smash.items[2].price,
              totalPrice: smash.items[2].price,
            },
          ],
        },
        payments: {
          create: {
            paymentMethod: "COD",
            transactionReference: "COD-ZST-10024",
            amount: 26.47,
            paymentStatus: "PENDING",
          },
        },
      },
    });

    // Order 5: DELIVERED (rider2)
    await prisma.order.create({
      data: {
        orderNumber: "ZST-10025",
        customerId: customer.id,
        restaurantId: biryani.id,
        riderId: rider2.id,
        addressId: defaultAddressId,
        deliveryAddressSnapshot: "421 Greenline Residency, Apt 4B, Metro City",
        subtotal: 26.98,
        deliveryFee: 1.49,
        discount: 5,
        totalAmount: 23.47,
        couponCode: "WELCOME5",
        paymentMethod: "CARD",
        paymentStatus: "PAID",
        orderStatus: "DELIVERED",
        items: {
          create: [
            {
              itemId: biryani.items[0].id,
              itemNameSnapshot: biryani.items[0].name,
              itemImageSnapshot: biryani.items[0].imageUrl,
              quantity: 2,
              unitPrice: biryani.items[0].price,
              totalPrice: biryani.items[0].price * 2,
            },
          ],
        },
        payments: {
          create: {
            paymentMethod: "CARD",
            transactionReference: "TXN-ZST-98114",
            amount: 23.47,
            paymentStatus: "PAID",
            cardLast4: "4242",
          },
        },
        deliveryAssignment: {
          create: {
            riderId: rider2.id,
            pickedUpAt: new Date(Date.now() - 1000 * 60 * 180),
            deliveredAt: new Date(Date.now() - 1000 * 60 * 155),
            deliveryStatus: "DELIVERED",
          },
        },
      },
    });

    // Sample Complaint
    await prisma.complaint.create({
      data: {
        customerId: customer2.id,
        orderNumber: "ZST-10023",
        subject: "Requesting extra chopsticks & soy sauce",
        message: "Could you please include two extra packets of soy sauce and chopsticks before rider pickup?",
        status: "OPEN",
      },
    });
  }

  console.log("ZESTORA seed complete!");
  console.log("Admin:", admin.email, "| Customer:", customer.email, "| Partner:", partner1.email, "| Rider:", rider1.email);
  console.log("All demo accounts use password: password123");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
