const API_BASE_URL = 'http://localhost:8080/api';

document.addEventListener('DOMContentLoaded', () => {
    fetchRestaurants();
    loadAllFoodForPlanner();
    loadSavedPlans();
});

async function fetchRestaurants() {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants`);
        const restaurants = await response.json();
        displayRestaurants(restaurants);
    } catch (error) {
        console.error('Error fetching restaurants:', error);
    }
}

function displayRestaurants(restaurants) {
    const list = document.getElementById('restaurantList');
    list.innerHTML = '';
    if (!restaurants || restaurants.length === 0) {
        list.innerHTML = '<p>No restaurants found.</p>';
        return;
    }
    restaurants.forEach(res => {
        const card = `
            <div class="card" onclick="viewMenu(${res.id})">
                <img src="https://via.placeholder.com/300x150?text=${res.name}" alt="${res.name}">
                <div class="card-content">
                    <h3>${res.name}</h3>
                    <p>${res.cuisine}</p>
                    <p class="rating"><i class="fas fa-star"></i> ${res.rating || 'N/A'}</p>
                    <p><i class="fas fa-clock"></i> ${res.deliveryTime || 'N/A'}</p>
                    <button class="view-menu-btn">View Menu</button>
                </div>
            </div>
        `;
        list.innerHTML += card;
    });
}

async function viewMenu(restaurantId) {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/${restaurantId}`);
        const restaurant = await response.json();
        if (restaurant && restaurant.menu) {
            displayFoodRecommendations(restaurant.menu);
            document.getElementById('smart-recommendations').scrollIntoView({ behavior: 'smooth' });
            document.querySelector('#smart-recommendations h2').textContent = `Menu for ${restaurant.name}`;
        }
    } catch (error) {
        console.error('Error fetching menu:', error);
    }
}

async function search() {
    const query = document.getElementById('searchInput').value;
    if (!query) return fetchRestaurants();
    
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/search?query=${query}`);
        const restaurants = await response.json();
        displayRestaurants(restaurants);
    } catch (error) {
        console.error('Error searching:', error);
    }
}

async function getRecommendations() {
    const mood = document.getElementById('moodFilter').value;
    const calories = document.getElementById('calorieLimit').value;
    const protein = document.getElementById('proteinMin').value;

    let url = `${API_BASE_URL}/food/search?query=`; // Default empty search
    
    if (mood) {
        url = `${API_BASE_URL}/recommendations/mood?mood=${mood}`;
    } else if (calories) {
        url = `${API_BASE_URL}/recommendations/calories?maxCalories=${calories}`;
    } else if (protein) {
        url = `${API_BASE_URL}/recommendations/protein?minProtein=${protein}`;
    }

    try {
        const response = await fetch(url);
        const foodItems = await response.json();
        displayFoodRecommendations(foodItems);
    } catch (error) {
        console.error('Error getting recommendations:', error);
    }
}

function displayFoodRecommendations(foodItems) {
    const container = document.getElementById('recommendationResults');
    container.innerHTML = '';
    if (foodItems.length === 0) {
        container.innerHTML = '<p>No items found matching your criteria.</p>';
        return;
    }
    foodItems.forEach(item => {
        const card = `
            <div class="card">
                <img src="https://via.placeholder.com/300x150?text=${item.name}" alt="${item.name}">
                <div class="card-content">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <p><strong>$${item.price}</strong></p>
                    <div class="stats">
                        <span><i class="fas fa-fire"></i> ${item.calories} kcal</span>
                        <span><i class="fas fa-dumbbell"></i> ${item.proteinG}g protein</span>
                    </div>
                    <p><em>Tag: ${item.moodTag}</em></p>
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}

// Planner Logic
async function loadAllFoodForPlanner() {
    try {
        // Just fetch some items for the planner selects
        const response = await fetch(`${API_BASE_URL}/restaurants`);
        const restaurants = await response.json();
        let allFood = [];
        restaurants.forEach(r => {
            if (r.menu) allFood = [...allFood, ...r.menu];
        });

        // If no menu items found, try a general search or use dummy for demo
        if (allFood.length === 0) {
            // Fallback: get all food if possible or use seed data
            const foodRes = await fetch(`${API_BASE_URL}/food/search?query=`);
            allFood = await foodRes.json();
        }

        const selects = ['breakfastSelect', 'lunchSelect', 'dinnerSelect'];
        selects.forEach(id => {
            const select = document.getElementById(id);
            select.innerHTML = '<option value="">Choose a meal...</option>';
            allFood.forEach(food => {
                const opt = document.createElement('option');
                opt.value = food.name;
                opt.textContent = `${food.name} (${food.calories} cal)`;
                select.appendChild(opt);
            });
        });
    } catch (error) {
        console.error('Error loading planner food:', error);
    }
}

function savePlan() {
    const date = document.getElementById('planDate').value;
    const breakfast = document.getElementById('breakfastSelect').value;
    const lunch = document.getElementById('lunchSelect').value;
    const dinner = document.getElementById('dinnerSelect').value;

    if (!date || !breakfast || !lunch || !dinner) {
        alert('Please fill in all fields for the plan!');
        return;
    }

    const plan = { date, breakfast, lunch, dinner };
    let plans = JSON.parse(localStorage.getItem('foodPlans') || '[]');
    plans.push(plan);
    localStorage.setItem('foodPlans', JSON.stringify(plans));
    
    loadSavedPlans();
    alert('Plan saved successfully!');
}

function loadSavedPlans() {
    const container = document.getElementById('plansContainer');
    const plans = JSON.parse(localStorage.getItem('foodPlans') || '[]');
    container.innerHTML = '';
    
    plans.forEach((plan, index) => {
        const div = document.createElement('div');
        div.className = 'plan-item';
        div.style.borderBottom = '1px solid #eee';
        div.style.padding = '10px 0';
        div.innerHTML = `
            <strong>${plan.date}</strong><br>
            B: ${plan.breakfast} | L: ${plan.lunch} | D: ${plan.dinner}
        `;
        container.appendChild(div);
    });
}
