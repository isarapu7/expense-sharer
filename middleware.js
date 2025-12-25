/**
 * Validation Middleware for Expenses
 */
const validateExpense = (req, res, next) => {
    const { totalAmount, splitType, shares } = req.body;

    if (!totalAmount || !splitType || !shares || !Array.isArray(shares)) {
        return res.status(400).json({ error: "Missing required fields or invalid shares format." });
    }

    if (splitType === 'EXACT') {
        const sum = shares.reduce((acc, s) => acc + (s.amount || 0), 0);
        // Using 0.01 threshold for floating point math
        if (Math.abs(sum - totalAmount) > 0.01) {
            return res.status(400).json({ error: `Exact amounts ($${sum}) do not sum to total ($${totalAmount})` });
        }
    } 

    if (splitType === 'PERCENT') {
        const totalPct = shares.reduce((acc, s) => acc + (s.percent || 0), 0);
        if (totalPct !== 100) {
            return res.status(400).json({ error: `Percentages must sum to 100. Current sum: ${totalPct}%` });
        }
    }

    next(); // Data is valid, proceed to the route handler
};

module.exports = { validateExpense };