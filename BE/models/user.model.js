const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$.{53}$/;

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Họ tên là bắt buộc'],
            trim: true,
            minlength: [2, 'Họ tên tối thiểu 2 ký tự'],
            maxlength: [100, 'Họ tên tối đa 100 ký tự'],
        },
        email: {
            type: String,
            required: [true, 'Email là bắt buộc'],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: [255, 'Email tối đa 255 ký tự'],
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Định dạng email không hợp lệ'],
        },
        password: {
            type: String,
            required: [true, 'Mật khẩu là bắt buộc'],
            minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        phone: {
            type: String,
            trim: true,
            default: '',
            validate: {
                validator: (v) => !v || /^(0|\+84)[0-9]{8,10}$/.test(v),
                message: 'Số điện thoại không hợp lệ',
            },
        },
        address: {
            type: String,
            trim: true,
            default: '',
            maxlength: [300, 'Địa chỉ tối đa 300 ký tự'],
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform(doc, ret) {
                delete ret.password;
                delete ret.__v;
                return ret;
            },
        },
        toObject: {
            transform(doc, ret) {
                delete ret.password;
                delete ret.__v;
                return ret;
            },
        },
    }
);

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    if (BCRYPT_HASH_REGEX.test(this.password)) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
