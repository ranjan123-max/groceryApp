// Grocery List App - Web Version
class GroceryListApp {
    constructor() {
        this.items = [];
        this.searchText = '';
        this.categories = {
            fruits: { name: 'Fruits', icon: '🍎' },
            vegetables: { name: 'Vegetables', icon: '🥬' },
            dairy: { name: 'Dairy', icon: '🥛' },
            meat: { name: 'Meat', icon: '🥩' },
            pantry: { name: 'Pantry', icon: '🥫' },
            beverages: { name: 'Beverages', icon: '🥤' },
            snacks: { name: 'Snacks', icon: '🍿' },
            other: { name: 'Other', icon: '📦' }
        };
        
        this.init();
    }

    init() {
        this.loadItems();
        this.setupEventListeners();
        this.render();
        
        // Load sample data if empty
        if (this.items.length === 0) {
            this.loadSampleData();
        }
    }

    setupEventListeners() {
        // Header buttons
        document.getElementById('addBtn').addEventListener('click', () => this.showAddModal());
        document.getElementById('statsBtn').addEventListener('click', () => this.showStatsModal());

        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchText = e.target.value;
            this.render();
        });

        // Add modal
        document.getElementById('addForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addItem();
        });
        document.getElementById('closeAddModal').addEventListener('click', () => this.hideAddModal());
        document.getElementById('cancelAdd').addEventListener('click', () => this.hideAddModal());

        // Edit modal
        document.getElementById('editForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEdit();
        });
        document.getElementById('closeEditModal').addEventListener('click', () => this.hideEditModal());
        document.getElementById('cancelEdit').addEventListener('click', () => this.hideEditModal());
        document.getElementById('deleteItem').addEventListener('click', () => this.deleteCurrentItem());

        // Stats modal
        document.getElementById('closeStatsModal').addEventListener('click', () => this.hideStatsModal());
        document.getElementById('markAllComplete').addEventListener('click', () => this.markAllComplete());
        document.getElementById('markAllIncomplete').addEventListener('click', () => this.markAllIncomplete());

        // Modal backdrop clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
    }

    loadItems() {
        const saved = localStorage.getItem('groceryItems');
        if (saved) {
            this.items = JSON.parse(saved);
        }
    }

    saveItems() {
        localStorage.setItem('groceryItems', JSON.stringify(this.items));
    }

    loadSampleData() {
        this.items = [
            { id: '1', name: 'Apples', quantity: 6, category: 'fruits', notes: 'Prefer organic', isCompleted: false },
            { id: '2', name: 'Bananas', quantity: 1, category: 'fruits', notes: '', isCompleted: false },
            { id: '3', name: 'Spinach', quantity: 2, category: 'vegetables', notes: '', isCompleted: false },
            { id: '4', name: 'Milk', quantity: 1, category: 'dairy', notes: '', isCompleted: false },
            { id: '5', name: 'Chicken Breast', quantity: 2, category: 'meat', notes: '', isCompleted: false },
            { id: '6', name: 'Pasta', quantity: 1, category: 'pantry', notes: '', isCompleted: false },
            { id: '7', name: 'Orange Juice', quantity: 1, category: 'beverages', notes: '', isCompleted: false },
            { id: '8', name: 'Chips', quantity: 2, category: 'snacks', notes: '', isCompleted: true }
        ];
        this.saveItems();
    }

    get filteredItems() {
        if (!this.searchText) return this.items;
        return this.items.filter(item => 
            item.name.toLowerCase().includes(this.searchText.toLowerCase())
        );
    }

    get groupedItems() {
        const grouped = {};
        this.filteredItems.forEach(item => {
            if (!grouped[item.category]) {
                grouped[item.category] = [];
            }
            grouped[item.category].push(item);
        });
        return grouped;
    }

    get completedItemsCount() {
        return this.items.filter(item => item.isCompleted).length;
    }

    get totalItemsCount() {
        return this.items.length;
    }

    get completionPercentage() {
        if (this.totalItemsCount === 0) return 0;
        return (this.completedItemsCount / this.totalItemsCount) * 100;
    }

    get itemsByCategory() {
        const counts = {};
        this.items.forEach(item => {
            counts[item.category] = (counts[item.category] || 0) + 1;
        });
        return counts;
    }

    render() {
        const hasItems = this.filteredItems.length > 0;
        
        document.getElementById('emptyState').style.display = hasItems ? 'none' : 'block';
        document.getElementById('groceryList').style.display = hasItems ? 'block' : 'none';

        if (hasItems) {
            this.renderGroceryList();
        }
    }

    renderGroceryList() {
        const container = document.getElementById('groceryList');
        container.innerHTML = '';

        Object.entries(this.groupedItems).forEach(([category, items]) => {
            const section = document.createElement('div');
            section.className = 'category-section';

            const header = document.createElement('div');
            header.className = 'category-header';
            header.innerHTML = `${this.categories[category].icon} ${this.categories[category].name}`;
            section.appendChild(header);

            items.forEach(item => {
                const itemRow = this.createItemRow(item);
                section.appendChild(itemRow);
            });

            container.appendChild(section);
        });
    }

    createItemRow(item) {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.dataset.itemId = item.id;

        const checkbox = document.createElement('div');
        checkbox.className = `item-checkbox ${item.isCompleted ? 'completed' : ''}`;
        checkbox.innerHTML = item.isCompleted ? '✓' : '';
        checkbox.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleItemCompletion(item.id);
        });

        const content = document.createElement('div');
        content.className = 'item-content';

        const name = document.createElement('div');
        name.className = `item-name ${item.isCompleted ? 'completed' : ''}`;
        name.textContent = item.name;

        content.appendChild(name);

        if (item.notes) {
            const notes = document.createElement('div');
            notes.className = 'item-notes';
            notes.textContent = item.notes;
            content.appendChild(notes);
        }

        const quantity = document.createElement('div');
        quantity.className = 'item-quantity';
        quantity.textContent = item.quantity;

        row.appendChild(checkbox);
        row.appendChild(content);
        row.appendChild(quantity);

        row.addEventListener('click', () => this.showEditModal(item));

        return row;
    }

    toggleItemCompletion(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (item) {
            item.isCompleted = !item.isCompleted;
            this.saveItems();
            this.render();
        }
    }

    showAddModal() {
        document.getElementById('addModal').style.display = 'flex';
        document.getElementById('itemName').focus();
    }

    hideAddModal() {
        document.getElementById('addModal').style.display = 'none';
        document.getElementById('addForm').reset();
    }

    addItem() {
        const name = document.getElementById('itemName').value.trim();
        const quantity = parseInt(document.getElementById('itemQuantity').value);
        const category = document.getElementById('itemCategory').value;
        const notes = document.getElementById('itemNotes').value.trim();

        if (!name) return;

        const newItem = {
            id: Date.now().toString(),
            name,
            quantity,
            category,
            notes,
            isCompleted: false
        };

        this.items.push(newItem);
        this.saveItems();
        this.hideAddModal();
        this.render();
    }

    showEditModal(item) {
        document.getElementById('editItemId').value = item.id;
        document.getElementById('editItemName').value = item.name;
        document.getElementById('editItemQuantity').value = item.quantity;
        document.getElementById('editItemCategory').value = item.category;
        document.getElementById('editItemNotes').value = item.notes;
        document.getElementById('editItemCompleted').checked = item.isCompleted;

        document.getElementById('editModal').style.display = 'flex';
    }

    hideEditModal() {
        document.getElementById('editModal').style.display = 'none';
    }

    saveEdit() {
        const itemId = document.getElementById('editItemId').value;
        const item = this.items.find(i => i.id === itemId);
        
        if (item) {
            item.name = document.getElementById('editItemName').value.trim();
            item.quantity = parseInt(document.getElementById('editItemQuantity').value);
            item.category = document.getElementById('editItemCategory').value;
            item.notes = document.getElementById('editItemNotes').value.trim();
            item.isCompleted = document.getElementById('editItemCompleted').checked;

            this.saveItems();
            this.hideEditModal();
            this.render();
        }
    }

    deleteCurrentItem() {
        const itemId = document.getElementById('editItemId').value;
        this.items = this.items.filter(item => item.id !== itemId);
        this.saveItems();
        this.hideEditModal();
        this.render();
    }

    showStatsModal() {
        this.updateStats();
        document.getElementById('statsModal').style.display = 'flex';
    }

    hideStatsModal() {
        document.getElementById('statsModal').style.display = 'none';
    }

    updateStats() {
        // Update progress
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        progressFill.style.width = `${this.completionPercentage}%`;
        progressText.textContent = `${this.completedItemsCount}/${this.totalItemsCount} items completed`;

        // Update category stats
        const categoryStats = document.getElementById('categoryStats');
        categoryStats.innerHTML = '';

        Object.entries(this.categories).forEach(([key, category]) => {
            const count = this.itemsByCategory[key] || 0;
            if (count > 0) {
                const stat = document.createElement('div');
                stat.className = 'category-stat';
                stat.innerHTML = `
                    <span>${category.icon} ${category.name}</span>
                    <span>${count}</span>
                `;
                categoryStats.appendChild(stat);
            }
        });
    }

    markAllComplete() {
        this.items.forEach(item => item.isCompleted = true);
        this.saveItems();
        this.render();
        this.updateStats();
    }

    markAllIncomplete() {
        this.items.forEach(item => item.isCompleted = false);
        this.saveItems();
        this.render();
        this.updateStats();
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new GroceryListApp();
});

// Service Worker for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
} 