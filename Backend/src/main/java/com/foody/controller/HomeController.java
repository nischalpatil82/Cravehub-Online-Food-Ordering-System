package com.foody.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "Foody Backend is running! 🚀<br>To use the application, please open the <b>Frontend/index.html</b> file in your browser.";
    }
}
