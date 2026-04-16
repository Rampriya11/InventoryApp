// Mock email service - replace with real API

export const sendInvoiceToSupplier = async (order: any) => {
  // Mock network delay
  await new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));
  
  console.log(`📧 Invoice ${order.invoiceNumber} sent to ${order.supplierEmail}`);
  
  return {
    success: true,
    message: 'Invoice sent successfully ✓',
    invoiceId: order.invoiceNumber
  };
};

// Production wiring template
/*
const response = await fetch('https://your-api.com/api/send-invoice', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${await getAuthToken()}`,
  },
  body: JSON.stringify({
    to: order.supplierEmail,
    subject: `Purchase Order ${order.invoiceNumber} — Elegance IMS`,
    html: buildInvoiceHTML(order),
  }),
});
*/



