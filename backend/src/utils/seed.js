require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const slugify = require('./slugify');
const { generateSKU } = require('./generateOrderNumber');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
};

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Brand.deleteMany(),
      Product.deleteMany(),
      Coupon.deleteMany(),
    ]);

    const superAdmin = await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@glowcare.com',
      password: 'admin123',
      role: 'super_admin',
      isEmailVerified: true,
    });

    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@glowcare.com',
      password: 'admin123',
      role: 'admin',
      isEmailVerified: true,
    });

    const customer = await User.create({
      firstName: 'Priya',
      lastName: 'Sharma',
      email: 'customer@glowcare.com',
      password: 'customer123',
      phone: '9876543210',
      role: 'customer',
      addresses: [{
        label: 'Home',
        fullName: 'Priya Sharma',
        phone: '9876543210',
        street: '123 MG Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India',
        isDefault: true,
      }],
    });

    const categories = await Category.insertMany([
      { name: 'Cleansers', slug: 'cleansers', description: 'Face cleansers and washes', sortOrder: 1 },
      { name: 'Moisturizers', slug: 'moisturizers', description: 'Hydrating moisturizers', sortOrder: 2 },
      { name: 'Serums', slug: 'serums', description: 'Active ingredient serums', sortOrder: 3 },
      { name: 'Sunscreen', slug: 'sunscreen', description: 'UV protection products', sortOrder: 4 },
      { name: 'Masks', slug: 'masks', description: 'Face masks and treatments', sortOrder: 5 },
      { name: 'Toners', slug: 'toners', description: 'Skin toners and essences', sortOrder: 6 },
    ]);

    const brands = await Brand.insertMany([
      { name: 'Minimalist', slug: 'minimalist', description: 'Science-backed skincare', isFeatured: true },
      { name: 'The Ordinary', slug: 'the-ordinary', description: 'Clinical formulations', isFeatured: true },
      { name: 'CeraVe', slug: 'cerave', description: 'Dermatologist developed', isFeatured: true },
      { name: 'Dot & Key', slug: 'dot-key', description: 'Indian skincare brand', isFeatured: true },
      { name: 'Plum', slug: 'plum', description: 'Clean beauty brand', isFeatured: false },
      { name: 'Laneige', slug: 'laneige', description: 'Korean beauty essentials', isFeatured: true },
    ]);

    const products = [
      {
        name: 'Minimalist 10% Niacinamide Serum',
        slug: 'minimalist-10-niacinamide-serum',
        description: 'A lightweight serum with 10% Niacinamide and 1% Zinc to reduce blemishes and control oil.',
        shortDescription: 'Reduces blemishes and controls oil',
        price: 599,
        comparePrice: 699,
        sku: generateSKU('MN'),
        category: categories[2]._id,
        brand: brands[0]._id,
        stock: 150,
        ingredients: ['Niacinamide', 'Zinc PCA', 'Hyaluronic Acid'],
        skinType: ['oily', 'combination'],
        benefits: ['Reduces blemishes', 'Controls oil', 'Minimizes pores'],
        howToUse: 'Apply 2-3 drops on cleansed face. Use morning and night.',
        volume: '30ml',
        tags: ['niacinamide', 'serum', 'acne'],
        isFeatured: true,
        isBestSeller: true,
        createdBy: admin._id,
      },
      {
        name: 'CeraVe Hydrating Cleanser',
        slug: 'cerave-hydrating-cleanser',
        description: 'Gentle foaming cleanser with ceramides and hyaluronic acid for normal to dry skin.',
        shortDescription: 'Gentle hydrating cleanser',
        price: 849,
        comparePrice: 999,
        sku: generateSKU('CV'),
        category: categories[0]._id,
        brand: brands[2]._id,
        stock: 200,
        ingredients: ['Ceramides', 'Hyaluronic Acid', 'Glycerin'],
        skinType: ['dry', 'normal', 'sensitive'],
        benefits: ['Hydrates', 'Gentle cleansing', 'Maintains skin barrier'],
        howToUse: 'Massage onto wet skin and rinse thoroughly.',
        volume: '236ml',
        tags: ['cleanser', 'hydrating', 'ceramides'],
        isFeatured: true,
        isNewArrival: true,
        createdBy: admin._id,
      },
      {
        name: 'The Ordinary AHA 30% + BHA 2% Peeling Solution',
        slug: 'the-ordinary-aha-bha-peeling',
        description: 'Weekly exfoliating treatment with alpha and beta hydroxy acids.',
        shortDescription: 'Weekly exfoliating treatment',
        price: 1299,
        comparePrice: 1499,
        sku: generateSKU('TO'),
        category: categories[4]._id,
        brand: brands[1]._id,
        stock: 80,
        ingredients: ['Glycolic Acid', 'Salicylic Acid', 'Tasmanian Pepperberry'],
        skinType: ['oily', 'combination', 'normal'],
        benefits: ['Exfoliates', 'Brightens', 'Smooths texture'],
        howToUse: 'Apply for 10 minutes once weekly. Avoid eye area.',
        volume: '30ml',
        tags: ['exfoliant', 'aha', 'bha'],
        isBestSeller: true,
        createdBy: admin._id,
      },
      {
        name: 'Dot & Key Vitamin C + E Serum',
        slug: 'dot-key-vitamin-c-serum',
        description: 'Brightening serum with Vitamin C, E and Ferulic Acid for radiant skin.',
        shortDescription: 'Brightening vitamin C serum',
        price: 695,
        comparePrice: 795,
        sku: generateSKU('DK'),
        category: categories[2]._id,
        brand: brands[3]._id,
        stock: 120,
        ingredients: ['Vitamin C', 'Vitamin E', 'Ferulic Acid'],
        skinType: ['all'],
        benefits: ['Brightens', 'Anti-aging', 'Evens skin tone'],
        howToUse: 'Apply 3-4 drops on cleansed face before moisturizer.',
        volume: '20ml',
        tags: ['vitamin-c', 'brightening', 'serum'],
        isFeatured: true,
        createdBy: admin._id,
      },
      {
        name: 'Laneige Water Sleeping Mask',
        slug: 'laneige-water-sleeping-mask',
        description: 'Overnight hydrating mask that delivers intense moisture while you sleep.',
        shortDescription: 'Overnight hydrating mask',
        price: 1899,
        comparePrice: 2200,
        sku: generateSKU('LG'),
        category: categories[4]._id,
        brand: brands[5]._id,
        stock: 60,
        ingredients: ['Hydro Ionized Mineral Water', 'Evening Primrose Root Extract'],
        skinType: ['dry', 'normal', 'combination'],
        benefits: ['Deep hydration', 'Overnight repair', 'Soft skin'],
        howToUse: 'Apply as last step of nighttime routine. Leave overnight.',
        volume: '70ml',
        tags: ['mask', 'hydrating', 'overnight'],
        isNewArrival: true,
        createdBy: admin._id,
      },
      {
        name: 'Minimalist SPF 50 Sunscreen',
        slug: 'minimalist-spf-50-sunscreen',
        description: 'Broad spectrum SPF 50 PA++++ sunscreen with lightweight, non-greasy formula.',
        shortDescription: 'Lightweight SPF 50 sunscreen',
        price: 399,
        comparePrice: 449,
        sku: generateSKU('MN'),
        category: categories[3]._id,
        brand: brands[0]._id,
        stock: 250,
        ingredients: ['UV Filters', 'Niacinamide', 'Vitamin E'],
        skinType: ['all'],
        benefits: ['UV protection', 'Non-greasy', 'No white cast'],
        howToUse: 'Apply generously 15 minutes before sun exposure.',
        volume: '50ml',
        tags: ['sunscreen', 'spf50', 'daily'],
        isFeatured: true,
        isBestSeller: true,
        createdBy: admin._id,
      },
    ];

    await Product.insertMany(products);

    await Coupon.create({
      code: 'GLOW10',
      description: '10% off on all orders',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 500,
      maxDiscount: 200,
      usageLimit: 1000,
      perUserLimit: 3,
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: superAdmin._id,
    });

    await Coupon.create({
      code: 'WELCOME50',
      description: '₹50 off on first order',
      discountType: 'fixed',
      discountValue: 50,
      minOrderAmount: 299,
      usageLimit: 5000,
      perUserLimit: 1,
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: superAdmin._id,
    });

    console.log('Seed data created successfully!');
    console.log('Super Admin: superadmin@glowcare.com / admin123');
    console.log('Admin: admin@glowcare.com / admin123');
    console.log('Customer: customer@glowcare.com / customer123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
