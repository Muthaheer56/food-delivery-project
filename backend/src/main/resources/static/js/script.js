const API_BASE_URL = window.location.origin + '/api';
let cart = [];
let currentUser = JSON.parse(localStorage.getItem('user')) || null;

document.addEventListener('DOMContentLoaded', () => {
    console.log(">>> [APP] Initializing SmartFood Premium...");
    updateAuthState();
    fetchRestaurants();
    loadAllFoodForPlanner();
});

// --- AUTHENTICATION ---
function updateAuthState() {
    const loginGate = document.getElementById('loginGate');
    const mainApp = document.getElementById('mainApp');
    
    if (currentUser) {
        console.log(">>> [AUTH] User logged in:", currentUser.email);
        loginGate.style.display = 'none';
        mainApp.style.display = 'block';
        document.body.classList.remove('auth-required');
        document.getElementById('userNameNav').textContent = currentUser.fullName.split(' ')[0];
        
        // Fill Dashboard Info
        document.getElementById('dashName').textContent = currentUser.fullName;
        document.getElementById('dashEmail').textContent = currentUser.email;
        document.getElementById('dashPhone').textContent = currentUser.phoneNumber || 'N/A';
        
        // Load initial food view
        filterByMood('happy', document.querySelector('.pill'));
    } else {
        console.log(">>> [AUTH] No active session. Showing login gate.");
        loginGate.style.display = 'flex';
        mainApp.style.display = 'none';
        document.body.classList.add('auth-required');
    }
}

function switchAuthTab(tab) {
    const isLogin = tab === 'login';
    document.querySelectorAll('.auth-tab').forEach((btn, idx) => {
        btn.classList.toggle('active', (isLogin && idx === 0) || (!isLogin && idx === 1));
    });
    document.getElementById('gateLoginForm').style.display = isLogin ? 'block' : 'none';
    document.getElementById('gateRegisterForm').style.display = isLogin ? 'none' : 'block';
}

async function handleLogin(event) {
    event.preventDefault();
    const loginId = document.getElementById('gateLoginId').value;
    const loginPass = document.getElementById('gateLoginPass').value;

    console.log('>>> [AUTH] Attempting login for:', loginId);

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginId, password: loginPass })
        });

        if (response.ok) {
            currentUser = await response.json();
            localStorage.setItem('user', JSON.stringify(currentUser));
            updateAuthState();
        } else {
            const errorMsg = await response.text();
            alert(errorMsg || 'Invalid credentials. Use test@foodapp.com / password123');
        }
    } catch (err) {
        console.error('Login error:', err);
        alert('Server Connection Error. Ensure backend is running on port 8080.');
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const user = {
        fullName: document.getElementById('gateRegName').value,
        email: document.getElementById('gateRegEmail').value,
        phoneNumber: document.getElementById('gateRegPhone').value,
        password: document.getElementById('gateRegPass').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });

        if (response.ok) {
            alert('Account created! You can now sign in.');
            switchAuthTab('login');
        } else {
            const msg = await response.text();
            alert(msg);
        }
    } catch (err) {
        alert('Server Connection Error.');
    }
}

function logout() {
    localStorage.removeItem('user');
    currentUser = null;
    window.location.reload();
}

// --- RESTAURANTS & FOOD ---
async function fetchRestaurants() {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants`);
        if (!response.ok) throw new Error("Failed to fetch restaurants");
        const data = await response.json();
        renderRestaurants(data);
    } catch (err) { console.error(">>> [API] Error:", err); }
}

function renderRestaurants(restaurants) {
    const container = document.getElementById('restaurantList');
    if (!container) return;
    
    container.innerHTML = restaurants.map(res => `
        <div class="pro-card" onclick="viewMenu(${res.id})">
            <div class="img-box">
                <img src="${res.imageUrl}" onerror="this.src='https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=500&q=60'">
                <span class="tag">Free Delivery</span>
            </div>
            <div class="info">
                <h3>${res.name}</h3>
                <p class="cuisine">${res.cuisine}</p>
                <div class="footer">
                    <div class="rating-box"><i class="fas fa-star"></i> ${res.rating}</div>
                    <div class="delivery-info">${res.deliveryTime}</div>
                </div>
            </div>
        </div>
    `).join('');
}

async function viewMenu(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/${id}`);
        const res = await response.json();
        if (res.menu) {
            renderFood(res.menu, `Menu: ${res.name}`);
            document.querySelector('.smart-rec').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (err) { console.error(err); }
}

