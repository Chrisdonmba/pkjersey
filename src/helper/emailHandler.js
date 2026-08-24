const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_KEY,
  },
});

const sendOrderEmails = async ({
  order,
  customerName,
  phone,
  email,
  address,
  city,
  state,
  totalAmount,
  file,
}) => {
  const adminEmail = process.env.EMAIL_USER;
  const emailPromises = [];

  // Build item breakdown table for emails
  const itemsListHtml =
    order.orderItems && order.orderItems.length > 0
      ? order.orderItems
          .map(
            (item) => `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;">${item.jerseyName || "Jersey"} (${item.size})</td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">$${item.price}</td>
          </tr>
        `
          )
          .join("")
      : '<tr><td colspan="3" style="padding: 8px;">No items recorded</td></tr>';

  // 1. ADMIN ALERT EMAIL (Internal Operations View)
  if (adminEmail) {
    emailPromises.push(
      transporter.sendMail({
        from: `"Store Admin Alert" <${process.env.EMAIL_USER}>`,
        to: adminEmail,
        subject: `[ACTION REQUIRED] New Payment Verification #${order.orderNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 2px solid #dc3545; border-radius: 8px;">
            <h2 style="color: #dc3545; margin-top: 0;">🚨 New Order Received (Pending Verification)</h2>
            <p>A customer has submitted an order via Bank Transfer. Please review the attached payment proof to approve or decline the order.</p>
            
            <hr>
            
            <h3>Customer Contact & Delivery Info</h3>
            <p><strong>Customer Name:</strong> ${customerName}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Email:</strong> ${email || "Not Provided"}</p>
            <p><strong>Address:</strong> ${address}, ${city || ""}, ${state || ""}</p>

            <h3>Items Ordered</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Item</th>
                  <th style="padding: 8px; border: 1px solid #ddd; text-align: center;">Qty</th>
                  <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsListHtml}
              </tbody>
            </table>

            <h3 style="color: #198754;">Total Paid: $${totalAmount}</h3>
            <p><em>Payment proof attachment is attached below.</em></p>
          </div>
        `,
        attachments: file
          ? [
              {
                filename: file.originalname,
                path: file.path,
              },
            ]
          : [],
      })
    );
  }

  // 2. CUSTOMER RECEIPT EMAIL (Customer-Facing View)
  if (email) {
    emailPromises.push(
      transporter.sendMail({
        from: `"Store Support" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Order Confirmation #${order.orderNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h2 style="color: #198754; margin-top: 0;">Thank You for Your Order, ${customerName}!</h2>
            <p>We have received your order <strong>#${order.orderNumber}</strong> and your bank transfer receipt.</p>
            <p>Your payment is currently awaiting verification by our team. We will send you an email once your order is confirmed and processed.</p>
            
            <hr>

            <h3>Order Summary</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Item</th>
                  <th style="padding: 8px; border: 1px solid #ddd; text-align: center;">Qty</th>
                  <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsListHtml}
              </tbody>
            </table>

            <h3>Total Amount: $${totalAmount}</h3>

            <h3>Delivery Address</h3>
            <p>${address}<br>${city || ""}, ${state || ""}</p>

            <p style="color: #6c757d; font-size: 13px;">If you have any questions, reply directly to this email.</p>
          </div>
        `,
      })
    );
  }

  if (emailPromises.length > 0) {
    await Promise.allSettled(emailPromises);
  }
};

// 3. ORDER STATUS UPDATE EMAIL
const sendStatusUpdateEmail = async ({ order, newStatus }) => {
  if (!order || !order.email) return;

  try {
    await transporter.sendMail({
      from: `"Store Support" <${process.env.EMAIL_USER}>`,
      to: order.email,
      subject: `Order Status Update - #${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #0d6efd; margin-top: 0;">Order Status Updated</h2>
          <p>Hello <strong>${order.customerName}</strong>,</p>
          <p>The status of your order <strong>#${order.orderNumber}</strong> has been updated.</p>

          <div style="background-color: #f8f9fa; border-left: 4px solid #0d6efd; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; font-size: 16px;">New Status: <strong style="color: #0d6efd;">${newStatus}</strong></p>
          </div>

          <p>Thank you for shopping with us!</p>
          <p style="color: #6c757d; font-size: 13px; margin-top: 20px;">If you have any questions, reply directly to this email.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Error sending status update email:", error);
  }
};

// Add this function to your email utility file
const sendPaymentConfirmedEmail = async ({ order }) => {
  if (!order || !order.email) return;

  try {
    await transporter.sendMail({
      from: `"Store Support" <${process.env.EMAIL_USER}>`,
      to: order.email,
      subject: `Payment Confirmed - Order #${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #198754; margin-top: 0;">Payment Confirmed!</h2>
          <p>Hello <strong>${order.customerName}</strong>,</p>
          <p>Great news! Your payment for order <strong>#${order.orderNumber}</strong> has been verified and confirmed.</p>

          <div style="background-color: #f8f9fa; border-left: 4px solid #198754; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; font-size: 15px;"><strong>Payment Status:</strong> <span style="color: #198754; font-weight: bold;">Paid</span></p>
            <p style="margin: 5px 0 0 0; font-size: 15px;"><strong>Order Status:</strong> Processing</p>
          </div>

          <p>Your order is now being processed and prepared for delivery.</p>
          <p style="color: #6c757d; font-size: 13px; margin-top: 20px;">If you have any questions, reply directly to this email.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Error sending payment confirmation email:", error);
  }
};

module.exports = {
  sendOrderEmails,
  sendStatusUpdateEmail,
  sendPaymentConfirmedEmail
};