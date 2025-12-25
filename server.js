const express = require('express');
const { simplifyDebts } = require('./logic');
const { validateExpense } = require('./middleware'); // Import the new middleware

const app = express();
app.use(express.json());

let groupData = {};

/**
 * POST /expense
 * We added 'validateExpense' as the second argument.
 */
app.post('/expense', validateExpense, (req, res) => {
    const { groupId, payerId, totalAmount, splitType, shares } = req.body;

    if (!groupData[groupId]) groupData[groupId] = {};
    const balances = groupData[groupId];

    let individualShares = {};

    // Calculate the split amounts
    if (splitType === 'EQUAL') {
        const perPerson = totalAmount / shares.length;
        shares.forEach(s => individualShares[s.userId] = perPerson);
    } 
    else if (splitType === 'EXACT') {
        shares.forEach(s => individualShares[s.userId] = s.amount);
    } 
    else if (splitType === 'PERCENT') {
        shares.forEach(s => individualShares[s.userId] = (s.percent / 100) * totalAmount);
    }

    // Update Net Balances
    balances[payerId] = (balances[payerId] || 0) + totalAmount;
    for (let userId in individualShares) {
        balances[userId] = (balances[userId] || 0) - individualShares[userId];
    }

    res.status(201).json({ 
        message: "Expense added successfully", 
        currentBalances: balances 
    });
});

app.get('/balances/:groupId', (req, res) => {
    const balances = groupData[req.params.groupId];
    if (!balances) return res.status(404).json({ error: "Group not found" });
    
    const settlements = simplifyDebts(balances);
    res.json({ netBalances: balances, simplifiedSettlements: settlements });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));