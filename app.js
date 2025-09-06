// Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.expenses = [];
        this.budgets = [];
        this.income = [];
        this.budgetPlans = {}; // Category-based budget allocations
        this.categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];
        this.settings = {
            currency: 'USD',
            theme: 'light'
        };
        this.currentEditingId = null;
        this.charts = {};
        
        // Default category colors and icons
        this.categoryColors = {
            'Food': '#ef4444',
            'Transport': '#3b82f6',
            'Shopping': '#8b5cf6',
            'Bills': '#f59e0b',
            'Entertainment': '#10b981',
            'Other': '#6b7280'
        };
        
        this.categoryIcons = {
            'Food': 'fas fa-utensils',
            'Transport': 'fas fa-car',
            'Shopping': 'fas fa-shopping-bag',
            'Bills': 'fas fa-file-invoice',
            'Entertainment': 'fas fa-film',
            'Other': 'fas fa-ellipsis-h'
        };
        
        // Predefined colors for new categories
        this.availableColors = [
            '#ef4444', '#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#6b7280',
            '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#8b5cf6',
            '#ef4444', '#22c55e', '#eab308', '#f43f5e', '#0ea5e9', '#a855f7'
        ];
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.setupEventListeners();
        this.initializeUI();
        this.updateDashboard();
        this.renderExpenses();
        
        // Initialize charts after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.initializeCharts();
        }, 100);
    }
    
    // Data Management
    loadData() {
        const savedData = localStorage.getItem('expenseTrackerData');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.expenses = data.expenses || [];
            this.budgets = data.budgets || [];
            this.income = data.income || [];
            this.budgetPlans = data.budgetPlans || {};
            this.categories = data.categories || this.categories;
            this.settings = { ...this.settings, ...data.settings };
            
            // Load saved category colors and icons, merge with defaults
            if (data.categoryColors) {
                this.categoryColors = { ...this.categoryColors, ...data.categoryColors };
            }
            if (data.categoryIcons) {
                this.categoryIcons = { ...this.categoryIcons, ...data.categoryIcons };
            }
        }
        this.applySettings();
    }
    
    async loadDemoData() {
        try {
            const response = await fetch('demo-data.json');
            const demoData = await response.json();
            
            this.expenses = demoData.expenses;
            this.budgets = demoData.budgets || [];
            this.categories = demoData.categories;
            this.settings = { ...this.settings, ...demoData.settings };
            
            this.saveData();
            this.applySettings();
            this.updateDashboard();
            this.renderExpenses();
            this.updateCharts();
            
            this.showNotification('Demo data loaded successfully!', 'success');
        } catch (error) {
            console.error('Failed to load demo data:', error);
            this.showNotification('Failed to load demo data', 'error');
        }
    }
    
    saveData() {
        const data = {
            expenses: this.expenses,
            budgets: this.budgets,
            income: this.income,
            budgetPlans: this.budgetPlans,
            categories: this.categories,
            settings: this.settings,
            categoryColors: this.categoryColors,
            categoryIcons: this.categoryIcons
        };
        localStorage.setItem('expenseTrackerData', JSON.stringify(data));
    }
    
    // Settings Management
    applySettings() {
        // Apply theme
        document.documentElement.setAttribute('data-theme', this.settings.theme);
        
        // Update theme toggle icon
        const themeToggle = document.getElementById('themeToggle');
        const icon = themeToggle.querySelector('i');
        icon.className = this.settings.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        
        // Update currency symbol
        this.updateCurrencySymbol();
        
        // Update date inputs
        this.updateDateInputs();
    }
    
    updateCurrencySymbol() {
        const currencySymbols = {
            'USD': '$',
            'EUR': '€',
            'GBP': '£',
            'NGN': '₦',
            'JPY': '¥'
        };
        
        const symbol = currencySymbols[this.settings.currency] || '$';
        document.querySelectorAll('.currency-symbol').forEach(el => {
            el.textContent = symbol;
        });
        
        // Update income currency symbol specifically
        const incomeCurrencySymbol = document.getElementById('incomeCurrencySymbol');
        if (incomeCurrencySymbol) {
            incomeCurrencySymbol.textContent = symbol;
        }
    }
    
    updateDateInputs() {
        const today = new Date().toISOString().split('T')[0];
        const expenseDateInput = document.getElementById('expenseDate');
        if (expenseDateInput) {
            expenseDateInput.value = today;
        }
        
        const incomeDateInput = document.getElementById('incomeDate');
        if (incomeDateInput) {
            incomeDateInput.value = today;
        }
        
        // Set report date range to current month
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
        
        const reportStartDateInput = document.getElementById('reportStartDate');
        const reportEndDateInput = document.getElementById('reportEndDate');
        
        if (reportStartDateInput) {
            reportStartDateInput.value = firstDay;
        }
        if (reportEndDateInput) {
            reportEndDateInput.value = lastDay;
        }
    }
    
    // Event Listeners
    setupEventListeners() {
        // Mobile menu toggle
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const sidebar = document.querySelector('.sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', () => this.toggleMobileMenu());
        }
        
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', () => this.closeMobileMenu());
        }
        
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionName = item.dataset.section;
                this.navigateToSection(sectionName);
                // Close mobile menu after navigation
                this.closeMobileMenu();
            });
        });
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        
        // Settings modal
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());
        document.getElementById('closeSettings').addEventListener('click', () => this.closeSettings());
        
        // Expense form
        document.getElementById('expenseForm').addEventListener('submit', (e) => this.handleAddExpense(e));
        document.getElementById('cancelBtn').addEventListener('click', () => this.navigateToSection('dashboard'));
        
        // Income form
        document.getElementById('incomeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addIncome();
        });
        document.getElementById('cancelIncomeBtn').addEventListener('click', () => this.navigateToSection('dashboard'));
        
        // Edit modal
        document.getElementById('closeEdit').addEventListener('click', () => this.closeEditModal());
        document.getElementById('editForm').addEventListener('submit', (e) => this.handleEditExpense(e));
        document.getElementById('deleteBtn').addEventListener('click', () => this.deleteExpense());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeEditModal());
        
        // Budget modal
        document.getElementById('setTodayBudgetBtn').addEventListener('click', () => this.openBudgetModal());
        document.getElementById('closeBudget').addEventListener('click', () => this.closeBudgetModal());
        document.getElementById('budgetForm').addEventListener('submit', (e) => this.handleSetBudget(e));
        document.getElementById('cancelBudgetBtn').addEventListener('click', () => this.closeBudgetModal());
        
        // Search and filters
        document.getElementById('expenseSearch').addEventListener('input', 
            this.debounce((e) => this.filterExpenses(), 300));
        document.getElementById('expenseSort').addEventListener('change', () => this.filterExpenses());
        document.getElementById('categoryFilter').addEventListener('change', () => this.filterExpenses());
        
        // Dashboard filter
        document.getElementById('dashboardFilter').addEventListener('change', () => this.updateDashboard());
        
        // Settings
        document.getElementById('currencySelect').addEventListener('change', (e) => this.updateCurrency(e.target.value));
        document.getElementById('themeSelect').addEventListener('change', (e) => this.updateTheme(e.target.value));
        document.getElementById('addCategoryBtn').addEventListener('click', () => this.addCategory());
        document.getElementById('resetDataBtn').addEventListener('click', () => this.resetAllData());
        
        // Reports
        document.getElementById('exportBtn').addEventListener('click', () => this.exportToCSV());
        document.getElementById('exportPdfBtn').addEventListener('click', () => this.exportToPDF());
        
        // Add event listeners for export options
        document.querySelectorAll('.export-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                this.handleExportFormat(format);
            });
        });
        document.getElementById('reportStartDate').addEventListener('change', () => this.updateReports());
        document.getElementById('reportEndDate').addEventListener('change', () => this.updateReports());
        
        // Demo data (for development/testing)
        if (this.expenses.length === 0 && window.location.search.includes('demo=true')) {
            this.loadDemoData();
        }
        
        // Report tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchReportTab(e.target.dataset.table));
        });
        
        // Modal backdrop clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Window resize handler for responsive charts
        window.addEventListener('resize', this.debounce(() => {
            this.handleWindowResize();
        }, 250));
    }
    
    // Mobile Menu Management
    toggleMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        
        if (sidebar && sidebarOverlay && mobileMenuToggle) {
            const isOpen = sidebar.classList.contains('open');
            
            if (isOpen) {
                this.closeMobileMenu();
            } else {
                this.openMobileMenu();
            }
        }
    }
    
    openMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        
        if (sidebar && sidebarOverlay && mobileMenuToggle) {
            sidebar.classList.add('open');
            sidebarOverlay.classList.add('active');
            mobileMenuToggle.classList.add('active');
            mobileMenuToggle.setAttribute('aria-expanded', 'true');
            sidebarOverlay.setAttribute('aria-hidden', 'false');
            
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
        }
    }
    
    closeMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        
        if (sidebar && sidebarOverlay && mobileMenuToggle) {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
            sidebarOverlay.setAttribute('aria-hidden', 'true');
            
            // Restore body scroll
            document.body.style.overflow = '';
        }
    }
    
    // Navigation
    navigateToSection(sectionName) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.section === sectionName) {
                item.classList.add('active');
            }
        });
        
        // Update active section
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'expenses': 'All Expenses',
            'add-expense': 'Add Expense',
            'add-income': 'Add Income',
            'income-list': 'Income History',
            'budget-planning': 'Budget Planning',
            'budget': 'Daily Budget',
            'reports': 'Reports & Analytics'
        };
        document.title = `${titles[sectionName]} - Expense Tracker`;
        
        // Update specific sections
        if (sectionName === 'dashboard') {
            this.updateDashboard();
        } else if (sectionName === 'expenses') {
            this.renderExpenses();
        } else if (sectionName === 'add-expense') {
            // Reset form and update date inputs
            document.getElementById('expenseForm').reset();
            this.updateDateInputs();
        } else if (sectionName === 'add-income') {
            // Reset form and update date inputs
            document.getElementById('incomeForm').reset();
            this.updateDateInputs();
        } else if (sectionName === 'income-list') {
            this.updateIncomeList();
        } else if (sectionName === 'budget-planning') {
            this.updateBudgetPlanning();
        } else if (sectionName === 'budget') {
            this.updateBudgetSection();
        } else if (sectionName === 'reports') {
            // Ensure reports section is properly initialized
            setTimeout(() => {
                this.updateReports();
            }, 100);
        }
    }
    
    // Theme Management
    toggleTheme() {
        this.settings.theme = this.settings.theme === 'light' ? 'dark' : 'light';
        this.applySettings();
        this.saveData();
    }
    
    updateTheme(theme) {
        this.settings.theme = theme;
        this.applySettings();
        this.saveData();
    }
    
    // Expense Management
    handleAddExpense(e) {
        e.preventDefault();
        
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const description = document.getElementById('expenseDescription').value;
        const date = document.getElementById('expenseDate').value;
        
        // Validation
        if (!this.validateExpenseForm(amount, category, date)) {
            return;
        }
        
        const expense = {
            id: this.generateId(),
            amount: amount,
            category: category,
            description: description || 'No description',
            date: date,
            createdAt: new Date().toISOString()
        };
        
        this.expenses.unshift(expense);
        this.saveData();
        this.updateDashboard();
        this.renderExpenses();
        this.updateCharts();
        
        // Reset form
        document.getElementById('expenseForm').reset();
        this.updateDateInputs();
        
        // Show success message
        this.showNotification('Expense added successfully!', 'success');
        
        // Navigate to dashboard
        this.navigateToSection('dashboard');
    }
    
    handleEditExpense(e) {
        e.preventDefault();
        
        const amount = parseFloat(document.getElementById('editAmount').value);
        const category = document.getElementById('editCategory').value;
        const description = document.getElementById('editDescription').value;
        const date = document.getElementById('editDate').value;
        
        // Validation
        if (!this.validateExpenseForm(amount, category, date)) {
            return;
        }
        
        const expenseIndex = this.expenses.findIndex(exp => exp.id === this.currentEditingId);
        if (expenseIndex !== -1) {
            this.expenses[expenseIndex] = {
                ...this.expenses[expenseIndex],
                amount: amount,
                category: category,
                description: description || 'No description',
                date: date,
                updatedAt: new Date().toISOString()
            };
            
            this.saveData();
            this.updateDashboard();
            this.renderExpenses();
            this.updateCharts();
            this.closeEditModal();
            
            this.showNotification('Expense updated successfully!', 'success');
        }
    }
    
    deleteExpense() {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(exp => exp.id !== this.currentEditingId);
            this.saveData();
            this.updateDashboard();
            this.renderExpenses();
            this.updateCharts();
            this.closeEditModal();
            
            this.showNotification('Expense deleted successfully!', 'success');
        }
    }
    
    validateExpenseForm(amount, category, date) {
        let isValid = true;
        
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => {
            el.classList.remove('show');
        });
        
        // Validate amount
        if (!amount || amount <= 0) {
            document.getElementById('amount-error').textContent = 'Please enter a valid amount greater than 0';
            document.getElementById('amount-error').classList.add('show');
            isValid = false;
        }
        
        // Validate category
        if (!category) {
            document.getElementById('category-error').textContent = 'Please select a category';
            document.getElementById('category-error').classList.add('show');
            isValid = false;
        }
        
        // Validate date
        if (!date) {
            document.getElementById('date-error').textContent = 'Please select a date';
            document.getElementById('date-error').classList.add('show');
            isValid = false;
        }
        
        return isValid;
    }
    
    // UI Updates
    initializeUI() {
        this.populateCategorySelects();
        this.populateSettings();
        this.updateCurrencySymbol();
        this.updateDateInputs();
        this.updateIncomeList();
        this.updateBudgetPlanning();
    }
    
    populateCategorySelects() {
        const selects = [
            'expenseCategory',
            'editCategory',
            'categoryFilter'
        ];
        
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (selectId === 'categoryFilter') {
                select.innerHTML = '<option value="">All Categories</option>';
            } else {
                select.innerHTML = '<option value="">Select a category</option>';
            }
            
            this.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                select.appendChild(option);
            });
        });
    }
    
    populateSettings() {
        document.getElementById('currencySelect').value = this.settings.currency;
        document.getElementById('themeSelect').value = this.settings.theme;
        this.renderCategoryList();
    }
    
    renderCategoryList() {
        const categoryList = document.getElementById('categoryList');
        categoryList.innerHTML = '';
        
        this.categories.forEach(category => {
            const item = document.createElement('div');
            item.className = 'category-item';
            const color = this.categoryColors[category] || '#6b7280';
            const icon = this.categoryIcons[category] || 'fas fa-tag';
            
            item.innerHTML = `
                <div class="category-info">
                    <div class="category-visual">
                        <div class="category-color" style="background-color: ${color}"></div>
                        <i class="${icon}" style="color: ${color}"></i>
                    </div>
                    <div class="category-details">
                        <span class="category-name">${category}</span>
                        <span class="category-count">${this.getCategoryExpenseCount(category)} expenses</span>
                    </div>
                </div>
                <div class="category-actions">
                    <button class="action-btn edit" onclick="expenseTracker.editCategory('${category}')" title="Edit category">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="expenseTracker.removeCategory('${category}')" title="Delete category">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            categoryList.appendChild(item);
        });
    }
    
    getCategoryExpenseCount(category) {
        return this.expenses.filter(expense => expense.category === category).length;
    }
    
    addCategory() {
        const input = document.getElementById('newCategory');
        const categoryName = input.value.trim();
        
        if (!categoryName) {
            this.showNotification('Please enter a category name!', 'error');
            return;
        }
        
        if (this.categories.includes(categoryName)) {
            this.showNotification('Category already exists!', 'error');
            return;
        }
        
        // Add category with auto-assigned color and icon
        this.categories.push(categoryName);
        this.assignCategoryColor(categoryName);
        this.assignCategoryIcon(categoryName);
        
        this.saveData();
        this.populateCategorySelects();
        this.renderCategoryList();
        input.value = '';
        this.showNotification('Category added successfully!', 'success');
    }
    
    assignCategoryColor(categoryName) {
        // Find first available color not in use
        const usedColors = Object.values(this.categoryColors);
        const availableColor = this.availableColors.find(color => !usedColors.includes(color));
        this.categoryColors[categoryName] = availableColor || this.availableColors[0];
    }
    
    assignCategoryIcon(categoryName) {
        // Default icon for new categories
        this.categoryIcons[categoryName] = 'fas fa-tag';
    }
    
    removeCategory(categoryName) {
        if (this.categories.length <= 1) {
            this.showNotification('You must have at least one category!', 'error');
            return;
        }
        
        const expenseCount = this.getCategoryExpenseCount(categoryName);
        const message = expenseCount > 0 
            ? `Are you sure you want to delete the "${categoryName}" category? This will affect ${expenseCount} expense(s) and they will be moved to "Other" category.`
            : `Are you sure you want to delete the "${categoryName}" category?`;
        
        if (confirm(message)) {
            // Move expenses to "Other" category if they exist
            if (expenseCount > 0) {
                this.expenses.forEach(expense => {
                    if (expense.category === categoryName) {
                        expense.category = 'Other';
                    }
                });
            }
            
            // Remove category and its properties
            this.categories = this.categories.filter(cat => cat !== categoryName);
            delete this.categoryColors[categoryName];
            delete this.categoryIcons[categoryName];
            
            this.saveData();
            this.populateCategorySelects();
            this.renderCategoryList();
            this.updateDashboard();
            this.renderExpenses();
            this.updateCharts();
            this.showNotification('Category deleted successfully!', 'success');
        }
    }
    
    editCategory(categoryName) {
        const newName = prompt(`Edit category name:`, categoryName);
        if (newName && newName.trim() && newName.trim() !== categoryName) {
            const trimmedName = newName.trim();
            
            if (this.categories.includes(trimmedName)) {
                this.showNotification('A category with this name already exists!', 'error');
                return;
            }
            
            // Update category name in expenses
            this.expenses.forEach(expense => {
                if (expense.category === categoryName) {
                    expense.category = trimmedName;
                }
            });
            
            // Update category in list
            const index = this.categories.indexOf(categoryName);
            this.categories[index] = trimmedName;
            
            // Move color and icon to new name
            this.categoryColors[trimmedName] = this.categoryColors[categoryName];
            this.categoryIcons[trimmedName] = this.categoryIcons[categoryName];
            delete this.categoryColors[categoryName];
            delete this.categoryIcons[categoryName];
            
            this.saveData();
            this.populateCategorySelects();
            this.renderCategoryList();
            this.updateDashboard();
            this.renderExpenses();
            this.updateCharts();
            this.showNotification('Category updated successfully!', 'success');
        }
    }
    
    updateCurrency(currency) {
        this.settings.currency = currency;
        this.updateCurrencySymbol();
        this.saveData();
        this.updateDashboard();
    }
    
    // Reset all data
    resetAllData() {
        const confirmMessage = `Are you sure you want to reset all data?\n\nThis will permanently delete:\n• All expenses (${this.expenses.length})\n• All income records (${this.income.length})\n• All budget plans (${Object.keys(this.budgetPlans).length})\n• All daily budgets (${this.budgets.length})\n• All custom categories\n• All settings\n\nThis action cannot be undone!`;
        
        if (confirm(confirmMessage)) {
            // Clear all data
            this.expenses = [];
            this.budgets = [];
            this.income = [];
            this.budgetPlans = {};
            this.categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];
            this.settings = {
                currency: 'USD',
                theme: 'light'
            };
            
            // Reset category colors and icons to defaults
            this.categoryColors = {
                'Food': '#ef4444',
                'Transport': '#3b82f6',
                'Shopping': '#8b5cf6',
                'Bills': '#f59e0b',
                'Entertainment': '#10b981',
                'Other': '#6b7280'
            };
            
            this.categoryIcons = {
                'Food': 'fas fa-utensils',
                'Transport': 'fas fa-car',
                'Shopping': 'fas fa-shopping-bag',
                'Bills': 'fas fa-file-invoice',
                'Entertainment': 'fas fa-film',
                'Other': 'fas fa-ellipsis-h'
            };
            
            // Clear localStorage
            localStorage.removeItem('expenseTrackerData');
            
            // Reset UI
            this.applySettings();
            this.populateCategorySelects();
            this.populateSettings();
            this.updateDashboard();
            this.renderExpenses();
            this.updateIncomeList();
            this.updateBudgetPlanning();
            this.updateCharts();
            
            // Close settings modal
            this.closeSettings();
            
            // Show success notification
            this.showNotification('All data has been reset successfully!', 'success');
        }
    }
    
    // Income Management
    addIncome() {
        const amount = parseFloat(document.getElementById('incomeAmount').value);
        const source = document.getElementById('incomeSource').value.trim();
        const date = document.getElementById('incomeDate').value;
        
        if (!amount || amount <= 0) {
            this.showNotification('Please enter a valid income amount!', 'error');
            return;
        }
        
        if (!source) {
            this.showNotification('Please enter an income source!', 'error');
            return;
        }
        
        if (!date) {
            this.showNotification('Please select a date!', 'error');
            return;
        }
        
        const income = {
            id: Date.now().toString(),
            amount: amount,
            source: source,
            date: date,
            createdAt: new Date().toISOString()
        };
        
        this.income.push(income);
        this.saveData();
        this.updateDashboard();
        this.updateIncomeList();
        
        // Reset form
        document.getElementById('incomeForm').reset();
        this.updateDateInputs();
        
        this.showNotification('Income added successfully!', 'success');
    }
    
    updateIncomeList() {
        const container = document.getElementById('incomeList');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.income.length === 0) {
            container.innerHTML = '<p class="no-data">No income recorded yet. Add your first income!</p>';
            return;
        }
        
        const sortedIncome = [...this.income].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        sortedIncome.forEach(income => {
            const item = document.createElement('div');
            item.className = 'income-item';
            item.innerHTML = `
                <div class="income-info">
                    <div class="income-amount">+${this.formatCurrency(income.amount)}</div>
                    <div class="income-details">
                        <div class="income-source">${income.source}</div>
                        <div class="income-date">${this.formatDate(income.date)}</div>
                    </div>
                </div>
                <div class="income-actions">
                    <button class="action-btn delete" onclick="expenseTracker.deleteIncome('${income.id}')" aria-label="Delete income">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(item);
        });
    }
    
    deleteIncome(id) {
        if (confirm('Are you sure you want to delete this income record?')) {
            this.income = this.income.filter(inc => inc.id !== id);
            this.saveData();
            this.updateDashboard();
            this.updateIncomeList();
            this.showNotification('Income deleted successfully!', 'success');
        }
    }
    
    getTotalIncome() {
        return this.income.reduce((sum, inc) => sum + inc.amount, 0);
    }
    
    getTotalExpenses() {
        return this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    }
    
    getRemainingBalance() {
        return this.getTotalIncome() - this.getTotalExpenses();
    }
    
    // Budget Planning
    setBudgetPlan(category, amount) {
        if (!amount || amount <= 0) {
            this.showNotification('Please enter a valid budget amount!', 'error');
            return;
        }
        
        this.budgetPlans[category] = amount;
        this.saveData();
        this.updateDashboard();
        this.updateBudgetPlanning();
        this.showNotification(`Budget set for ${category}: ${this.formatCurrency(amount)}`, 'success');
    }
    
    updateBudgetPlanning() {
        const container = document.getElementById('budgetPlanningList');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.categories.forEach(category => {
            const plannedAmount = this.budgetPlans[category] || 0;
            const spentAmount = this.getCategoryExpenseTotal(category);
            const remainingAmount = plannedAmount - spentAmount;
            const percentage = plannedAmount > 0 ? (spentAmount / plannedAmount) * 100 : 0;
            
            const item = document.createElement('div');
            item.className = 'budget-plan-item';
            const color = this.categoryColors[category] || '#6b7280';
            const icon = this.categoryIcons[category] || 'fas fa-tag';
            
            item.innerHTML = `
                <div class="budget-plan-info">
                    <div class="budget-plan-visual">
                        <div class="budget-plan-color" style="background-color: ${color}"></div>
                        <i class="${icon}" style="color: ${color}"></i>
                    </div>
                    <div class="budget-plan-details">
                        <div class="budget-plan-category">${category}</div>
                        <div class="budget-plan-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%; background-color: ${color}"></div>
                            </div>
                            <span class="progress-text">${percentage.toFixed(1)}%</span>
                        </div>
                    </div>
                </div>
                <div class="budget-plan-amounts">
                    <div class="budget-amount">
                        <span class="amount-label">Planned:</span>
                        <span class="amount-value">${this.formatCurrency(plannedAmount)}</span>
                    </div>
                    <div class="budget-amount">
                        <span class="amount-label">Spent:</span>
                        <span class="amount-value">${this.formatCurrency(spentAmount)}</span>
                    </div>
                    <div class="budget-amount ${remainingAmount < 0 ? 'over-budget' : ''}">
                        <span class="amount-label">Remaining:</span>
                        <span class="amount-value">${this.formatCurrency(remainingAmount)}</span>
                    </div>
                </div>
                <div class="budget-plan-actions">
                    <button class="action-btn edit" onclick="expenseTracker.editBudgetPlan('${category}')" title="Edit budget">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="expenseTracker.removeBudgetPlan('${category}')" title="Remove budget">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(item);
        });
    }
    
    editBudgetPlan(category) {
        const currentAmount = this.budgetPlans[category] || 0;
        const newAmount = prompt(`Edit budget for ${category}:`, currentAmount);
        
        if (newAmount !== null) {
            const amount = parseFloat(newAmount);
            if (!isNaN(amount) && amount >= 0) {
                this.budgetPlans[category] = amount;
                this.saveData();
                this.updateDashboard();
                this.updateBudgetPlanning();
                this.showNotification(`Budget updated for ${category}`, 'success');
            } else {
                this.showNotification('Please enter a valid amount!', 'error');
            }
        }
    }
    
    removeBudgetPlan(category) {
        if (confirm(`Remove budget plan for ${category}?`)) {
            delete this.budgetPlans[category];
            this.saveData();
            this.updateDashboard();
            this.updateBudgetPlanning();
            this.showNotification(`Budget plan removed for ${category}`, 'success');
        }
    }
    
    getCategoryExpenseTotal(category) {
        return this.expenses
            .filter(expense => expense.category === category)
            .reduce((sum, expense) => sum + expense.amount, 0);
    }
    
    getTotalBudgetPlanned() {
        return Object.values(this.budgetPlans).reduce((sum, amount) => sum + amount, 0);
    }
    
    getDailySpendingLimit() {
        const remainingBalance = this.getRemainingBalance();
        const today = new Date();
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        const daysRemaining = endOfMonth.getDate() - today.getDate() + 1;
        
        return daysRemaining > 0 ? remainingBalance / daysRemaining : 0;
    }
    
    // Dashboard Updates
    updateDashboard() {
        const filter = document.getElementById('dashboardFilter').value;
        const filteredExpenses = this.getFilteredExpenses(filter);
        
        this.updateSummaryCards(filteredExpenses);
        this.updateRecentExpenses();
        this.updateCharts();
    }
    
    getFilteredExpenses(filter) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        switch (filter) {
            case 'week':
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - today.getDay());
                return this.expenses.filter(exp => new Date(exp.date) >= weekStart);
                
            case 'year':
                const yearStart = new Date(now.getFullYear(), 0, 1);
                return this.expenses.filter(exp => new Date(exp.date) >= yearStart);
                
            case 'month':
            default:
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                return this.expenses.filter(exp => new Date(exp.date) >= monthStart);
        }
    }
    
    updateSummaryCards(expenses) {
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const todayExpenses = this.expenses.filter(exp => 
            new Date(exp.date).toDateString() === new Date().toDateString()
        ).reduce((sum, exp) => sum + exp.amount, 0);
        
        // Calculate financial planning data
        const totalIncome = this.getTotalIncome();
        const remainingBalance = this.getRemainingBalance();
        const dailyLimit = this.getDailySpendingLimit();
        
        // Calculate category totals for potential future use
        const categoryTotals = {};
        expenses.forEach(exp => {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        });
        
        // Update DOM with enhanced financial planning info
        document.getElementById('totalBalance').textContent = this.formatCurrency(remainingBalance);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('todaySpending').textContent = this.formatCurrency(todayExpenses);
        
        // Update additional financial planning elements if they exist
        const totalIncomeEl = document.getElementById('totalIncome');
        if (totalIncomeEl) {
            totalIncomeEl.textContent = this.formatCurrency(totalIncome);
        }
        
        const dailyLimitEl = document.getElementById('dailyLimit');
        if (dailyLimitEl) {
            dailyLimitEl.textContent = this.formatCurrency(dailyLimit);
        }
        
        const budgetPlannedEl = document.getElementById('budgetPlanned');
        if (budgetPlannedEl) {
            budgetPlannedEl.textContent = this.formatCurrency(this.getTotalBudgetPlanned());
        }
    }
    
    updateRecentExpenses() {
        const recentExpenses = this.expenses
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);
        
        const container = document.getElementById('recentExpensesList');
        container.innerHTML = '';
        
        if (recentExpenses.length === 0) {
            container.innerHTML = '<p class="no-data">No expenses yet. Add your first expense!</p>';
            return;
        }
        
        recentExpenses.forEach(expense => {
            const item = this.createExpenseItem(expense);
            container.appendChild(item);
        });
    }
    
    // Expense Rendering
    renderExpenses() {
        const container = document.getElementById('allExpensesList');
        container.innerHTML = '';
        
        if (this.expenses.length === 0) {
            container.innerHTML = '<p class="no-data">No expenses found. Add your first expense!</p>';
            return;
        }
        
        const filteredExpenses = this.getFilteredAndSortedExpenses();
        
        filteredExpenses.forEach(expense => {
            const item = this.createExpenseItem(expense);
            container.appendChild(item);
        });
    }
    
    getFilteredAndSortedExpenses() {
        let filtered = [...this.expenses];
        
        // Search filter
        const searchTerm = document.getElementById('expenseSearch').value.toLowerCase();
        if (searchTerm) {
            filtered = filtered.filter(exp => 
                exp.description.toLowerCase().includes(searchTerm) ||
                exp.category.toLowerCase().includes(searchTerm)
            );
        }
        
        // Category filter
        const categoryFilter = document.getElementById('categoryFilter').value;
        if (categoryFilter) {
            filtered = filtered.filter(exp => exp.category === categoryFilter);
        }
        
        // Sort
        const sortBy = document.getElementById('expenseSort').value;
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date-desc':
                    return new Date(b.date) - new Date(a.date);
                case 'date-asc':
                    return new Date(a.date) - new Date(b.date);
                case 'amount-desc':
                    return b.amount - a.amount;
                case 'amount-asc':
                    return a.amount - b.amount;
                case 'category':
                    return a.category.localeCompare(b.category);
                default:
                    return new Date(b.date) - new Date(a.date);
            }
        });
        
        return filtered;
    }
    
    createExpenseItem(expense) {
        const item = document.createElement('div');
        item.className = 'expense-item';
        const categoryColor = this.categoryColors[expense.category] || '#6b7280';
        const categoryIcon = this.categoryIcons[expense.category] || 'fas fa-tag';
        item.style.setProperty('--category-color', categoryColor);
        
        item.innerHTML = `
            <div class="expense-info">
                <div class="expense-amount">${this.formatCurrency(expense.amount)}</div>
                <div class="expense-details">
                    <div class="expense-category-wrapper">
                        <i class="${categoryIcon}" style="color: ${categoryColor}"></i>
                        <span class="expense-category" style="background-color: ${categoryColor}">${expense.category}</span>
                    </div>
                    <div class="expense-description">${expense.description || 'No description'}</div>
                    <div class="expense-date">${this.formatDate(expense.date)}</div>
                </div>
            </div>
            <div class="expense-actions">
                <button class="action-btn edit" onclick="expenseTracker.openEditModal('${expense.id}')" aria-label="Edit expense">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="expenseTracker.deleteExpenseDirect('${expense.id}')" aria-label="Delete expense">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return item;
    }
    
    deleteExpenseDirect(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(exp => exp.id !== id);
            this.saveData();
            this.updateDashboard();
            this.renderExpenses();
            this.updateCharts();
            this.showNotification('Expense deleted successfully!', 'success');
        }
    }
    
    // Modal Management
    openEditModal(id) {
        const expense = this.expenses.find(exp => exp.id === id);
        if (!expense) return;
        
        this.currentEditingId = id;
        
        // Populate form
        document.getElementById('editAmount').value = expense.amount;
        document.getElementById('editCategory').value = expense.category;
        document.getElementById('editDescription').value = expense.description;
        document.getElementById('editDate').value = expense.date;
        
        // Show modal
        document.getElementById('editModal').classList.add('active');
    }
    
    closeEditModal() {
        document.getElementById('editModal').classList.remove('active');
        this.currentEditingId = null;
    }
    
    openSettings() {
        document.getElementById('settingsModal').classList.add('active');
    }
    
    closeSettings() {
        document.getElementById('settingsModal').classList.remove('active');
    }
    
    // Budget Management
    openBudgetModal() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('budgetDate').value = today;
        document.getElementById('budgetAmount').value = '';
        document.getElementById('budgetNotes').value = '';
        
        // Clear any previous errors
        document.getElementById('budget-amount-error').classList.remove('show');
        
        document.getElementById('budgetModal').classList.add('active');
    }
    
    closeBudgetModal() {
        document.getElementById('budgetModal').classList.remove('active');
    }
    
    handleSetBudget(e) {
        e.preventDefault();
        
        const date = document.getElementById('budgetDate').value;
        const amount = parseFloat(document.getElementById('budgetAmount').value);
        const notes = document.getElementById('budgetNotes').value;
        
        // Validation
        if (!amount || amount <= 0) {
            document.getElementById('budget-amount-error').textContent = 'Please enter a valid budget amount greater than 0';
            document.getElementById('budget-amount-error').classList.add('show');
            return;
        }
        
        // Check if budget already exists for this date
        const existingBudgetIndex = this.budgets.findIndex(budget => budget.date === date);
        
        const budget = {
            id: this.generateId(),
            date: date,
            amount: amount,
            notes: notes || '',
            createdAt: new Date().toISOString()
        };
        
        if (existingBudgetIndex !== -1) {
            // Update existing budget
            this.budgets[existingBudgetIndex] = {
                ...this.budgets[existingBudgetIndex],
                amount: amount,
                notes: notes || '',
                updatedAt: new Date().toISOString()
            };
        } else {
            // Add new budget
            this.budgets.push(budget);
        }
        
        this.saveData();
        this.updateBudgetSection();
        this.updateDashboard();
        this.closeBudgetModal();
        
        this.showNotification('Budget set successfully!', 'success');
    }
    
    updateBudgetSection() {
        this.updateBudgetOverview();
        this.updateBudgetCalendar();
        this.updateBudgetHistory();
    }
    
    updateBudgetOverview() {
        const today = new Date().toISOString().split('T')[0];
        const todayBudget = this.budgets.find(budget => budget.date === today);
        const todayExpenses = this.expenses.filter(expense => expense.date === today);
        const todaySpent = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        // Update budget amount
        const budgetAmount = todayBudget ? todayBudget.amount : 0;
        document.getElementById('todayBudgetAmount').textContent = this.formatCurrency(budgetAmount);
        document.getElementById('todayBudgetStatus').textContent = todayBudget ? 'Set' : 'Not set';
        
        // Update spent amount
        document.getElementById('todaySpentAmount').textContent = this.formatCurrency(todaySpent);
        document.getElementById('todaySpentStatus').textContent = todayExpenses.length > 0 ? `${todayExpenses.length} expenses` : 'No expenses';
        
        // Update remaining amount
        const remaining = budgetAmount - todaySpent;
        document.getElementById('todayRemainingAmount').textContent = this.formatCurrency(Math.abs(remaining));
        
        if (remaining > 0) {
            document.getElementById('todayRemainingStatus').textContent = 'Under budget';
            document.getElementById('todayRemainingStatus').style.color = 'var(--success-color)';
        } else if (remaining < 0) {
            document.getElementById('todayRemainingStatus').textContent = 'Over budget';
            document.getElementById('todayRemainingStatus').style.color = 'var(--danger-color)';
        } else {
            document.getElementById('todayRemainingStatus').textContent = 'On budget';
            document.getElementById('todayRemainingStatus').style.color = 'var(--text-muted)';
        }
    }
    
    updateBudgetCalendar() {
        const calendar = document.getElementById('budgetCalendar');
        if (!calendar) return;
        
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        
        const days = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            days.push(date);
        }
        
        calendar.innerHTML = days.map(date => {
            const dateStr = date.toISOString().split('T')[0];
            const budget = this.budgets.find(b => b.date === dateStr);
            const expenses = this.expenses.filter(e => e.date === dateStr);
            const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
            
            const isToday = dateStr === today.toISOString().split('T')[0];
            const hasBudget = !!budget;
            const isOverBudget = hasBudget && spent > budget.amount;
            
            let className = 'calendar-day';
            if (isToday) className += ' today';
            if (hasBudget) className += ' has-budget';
            if (isOverBudget) className += ' over-budget';
            
            return `
                <div class="${className}" onclick="expenseTracker.openBudgetModalForDate('${dateStr}')">
                    <div class="day-name">${date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                    <div class="day-number">${date.getDate()}</div>
                    <div class="day-budget">${budget ? this.formatCurrency(budget.amount) : 'No budget'}</div>
                </div>
            `;
        }).join('');
    }
    
    updateBudgetHistory() {
        const historyList = document.getElementById('budgetHistoryList');
        if (!historyList) return;
        
        const recentBudgets = this.budgets
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 7);
        
        if (recentBudgets.length === 0) {
            historyList.innerHTML = '<p class="no-data">No budgets set yet. Set your first budget!</p>';
            return;
        }
        
        historyList.innerHTML = recentBudgets.map(budget => {
            const expenses = this.expenses.filter(e => e.date === budget.date);
            const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
            const remaining = budget.amount - spent;
            
            let remainingClass = 'neutral';
            if (remaining > 0) remainingClass = 'positive';
            else if (remaining < 0) remainingClass = 'negative';
            
            return `
                <div class="budget-item">
                    <div class="budget-info">
                        <div class="budget-date">${this.formatDate(budget.date)}</div>
                        <div class="budget-details">
                            <span class="budget-amount-display">${this.formatCurrency(budget.amount)}</span>
                            ${budget.notes ? `<div class="budget-notes">${budget.notes}</div>` : ''}
                        </div>
                    </div>
                    <div class="budget-status-display">
                        <div class="budget-spent">Spent: ${this.formatCurrency(spent)}</div>
                        <div class="budget-remaining ${remainingClass}">
                            ${remaining >= 0 ? 'Remaining' : 'Over by'}: ${this.formatCurrency(Math.abs(remaining))}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    openBudgetModalForDate(date) {
        const budget = this.budgets.find(b => b.date === date);
        
        document.getElementById('budgetDate').value = date;
        document.getElementById('budgetAmount').value = budget ? budget.amount : '';
        document.getElementById('budgetNotes').value = budget ? budget.notes : '';
        
        // Clear any previous errors
        document.getElementById('budget-amount-error').classList.remove('show');
        
        document.getElementById('budgetModal').classList.add('active');
    }
    
    // Charts
    initializeCharts() {
        this.initializeCategoryChart();
        this.initializeWeeklyChart();
        this.initializeReportChart();
    }
    
    initializeCategoryChart() {
        const canvas = document.getElementById('categoryChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 0,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: window.innerWidth < 768 ? 10 : 12
                            }
                        }
                    }
                },
                cutout: window.innerWidth < 768 ? '50%' : '60%',
                animation: {
                    duration: window.innerWidth < 768 ? 500 : 1000
                }
            }
        });
    }
    
    initializeWeeklyChart() {
        const canvas = document.getElementById('weeklyChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        this.charts.weekly = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Weekly Spending',
                    data: [],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: window.innerWidth < 768 ? 2 : 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: window.innerWidth < 768 ? 4 : 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 0,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            font: {
                                size: window.innerWidth < 768 ? 10 : 12
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: window.innerWidth < 768 ? 10 : 12
                            }
                        }
                    }
                },
                animation: {
                    duration: window.innerWidth < 768 ? 500 : 1000
                }
            }
        });
    }
    
    initializeReportChart() {
        const canvas = document.getElementById('reportChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        this.charts.report = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    updateCharts() {
        // Only update charts if they exist
        if (this.charts.category) {
            this.updateCategoryChart();
        }
        if (this.charts.weekly) {
            this.updateWeeklyChart();
        }
    }
    
    updateCategoryChart() {
        const categoryTotals = {};
        const filter = document.getElementById('dashboardFilter').value;
        const filteredExpenses = this.getFilteredExpenses(filter);
        
        filteredExpenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });
        
        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);
        const colors = labels.map(category => this.categoryColors[category] || '#6b7280');
        
        if (this.charts.category && this.charts.category.data) {
            this.charts.category.data.labels = labels;
            this.charts.category.data.datasets[0].data = data;
            this.charts.category.data.datasets[0].backgroundColor = colors;
            this.charts.category.update();
        }
    }
    
    updateWeeklyChart() {
        const now = new Date();
        const labels = [];
        const data = [];
        
        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayExpenses = this.expenses
                .filter(exp => exp.date === dateStr)
                .reduce((sum, exp) => sum + exp.amount, 0);
            
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            data.push(dayExpenses);
        }
        
        if (this.charts.weekly && this.charts.weekly.data) {
            this.charts.weekly.data.labels = labels;
            this.charts.weekly.data.datasets[0].data = data;
            this.charts.weekly.update();
        }
    }
    
    // Reports
    updateReports() {
        // Ensure date inputs are initialized
        this.updateDateInputs();
        this.updateMonthlySummary();
        this.updateReportCharts();
    }
    
    updateMonthlySummary() {
        const startDateInput = document.getElementById('reportStartDate');
        const endDateInput = document.getElementById('reportEndDate');
        
        if (!startDateInput || !endDateInput) return;
        
        const startDate = startDateInput.value;
        const endDate = endDateInput.value;
        
        if (!startDate || !endDate) return;
        
        const filteredExpenses = this.expenses.filter(exp => 
            exp.date >= startDate && exp.date <= endDate
        );
        
        const totalAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        const averageAmount = filteredExpenses.length > 0 ? totalAmount / filteredExpenses.length : 0;
        
        const summaryHTML = `
            <div class="summary-stats">
                <div class="stat">
                    <span class="stat-label">Total Expenses</span>
                    <span class="stat-value">${this.formatCurrency(totalAmount)}</span>
                </div>
                <div class="stat">
                    <span class="stat-label">Number of Expenses</span>
                    <span class="stat-value">${filteredExpenses.length}</span>
                </div>
                <div class="stat">
                    <span class="stat-label">Average Amount</span>
                    <span class="stat-value">${this.formatCurrency(averageAmount)}</span>
                </div>
            </div>
        `;
        
        const monthlySummaryElement = document.getElementById('monthlySummary');
        if (monthlySummaryElement) {
            monthlySummaryElement.innerHTML = summaryHTML;
        }
    }
    
    updateReportCharts() {
        const startDateInput = document.getElementById('reportStartDate');
        const endDateInput = document.getElementById('reportEndDate');
        
        if (!startDateInput || !endDateInput) return;
        
        const startDate = startDateInput.value;
        const endDate = endDateInput.value;
        
        if (!startDate || !endDate) return;
        
        const filteredExpenses = this.expenses.filter(exp => 
            exp.date >= startDate && exp.date <= endDate
        );
        
        // Update category breakdown table
        this.updateCategoryBreakdownTable(filteredExpenses);
        
        // Update main report table based on active tab
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab) {
            this.switchReportTab(activeTab.dataset.table, filteredExpenses);
        }
    }
    
    updateCategoryBreakdownTable(expenses) {
        const categoryTotals = {};
        expenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });
        
        const totalAmount = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);
        
        const tbody = document.querySelector('#categoryBreakdownTable tbody');
        const mobileCards = document.getElementById('categoryBreakdownCards');
        
        if (!tbody || !mobileCards) return;
        
        if (Object.keys(categoryTotals).length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-muted);">No data available</td></tr>';
            mobileCards.innerHTML = '<div class="no-data">No data available</div>';
            return;
        }
        
        const sortedCategories = Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a);
        
        // Update table
        tbody.innerHTML = sortedCategories.map(([category, amount]) => {
            const percentage = totalAmount > 0 ? ((amount / totalAmount) * 100).toFixed(1) : 0;
            return `
                <tr>
                    <td>
                        <div class="category-cell">
                            <div class="category-indicator" style="background-color: ${this.categoryColors[category] || '#6b7280'}"></div>
                            ${category}
                        </div>
                    </td>
                    <td class="amount-cell">${this.formatCurrency(amount)}</td>
                    <td class="percentage-cell">${percentage}%</td>
                </tr>
            `;
        }).join('');
        
        // Update mobile cards
        mobileCards.innerHTML = sortedCategories.map(([category, amount]) => {
            const percentage = totalAmount > 0 ? ((amount / totalAmount) * 100).toFixed(1) : 0;
            return `
                <div class="mobile-card">
                    <div class="mobile-card-info">
                        <div class="mobile-card-indicator" style="background-color: ${this.categoryColors[category] || '#6b7280'}"></div>
                        <div class="mobile-card-details">
                            <div class="mobile-card-category">${category}</div>
                            <div class="mobile-card-percentage">${percentage}% of total</div>
                        </div>
                    </div>
                    <div class="mobile-card-amount">${this.formatCurrency(amount)}</div>
                </div>
            `;
        }).join('');
    }
    
    switchReportTab(tableType, expenses = null) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-table="${tableType}"]`).classList.add('active');
        
        if (!expenses) {
            const startDateInput = document.getElementById('reportStartDate');
            const endDateInput = document.getElementById('reportEndDate');
            
            if (!startDateInput || !endDateInput) return;
            
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;
            
            if (!startDate || !endDate) return;
            
            expenses = this.expenses.filter(exp => 
                exp.date >= startDate && exp.date <= endDate
            );
        }
        
        switch (tableType) {
            case 'expenses':
                this.createExpensesTable(expenses);
                break;
            case 'daily':
                this.createDailySummaryTable(expenses);
                break;
            case 'category':
                this.createCategoryDetailsTable(expenses);
                break;
        }
    }
    
    createExpensesTable(expenses) {
        const thead = document.getElementById('mainReportTableHead');
        const tbody = document.getElementById('mainReportTableBody');
        const mobileCards = document.getElementById('mainReportCards');
        
        if (!thead || !tbody || !mobileCards) return;
        
        thead.innerHTML = `
            <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
        
        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No expenses found</td></tr>';
            mobileCards.innerHTML = '<div class="no-data">No expenses found</div>';
            return;
        }
        
        const sortedExpenses = expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Update table
        tbody.innerHTML = sortedExpenses.map(expense => `
            <tr>
                <td>${this.formatDate(expense.date)}</td>
                <td>
                    <div class="category-cell">
                        <div class="category-indicator" style="background-color: ${this.categoryColors[expense.category] || '#6b7280'}"></div>
                        ${expense.category}
                    </div>
                </td>
                <td>${expense.description}</td>
                <td class="amount-cell">${this.formatCurrency(expense.amount)}</td>
            </tr>
        `).join('');
        
        // Update mobile cards
        mobileCards.innerHTML = sortedExpenses.map(expense => `
            <div class="mobile-report-card">
                <div class="mobile-report-card-header">
                    <div class="mobile-report-card-title">${expense.description || 'No description'}</div>
                    <div class="mobile-report-card-date">${this.formatDate(expense.date)}</div>
                </div>
                <div class="mobile-report-card-content">
                    <div class="mobile-report-card-row">
                        <span class="mobile-report-card-label">Category</span>
                        <span class="mobile-report-card-value">
                            <div class="category-cell">
                                <div class="category-indicator" style="background-color: ${this.categoryColors[expense.category] || '#6b7280'}"></div>
                                ${expense.category}
                            </div>
                        </span>
                    </div>
                    <div class="mobile-report-card-row">
                        <span class="mobile-report-card-label">Amount</span>
                        <span class="mobile-report-card-value amount">${this.formatCurrency(expense.amount)}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    createDailySummaryTable(expenses) {
        const thead = document.getElementById('mainReportTableHead');
        const tbody = document.getElementById('mainReportTableBody');
        const mobileCards = document.getElementById('mainReportCards');
        
        if (!thead || !tbody || !mobileCards) return;
        
        thead.innerHTML = `
            <tr>
                <th>Date</th>
                <th>Day of Week</th>
                <th>Number of Expenses</th>
                <th>Total Amount</th>
                <th>Average Amount</th>
            </tr>
        `;
        
        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No expenses found</td></tr>';
            mobileCards.innerHTML = '<div class="no-data">No expenses found</div>';
            return;
        }
        
        // Group expenses by date
        const dailyTotals = {};
        expenses.forEach(expense => {
            if (!dailyTotals[expense.date]) {
                dailyTotals[expense.date] = {
                    count: 0,
                    total: 0,
                    expenses: []
                };
            }
            dailyTotals[expense.date].count++;
            dailyTotals[expense.date].total += expense.amount;
            dailyTotals[expense.date].expenses.push(expense);
        });
        
        const sortedDates = Object.keys(dailyTotals).sort((a, b) => new Date(b) - new Date(a));
        
        // Update table
        tbody.innerHTML = sortedDates.map(date => {
            const dayData = dailyTotals[date];
            const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
            const averageAmount = dayData.count > 0 ? dayData.total / dayData.count : 0;
            
            return `
                <tr>
                    <td>${this.formatDate(date)}</td>
                    <td>${dayOfWeek}</td>
                    <td>${dayData.count}</td>
                    <td class="amount-cell">${this.formatCurrency(dayData.total)}</td>
                    <td class="amount-cell">${this.formatCurrency(averageAmount)}</td>
                </tr>
            `;
        }).join('');
        
        // Update mobile cards
        mobileCards.innerHTML = sortedDates.map(date => {
            const dayData = dailyTotals[date];
            const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
            const averageAmount = dayData.count > 0 ? dayData.total / dayData.count : 0;
            
            return `
                <div class="mobile-report-card">
                    <div class="mobile-report-card-header">
                        <div class="mobile-report-card-title">${this.formatDate(date)}</div>
                        <div class="mobile-report-card-date">${dayOfWeek}</div>
                    </div>
                    <div class="mobile-report-card-content">
                        <div class="mobile-report-card-row">
                            <span class="mobile-report-card-label">Expenses</span>
                            <span class="mobile-report-card-value">${dayData.count}</span>
                        </div>
                        <div class="mobile-report-card-row">
                            <span class="mobile-report-card-label">Total Amount</span>
                            <span class="mobile-report-card-value amount">${this.formatCurrency(dayData.total)}</span>
                        </div>
                        <div class="mobile-report-card-row">
                            <span class="mobile-report-card-label">Average</span>
                            <span class="mobile-report-card-value amount">${this.formatCurrency(averageAmount)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    createCategoryDetailsTable(expenses) {
        const thead = document.getElementById('mainReportTableHead');
        const tbody = document.getElementById('mainReportTableBody');
        const mobileCards = document.getElementById('mainReportCards');
        
        if (!thead || !tbody || !mobileCards) return;
        
        thead.innerHTML = `
            <tr>
                <th>Category</th>
                <th>Number of Expenses</th>
                <th>Total Amount</th>
                <th>Average Amount</th>
                <th>Percentage</th>
            </tr>
        `;
        
        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No expenses found</td></tr>';
            mobileCards.innerHTML = '<div class="no-data">No expenses found</div>';
            return;
        }
        
        // Group expenses by category
        const categoryTotals = {};
        expenses.forEach(expense => {
            if (!categoryTotals[expense.category]) {
                categoryTotals[expense.category] = {
                    count: 0,
                    total: 0,
                    expenses: []
                };
            }
            categoryTotals[expense.category].count++;
            categoryTotals[expense.category].total += expense.amount;
            categoryTotals[expense.category].expenses.push(expense);
        });
        
        const totalAmount = Object.values(categoryTotals).reduce((sum, cat) => sum + cat.total, 0);
        const sortedCategories = Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b.total - a.total);
        
        // Update table
        tbody.innerHTML = sortedCategories.map(([category, data]) => {
            const averageAmount = data.count > 0 ? data.total / data.count : 0;
            const percentage = totalAmount > 0 ? ((data.total / totalAmount) * 100).toFixed(1) : 0;
            
            return `
                <tr>
                    <td>
                        <div class="category-cell">
                            <div class="category-indicator" style="background-color: ${this.categoryColors[category] || '#6b7280'}"></div>
                            ${category}
                        </div>
                    </td>
                    <td>${data.count}</td>
                    <td class="amount-cell">${this.formatCurrency(data.total)}</td>
                    <td class="amount-cell">${this.formatCurrency(averageAmount)}</td>
                    <td class="percentage-cell">${percentage}%</td>
                </tr>
            `;
        }).join('');
        
        // Update mobile cards
        mobileCards.innerHTML = sortedCategories.map(([category, data]) => {
            const averageAmount = data.count > 0 ? data.total / data.count : 0;
            const percentage = totalAmount > 0 ? ((data.total / totalAmount) * 100).toFixed(1) : 0;
            
            return `
                <div class="mobile-report-card">
                    <div class="mobile-report-card-header">
                        <div class="mobile-report-card-title">
                            <div class="category-cell">
                                <div class="category-indicator" style="background-color: ${this.categoryColors[category] || '#6b7280'}"></div>
                                ${category}
                            </div>
                        </div>
                        <div class="mobile-report-card-date">${percentage}% of total</div>
                    </div>
                    <div class="mobile-report-card-content">
                        <div class="mobile-report-card-row">
                            <span class="mobile-report-card-label">Expenses</span>
                            <span class="mobile-report-card-value">${data.count}</span>
                        </div>
                        <div class="mobile-report-card-row">
                            <span class="mobile-report-card-label">Total Amount</span>
                            <span class="mobile-report-card-value amount">${this.formatCurrency(data.total)}</span>
                        </div>
                        <div class="mobile-report-card-row">
                            <span class="mobile-report-card-label">Average</span>
                            <span class="mobile-report-card-value amount">${this.formatCurrency(averageAmount)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Export Functionality
    exportToCSV() {
        const exportBtn = document.getElementById('exportBtn');
        this.setExportButtonLoading(exportBtn, true);
        
        const startDateInput = document.getElementById('reportStartDate');
        const endDateInput = document.getElementById('reportEndDate');
        
        let expensesToExport = this.expenses;
        if (startDateInput && endDateInput) {
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;
            
            if (startDate && endDate) {
                expensesToExport = this.expenses.filter(exp => 
                    exp.date >= startDate && exp.date <= endDate
                );
            }
        }
        
        // Simulate processing time for better UX
        setTimeout(() => {
            const csvContent = this.generateCSV(expensesToExport);
            this.downloadCSV(csvContent, `expenses-${new Date().toISOString().split('T')[0]}.csv`);
            this.showNotification('CSV exported successfully!', 'success');
            this.setExportButtonLoading(exportBtn, false);
        }, 300);
    }
    
    generateCSV(expenses) {
        const headers = ['Date', 'Amount', 'Category', 'Description'];
        const rows = expenses.map(expense => [
            expense.date,
            expense.amount,
            expense.category,
            expense.description
        ]);
        
        const csvContent = [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
        
        return csvContent;
    }
    
    downloadCSV(content, filename) {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // PDF Export Functionality
    exportToPDF() {
        const exportBtn = document.getElementById('exportPdfBtn');
        this.setExportButtonLoading(exportBtn, true);
        
        const startDateInput = document.getElementById('reportStartDate');
        const endDateInput = document.getElementById('reportEndDate');
        
        let expensesToExport = this.expenses;
        if (startDateInput && endDateInput) {
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;
            
            if (startDate && endDate) {
                expensesToExport = this.expenses.filter(exp => 
                    exp.date >= startDate && exp.date <= endDate
                );
            }
        }
        
        // Check if there's data to export
        if (expensesToExport.length === 0) {
            this.showNotification('No data to export for the selected period.', 'warning');
            this.setExportButtonLoading(exportBtn, false);
            return;
        }
        
        // Show progress modal for PDF exports
        this.showExportProgress();
        this.updateExportProgress(10, 'Preparing PDF export...');
        
        try {
            this.generatePDF(expensesToExport, exportBtn);
        } catch (error) {
            console.error('PDF export error:', error);
            this.showNotification('PDF export failed. Please try again.', 'error');
            this.setExportButtonLoading(exportBtn, false);
            this.hideExportProgress();
        }
    }
    
    generatePDF(expenses, exportBtn = null) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        this.updateExportProgress(50, 'Creating PDF...');
        this.createSimplePDF(doc, expenses, exportBtn);
    }
    
    createSimplePDF(doc, expenses, exportBtn = null) {
        // Simple header
        doc.setFontSize(20);
        doc.setTextColor(0, 0, 0);
        doc.text('Expense Report', 20, 30);
        
        // Date range
        const startDate = document.getElementById('reportStartDate').value;
        const endDate = document.getElementById('reportEndDate').value;
        const dateRange = startDate && endDate ? 
            `${this.formatDateForPDF(startDate)} - ${this.formatDateForPDF(endDate)}` : 
            'All Time';
        
        doc.setFontSize(12);
        doc.text(`Period: ${dateRange}`, 20, 45);
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 55);
        
        // Summary
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const totalIncome = this.income.reduce((sum, inc) => sum + inc.amount, 0);
        const remainingBalance = totalIncome - totalExpenses;
        
        doc.setFontSize(14);
        doc.text('Summary', 20, 75);
        
        doc.setFontSize(11);
        doc.text(`Total Income: ${this.formatCurrency(totalIncome)}`, 20, 85);
        doc.text(`Total Expenses: ${this.formatCurrency(totalExpenses)}`, 20, 95);
        doc.text(`Balance: ${this.formatCurrency(remainingBalance)}`, 20, 105);
        doc.text(`Number of Expenses: ${expenses.length}`, 20, 115);
        
        // Category totals
        const categoryTotals = {};
        expenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });
        
        let yPos = 135;
        
        if (Object.keys(categoryTotals).length > 0) {
            doc.setFontSize(14);
            doc.text('Expenses by Category', 20, yPos);
            
            yPos += 10;
            const sortedCategories = Object.entries(categoryTotals)
                .sort(([,a], [,b]) => b - a);
            
            sortedCategories.forEach(([category, amount]) => {
                const percentage = totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : 0;
                doc.setFontSize(10);
                doc.text(`${category}: ${this.formatCurrency(amount)} (${percentage}%)`, 20, yPos);
                yPos += 8;
            });
            
            yPos += 10;
        }
        
        // Expenses list
        if (expenses.length > 0) {
            if (yPos > 200) {
                doc.addPage();
                yPos = 30;
            }
            
            doc.setFontSize(14);
            doc.text('Expense Details', 20, yPos);
            
            // Table headers
            yPos += 15;
            doc.setFontSize(9);
            doc.text('Date', 20, yPos);
            doc.text('Category', 50, yPos);
            doc.text('Description', 90, yPos);
            doc.text('Amount', 160, yPos);
            
            // Draw line under headers
            doc.line(20, yPos + 2, 190, yPos + 2);
            
            // Table rows
            yPos += 10;
            const sortedExpenses = expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
            
            sortedExpenses.forEach((expense, index) => {
                // Check if we need a new page
                if (yPos > 270) {
                    doc.addPage();
                    yPos = 30;
                }
                
                doc.setFontSize(8);
                doc.text(this.formatDateForPDF(expense.date), 20, yPos);
                doc.text(expense.category, 50, yPos);
                doc.text(expense.description || 'No description', 90, yPos);
                doc.text(this.formatCurrency(expense.amount), 160, yPos);
                
                yPos += 6;
            });
        } else {
            doc.setFontSize(12);
            doc.text('No expenses found for the selected period.', 20, yPos + 20);
        }
        
        // Simple footer
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.text(`Page ${i} of ${pageCount}`, 20, 285);
        }
        
        // Save the PDF
        const now = new Date();
        const timestamp = now.toISOString().split('T')[0];
        const filename = `expense-report-${timestamp}.pdf`;
        
        this.updateExportProgress(90, 'Finalizing PDF...');
        
        setTimeout(() => {
            try {
                doc.save(filename);
                this.updateExportProgress(100, 'PDF exported successfully!');
                this.showNotification('PDF exported successfully!', 'success');
                
                setTimeout(() => {
                    this.hideExportProgress();
                }, 1000);
            } catch (error) {
                console.error('PDF save error:', error);
                this.showNotification('Failed to save PDF. Please try again.', 'error');
                this.hideExportProgress();
            } finally {
                if (exportBtn) {
                    this.setExportButtonLoading(exportBtn, false);
                }
            }
        }, 300);
    }
    
    
    formatDateForPDF(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    
    // Helper function to manage export button loading states
    setExportButtonLoading(button, isLoading) {
        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }
    
    // Show export progress modal
    showExportProgress() {
        const modal = document.getElementById('exportProgressModal');
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    }
    
    // Hide export progress modal
    hideExportProgress() {
        const modal = document.getElementById('exportProgressModal');
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    }
    
    // Update export progress
    updateExportProgress(percentage, text) {
        const progressBar = document.getElementById('exportProgressBar');
        const progressText = document.getElementById('exportProgressText');
        
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
        
        if (progressText) {
            progressText.textContent = text;
        }
    }
    
    // Handle different export formats
    handleExportFormat(format) {
        const exportBtn = document.getElementById('exportBtn');
        this.setExportButtonLoading(exportBtn, true);
        
        const startDateInput = document.getElementById('reportStartDate');
        const endDateInput = document.getElementById('reportEndDate');
        
        let expensesToExport = this.expenses;
        if (startDateInput && endDateInput) {
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;
            
            if (startDate && endDate) {
                expensesToExport = this.expenses.filter(exp => 
                    exp.date >= startDate && exp.date <= endDate
                );
            }
        }
        
        // Check if there's data to export
        if (expensesToExport.length === 0) {
            this.showNotification('No data to export for the selected period.', 'warning');
            this.setExportButtonLoading(exportBtn, false);
            return;
        }
        
        // Show progress modal for larger exports
        if (expensesToExport.length > 50) {
            this.showExportProgress();
            this.updateExportProgress(10, `Preparing ${format.toUpperCase()} export...`);
        } else {
            this.showNotification(`Preparing ${format.toUpperCase()} export...`, 'info');
        }
        
        setTimeout(() => {
            try {
                if (expensesToExport.length > 50) {
                    this.updateExportProgress(30, 'Processing data...');
                }
                
                switch (format) {
                    case 'csv':
                        this.exportToCSVFormat(expensesToExport);
                        break;
                    case 'json':
                        this.exportToJSON(expensesToExport);
                        break;
                    case 'excel':
                        this.exportToExcel(expensesToExport);
                        break;
                    default:
                        this.exportToCSVFormat(expensesToExport);
                }
                
                if (expensesToExport.length > 50) {
                    this.updateExportProgress(100, 'Export completed!');
                    setTimeout(() => {
                        this.hideExportProgress();
                    }, 500);
                }
            } catch (error) {
                console.error('Export error:', error);
                this.showNotification('Export failed. Please try again.', 'error');
                if (expensesToExport.length > 50) {
                    this.hideExportProgress();
                }
            } finally {
                this.setExportButtonLoading(exportBtn, false);
            }
        }, 300);
    }
    
    // Export to JSON format
    exportToJSON(expenses) {
        const data = {
            exportDate: new Date().toISOString(),
            totalExpenses: expenses.length,
            totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
            expenses: expenses.map(expense => ({
                id: expense.id,
                amount: expense.amount,
                category: expense.category,
                description: expense.description,
                date: expense.date,
                createdAt: expense.createdAt
            }))
        };
        
        const jsonContent = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `expenses-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showNotification('JSON exported successfully!', 'success');
    }
    
    // Export to Excel-like CSV format
    exportToExcel(expenses) {
        const headers = ['Date', 'Amount', 'Category', 'Description', 'Created At'];
        const rows = expenses.map(expense => [
            this.formatDateForPDF(expense.date),
            expense.amount,
            expense.category,
            expense.description || '',
            new Date(expense.createdAt).toLocaleString()
        ]);
        
        // Create Excel-compatible CSV with BOM for UTF-8
        const csvContent = '\uFEFF' + [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showNotification('Excel format exported successfully!', 'success');
    }
    
    // Updated CSV export method
    exportToCSVFormat(expenses) {
        const csvContent = this.generateCSV(expenses);
        this.downloadCSV(csvContent, `expenses-${new Date().toISOString().split('T')[0]}.csv`);
        this.showNotification('CSV exported successfully!', 'success');
    }
    
    // Utility Functions
    formatCurrency(amount) {
        const currencySymbols = {
            'USD': '$',
            'EUR': '€',
            'GBP': '£',
            'NGN': '₦',
            'JPY': '¥'
        };
        
        const symbol = currencySymbols[this.settings.currency] || '$';
        return `${symbol}${amount.toFixed(2)}`;
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    
    generateId() {
        return 'exp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--bg-glass);
            backdrop-filter: blur(20px);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-lg);
            padding: var(--spacing-md) var(--spacing-lg);
            color: var(--text-primary);
            z-index: 4000;
            transform: translateX(100%);
            transition: transform var(--transition-normal);
            box-shadow: var(--shadow-lg);
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    handleWindowResize() {
        // Close mobile menu on desktop resize
        if (window.innerWidth > 768) {
            this.closeMobileMenu();
        }
        
        // Resize charts if they exist
        if (this.charts.category) {
            this.charts.category.resize();
        }
        if (this.charts.weekly) {
            this.charts.weekly.resize();
        }
        if (this.charts.report) {
            this.charts.report.resize();
        }
    }
    
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + K to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('expenseSearch').focus();
        }
        
        // Ctrl/Cmd + N to add new expense
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.navigateToSection('add-expense');
        }
        
        // Escape to close modals and mobile menu
        if (e.key === 'Escape') {
            // Close mobile menu first
            this.closeMobileMenu();
            
            // Then close any open modals
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    }
}

// Initialize the application
let expenseTracker;

document.addEventListener('DOMContentLoaded', () => {
    expenseTracker = new ExpenseTracker();
});

// Add some CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .notification-success {
        border-left: 4px solid var(--success-color);
    }
    
    .notification-error {
        border-left: 4px solid var(--danger-color);
    }
    
    .notification-info {
        border-left: 4px solid var(--primary-color);
    }
    
    .no-data {
        text-align: center;
        color: var(--text-muted);
        font-style: italic;
        padding: var(--spacing-2xl);
    }
    
    .summary-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: var(--spacing-lg);
    }
    
    .stat {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xs);
    }
    
    .stat-label {
        font-size: var(--text-sm);
        color: var(--text-secondary);
        font-weight: 500;
    }
    
    .stat-value {
        font-size: var(--text-xl);
        font-weight: 700;
        color: var(--text-primary);
    }
`;
document.head.appendChild(notificationStyles);
