const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const {connectDb, disconnectDb} = require('./dal/dbContext');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(morgan("dev"));

app.get('/api', async(req,resp,next) => {
    try {
        resp.status(200).json({message:`Welcome Express server`});
    } catch (error) {
        next(error);
    }
});

app.use('/api', require('./routes'));

// Tích hợp 2 middlewares kiểm soát các lỗi từ: model, controller, server
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 9999;

(async()=>{
    try {
        await connectDb();
        const server = app.listen(PORT, () => {
            console.log(`API chạy tại http://localhost:${PORT}/api`);
        });
        const shutdown  = async()=>{
            server.close();
            await disconnectDb();
            process.exit(0);
        };
        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);
    } catch (error) {
        console.error(`Không khởi động được server: `, error.message);
        process.exit(1);
    }
})()