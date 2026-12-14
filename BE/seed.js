require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDb, disconnectDb } = require('./dal/dbContext');
const User = require('./models/user.model');
const Product = require('./models/product.model');
const Cart = require('./models/cart.model');
const Order = require('./models/order.model');

const DEFAULT_SEED_USERS = [
    {
        _id: 'a00000000000000000000001',
        name: 'Admin',
        email: 'admin@shop.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '0900000001',
        address: '1 Lê Lợi, Quận 1, TP.HCM',
    },
    {
        _id: 'a00000000000000000000002',
        name: 'Nguyễn Văn An',
        email: 'an@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000002',
        address: '12 Nguyễn Trãi, Quận 5, TP.HCM',
    },
    {
        _id: 'a00000000000000000000003',
        name: 'Trần Thị Bình',
        email: 'binh@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000003',
        address: '45 Cầu Giấy, Hà Nội',
    },
    {
        _id: 'a00000000000000000000004',
        name: 'Lê Minh Cường',
        email: 'cuong@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000004',
        address: '78 Hải Châu, Đà Nẵng',
    },
    {
        _id: 'a00000000000000000000005',
        name: 'Phạm Thu Dung',
        email: 'dung@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000005',
        address: '23 Ninh Kiều, Cần Thơ',
    },
    {
        _id: 'a00000000000000000000006',
        name: 'Hoàng Quốc Em',
        email: 'em@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000006',
        address: '9 Hùng Vương, Huế',
    },
    {
        _id: 'a00000000000000000000007',
        name: 'Vũ Ngọc Giang',
        email: 'giang@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000007',
        address: '56 Láng Hạ, Hà Nội',
    },
    {
        _id: 'a00000000000000000000008',
        name: 'Đặng Khánh Hà',
        email: 'ha@shop.com',
        password: 'User@123',
        role: 'user',
        phone: '0900000008',
        address: '101 Lý Thường Kiệt, Quận 10, TP.HCM',
    },
];

const normalizeExtendedJson = (value) => {
    if (Array.isArray(value)) {
        return value.map(normalizeExtendedJson);
    }
    if (value && typeof value === 'object') {
        if (Object.keys(value).length === 1 && typeof value.$oid === 'string') {
            return new mongoose.Types.ObjectId(value.$oid);
        }
        if (Object.keys(value).length === 1 && typeof value.$date === 'string') {
            return new Date(value.$date);
        }
        const result = {};
        for (const [k, v] of Object.entries(value)) {
            result[k] = normalizeExtendedJson(v);
        }
        return result;
    }
    return value;
};

const loadJsonIfExists = (filePath) => {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return normalizeExtendedJson(JSON.parse(raw));
};

const seedUsers = async () => {
    const usersJsonPath = path.join(__dirname, '..', 'users.json');
    const sourceUsers = loadJsonIfExists(usersJsonPath) || DEFAULT_SEED_USERS;

    let createdCount = 0;
    let updatedCount = 0;

    for (const userData of sourceUsers) {
        const existing = await User.findOne({
            $or: [
                { email: userData.email.toLowerCase() },
                ...(userData._id ? [{ _id: userData._id }] : []),
            ],
        });

        if (!existing) {
            const doc = new User(userData);
            await doc.save();
            createdCount += 1;
        } else {
            existing.name = userData.name;
            existing.email = userData.email.toLowerCase();
            existing.role = userData.role;
            existing.phone = userData.phone || '';
            existing.address = userData.address || '';
            existing.password = userData.password;
            await existing.save();
            updatedCount += 1;
        }
    }

    console.log(`Đã seed Users: tạo mới ${createdCount}, cập nhật ${updatedCount}`);
    console.log('--------------------------------------------------');
    console.log('Tài khoản mẫu để đăng nhập:');
    console.log('  Admin : admin@shop.com / Admin@123');
    console.log('  User  : an@shop.com    / User@123');
    console.log('--------------------------------------------------');
};

const seedExtraCollection = async (Model, jsonFileName, label) => {
    const filePath = path.join(__dirname, '..', jsonFileName);
    const items = loadJsonIfExists(filePath);
    if (!items || !Array.isArray(items)) return;

    let inserted = 0;
    for (const item of items) {
        const exists = item._id ? await Model.exists({ _id: item._id }) : null;
        if (!exists) {
            await Model.create(item);
            inserted += 1;
        }
    }
    console.log(`Đã seed ${label}: thêm mới ${inserted}/${items.length}`);
};

const runSeed = async () => {
    const seedAll = process.argv.includes('--all');
    try {
        await connectDb();
        await seedUsers();

        if (seedAll) {
            await seedExtraCollection(Product, 'products.json', 'Products');
            await seedExtraCollection(Cart, 'carts.json', 'Carts');
            await seedExtraCollection(Order, 'orders.json', 'Orders');
        }
    } catch (error) {
        console.error('Lỗi khi chạy seed:', error);
        process.exitCode = 1;
    } finally {
        await disconnectDb();
    }
};

runSeed();
