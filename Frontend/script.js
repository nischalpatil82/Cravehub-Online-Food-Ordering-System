const API_URL = 'http://localhost:8080/api';

// Cart State
let cartItems = [];

// Toast Notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon} ${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Category Filter
function filterCategory(category) {
    if (!window.allMenuItems) return;

    // Update active button
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    // Find the button clicked - this is tricky if called programmatically
    // We can rely on event if available, or just re-select by text
    if (event && event.target) {
        event.target.classList.add('active');
    }

    const menuContainer = document.getElementById('menu-container');
    menuContainer.innerHTML = ''; // Clear items

    let filtered = window.allMenuItems;
    if (category !== 'all') {
        filtered = window.allMenuItems.filter(item =>
            item.menuName.toLowerCase().includes(category.toLowerCase())
        );
    }

    if (filtered.length === 0) {
        menuContainer.innerHTML = '<p style="text-align:center;width:100%">No items in this category.</p>';
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'card';
        const imgSrc = item.imageUrl ? `images/${item.imageUrl}` : 'https://via.placeholder.com/250x150?text=No+Image';

        card.innerHTML = `
            <img src="${imgSrc}" alt="${item.menuName}" onerror="this.src='https://via.placeholder.com/250x150?text=Food'">
            <div class="card-content">
                <h3>${item.menuName}</h3>
                <p class="price">₹${item.price}</p>
                <button class="btn" onclick="addToCart(${item.menuId})">Add to Cart</button>
            </div>
        `;
        menuContainer.appendChild(card);
    });
}

async function fetchMenu() {
    try {
        const response = await fetch(`${API_URL}/menu`);
        if (!response.ok) throw new Error('Failed to fetch menu');

        const menuItems = await response.json();
        const menuContainer = document.getElementById('menu-container');

        // Clear skeletons
        menuContainer.innerHTML = '';

        if (menuItems.length === 0) {
            menuContainer.innerHTML = '<p style="text-align:center;width:100%">No menu items available.</p>';
        }

        window.allMenuItems = menuItems;

        // Render all initially
        // We manually call the logic of filterCategory('all') to avoid event issues
        filterCategory('all');

    } catch (error) {
        console.error('Error fetching menu:', error);
        document.getElementById('menu-container').innerHTML =
            '<p style="text-align:center;width:100%">Failed to load menu. Is the backend running?</p>';
    }
}

function filterMenu() {
    const searchInput = document.getElementById('menu-search').value.toLowerCase();
    const menuContainer = document.getElementById('menu-container');
    menuContainer.innerHTML = '';

    if (!window.allMenuItems) return;

    const filtered = window.allMenuItems.filter(item =>
        item.menuName.toLowerCase().includes(searchInput)
    );

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'card';
        const imgSrc = item.imageUrl ? `images/${item.imageUrl}` : 'https://via.placeholder.com/250x150?text=No+Image';

        card.innerHTML = `
            <img src="${imgSrc}" alt="${item.menuName}" onerror="this.src='https://via.placeholder.com/250x150?text=Food'">
            <div class="card-content">
                <h3>${item.menuName}</h3>
                <p class="price">₹${item.price}</p>
                <button class="btn" onclick="addToCart(${item.menuId})">Add to Cart</button>
            </div>
        `;
        menuContainer.appendChild(card);
    });

    if (filtered.length === 0) {
        menuContainer.innerHTML = '<p style="text-align:center;width:100%">No items match your search.</p>';
    }
}

function scrollToMenu() {
    document.getElementById('main-menu').scrollIntoView({ behavior: 'smooth' });
}

// Global Cart Functions
function openCart() {
    document.getElementById('cart-sidebar').classList.add('open');
    document.getElementById('overlay').classList.add('active');
    updateCartUI();
}

