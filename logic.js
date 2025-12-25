/**
 * Debt Simplification Algorithm (Greedy Approach)
 * Reduces the number of transactions between users.
 */
function simplifyDebts(balances) {
    let debtors = [];
    let creditors = [];

    // Separate users into those who owe (-) and those who are owed (+)
    for (let user in balances) {
        let amount = balances[user];
        if (amount < -0.01) {
            debtors.push({ user, amount: Math.abs(amount) });
        } else if (amount > 0.01) {
            creditors.push({ user, amount: amount });
        }
    }

    const transactions = [];

    // Match the person who owes the most with the person who is owed the most
    while (debtors.length > 0 && creditors.length > 0) {
        let debtor = debtors[0];
        let creditor = creditors[0];
        let amountToSettle = Math.min(debtor.amount, creditor.amount);

        transactions.push({
            from: debtor.user,
            to: creditor.user,
            amount: Number(amountToSettle.toFixed(2))
        });

        debtor.amount -= amountToSettle;
        creditor.amount -= amountToSettle;

        // Remove from list if balance becomes zero
        if (debtor.amount < 0.01) debtors.shift();
        if (creditor.amount < 0.01) creditors.shift();
    }

    return transactions;
}

module.exports = { simplifyDebts };