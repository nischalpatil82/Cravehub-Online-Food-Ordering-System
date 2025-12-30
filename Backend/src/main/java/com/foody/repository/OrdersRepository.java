package com.foody.repository;

import com.foody.model.Orders;
import com.foody.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrdersRepository extends JpaRepository<Orders, Integer> {

    List<Orders> findByCustomer(Customer customer);

    List<Orders> findByCustomerAndOrderStatus(Customer customer, Orders.OrderStatus status);

    List<Orders> findByOrderStatus(Orders.OrderStatus status);

    List<Orders> findByCustomerAndMenuAndOrderStatus(Customer customer, com.foody.model.Menu menu, Orders.OrderStatus status);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(o.quantity * m.price) FROM Orders o JOIN o.menu m WHERE o.orderStatus <> 'ADDED_TO_CART'")
    Double calculateTotalRevenue();

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(o) FROM Orders o WHERE o.orderStatus <> 'ADDED_TO_CART'")
    Long countTotalOrders();
}
