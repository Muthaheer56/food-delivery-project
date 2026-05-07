package com.foodapp.repository;

import com.foodapp.model.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
    List<FoodItem> findByNameContainingIgnoreCase(String name);
    List<FoodItem> findByMoodTag(String moodTag);
    List<FoodItem> findByCaloriesLessThanEqual(Integer calories);
    List<FoodItem> findByProteinG(Double protein);
    List<FoodItem> findByProteinGGreaterThanEqual(Double protein);
}
