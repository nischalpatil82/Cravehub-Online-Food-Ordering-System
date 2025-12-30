package com.foody.controller;

import com.foody.model.Restaurant;
import com.foody.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class RestaurantController {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        String username = loginData.get("username");
        String password = loginData.get("password");

        // 1. Hardcoded Master Admin Check (for immediate access)
        if ("admin".equals(username) && "admin123".equals(password)) {
            Restaurant masterAdmin = new Restaurant();
            masterAdmin.setRestaurantId(0);
            masterAdmin.setFirstName("Master Administrator");
            masterAdmin.setDesignation(Restaurant.Designation.ADMIN);
            // Set other fields if necessary to avoid nulls
            return ResponseEntity.ok(masterAdmin);
        }

        // 2. Database Check (for other employees)
        try {
            Integer id = Integer.parseInt(username);
            Optional<Restaurant> admin = restaurantRepository.findByRestaurantId(id);
            if (admin.isPresent() && admin.get().getPassword().equals(password)) {
                return ResponseEntity.ok(admin.get());
            }
        } catch (NumberFormatException e) {
            // Not an ID, likely failed login or invalid format
        }

        return ResponseEntity.status(401).body("Invalid Admin ID or Password");
    }

    @PostMapping("/add-employee")
    public ResponseEntity<?> addEmployee(@RequestBody Restaurant employee) {
        return ResponseEntity.ok(restaurantRepository.save(employee));
    }

    @GetMapping("/employees")
    public ResponseEntity<?> getAllEmployees() {
        return ResponseEntity.ok(restaurantRepository.findAll());
    }

    @Autowired
    private com.foody.repository.OrdersRepository ordersRepository;

    @Autowired
    private com.foody.repository.CustomerRepository customerRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardStats() {
        java.util.Map<String, Object> stats = new java.util.HashMap<>();

        Double revenue = ordersRepository.calculateTotalRevenue();
        stats.put("totalRevenue", revenue != null ? revenue : 0.0);

        Long ordersCount = ordersRepository.countTotalOrders();
        stats.put("totalOrders", ordersCount != null ? ordersCount : 0);

        long customerCount = customerRepository.count();
        stats.put("totalCustomers", customerCount);

        return ResponseEntity.ok(stats);
    }
}
