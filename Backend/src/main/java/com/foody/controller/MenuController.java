package com.foody.controller;

import com.foody.model.Menu;
import com.foody.repository.MenuRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
@CrossOrigin(origins = "*")
public class MenuController {

    @Autowired
    private MenuRepository menuRepository;

    @GetMapping
    public List<Menu> getAllMenu() {
        return menuRepository.findAll();
    }

    @PostMapping
    public Menu addMenu(@RequestBody Menu menu) {
        return menuRepository.save(menu);
    }

    @PutMapping("/{id}")
    public Menu updateMenu(@PathVariable Integer id, @RequestBody Menu menu) {
        return menuRepository.findById(id).map(existing -> {
            existing.setMenuName(menu.getMenuName());
            existing.setPrice(menu.getPrice());
            if (menu.getImageUrl() != null) {
                existing.setImageUrl(menu.getImageUrl());
            }
            return menuRepository.save(existing);
        }).orElse(null);
    }

    @DeleteMapping("/{id}")
    public void deleteMenu(@PathVariable Integer id) {
        menuRepository.deleteById(id);
    }

    @GetMapping("/search")
    public List<Menu> searchMenu(@RequestParam String query) {
        return menuRepository.findByMenuNameContainingIgnoreCase(query);
    }
}
