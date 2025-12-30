package com.foody;

import com.foody.model.Menu;
import com.foody.model.Restaurant;
import com.foody.repository.MenuRepository;
import com.foody.repository.RestaurantRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class DataSeeder implements CommandLineRunner {

    private final MenuRepository menuRepository;
    private final RestaurantRepository restaurantRepository;

    public DataSeeder(MenuRepository menuRepository, RestaurantRepository restaurantRepository) {
        this.menuRepository = menuRepository;
        this.restaurantRepository = restaurantRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (menuRepository.count() == 0) {
            System.out.println("Seeding menu data...");
            
            Menu m1 = new Menu(); m1.setMenuName("American Pizza"); m1.setPrice(350); m1.setImageUrl("pizza1.jpg");
            Menu m2 = new Menu(); m2.setMenuName("Veg Pizza"); m2.setPrice(250); m2.setImageUrl("pizza2.jpg");
            Menu m3 = new Menu(); m3.setMenuName("Chicken Burger"); m3.setPrice(80); m3.setImageUrl("burger1.jpg");
            Menu m4 = new Menu(); m4.setMenuName("Chocolate Mousse"); m4.setPrice(250); m4.setImageUrl("chocolate.jpg");
            Menu m5 = new Menu(); m5.setMenuName("Veg Burger"); m5.setPrice(50); m5.setImageUrl("burger.jpg");
            Menu m6 = new Menu(); m6.setMenuName("Naugat Mousse"); m6.setPrice(300); m6.setImageUrl("naugatmoose.jpg");
            // Added Tacos from new set
            Menu m7 = new Menu(); m7.setMenuName("Special Tacos"); m7.setPrice(150); m7.setImageUrl("tacos.png");

            menuRepository.saveAll(Arrays.asList(m1, m2, m3, m4, m5, m6, m7));
            System.out.println("Menu data seeded successfully!");
        }
        
        if (restaurantRepository.count() == 0) {
            System.out.println("Seeding admin data...");
            Restaurant admin = new Restaurant();
            admin.setFirstName("Admin");
            admin.setLastName("User");
            admin.setPassword("admin123");
            admin.setDesignation(Restaurant.Designation.ADMIN);
            restaurantRepository.save(admin);
            System.out.println("Admin seeded. Login with ID: 1, Password: admin123");
        }
    }
}
