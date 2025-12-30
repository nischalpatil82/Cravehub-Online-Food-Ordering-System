package com.foody.controller;

import com.foody.dto.CheckoutRequest;
import com.foody.model.*;
import com.foody.repository.*;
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
    private OrdersRepository ordersRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private MenuRepository menuRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentDetailsRepository paymentDetailsRepository;

    @PostMapping("/place")
    public ResponseEntity<?> placeOrder(@RequestBody com.foody.dto.PlaceOrderRequest orderData) {
        Integer customerId = orderData.getCustomerId();
        Integer menuId = orderData.getMenuId();
        Integer quantity = orderData.getQuantity();

        if (customerId == null || menuId == null || quantity == null) {
            return ResponseEntity.badRequest().body("Missing required fields");
        }

        Customer customer = customerRepository.findById(customerId).orElse(null);
        Menu menu = menuRepository.findById(menuId).orElse(null);

        if (customer == null || menu == null) {
            return ResponseEntity.badRequest().body("Invalid Customer or Menu ID");
        }

        // Check if item already exists in cart
        List<Orders> existingOrders = ordersRepository.findByCustomerAndMenuAndOrderStatus(
                customer, menu, Orders.OrderStatus.ADDED_TO_CART);

        if (!existingOrders.isEmpty()) {
            Orders existingOrder = existingOrders.get(0);
            existingOrder.setQuantity(existingOrder.getQuantity() + quantity);
            return ResponseEntity.ok(ordersRepository.save(existingOrder));
        }

        Orders order = new Orders();
        order.setCustomer(customer);
        order.setMenu(menu);
        order.setQuantity(quantity);
        order.setOrderStatus(Orders.OrderStatus.ADDED_TO_CART); // Default status

        return ResponseEntity.ok(ordersRepository.save(order));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> getCustomerOrders(@PathVariable Integer customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.badRequest().body("Invalid Customer ID");
        }
        return ResponseEntity.ok(ordersRepository.findByCustomer(customer));
    }

    @GetMapping("/cart/{customerId}")
    public ResponseEntity<?> getCart(@PathVariable Integer customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.badRequest().body("Invalid Customer ID");
        }
        return ResponseEntity.ok(ordersRepository.findByCustomerAndOrderStatus(customer, Orders.OrderStatus.ADDED_TO_CART));
    }

    @PostMapping("/checkout/{customerId}")
    public ResponseEntity<?> checkout(@PathVariable Integer customerId, @RequestBody(required = false) CheckoutRequest checkoutRequest) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.badRequest().body("Invalid Customer ID");
        }
        List<Orders> cartItems = ordersRepository.findByCustomerAndOrderStatus(customer, Orders.OrderStatus.ADDED_TO_CART);
        if (cartItems.isEmpty()) {
            return ResponseEntity.badRequest().body("Cart is empty");
        }

        // Save Payment Details if Card
        if (checkoutRequest != null && "card".equalsIgnoreCase(checkoutRequest.getPaymentMethod())) {
            PaymentDetails details = new PaymentDetails();
            details.setCustomer(customer);
            details.setCardNumber(checkoutRequest.getCardNumber());
            details.setCardHolderName(checkoutRequest.getCardHolderName());
            details.setCvv(checkoutRequest.getCvv());

            // Parse Expiry MM/YY
            try {
                String[] exp = checkoutRequest.getExpiryDate().split("/");
                details.setExpMonth(Integer.parseInt(exp[0]));
                details.setExpYear(Integer.parseInt(exp[1]));
            } catch (Exception e) {
                // Handle parsing error quietly or default
            }
            paymentDetailsRepository.save(details);
        }

        for (Orders order : cartItems) {
            // Update Order Status
            // Use PAYMENT_CONFIRMED to match SQL view constraint
            order.setOrderStatus(Orders.OrderStatus.PAYMENT_CONFIRMED);
            ordersRepository.save(order);

            // Create Payment Record
            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setPaymentStatus(Payment.PaymentStatus.CONFIRMED);

            if (checkoutRequest != null && "card".equalsIgnoreCase(checkoutRequest.getPaymentMethod())) {
                payment.setPaymentType(Payment.PaymentType.ONLINE_PAYMENT);
            } else {
                payment.setPaymentType(Payment.PaymentType.CASH_ON_DELIVERY);
            }
            paymentRepository.save(payment);
        }
        return ResponseEntity.ok("Order placed successfully");
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Integer orderId, @RequestBody Map<String, String> statusData) {
        Orders order = ordersRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.badRequest().body("Invalid Order ID");
        }
        try {
            Orders.OrderStatus status = Orders.OrderStatus.valueOf(statusData.get("status"));
            order.setOrderStatus(status);
            return ResponseEntity.ok(ordersRepository.save(order));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid Status");
        }
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<?> deleteOrder(@PathVariable Integer orderId) {
        if (!ordersRepository.existsById(orderId)) {
            return ResponseEntity.badRequest().body("Order not found");
        }
        ordersRepository.deleteById(orderId);
        return ResponseEntity.ok("Order deleted successfully");
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllOrders() {
        return ResponseEntity.ok(ordersRepository.findAll());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getOrdersByStatus(@PathVariable String status) {
        try {
            Orders.OrderStatus orderStatus = Orders.OrderStatus.valueOf(status);
            return ResponseEntity.ok(ordersRepository.findByOrderStatus(orderStatus));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid Status");
        }
    }
}