function closeCart() {
    document.getElementById('cart-sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
}

async function updateCartUI() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        document.getElementById('cart-items').innerHTML = '<p class="empty-msg">Please login to view cart.</p>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/customer/${user.customerId}`);
        if (response.ok) {
            const orders = await response.json();
            // Filter only active cart items
            const activeOrders = orders.filter(o => o.orderStatus === 'ADDED_TO_CART');

            const cartList = document.getElementById('cart-items');
            const totalSpan = document.getElementById('cart-total');
            const countSpan = document.getElementById('cart-count');

            cartList.innerHTML = '';
            let total = 0;

            if (activeOrders.length === 0) {
                cartList.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
            }

            activeOrders.forEach(order => {
                total += order.menu.price * order.quantity;
                cartList.innerHTML += `
                    <div class="cart-item">
                        <div class="cart-item-details">
                            <strong>${order.menu.menuName}</strong>
                            <div><small>₹${order.menu.price} x ${order.quantity}</small></div>
                        </div>
                        <div class="cart-item-actions">
                            <span style="margin-right: 15px; font-weight: 600;">₹${order.menu.price * order.quantity}</span>
                            <button class="remove-btn" onclick="removeFromCart(${order.orderId})" title="Remove Item">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            });

            totalSpan.innerText = total;
            countSpan.innerText = activeOrders.length;
        }
    } catch (err) {
        console.error("Error updating cart", err);
    }
}

async function register(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(`${API_URL}/customers/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            alert('Registration successfully! Please Login.');
            window.location.href = 'login.html';
        } else {
            alert('Registration failed');
        }
    } catch (error) {
        console.error('Error registering:', error);
    }
}

async function login(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(`${API_URL}/customers/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            const user = await response.json();
            localStorage.setItem('user', JSON.stringify(user));
            alert('Login successful!');
            window.location.href = 'index.html';
        } else {
            alert('Invalid credentials');
        }
    } catch (error) {
        console.error('Error logging in:', error);
    }
}

async function addToCart(menuId) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        showToast('Please login to place an order.', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }

    const orderData = {
        customerId: user.customerId,
        menuId: menuId,
        quantity: 1
    };

    try {
        const response = await fetch(`${API_URL}/orders/place`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            showToast('Item added to cart!', 'success');
            updateCartUI();
            openCart(); // Auto open cart to show feedback
        } else {
            const errorText = await response.text();
            console.error('Failed to add to cart:', errorText);
            showToast(`Failed: ${errorText}`, 'error');
            alert(`Server Error: ${errorText}`);
        }
    } catch (error) {
        console.error('Error placing order:', error);
        showToast(`Connection error: ${error.message}`, 'error');
        alert(`Failed to add to cart. Check console for details. Backend URL: ${API_URL}`);
    }
}

async function removeFromCart(orderId) {
    if (!confirm('Remove this item from cart?')) return;

    try {
        const response = await fetch(`${API_URL}/orders/${orderId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showToast('Item removed', 'info');
            updateCartUI();
        } else {
            showToast('Failed to remove item', 'error');
        }
    } catch (error) {
        console.error('Error removing item:', error);
        showToast('Error removing item', 'error');
    }
}

// Payment & Checkout
function showPaymentModal() {
    closeCart();

    // Remove existing modal if any to reset state
    const existingModal = document.getElementById('payment-modal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.id = 'payment-modal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Checkout</h2>
            </div>
            <form id="payment-form" class="payment-form">
                <label>Payment Method</label>
                <select id="payment-method" onchange="togglePaymentFields()" style="margin-bottom: 15px; padding: 8px; width: 100%;">
                    <option value="cod">Cash on Delivery</option>
                    <option value="card">Credit/Debit Card</option>
                </select>

                <div id="card-details" style="display: none;">
                    <label>Card Number</label>
                    <input type="text" id="card-num" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="19">
                    
                    <label>Card Holder Name</label>
                    <input type="text" id="card-holder" placeholder="Name on Card">

                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                        <div style="flex: 1;">
                            <label>Expiry Date</label>
                            <input type="text" id="card-expiry" placeholder="MM/YY" maxlength="5">
                        </div>
                        <div style="flex: 1;">
                            <label>CVV</label>
                            <input type="password" id="card-cvv" placeholder="123" maxlength="3">
                        </div>
                    </div>
                </div>

                <div class="modal-footer" style="padding-top: 15px;">
                    <button type="submit" class="btn btn-pay">Place Order</button>
                    <button type="button" class="btn cancel-btn" onclick="closePaymentModal()">Cancel</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('payment-form').onsubmit = handleCheckout;

    // Initialize state
    togglePaymentFields();

    modal.style.display = 'flex'; // Use flex to center with existing CSS
}

function togglePaymentFields() {
    const method = document.getElementById('payment-method').value;
    const cardDetails = document.getElementById('card-details');
    const inputs = cardDetails.querySelectorAll('input');

    if (method === 'card') {
        cardDetails.style.display = 'block';
        inputs.forEach(input => input.required = true);
    } else {
        cardDetails.style.display = 'none';
        inputs.forEach(input => input.required = false);
    }
}

function closePaymentModal() {
    const modal = document.getElementById('payment-modal');
    if (modal) modal.remove(); // Completely remove to reset next time
}

async function handleCheckout(event) {
    event.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) return;

    // Support logic for payload
    const method = document.getElementById('payment-method').value;
    const payload = {
        paymentMethod: method
    };

    if (method === 'card') {
        payload.cardNumber = document.getElementById('card-num').value;
        payload.cardHolderName = document.getElementById('card-holder').value;
        payload.expiryDate = document.getElementById('card-expiry').value;
        payload.cvv = parseInt(document.getElementById('card-cvv').value);
    }

    // Simulate payment processing
    const payBtn = event.target.querySelector('.btn-pay');
    const originalText = payBtn.innerText;
    payBtn.innerText = 'Processing...';
    payBtn.disabled = true;

    // Simulate 1.5s delay
    await new Promise(r => setTimeout(r, 1500));

    try {
        const response = await fetch(`${API_URL}/orders/checkout/${user.customerId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            showToast('Payment Successful! Order Placed. 🚀', 'success');
            closePaymentModal();
            updateCartUI(); // clears cart UI
            setTimeout(() => window.location.href = 'orders.html', 1500);
        } else {
            showToast('Checkout failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showToast('Something went wrong.', 'error');
    } finally {
        payBtn.innerText = originalText;
        payBtn.disabled = false;
    }
}

// Order History
function getTimelineHTML(currentStatus) {
    if (currentStatus === 'CANCELLED') return '<div style="color:red; font-weight:bold; margin-top:1rem; text-align:center;">Order Cancelled</div>';

    const steps = ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    const labels = ['Confirmed', 'Preparing', 'On Way', 'Delivered'];
    const icons = ['fa-check', 'fa-fire', 'fa-truck', 'fa-smile'];

    let currentIndex = steps.indexOf(currentStatus);
    // If status is e.g. PAYMENT_CONFIRMED, treat as CONFIRMED (index 0)
    if (currentStatus === 'PAYMENT_CONFIRMED') currentIndex = 0;
    if (currentIndex === -1) currentIndex = 0;

    let html = '<div class="timeline">';

    steps.forEach((step, index) => {
        let className = 'timeline-step';
        if (index < currentIndex) className += ' completed';
        if (index === currentIndex) className += ' active';

        html += `
            <div class="${className}">
                <div class="dot"><i class="fas ${icons[index]}"></i></div>
                <div class="label">${labels[index]}</div>
            </div>
        `;
    });

    html += '</div>';
    return html;
}

async function loadMyOrders() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/customer/${user.customerId}`);
        const orders = await response.json();
        const container = document.getElementById('orders-container');

        const historyOrders = orders.filter(o => o.orderStatus !== 'ADDED_TO_CART');

        container.innerHTML = '';
        if (historyOrders.length === 0) {
            container.innerHTML = '<p>No past orders found.</p>';
            return;
        }

        // Sort by id desc (newest first)
        historyOrders.sort((a, b) => b.orderId - a.orderId);

        historyOrders.forEach(order => {
            container.innerHTML += `
                <div class="order-card" style="display:block;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div class="order-info">
                            <h3>Order #${order.orderId}</h3>
                            <p class="order-detail">${order.menu.menuName} x ${order.quantity}</p>
                            <p class="order-detail">Total: ₹${order.menu.price * order.quantity}</p>
                            <p class="order-detail"><small>${new Date().toLocaleDateString()}</small></p>
                        </div>
                        <div class="order-status status-${order.orderStatus.toLowerCase()}">
                            ${order.orderStatus.replace(/_/g, ' ')}
                        </div>
                    </div>
                    <!-- Timeline -->
                    ${getTimelineHTML(order.orderStatus)}
                </div>
            `;
        });
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Update checklogin to include My Orders link
function checkLogin() {
    const user = JSON.parse(localStorage.getItem('user'));
    const nav = document.getElementById('nav-links');
    // If we're on a page without the dynamic nav container (e.g. some minimalist auth pages or if structure changed), skip.
    if (!nav) return;

    if (user) {
        nav.innerHTML = `
            <span>Hi, ${user.firstName}</span>
            <a href="index.html">Home</a>
            <a href="orders.html">My Orders</a>
            <a href="#" onclick="logout()">Logout</a>
        `;
        // Only update cart UI if elements exist
        if (document.getElementById('cart-items')) {
            updateCartUI();
        }
    } else {
        nav.innerHTML = `
            <a href="index.html">Home</a>
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
        `;
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Hook up checkout button in cart
document.addEventListener('click', function (e) {
    if (e.target && e.target.classList.contains('btn-checkout')) {
        const user = JSON.parse(localStorage.getItem('user'));
        const cartCount = document.getElementById('cart-count')?.innerText;
        if (cartCount == '0') {
            alert("Cart is empty");
            return;
        }
        showPaymentModal();
    }
});

// Theme Management
function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-icon');
    if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        icon.style.color = theme === 'dark' ? '#f1c40f' : 'var(--secondary-color)';
    }
}

// Mobile Menu
function toggleMobileMenu() {
    const nav = document.getElementById('nav-links');
    if (nav) {
        nav.classList.toggle('active');
    }
}

// Global Init
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    if (document.getElementById('menu-container')) {
        fetchMenu();
    }
    if (document.getElementById('orders-container')) {
        loadMyOrders();
    }
    checkLogin();
});
