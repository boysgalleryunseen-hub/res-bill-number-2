// Default menu items
const DEFAULT_MENU_ITEMS = [
    { id: 1, name: "Idly", price: 30, image: "images/idly.jpg" },
    { id: 2, name: "Puttu", price: 40, image: "images/puttu.jpg" },
    { id: 3, name: "Poori", price: 35, image: "images/poori.jpg" },
    { id: 4, name: "Coffee", price: 20, image: "images/coffee.jpg" },
    { id: 5, name: "Dosai", price: 50, image: "images/dosai.svg" },
    { id: 6, name: "Vada", price: 25, image: "images/vada.jpg" },
    { id: 7, name: "Pazhampori", price: 30, image: "images/pazhampori.jpg" }
];

// State
let menuItems = [];
let cart = [];
let orderHistory = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeData();
    loadMenu();
    loadCart();
    setupEventListeners();
    updateCartDisplay();
});

// Initialize localStorage with default data if empty
function initializeData() {
    // Initialize menu items
    if (!localStorage.getItem('menuItems')) {
        localStorage.setItem('menuItems', JSON.stringify(DEFAULT_MENU_ITEMS));
    }
    
    // Initialize order history
    if (!localStorage.getItem('orderHistory')) {
        localStorage.setItem('orderHistory', JSON.stringify([]));
    }
    
    // Load data
    menuItems = JSON.parse(localStorage.getItem('menuItems')) || [];
    orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
}

// Load menu from localStorage
function loadMenu() {
    menuItems = JSON.parse(localStorage.getItem('menuItems')) || [];
    displayMenu();
}

// Create placeholder image for menu items
function createPlaceholderImage(itemName, price) {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
            <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
                </linearGradient>
            </defs>
            <rect width="300" height="200" fill="url(#grad)"/>
            <circle cx="150" cy="80" r="30" fill="white" opacity="0.3"/>
            <text x="150" y="130" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${itemName}</text>
            <text x="150" y="155" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="14" opacity="0.9">₹${price}</text>
            <text x="150" y="175" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="10" opacity="0.7">Image Coming Soon</text>
        </svg>
    `;
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

// Try multiple image formats for an item
function findImagePath(basePath) {
    const formats = ['jpg', 'jpeg', 'png', 'svg', 'webp'];
    const baseName = basePath.replace(/\.(jpg|jpeg|png|svg|webp)$/i, '');
    
    // Try each format
    for (let format of formats) {
        const testPath = `${baseName}.${format}`;
        // Return the first format found (we'll let the browser handle the actual loading)
        // For now, just return the original path or try common alternatives
        if (format === 'jpg' || format === 'png') {
            return testPath;
        }
    }
    return basePath;
}

// Display menu items
function displayMenu() {
    const menuGrid = document.getElementById('menuGrid');
    menuGrid.innerHTML = '';
    
    menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        
        const img = document.createElement('img');
        img.alt = item.name;
        
        // Try to load the image, fallback to placeholder if it fails
        // Try jpg/png first, then fallback to svg, then placeholder
        let imagePath = item.image;
        const baseName = imagePath.replace(/\.(jpg|jpeg|png|svg|webp)$/i, '');
        const jpgPath = `${baseName}.jpg`;
        const pngPath = `${baseName}.png`;
        const svgPath = `${baseName}.svg`;
        
        // Try JPG first
        const tempImg = new Image();
        tempImg.onload = function() {
            img.src = jpgPath;
        };
        tempImg.onerror = function() {
            // Try PNG
            const tempImg2 = new Image();
            tempImg2.onload = function() {
                img.src = pngPath;
            };
            tempImg2.onerror = function() {
                // Try SVG
                const tempImg3 = new Image();
                tempImg3.onload = function() {
                    img.src = svgPath;
                };
                tempImg3.onerror = function() {
                    img.src = createPlaceholderImage(item.name, item.price);
                };
                tempImg3.src = svgPath;
            };
            tempImg2.src = pngPath;
        };
        tempImg.src = jpgPath;
        
        // Also set onerror handler as backup
        img.onerror = function() {
            this.src = createPlaceholderImage(item.name, item.price);
        };
        
        menuItem.appendChild(img);
        
        const menuItemInfo = document.createElement('div');
        menuItemInfo.className = 'menu-item-info';
        menuItemInfo.innerHTML = `
            <h3>${item.name}</h3>
            <p>₹${item.price}</p>
        `;
        
        menuItem.appendChild(menuItemInfo);
        menuItem.addEventListener('click', () => addToCart(item));
        menuGrid.appendChild(menuItem);
    });
}

// Add item to cart
function addToCart(item) {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
    
    // Show cart on mobile
    if (window.innerWidth <= 768) {
        document.getElementById('cartSidebar').classList.add('open');
    }
}

// Remove item from cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartDisplay();
}

// Update item quantity in cart
function updateQuantity(itemId, change) {
    const item = cart.find(cartItem => cartItem.id === itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            saveCart();
            updateCartDisplay();
        }
    }
}

// Clear cart
function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        updateCartDisplay();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    cart = savedCart ? JSON.parse(savedCart) : [];
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartBadge = document.getElementById('cartBadge');
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">Cart is empty</p>';
        cartTotal.textContent = '0';
        cartBadge.textContent = '0';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>₹${item.price} × ${item.quantity} = ₹${itemTotal}</p>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total.toFixed(2);
    cartBadge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

// Print bill
function printBill() {
    if (cart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const billItems = document.getElementById('billItems');
    const billTotal = document.getElementById('billTotal');
    const billDate = document.getElementById('billDate');
    
    billItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>₹${item.price}</td>
            <td>₹${itemTotal}</td>
        `;
        billItems.appendChild(row);
    });
    
    billTotal.textContent = total.toFixed(2);
    billDate.textContent = new Date().toLocaleString();
    
    window.print();
}

