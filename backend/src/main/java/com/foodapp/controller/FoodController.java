package com.foodapp.controller;

import com.foodapp.model.FoodItem;
import com.foodapp.model.Restaurant;
import com.foodapp.repository.FoodItemRepository;
import com.foodapp.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class FoodController {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @GetMapping("/restaurants")
    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }

    @GetMapping("/restaurants/search")
    public List<Restaurant> searchRestaurants(@RequestParam String query) {
        return restaurantRepository.findByNameContainingIgnoreCase(query);
    }

    @GetMapping("/restaurants/{id}")
    public Restaurant getRestaurantById(@PathVariable Long id) {
        return restaurantRepository.findById(id).orElse(null);
    }

    @GetMapping("/food/search")
    public List<FoodItem> searchFood(@RequestParam String query) {
        return foodItemRepository.findByNameContainingIgnoreCase(query);
    }

    // Recommendation Endpoints
    @GetMapping("/recommendations/mood")
    public List<FoodItem> getRecommendationsByMood(@RequestParam String mood) {
        return foodItemRepository.findByMoodTag(mood);
    }

    @GetMapping("/recommendations/calories")
    public List<FoodItem> getRecommendationsByCalories(@RequestParam Integer maxCalories) {
        return foodItemRepository.findByCaloriesLessThanEqual(maxCalories);
    }

    @GetMapping("/recommendations/protein")
    public List<FoodItem> getRecommendationsByProtein(@RequestParam Double minProtein) {
        return foodItemRepository.findByProteinGGreaterThanEqual(minProtein);
    }
}