function renderFood(items, title = "Personalized for You") {
    const container = document.getElementById('recommendationResults');
    const titleEl = document.querySelector('.smart-rec h2');
    if (titleEl) titleEl.textContent = title;
    
    if (!items || items.length === 0) {
        container.innerHTML = '<p style="padding:2rem; color:var(--gray);">No items found in this category.</p>';
        return;
    }

    container.innerHTML = items.map(item => `
        <div class="pro-card">
            <div class="img-box">
                <img src="${item.imageUrl}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=60'">
                <span class="tag">$${item.price}</span>
            </div>
            <div class="info">
                <h3>${item.name}</h3>
                <p class="cuisine">${item.description}</p>
                <div class="footer">
                    <div class="delivery-info"><i class="fas fa-fire"></i> ${item.calories} kcal</div>
                    <button onclick="addToCart(${item.id}, '${item.name}', ${item.price})" class="rating-box" style="background: var(--primary); border:none; cursor:pointer; padding: 8px 15px;">Add +</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function filterByMood(mood, el) {
    if (el) {
        document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        el.classList.add('active');
    }
    try {
        const response = await fetch(`${API_BASE_URL}/recommendations/mood?mood=${mood}`);
        const data = await response.json();
        renderFood(data, `Vibe: ${mood.charAt(0).toUpperCase() + mood.slice(1)}`);
    } catch (err) { console.error(err); }
}

// --- CART LOGIC ---
function toggleCart() {
    document.getElementById('cartSidebar').classList.toggle('active');
}

function addToCart(id, name, price) {
    const item = cart.find(i => i.id === id);
    if (item) item.qty++;
    else cart.push({ id, name, price, qty: 1 });
    updateUI();
    
    if (cart.length === 1) toggleCart();
}

function updateUI() {
    const container = document.getElementById('cartItems');
    container.innerHTML = cart.map(i => `
        <div style="display:flex; justify-content:space-between; margin-bottom:1.5rem; align-items:center;">
            <div>
                <h4 style="font-weight:800; font-size:1rem;">${i.name}</h4>
                <p style="font-size:0.85rem; color:var(--gray);">$${i.price} x ${i.qty}</p>
            </div>
            <i class="fas fa-trash" style="color:var(--primary); cursor:pointer;" onclick="remove(${i.id})"></i>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    document.getElementById('cartTotal').textContent = total.toFixed(2);
    document.getElementById('cartCount').textContent = cart.reduce((sum, i) => sum + i.qty, 0);
}

function remove(id) {
    cart = cart.filter(i => i.id !== id);
    updateUI();
}

// --- CHECKOUT & DASHBOARD ---
function toggleDashboard() {
    document.getElementById('dashboardModal').style.display = 'block';
    switchDashTab('profile');
}

function switchDashTab(tab) {
    const isProfile = tab === 'profile';
    document.querySelectorAll('.dash-tab').forEach((btn, idx) => {
        btn.classList.toggle('active', (isProfile && idx === 0) || (!isProfile && idx === 1));
    });
    document.getElementById('profileSection').style.display = isProfile ? 'block' : 'none';
    document.getElementById('ordersSection').style.display = isProfile ? 'none' : 'block';
    
    if (!isProfile) loadOrderHistory();
}

async function loadOrderHistory() {
    const container = document.getElementById('orderHistoryList');
    try {
        const response = await fetch(`${API_BASE_URL}/orders/user/${currentUser.id}`);
        const orders = await response.json();
        
        if (orders.length === 0) {
            container.innerHTML = '<p>You haven\'t placed any orders yet.</p>';
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="order-item-history" style="background:#f8f9fa; padding:1.5rem; border-radius:12px; margin-bottom:1rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
                    <span style="font-weight:800; color:var(--primary);">Order #${order.id}</span>
                    <span style="color:var(--gray); font-size:0.8rem;">${new Date(order.orderDate).toLocaleDateString()}</span>
                </div>
                <p style="font-size:0.9rem; margin-bottom:0.5rem;"><strong>Items:</strong> ${order.items.map(i => `${i.foodItem.name} (x${i.quantity})`).join(', ')}</p>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-weight:700;">Total: $${order.totalPrice.toFixed(2)}</span>
                    <span style="background:#e3faf3; color:#2ed573; padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:800;">${order.status}</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = '<p>Error loading orders.</p>';
    }
}

function showCheckout() {
    if (cart.length === 0) return alert('Bag is empty!');
    document.getElementById('checkoutModal').style.display = 'block';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

async function processPayment(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.textContent = "Processing Order...";
    btn.disabled = true;

    const orderData = {
        userId: currentUser.id,
        address: document.getElementById('address').value,
        items: cart
    };

    try {
        const response = await fetch(`${API_BASE_URL}/orders/place`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert('Order Placed Successfully! View it in your profile.');
            cart = [];
            updateUI();
            closeModal('checkoutModal');
            toggleCart();
        } else {
            alert('Failed to place order.');
        }
    } catch (err) {
        alert('Server Error.');
    } finally {
        btn.textContent = "Place Order";
        btn.disabled = false;
    }
}

// --- UTILS ---
let searchTimeout;
async function search() {
    clearTimeout(searchTimeout);
    const q = document.getElementById('searchInput').value;
    if (q.length < 2) return;

    searchTimeout = setTimeout(async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/food/search?query=${q}`);
            const data = await res.json();
            renderFood(data, `Results for "${q}"`);
        } catch (err) { console.error(err); }
    }, 500);
}

async function loadAllFoodForPlanner() {
    try {
        const response = await fetch(`${API_BASE_URL}/food/search?query=`);
        const food = await response.json();
        ['breakfastSelect', 'lunchSelect', 'dinnerSelect'].forEach(s => {
            const el = document.getElementById(s);
            if (el) el.innerHTML = '<option value="">Select Meal</option>' + 
                food.map(f => `<option value="${f.name}">${f.name}</option>`).join('');
        });
    } catch (err) { console.error(err); }
}

function savePlan() {
    const date = document.getElementById('planDate').value;
    if (!date) return alert('Select a date');
    alert('Meal plan saved!');
}