// Show QR code modal
function showQRCode() {
    if (cart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('qrTotalAmount').textContent = total.toFixed(2);
    
    const modal = document.getElementById('qrModal');
    modal.style.display = 'block';
}

// Confirm payment
function confirmPayment() {
    if (cart.length === 0) return;
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Save order to history
    const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: total
    };
    
    orderHistory.push(order);
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartDisplay();
    
    // Close modal
    document.getElementById('qrModal').style.display = 'none';
    
    alert('Payment confirmed! Order saved.');
}

// Setup event listeners
function setupEventListeners() {
    // Cart toggle
    document.getElementById('cartToggleBtn').addEventListener('click', () => {
        document.getElementById('cartSidebar').classList.toggle('open');
    });
    
    document.getElementById('closeCartBtn').addEventListener('click', () => {
        document.getElementById('cartSidebar').classList.remove('open');
    });
    
    // Clear cart
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);
    
    // Print bill
    document.getElementById('printBillBtn').addEventListener('click', printBill);
    
    // Pay now
    document.getElementById('payNowBtn').addEventListener('click', showQRCode);
    document.getElementById('confirmPaymentBtn').addEventListener('click', confirmPayment);
    
    // Manage menu
    document.getElementById('manageBtn').addEventListener('click', () => {
        document.getElementById('manageModal').style.display = 'block';
        displayManageMenu();
    });
    
    // Sales report
    document.getElementById('salesReportBtn').addEventListener('click', () => {
        document.getElementById('salesReportModal').style.display = 'block';
        // Set default dates (current month)
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        
        document.getElementById('startDate').value = firstDay.toISOString().split('T')[0];
        document.getElementById('endDate').value = lastDay.toISOString().split('T')[0];
        
        generateSalesReport();
    });
    
    // Generate report button
    document.getElementById('generateReportBtn').addEventListener('click', generateSalesReport);
    
    // Close modals
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Add item form
    document.getElementById('addItemForm').addEventListener('submit', (e) => {
        e.preventDefault();
        addMenuItem();
    });
}

// CRUD Operations for Menu Management

// Display menu items in manage section
function displayManageMenu() {
    const manageMenuList = document.getElementById('manageMenuList');
    manageMenuList.innerHTML = '';
    
    menuItems.forEach(item => {
        const manageItem = document.createElement('div');
        manageItem.className = 'manage-menu-item';
        manageItem.innerHTML = `
            <div class="manage-menu-item-info">
                <h4>${item.name}</h4>
                <p>₹${item.price}</p>
                <small>${item.image}</small>
            </div>
            <div class="manage-menu-item-actions">
                <button class="btn btn-primary" onclick="editMenuItem(${item.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteMenuItem(${item.id})">Delete</button>
            </div>
        `;
        manageMenuList.appendChild(manageItem);
    });
}

