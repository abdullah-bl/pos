# TinyPOS - MVP Test Checklist

## 1. Onboarding Flow ✅

### Owner Sign Up
- [ ] Open app
- [ ] Sign in with email
- [ ] Fill organization details:
  - [ ] Business name: "Test Restaurant"
  - [ ] Currency: SAR
  - [ ] Tax rate: 15%
  - [ ] Tax enabled: Yes
- [ ] Add first branch:
  - [ ] Branch name: "Main Branch"
  - [ ] City: "Riyadh"
- [ ] Complete onboarding
- [ ] ✅ Verify: Redirected to owner dashboard

### Expected Results:
- Organization created
- Default branch created
- Default category "General" created
- User redirected to dashboard

---

## 2. Product Management ✅

### Add Products
- [ ] Navigate to Products tab
- [ ] Click "Add Product" (+) button
- [ ] Fill product details:
  - [ ] Name: "Burger"
  - [ ] Price: 25.00
  - [ ] Category: General
  - [ ] Available: Yes
- [ ] Save product
- [ ] ✅ Verify: Product appears in list
- [ ] Add 2-3 more products

### Edit Product
- [ ] Tap on product card
- [ ] Edit name/price
- [ ] Save changes
- [ ] ✅ Verify: Changes reflected

### Delete Product
- [ ] Tap trash icon on product
- [ ] Confirm deletion
- [ ] ✅ Verify: Product removed

---

## 3. Staff Management ✅

### Add Staff
- [ ] Navigate to Staff tab
- [ ] Click "Add Staff" button
- [ ] Fill staff details:
  - [ ] Name: "Ahmad"
  - [ ] PIN: 1234
  - [ ] Role: Cashier
- [ ] Save staff member
- [ ] ✅ Verify: Staff appears in list

### Add Kitchen Staff
- [ ] Add another staff member:
  - [ ] Name: "Kitchen 1"
  - [ ] PIN: 5678
  - [ ] Role: Kitchen
- [ ] Save

---

## 4. Device Registration ✅

### Register Cashier Device
- [ ] On iPad/tablet, open app
- [ ] Sign in as owner
- [ ] Select "Setup Device"
- [ ] Fill device details:
  - [ ] Branch: Main Branch
  - [ ] Name: "Cashier iPad 1"
  - [ ] Type: Cashier
  - [ ] Requires PIN: Yes
- [ ] Save & Lock Device
- [ ] ✅ Verify: Redirected to PIN screen

### Register Kitchen Display
- [ ] Repeat for kitchen device:
  - [ ] Name: "Kitchen Display 1"
  - [ ] Type: Kitchen
  - [ ] Requires PIN: No (or Yes if you want)

---

## 5. PIN Entry Flow ✅

### Cashier Login
- [ ] On registered device, enter PIN: 1234
- [ ] ✅ Verify: Redirected to cashier screen
- [ ] ✅ Verify: Shows "Welcome, Ahmad"

### Wrong PIN
- [ ] Enter wrong PIN
- [ ] ✅ Verify: Error message shown
- [ ] ✅ Verify: PIN field clears

### Switch User
- [ ] Tap "End Shift" or "Switch User"
- [ ] ✅ Verify: Back to PIN screen

---

## 6. Cashier Order Flow ✅

### Create Order
- [ ] On cashier screen, browse products
- [ ] Tap product to add to cart
- [ ] ✅ Verify: Cart count increases
- [ ] Add 2-3 items
- [ ] View cart
- [ ] ✅ Verify: Subtotal, tax, total calculated correctly

### Adjust Cart
- [ ] Increase quantity of item
- [ ] Decrease quantity of item
- [ ] Remove item
- [ ] ✅ Verify: Totals update

### Place Order - Cash
- [ ] Proceed to payment
- [ ] Select "Cash"
- [ ] ✅ Verify: Order created
- [ ] ✅ Verify: "Payment Successful" shown
- [ ] ✅ Verify: Cart cleared

### Place Order - NFC
- [ ] Create new order
- [ ] Proceed to payment
- [ ] Select "Tap to Pay"
- [ ] ✅ Verify: "Tap your phone or card" shown
- [ ] Wait for processing (simulated)
- [ ] ✅ Verify: Payment successful

---

