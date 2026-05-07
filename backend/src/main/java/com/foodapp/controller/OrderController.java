package com.foodapp.controller;

import com.foodapp.model.Order;
import com.foodapp.model.OrderItem;
import com.foodapp.model.User;
import com.foodapp.repository.FoodItemRepository;
import com.foodapp.repository.OrderRepository;
import com.foodapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @PostMapping("/place")
    public ResponseEntity<?> placeOrder(@RequestBody Map<String, Object> orderRequest) {
        try {
            Long userId = Long.valueOf(orderRequest.get("userId").toString());
            String address = (String) orderRequest.get("address");
            List<Map<String, Object>> items = (List<Map<String, Object>>) orderRequest.get("items");

            User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

            Order order = new Order();
            order.setUser(user);
            order.setDeliveryAddress(address);
            
            double total = 0;
            for (Map<String, Object> item : items) {
                Long foodId = Long.valueOf(item.get("id").toString());
                Integer qty = Integer.valueOf(item.get("qty").toString());
                double price = Double.valueOf(item.get("price").toString());
                
                OrderItem oi = new OrderItem();
                oi.setOrder(order);
                oi.setFoodItem(foodItemRepository.findById(foodId).get());
                oi.setQuantity(qty);
                oi.setPrice(price);
                
                if (order.getItems() == null) order.setItems(new java.util.ArrayList<>());
                order.getItems().add(oi);
                total += price * qty;
            }
            
            order.setTotalPrice(total);
            return ResponseEntity.ok(orderRepository.save(order));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error placing order: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public List<Order> getUserOrders(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        return orderRepository.findByUserOrderByOrderDateDesc(user);
    }
}