// Add new menu item
function addMenuItem() {
    const name = document.getElementById('itemName').value.trim();
    const price = parseFloat(document.getElementById('itemPrice').value);
    const image = document.getElementById('itemImage').value.trim();
    
    if (!name || !price || !image) {
        alert('Please fill in all fields');
        return;
    }
    
    if (price <= 0) {
        alert('Price must be greater than 0');
        return;
    }
    
    const newItem = {
        id: Date.now(),
        name: name,
        price: price,
        image: image
    };
    
    menuItems.push(newItem);
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    
    // Reset form
    document.getElementById('addItemForm').reset();
    
    // Refresh displays
    loadMenu();
    displayManageMenu();
    
    alert('Menu item added successfully!');
}

// Edit menu item
function editMenuItem(itemId) {
    const item = menuItems.find(menuItem => menuItem.id === itemId);
    if (!item) return;
    
    const newName = prompt('Enter new name:', item.name);
    if (newName === null) return;
    
    const newPrice = prompt('Enter new price:', item.price);
    if (newPrice === null) return;
    
    const price = parseFloat(newPrice);
    if (isNaN(price) || price <= 0) {
        alert('Invalid price');
        return;
    }
    
    const newImage = prompt('Enter new image path:', item.image);
    if (newImage === null) return;
    
    item.name = newName.trim();
    item.price = price;
    item.image = newImage.trim();
    
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    
    // Refresh displays
    loadMenu();
    displayManageMenu();
    
    alert('Menu item updated successfully!');
}

// Delete menu item
function deleteMenuItem(itemId) {
    if (!confirm('Are you sure you want to delete this menu item?')) {
        return;
    }
    
    menuItems = menuItems.filter(item => item.id !== itemId);
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    
    // Remove from cart if present
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartDisplay();
    
    // Refresh displays
    loadMenu();
    displayManageMenu();
    
    alert('Menu item deleted successfully!');
}

// Sales Report

// Generate sales report
function generateSalesReport() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        alert('Please select both start and end dates');
        return;
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    // Filter orders by date range
    const filteredOrders = orderHistory.filter(order => {
        const orderDate = new Date(order.date);
        return orderDate >= start && orderDate <= end;
    });
    
    // Calculate totals
    let totalSales = 0;
    let totalOrders = filteredOrders.length;
    const itemWiseSales = {};
    
    filteredOrders.forEach(order => {
        totalSales += order.total;
        order.items.forEach(item => {
            if (!itemWiseSales[item.name]) {
                itemWiseSales[item.name] = {
                    quantity: 0,
                    revenue: 0
                };
            }
            itemWiseSales[item.name].quantity += item.quantity;
            itemWiseSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    // Display report
    displaySalesReport(totalSales, totalOrders, itemWiseSales);
}

// Display sales report
function displaySalesReport(totalSales, totalOrders, itemWiseSales) {
    const reportContent = document.getElementById('salesReportContent');
    
    let html = `
        <div class="report-summary">
            <h3>Summary</h3>
            <div class="report-summary-item">
                <span>Total Orders:</span>
                <span>${totalOrders}</span>
            </div>
            <div class="report-summary-item">
                <span>Total Sales:</span>
                <span>₹${totalSales.toFixed(2)}</span>
            </div>
        </div>
    `;
    
    if (Object.keys(itemWiseSales).length > 0) {
        html += `
            <h3>Item-wise Breakdown</h3>
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Quantity Sold</th>
                        <th>Revenue</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        Object.entries(itemWiseSales).forEach(([itemName, data]) => {
            html += `
                <tr>
                    <td>${itemName}</td>
                    <td>${data.quantity}</td>
                    <td>₹${data.revenue.toFixed(2)}</td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
            </table>
        `;
    } else {
        html += '<p style="text-align: center; color: #999; padding: 2rem;">No sales data for the selected period.</p>';
    }
    
    reportContent.innerHTML = html;
}

// Make functions globally accessible for onclick handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.editMenuItem = editMenuItem;
window.deleteMenuItem = deleteMenuItem;

