package com.foody.controller;

import com.foody.model.Customer;
import com.foody.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "*")
public class CustomerController {

    @Autowired
    private CustomerRepository customerRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Customer customer) {
        if (customerRepository.findByEmailId(customer.getEmailId()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists");
        }
        return ResponseEntity.ok(customerRepository.save(customer));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        Optional<Customer> customer = customerRepository.findByEmailId(loginData.get("email"));
        if (customer.isPresent() && customer.get().getPassword().equals(loginData.get("password"))) {
            return ResponseEntity.ok(customer.get());
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable Integer id, @RequestBody Customer customerDetails) {
        Optional<Customer> customerOptional = customerRepository.findById(id);
        if (customerOptional.isPresent()) {
            Customer customer = customerOptional.get();
            customer.setFirstName(customerDetails.getFirstName());
            customer.setLastName(customerDetails.getLastName());
            customer.setPhoneNo(customerDetails.getPhoneNo());
            customer.setState(customerDetails.getState());
            customer.setCity(customerDetails.getCity());
            customer.setLandmark(customerDetails.getLandmark());
            customer.setPincode(customerDetails.getPincode());
            if (customerDetails.getPassword() != null && !customerDetails.getPassword().isEmpty()) {
                customer.setPassword(customerDetails.getPassword());
            }
            return ResponseEntity.ok(customerRepository.save(customer));
        }
        return ResponseEntity.badRequest().body("Customer not found");
    }
}
