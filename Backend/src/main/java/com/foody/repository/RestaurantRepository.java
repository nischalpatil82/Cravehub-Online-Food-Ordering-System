package com.foody.repository;

import com.foody.model.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RestaurantRepository extends JpaRepository<Restaurant, Integer> {

    Optional<Restaurant> findByRestaurantId(Integer restaurantId);
    // In case they login by name? The original used ID maybe? Use ID for simplicity as it is unique.
    // Actually typically admins login with ID/Password.
}
