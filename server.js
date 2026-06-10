const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ข้อมูลจำลองพอร์ตและกระเป๋าเงินของผู้เล่น (เซฟในแรมเครื่องก่อน)
let localUsers = {
    "testuser": { username: "testuser", cash: 50000, portfolio: [], history: [] }
};

// 🔑 1. ระบบดึงข้อมูลผู้เล่น
app.get('/api/user/:username', (req, res) => {
    const user = localUsers[req.params.username];
    if (user) {
        res.json(user);
    } else {
        // ถ้าไม่เจอไอดี ให้สร้างกระเป๋าเงินใหม่เริ่มต้นที่ 0 บาท
        localUsers[req.params.username] = { username: req.params.username, cash: 0, portfolio: [], history: [] };
        res.json(localUsers[req.params.username]);
    }
});

// 🔄 2. ระบบเซฟข้อมูลการเทรดล่าสุด
app.post('/api/trade/sync', (req, res) => {
    const { username, cash, portfolio, history } = req.body;
    if(localUsers[username]) {
        localUsers[username].cash = cash;
        localUsers[username].portfolio = portfolio;
        localUsers[username].history = history;
    }
    res.json({ success: true, message: "หลังบ้านอัปเดตยอดเงินแล้ว" });
});

// 👑 3. ระบบของมึง (เจ้ามือ) เอาไว้เติมเงินหรือหักตังค์เพื่อน
app.post('/api/admin/manage-cash', (req, res) => {
    const { adminPassword, targetUsername, amount, action } = req.body;
    
    // รหัสผ่านเข้าหลังบ้านเจ้ามือ (มึงเปลี่ยนตรงนี้ได้ตามใจชอบ)
    if (adminPassword !== "boss1234") return res.status(403).json({ error: 'รหัสเจ้ามือไม่ถูกต้องเว้ยมึง!' });

    if (!localUsers[targetUsername]) {
        localUsers[targetUsername] = { username: targetUsername, cash: 0, portfolio: [], history: [] };
    }

    if (action === 'DEPOSIT') {
        localUsers[targetUsername].cash += parseFloat(amount); // เติมตังค์ให้เพื่อน
    } else if (action === 'WITHDRAW') {
        if (localUsers[targetUsername].cash < amount) return res.status(400).json({ error: 'เงินเครดิตมันไม่พอให้หักนะ' });
        localUsers[targetUsername].cash -= parseFloat(amount); // หักตังค์เพื่อน
    }
    res.json({ message: `จัดการเงินสำเร็จ! ยอดปัจจุบันของ ${targetUsername} คือ ${localUsers[targetUsername].cash} บาท`, currentCash: localUsers[targetUsername].cash });
});

// ท่อนล่างสุดใหม่ของ server.js สำหรับเอาขึ้นระบบคลาวด์ฟรี
const SERVER_PORT = process.env.PORT || 5000;
app.listen(SERVER_PORT, () => console.log(`🚀 เซิร์ฟเวอร์โต๊ะเทรดออนไลน์รันสำเร็จบนพอร์ต ${SERVER_PORT}`));