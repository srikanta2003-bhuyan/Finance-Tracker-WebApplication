// Personal Finance Tracker - JavaScript

// State Management
let expenses = [];
let budget = 0;
let categoryChart = null;
let monthlyChart = null;

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const budgetInput = document.getElementById('budgetInput');
const setBudgetBtn = document.getElementById('setBudgetBtn');
const budgetDisplay = document.getElementById('budgetDisplay');
const totalExpensesDisplay = document.getElementById('totalExpensesDisplay');
const remainingDisplay = document.getElementById('remainingDisplay');
const progressFill = document.getElementById('progressFill');
const expenseForm = document.getElementById('expenseForm');
const expenseName = document.getElementById('expenseName');
const expenseAmount = document.getElementById('expenseAmount');
const expenseCategory = document.getElementById('expenseCategory');
const expenseDate = document.getElementById('expenseDate');
const expensesList = document.getElementById('expensesList');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const monthFilter = document.getElementById('monthFilter');
const editModal = document.getElementById('editModal');
const closeModal = document.getElementById('closeModal');
const editForm = document.getElementById('editForm');
const editExpenseId = document.getElementById('editExpenseId');
const editName = document.getElementById('editName');
const editAmount = document.getElementById('editAmount');
const editCategory = document.getElementById('editCategory');
const editDate = document.getElementById('editDate');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    initializeTheme();
    initializeDate();
    populateMonthFilter();
    updateUI();
    setupEventListeners();
});

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateCharts();
}

// Date Initialization
function initializeDate() {
    const today = new Date().toISOString().split('T')[0];
    expenseDate.value = today;
    editDate.value = today;
}

// LocalStorage Functions
function saveToLocalStorage() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('budget', budget.toString());
}

function loadFromLocalStorage() {
    const savedExpenses = localStorage.getItem('expenses');
    const savedBudget = localStorage.getItem('budget');
    
    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }
    
    if (savedBudget) {
        budget = parseFloat(savedBudget);
        budgetInput.value = budget;
    }
}

// Event Listeners
function setupEventListeners() {
    themeToggle.addEventListener('click', toggleTheme);
    setBudgetBtn.addEventListener('click', setBudget);
    expenseForm.addEventListener('submit', addExpense);
    editForm.addEventListener('submit', updateExpense);
    closeModal.addEventListener('click', closeEditModal);
    searchInput.addEventListener('input', filterExpenses);
    categoryFilter.addEventListener('change', filterExpenses);
    monthFilter.addEventListener('change', filterExpenses);
    
    // Close modal on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeEditModal();
        }
    });
}

// Budget Management
function setBudget() {
    const value = parseFloat(budgetInput.value);
    if (isNaN(value) || value < 0) {
        alert('Please enter a valid budget amount');
        return;
    }
    budget = value;
    saveToLocalStorage();
    updateBudgetDisplay();
}

function updateBudgetDisplay() {
    budgetDisplay.textContent = formatCurrency(budget);
    
    const totalExpenses = calculateTotalExpenses();
    const remaining = budget - totalExpenses;
    
    totalExpensesDisplay.textContent = formatCurrency(totalExpenses);
    remainingDisplay.textContent = formatCurrency(remaining);
    
    // Update remaining color
    if (remaining < 0) {
        remainingDisplay.style.color = 'var(--danger-color)';
    } else if (remaining < budget * 0.2) {
        remainingDisplay.style.color = 'var(--warning-color)';
    } else {
        remainingDisplay.style.color = 'var(--success-color)';
    }
    
    // Update progress bar
    const percentage = budget > 0 ? Math.min((totalExpenses / budget) * 100, 100) : 0;
    progressFill.style.width = `${percentage}%`;
    
    // Update progress bar color
    if (percentage > 90) {
        progressFill.style.background = 'var(--danger-color)';
    } else if (percentage > 70) {
        progressFill.style.background = 'var(--warning-color)';
    } else {
        progressFill.style.background = 'linear-gradient(90deg, var(--primary-color), var(--success-color))';
    }
}

function calculateTotalExpenses() {
    const currentMonth = new Date().toISOString().slice(0, 7);
    return expenses
        .filter(expense => expense.date.startsWith(currentMonth))
        .reduce((total, expense) => total + expense.amount, 0);
}

// Expense CRUD Operations
function addExpense(e) {
    e.preventDefault();
    
    const expense = {
        id: Date.now(),
        name: expenseName.value.trim(),
        amount: parseFloat(expenseAmount.value),
        category: expenseCategory.value,
        date: expenseDate.value
    };
    
    expenses.push(expense);
    saveToLocalStorage();
    updateUI();
    
    // Reset form
    expenseForm.reset();
    initializeDate();
}