## 7. Kitchen Flow ✅

### View Orders
- [ ] Open app on kitchen device
- [ ] Enter PIN (if required)
- [ ] ✅ Verify: Kitchen screen shows active orders
- [ ] ✅ Verify: Order from cashier appears

### Update Order Status
- [ ] Tap "Confirm" on pending order
- [ ] ✅ Verify: Status changes to "Confirmed"
- [ ] Tap "Start Preparing"
- [ ] ✅ Verify: Status changes to "Preparing"
- [ ] Tap "Mark Ready"
- [ ] ✅ Verify: Status changes to "Ready"
- [ ] Tap "Mark Served"
- [ ] ✅ Verify: Status changes to "Served"

### Refresh
- [ ] Pull down to refresh
- [ ] ✅ Verify: Orders refresh

---

## 8. Kiosk Flow ✅

### Self-Service Order
- [ ] Open app on kiosk device
- [ ] ✅ Verify: No PIN required (if configured)
- [ ] Browse products
- [ ] Add items to cart
- [ ] View cart
- [ ] Proceed to payment
- [ ] ✅ Verify: Only "Tap to Pay" option (no cash)
- [ ] Tap NFC button
- [ ] ✅ Verify: Processing animation
- [ ] ✅ Verify: Success screen
- [ ] ✅ Verify: Order number shown

---

## 9. Display Flow ✅

### View Order Status
- [ ] Open app on display device
- [ ] ✅ Verify: Shows "Order #123"
- [ ] ✅ Verify: Shows order total
- [ ] ✅ Verify: Shows "Ready!" message

### Real-time Updates
- [ ] Create order on cashier
- [ ] ✅ Verify: Display updates automatically (real-time)

---

## 10. Edge Cases ✅

### Network Error
- [ ] Disable internet
- [ ] Try to load data
- [ ] ✅ Verify: Error message shown
- [ ] ✅ Verify: Retry button appears
- [ ] Re-enable internet
- [ ] Tap "Try Again"
- [ ] ✅ Verify: Data loads

### Empty States
- [ ] View products when none exist
- [ ] ✅ Verify: Empty state shown with "Add First Product" button
- [ ] View orders when none exist
- [ ] ✅ Verify: Empty state shown

### Validation
- [ ] Try to create product without name
- [ ] ✅ Verify: Error shown
- [ ] Try to checkout with empty cart
- [ ] ✅ Verify: Cannot proceed

---

## 11. Performance ✅

### Speed
- [ ] Add 50+ products
- [ ] ✅ Verify: List scrolls smoothly
- [ ] Create 20+ orders
- [ ] ✅ Verify: Kitchen screen loads fast
- [ ] Switch between screens quickly
- [ ] ✅ Verify: No lag

### Real-time Sync
- [ ] Open same account on 2 devices
- [ ] Create order on device A
- [ ] ✅ Verify: Order appears on device B instantly
- [ ] Update order status
- [ ] ✅ Verify: Status updates on both devices

---

## 12. Final Checks ✅

### Data Persistence
- [ ] Create data (products, orders, staff)
- [ ] Close app completely
- [ ] Reopen app
- [ ] ✅ Verify: All data still there

### Device Persistence
- [ ] Register device
- [ ] Close app
- [ ] Reopen app
- [ ] ✅ Verify: Shows PIN screen (not setup screen)

### Sign Out
- [ ] Sign out from owner account
- [ ] ✅ Verify: Redirects to sign in
- [ ] Sign back in
- [ ] ✅ Verify: Data still there

---

## 13. UI/UX Polish ✅

### Visual Checks
- [ ] All text readable
- [ ] Buttons have adequate touch targets
- [ ] Colors are consistent
- [ ] Icons are clear
- [ ] Loading states show when appropriate
- [ ] Error messages are helpful
- [ ] Success states are clear

### Usability
- [ ] Navigation is intuitive
- [ ] Back buttons work correctly
- [ ] Forms are easy to fill
- [ ] Actions are reversible (can cancel)
- [ ] Important info is visible

---

## Sign-off

- [ ] All critical paths tested
- [ ] No crashes or errors
- [ ] Performance acceptable
- [ ] Ready for user testing

---

**Date:** _________
**Tester:** _________
**Pass/Fail:** _________
**Notes:**
