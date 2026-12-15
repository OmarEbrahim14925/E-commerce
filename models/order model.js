const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Order must belong to a user"],
    },
    cartItems: [
      {
        product: {
          type: mongoose.Schema.ObjectId,
          ref: "Product",
        },
        quantity: Number,
        color: String,
        price: Number,
      },
    ],
    shippingAddress: {
      details: String,
      phone: String,
      city: String,
      postalCode: String,
    },
    totalOrderPrice: Number,
    paymentMethodType: {
      type: String,
      enum: ["card", "cash"],
      default: "cash",
    },
    isPaid: {
      //اتدفع ولا لا
      type: Boolean,
      default: false,
    },
    paidAt: Date, // وقت الدفع
    isDelivered: {
      //وصل ولالا
      type: Boolean,
      default: false,
    },
    deliveredAt: Date, // وقتىالتوصيل
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
