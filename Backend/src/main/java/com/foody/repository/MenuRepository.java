package com.foody.repository;

import com.foody.model.Menu;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepository extends JpaRepository<Menu, Integer> {

    java.util.List<Menu> findByMenuNameContainingIgnoreCase(String menuName);
}