function editExpense(id) {
    const expense = expenses.find(exp => exp.id === id);
    if (!expense) return;
    
    editExpenseId.value = expense.id;
    editName.value = expense.name;
    editAmount.value = expense.amount;
    editCategory.value = expense.category;
    editDate.value = expense.date;
    
    editModal.classList.add('active');
}

function updateExpense(e) {
    e.preventDefault();
    
    const id = parseInt(editExpenseId.value);
    const index = expenses.findIndex(exp => exp.id === id);
    
    if (index !== -1) {
        expenses[index] = {
            id: id,
            name: editName.value.trim(),
            amount: parseFloat(editAmount.value),
            category: editCategory.value,
            date: editDate.value
        };
        
        saveToLocalStorage();
        updateUI();
        closeEditModal();
    }
}

function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        saveToLocalStorage();
        updateUI();
    }
}

function closeEditModal() {
    editModal.classList.remove('active');
}

// Filter Functions
function filterExpenses() {
    const searchTerm = searchInput.value.toLowerCase();
    const categoryValue = categoryFilter.value;
    const monthValue = monthFilter.value;
    
    const filtered = expenses.filter(expense => {
        const matchesSearch = expense.name.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryValue || expense.category === categoryValue;
        const matchesMonth = !monthValue || expense.date.startsWith(monthValue);
        
        return matchesSearch && matchesCategory && matchesMonth;
    });
    
    renderExpenses(filtered);
}

function populateMonthFilter() {
    const months = [...new Set(expenses.map(exp => exp.date.slice(0, 7)))];
    
    // Clear existing options except the first one
    while (monthFilter.options.length > 1) {
        monthFilter.remove(1);
    }
    
    // Add months in descending order
    months.sort().reverse().forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = formatMonth(month);
        monthFilter.appendChild(option);
    });
}

// UI Updates
function updateUI() {
    updateBudgetDisplay();
    renderExpenses(expenses);
    populateMonthFilter();
    updateCharts();
}

function renderExpenses(expensesToRender) {
    if (expensesToRender.length === 0) {
        expensesList.innerHTML = '<p class="no-expenses">No expenses found.</p>';
        return;
    }
    
    // Sort by date (newest first)
    const sorted = [...expensesToRender].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    expensesList.innerHTML = sorted.map(expense => `
        <div class="expense-item">
            <div class="expense-info">
                <div class="expense-name">${escapeHtml(expense.name)}</div>
                <div class="expense-meta">
                    <span class="category-badge category-${expense.category}">${expense.category}</span>
                    <span>${formatDate(expense.date)}</span>
                </div>
            </div>
            <div class="expense-actions">
                <span class="expense-amount">${formatCurrency(expense.amount)}</span>
                <button class="btn btn-secondary btn-sm" onclick="editExpense(${expense.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteExpense(${expense.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Charts
function updateCharts() {
    updateCategoryChart();
    updateMonthlyChart();
}

function updateCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    const categoryTotals = {};
    expenses.forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });
    
    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    
    const colors = {
        food: '#ef4444',
        transport: '#3b82f6',
        entertainment: '#f59e0b',
        utilities: '#6366f1',
        shopping: '#ec4899',
        health: '#10b981',
        other: '#6b7280'
    };
    
    const backgroundColors = labels.map(label => colors[label] || colors.other);
    
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                        padding: 15
                    }
                },
                title: {
                    display: true,
                    text: 'Spending by Category',
                    color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                }
            }
        }
    });
}

function updateMonthlyChart() {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    
    const monthlyTotals = {};
    expenses.forEach(expense => {
        const month = expense.date.slice(0, 7);
        monthlyTotals[month] = (monthlyTotals[month] || 0) + expense.amount;
    });
    
    const sortedMonths = Object.keys(monthlyTotals).sort();
    const labels = sortedMonths.map(month => formatMonth(month));
    const data = sortedMonths.map(month => monthlyTotals[month]);
    
    if (monthlyChart) {
        monthlyChart.destroy();
    }
    
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color');
    
    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monthly Spending',
                data: data,
                backgroundColor: primaryColor,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Monthly Spending Trend',
                    color: textColor,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: textColor
                    },
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    }
                },
                x: {
                    ticks: {
                        color: textColor
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatMonth(monthString) {
    const [year, month] = monthString.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
