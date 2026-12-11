const form = document.getElementById("transactionForm");

const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");
const filter = document.getElementById("filter");

const categoryChart = document.getElementById("categoryChart");
const themeButton = document.getElementById("themeButton");
const exportButton = document.getElementById("exportButton");

// Load saved data
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Save data
const saveData = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};

// Add transaction
form.addEventListener("submit", (event) => {

    event.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);
    const selectedCategory = category.value;
    const selectedDate = date.value;

    if (!desc || !selectedCategory || !selectedDate) {
        errorMessage.textContent = "Please fill all fields!";
        return;
    }

    if (!Number.isFinite(money) || money <= 0) {
        errorMessage.textContent =
            "Please enter a valid positive amount!";
        return;
    }

    const transaction = {
        id: Date.now(),
        description: desc,
        amount: money,
        type: type.value,
        category: selectedCategory,
        date: selectedDate
    };

    transactions.push(transaction);

    saveData();
    updateDisplay();

    form.reset();

    date.value = new Date().toISOString().split("T")[0];

    errorMessage.textContent = "";
});

// Update dashboard
function updateDisplay() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const currentBalance = income - expense;

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpense.textContent = "₹" + expense.toFixed(2);
    balance.textContent = "₹" + currentBalance.toFixed(2);

    showTransactions();
    showCategoryChart();
}

// Show transactions
function showTransactions() {

    transactionList.innerHTML = "";

    const filteredTransactions = transactions.filter(item =>
        filter.value === "all" || item.type === filter.value
    );

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML =
            '<p class="empty">No transactions found!</p>';

        return;
    }

    filteredTransactions.forEach(item => {

        const div = document.createElement("div");
        div.className = `transaction ${item.type}`;

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = item.description;

        const info = document.createElement("p");
        info.textContent = `${item.category} | ${item.date}`;

        const price = document.createElement("p");

        const sign = item.type === "income" ? "+" : "-";

        price.textContent =
            `${sign} ₹${item.amount.toFixed(2)}`;

        details.append(title, info, price);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        div.append(details, deleteButton);

        transactionList.appendChild(div);
    });
}

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveData();
    updateDisplay();
}

// Filter transactions
filter.addEventListener("change", showTransactions);

// Dark and light mode
themeButton.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeButton.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);
});

// Restore theme
if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark");
    themeButton.textContent = "☀️ Light Mode";
}

// Category-wise expense chart
function showCategoryChart() {

    categoryChart.innerHTML = "";

    const expenses = transactions.filter(
        item => item.type === "expense"
    );

    const categoryTotals = expenses.reduce((result, item) => {

        result[item.category] =
            (result[item.category] || 0) + item.amount;

        return result;

    }, {});

    const entries = Object.entries(categoryTotals);

    if (entries.length === 0) {
        categoryChart.textContent = "No expense data available.";
        return;
    }

    const maxAmount = Math.max(...entries.map(([, value]) => value));

    entries.forEach(([name, value]) => {

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const label = document.createElement("p");

        label.textContent = `${name}: ₹${value.toFixed(2)}`;

        const background = document.createElement("div");
        background.className = "bar-background";

        const fill = document.createElement("div");
        fill.className = "bar-fill";

        fill.style.width = `${(value / maxAmount) * 100}%`;

        background.appendChild(fill);
        bar.append(label, background);

        categoryChart.appendChild(bar);
    });
}

// Export transactions as CSV
exportButton.addEventListener("click", () => {

    if (transactions.length === 0) {
        alert("No transactions to export!");
        return;
    }

    const headers = [
        "Description", "Amount", "Type", "Category", "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const csv = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Initial display
updateDisplay();

