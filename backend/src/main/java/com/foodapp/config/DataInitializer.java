package com.foodapp.config;

import com.foodapp.model.FoodItem;
import com.foodapp.model.Restaurant;
import com.foodapp.model.User;
import com.foodapp.repository.FoodItemRepository;
import com.foodapp.repository.RestaurantRepository;
import com.foodapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // 1. Seed Default User
        if (userRepository.findByEmail("test@foodapp.com").isEmpty()) {
            User defaultUser = new User();
            defaultUser.setFullName("Muthaheer User");
            defaultUser.setEmail("test@foodapp.com");
            defaultUser.setPassword("password123");
            defaultUser.setPhoneNumber("9876543210");
            defaultUser.setAddress("123 Food Street, Smart City");
            userRepository.save(defaultUser);
            System.out.println(">>> [SUCCESS] Default user created: test@foodapp.com / password123");
        }

        // 2. Seed Restaurants & Food (Only if empty)
        if (restaurantRepository.count() == 0) {
            System.out.println(">>> [INFO] Seeding professional food data...");

            Restaurant r1 = createRes("The Burger House", "Gourmet Burgers, American", 4.5, "25-35 min", "images/burger_restaurant.jpg");
            Restaurant r2 = createRes("Sushi Zen Master", "Japanese, Seafood", 4.8, "35-50 min", "images/sushi_restaurant.jpg");
            Restaurant r3 = createRes("Italian Trattoria", "Authentic Italian, Pasta", 4.3, "30-45 min", "images/pasta_restaurant.jpg");
            Restaurant r4 = createRes("Green & Fresh", "Healthy, Salads, Vegan", 4.6, "15-25 min", "images/healthy_restaurant.jpg");
            Restaurant r5 = createRes("Royal Biryani Point", "North Indian, Mughlai", 4.7, "40-55 min", "images/biryani_restaurant.jpg");
            Restaurant r6 = createRes("Taco Fiesta", "Mexican, Street Food", 4.4, "20-30 min", "images/taco_restaurant.jpg");

            foodItemRepository.saveAll(Arrays.asList(
                createFood(r1, "Signature Truffle Burger", "Premium beef patty, black truffle aioli, swiss cheese.", 14.99, "Burgers", 720, 32.0, "happy", "images/cheeseburger.jpg"),
                createFood(r1, "Crispy Avocado Burger", "Plant-based patty, fresh avocado, spicy mayo.", 12.99, "Burgers", 580, 18.0, "energetic", "images/veggie_burger.jpg"),
                createFood(r2, "Premium Salmon Set", "8 pieces of fresh Atlantic salmon nigiri.", 22.50, "Sushi", 420, 28.0, "calm", "images/salmon_nigiri.jpg"),
                createFood(r3, "Wild Mushroom Risotto", "Creamy arborio rice with porcini mushrooms.", 18.99, "Pasta", 650, 12.0, "comfort", "images/carbonara.jpg"),
                createFood(r4, "Superfood Quinoa Bowl", "Quinoa, kale, roasted sweet potato.", 13.50, "Salads", 380, 14.0, "energetic", "images/quinoa_salad.jpg"),
                createFood(r5, "Hyderabadi Dum Biryani", "Slow-cooked aromatic basmati rice with lamb.", 19.99, "Main Course", 890, 42.0, "happy", "images/biryani.jpg"),
                createFood(r6, "Al Pastor Tacos", "Three traditional pork tacos with pineapple.", 11.50, "Tacos", 450, 24.0, "energetic", "images/tacos.jpg")
            ));
            System.out.println(">>> [SUCCESS] Database seeded with professional food entries.");
        }
    }

    private Restaurant createRes(String name, String cuisine, double rating, String time, String img) {
        Restaurant r = new Restaurant();
        r.setName(name);
        r.setCuisine(cuisine);
        r.setRating(rating);
        r.setDeliveryTime(time);
        r.setImageUrl(img);
        return restaurantRepository.save(r);
    }

    private FoodItem createFood(Restaurant r, String name, String desc, double price, String cat, int cal, double pro, String mood, String img) {
        FoodItem f = new FoodItem();
        f.setRestaurant(r);
        f.setName(name);
        f.setDescription(desc);
        f.setPrice(price);
        f.setCategory(cat);
        f.setCalories(cal);
        f.setProteinG(pro);
        f.setMoodTag(mood);
        f.setImageUrl(img);
        return f;
    }
}
