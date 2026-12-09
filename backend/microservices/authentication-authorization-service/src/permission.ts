export const Permission = {
  // Brand Permissions
  CREATE_BRAND: 'brand:CreateBrand',
  READ_BRAND: 'brand:ReadBrand',
  READ_BRAND_BY_ID: 'brand:ReadBrandById',
  UPDATE_BRAND: 'brand:UpdateBrand',
  DELETE_BRAND: 'brand:DeleteBrand',
  COUNT_BRAND: 'brand:CountBrand',

  // Category Permissions
  CREATE_CATEGORY: 'category:CreateCategory',
  READ_CATEGORY: 'category:ReadCategory',
  READ_CATEGORY_BY_ID: 'category:ReadCategoryById',
  UPDATE_CATEGORY: 'category:UpdateCategory',
  DELETE_CATEGORY: 'category:DeleteCategory',
  COUNT_CATEGORY: 'category:CountCategory',

  // Product Permissions
  CREATE_PRODUCT: 'product:CreateProduct',
  READ_PRODUCT: 'product:ReadProduct',
  READ_PRODUCT_BY_ID: 'product:ReadProductById',
  UPDATE_PRODUCT: 'product:UpdateProduct',
  DELETE_PRODUCT: 'product:DeleteProduct',
  COUNT_PRODUCT: 'product:CountProduct',

  // Product Review Permissions
  CREATE_PRODUCT_REVIEW: 'productReview:CreateProductReview',
  READ_PRODUCT_REVIEWS: 'productReview:ReadProductReviews',
  READ_PRODUCT_REVIEW_BY_ID: 'productReview:ReadProductReviewById',
  UPDATE_PRODUCT_REVIEW: 'productReview:UpdateProductReview',
  DELETE_PRODUCT_REVIEW: 'productReview:DeleteProductReview',
  COUNT_PRODUCT_REVIEWS: 'productReview:CountProductReviews',

  // User Permissions
  CREATE_USER: 'CreateUser',
  READ_USER: 'ReadUser',
  UPDATE_USER: 'UpdateUser',
  DELETE_USER: 'DeleteUser',

  // Cart Permissions
  CREATE_CART: 'cart:CreateCart',
  READ_CART: 'cart:ReadCart',
  READ_CART_BY_ID: 'cart:ReadCartById',
  UPDATE_CART: 'cart:UpdateCart',
  DELETE_CART: 'cart:DeleteCart',
  COUNT_CART: 'cart:CountCart',

  // Order Permissions
  CREATE_ORDER: 'order:CreateOrder',
  READ_ORDERS: 'order:ReadOrders',
  READ_ORDER_BY_ID: 'order:ReadOrderById',
  UPDATE_ORDER: 'order:UpdateOrder',
  DELETE_ORDER: 'order:DeleteOrder',
  COUNT_ORDERS: 'order:CountOrders',

  // OrderItem Permissions
  CREATE_ORDER_ITEM: 'orderItem:CreateOrderItem',
  READ_ORDER_ITEMS: 'orderItem:ReadOrderItems',
  READ_ORDER_ITEM_BY_ID: 'orderItem:ReadOrderItemById',
  UPDATE_ORDER_ITEM: 'orderItem:UpdateOrderItem',
  DELETE_ORDER_ITEM: 'orderItem:DeleteOrderItem',

  // Notification Permissions
  CREATE_NOTIFICATION: 'notification:CreateNotification',
  READ_NOTIFICATIONS: 'notification:ReadNotifications',
  READ_NOTIFICATION_BY_ID: 'notification:ReadNotificationById',
  UPDATE_NOTIFICATION: 'notification:UpdateNotification',
  DELETE_NOTIFICATION: 'notification:DeleteNotification',
  COUNT_NOTIFICATIONS: 'notification:CountNotifications',

  // Wishlist Permissions
  CREATE_WISHLIST: 'wishlist:CreateWishlist',
  READ_WISHLIST: 'wishlist:GetWishlist',
  DELETE_WISHLIST: 'wishlist:DeleteWishlist',

    // Chat Message Permissions
  CREATE_MESSAGE: 'chat:CreateMessage',
  VIEW_MESSAGE: 'chat:ViewMessage',
  UPDATE_MESSAGE: 'chat:UpdateMessage',
  DELETE_MESSAGE: 'chat:DeleteMessage',

  // Chat Message Recipient Permissions
  CREATE_MESSAGE_RECIPIENT: 'chat:CreateMessageRecipient',
  VIEW_MESSAGE_RECIPIENT: 'chat:ViewMessageRecipient',
  UPDATE_MESSAGE_RECIPIENT: 'chat:UpdateMessageRecipient',
  DELETE_MESSAGE_RECIPIENT: 'chat:DeleteMessageRecipient',

} as const;

//Admin have all permission
export const ADMIN_PERMISSIONS = Object.values(Permission);

//user permission
export const USER_PERMISSIONS = [
  Permission.READ_BRAND,
  Permission.READ_BRAND_BY_ID,
  Permission.COUNT_BRAND,

  Permission.READ_CATEGORY,
  Permission.READ_CATEGORY_BY_ID,
  Permission.COUNT_CATEGORY,

  Permission.READ_PRODUCT,
  Permission.READ_PRODUCT_BY_ID,
  Permission.COUNT_PRODUCT,

  Permission.READ_PRODUCT_REVIEWS,
  Permission.READ_PRODUCT_REVIEW_BY_ID,
  Permission.COUNT_PRODUCT_REVIEWS,

  Permission.READ_USER,

  Permission.CREATE_CART,
  Permission.READ_CART,
  Permission.READ_CART_BY_ID,
  Permission.UPDATE_CART,
  Permission.DELETE_CART,
  Permission.COUNT_CART,

  Permission.CREATE_ORDER,
  Permission.READ_ORDERS,
  Permission.READ_ORDER_BY_ID,
  Permission.COUNT_ORDERS,

  Permission.READ_ORDER_ITEMS,
  Permission.READ_ORDER_ITEM_BY_ID,

  Permission.READ_NOTIFICATIONS,
  Permission.READ_NOTIFICATION_BY_ID,
  Permission.COUNT_NOTIFICATIONS,
  Permission.UPDATE_NOTIFICATION,

  Permission.CREATE_WISHLIST,
  Permission.READ_WISHLIST,
  Permission.DELETE_WISHLIST,

  Permission.CREATE_MESSAGE,
  Permission.CREATE_MESSAGE_RECIPIENT,
  Permission.VIEW_MESSAGE,
  Permission.VIEW_MESSAGE_RECIPIENT,
];
