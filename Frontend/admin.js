const API_URL = 'http://localhost:8080/api';

// Check if already logged in
const adminUser = JSON.parse(localStorage.getItem('adminUser'));
if (adminUser) {
    showDashboard();
}

async function adminLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(`${API_URL}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            const user = await response.json();
            localStorage.setItem('adminUser', JSON.stringify(user));
            showDashboard();
        } else {
            alert('Invalid Admin ID or Password');
        }
    } catch (err) {
        console.error(err);
        alert('Login failed. Is backend running?');
    }
}

function showDashboard() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    loadDashboardStats();
    loadOrders(); // Default view
}

function adminLogout() {
    localStorage.removeItem('adminUser');
    window.location.reload();
}

function showSection(sectionId) {
    // Hide all
    document.getElementById('orders-section').style.display = 'none';
    document.getElementById('menu-section').style.display = 'none';

    // Toggle Stats
    const statsContainer = document.querySelector('.stats-container');
    if (statsContainer) statsContainer.style.display = (sectionId === 'orders') ? 'grid' : 'none';

    // Show target
    document.getElementById(`${sectionId}-section`).style.display = 'block';

    // Update Sidebar Active state
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    // event.target might be null if called manually, but here it's click
    if (event && event.target) event.target.classList.add('active');

    if (sectionId === 'orders') {
        loadDashboardStats();
        loadOrders();
    }
    if (sectionId === 'menu') loadMenu();
}

async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_URL}/admin/stats`);
        if (res.ok) {
            const stats = await res.json();
            document.getElementById('stat-revenue').innerText = '₹' + stats.totalRevenue;
            document.getElementById('stat-orders').innerText = stats.totalOrders;
            document.getElementById('stat-customers').innerText = stats.totalCustomers;
        }
    } catch (e) {
        console.error("Failed to load stats", e);
    }
}

// --- Orders Logic ---
async function loadOrders() {
    try {
        const res = await fetch(`${API_URL}/orders/all`);
        if (!res.ok) throw new Error('Failed to fetch orders');

        const orders = await res.json();
        const tbody = document.getElementById('orders-table-body');

        // Filter out 'ADDED_TO_CART'
        const visibleOrders = orders.filter(o => o.orderStatus !== 'ADDED_TO_CART');

        // Sort by ID desc
        visibleOrders.sort((a, b) => b.orderId - a.orderId);

        tbody.innerHTML = '';

        if (visibleOrders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">No orders found.</td></tr>';
            return;
        }

        visibleOrders.forEach(order => {
            const customerName = order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'Unknown';
            const menuName = order.menu ? order.menu.menuName : 'Unknown Item';
            const total = (order.menu && order.quantity) ? (order.menu.price * order.quantity) : 0;

            const statuses = ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
            let options = '';
            statuses.forEach(s => {
                const selected = order.orderStatus === s ? 'selected' : '';
                options += `<option value="${s}" ${selected}>${s.replace(/_/g, ' ')}</option>`;
            });

            tbody.innerHTML += `
                <tr>
                    <td>#${order.orderId}</td>
                    <td>${customerName}</td>
                    <td>${menuName} x ${order.quantity}</td>
                    <td>
                        <select onchange="updateOrderStatus(${order.orderId}, this.value)" style="padding:5px; border-radius:5px;">
                            ${options}
                        </select>
                    </td>
                    <td>₹${total}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('orders-table-body').innerHTML =
            '<tr><td colspan="5" style="text-align:center; color:red">Error loading orders.</td></tr>';
    }
}

async function updateOrderStatus(orderId, newStatus) {
    if (!confirm(`Update order #${orderId} to ${newStatus}?`)) {
        loadOrders(); // Revert
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });

        if (response.ok) {
            // refresh stats
            loadDashboardStats();
        } else {
            const errorMsg = await response.text();
            alert(`Failed to update status: ${errorMsg}`);
            loadOrders();
        }
    } catch (error) {
        console.error('Error updating status:', error);
        alert('Error updating status');
        loadOrders();
    }
}

// --- Menu Logic ---
async function loadMenu() {
    const res = await fetch(`${API_URL}/menu`);
    const items = await res.json();
    const tbody = document.getElementById('menu-table-body');
    tbody.innerHTML = '';

    items.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td>${item.menuId}</td>
                <td><img src="images/${item.imageUrl || 'default.jpg'}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                <td>${item.menuName}</td>
                <td>₹${item.price}</td>
                <td>
                    <button class="btn btn-sm btn-edit" onclick="editMenu(${item.menuId}, '${item.menuName}', ${item.price}, '${item.imageUrl || ''}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteMenu(${item.menuId})">Delete</button>
                </td>
            </tr>
        `;
    });
}

function openMenuModal() {
    document.getElementById('menu-modal').style.display = 'flex';
    document.getElementById('menu-id').value = ''; // clear for new
    document.getElementById('menu-name').value = '';
    document.getElementById('menu-price').value = '';
    document.getElementById('menu-image').value = '';
    document.getElementById('modal-title').innerText = 'Add Menu Item';
}

function closeMenuModal() {
    document.getElementById('menu-modal').style.display = 'none';
}

function editMenu(id, name, price, img) {
    document.getElementById('menu-modal').style.display = 'flex';
    document.getElementById('menu-id').value = id;
    document.getElementById('menu-name').value = name;
    document.getElementById('menu-price').value = price;
    document.getElementById('menu-image').value = img;
    document.getElementById('modal-title').innerText = 'Edit Item';
}

async function deleteMenu(id) {
    if (confirm('Are you sure?')) {
        await fetch(`${API_URL}/menu/${id}`, { method: 'DELETE' });
        loadMenu();
    }
}

async function saveMenuItem(event) {
    event.preventDefault();
    const id = document.getElementById('menu-id').value;
    const name = document.getElementById('menu-name').value;
    const price = document.getElementById('menu-price').value;
    const imageUrl = document.getElementById('menu-image').value;

    const body = { menuName: name, price: price, imageUrl: imageUrl };

    if (id) { // Update
        await fetch(`${API_URL}/menu/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
    } else { // Create
        await fetch(`${API_URL}/menu`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
    }
    closeMenuModal();
    loadMenu();
}
