import { format } from "date-fns";

export interface ReceiptData {
  receiptNumber: string;
  bookingCode: string;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  route: {
    origin: string;
    destination: string;
    distance: number;
    duration: number;
  };
  schedule: {
    departureTime: string;
    arrivalTime: string;
  };
  travelDate: string;
  seatNumber: number;
  numberOfSeats?: number;
  amount: number;
  discountAmount?: number;
  modificationFee?: number;
  insuranceAmount?: number;
  paymentMethod: string;
  transactionId?: string;
  mpesaReceiptNumber?: string;
  createdAt: number;
  completedAt?: number;
}

const VAT_RATE = 0.16; // 16% VAT in Kenya

export function generateReceipt(data: ReceiptData): {
  receiptNumber: string;
  subtotal: number;
  vat: number;
  total: number;
  breakdown: Array<{ item: string; amount: number }>;
} {
  const breakdown: Array<{ item: string; amount: number }> = [];
  
  // Base fare
  const baseFare = data.amount - (data.discountAmount || 0) - (data.modificationFee || 0) - (data.insuranceAmount || 0);
  breakdown.push({ item: `Base Fare (${data.route.origin} → ${data.route.destination})`, amount: baseFare });
  
  // Discount
  if (data.discountAmount && data.discountAmount > 0) {
    breakdown.push({ item: "Discount", amount: -data.discountAmount });
  }
  
  // Modification fee
  if (data.modificationFee && data.modificationFee > 0) {
    breakdown.push({ item: "Modification Fee", amount: data.modificationFee });
  }
  
  // Insurance
  if (data.insuranceAmount && data.insuranceAmount > 0) {
    breakdown.push({ item: "Travel Insurance", amount: data.insuranceAmount });
  }
  
  const subtotal = breakdown.reduce((sum, item) => sum + item.amount, 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  
  return {
    receiptNumber: data.receiptNumber,
    subtotal,
    vat,
    total,
    breakdown,
  };
}

export function formatReceiptHTML(data: ReceiptData, receipt: ReturnType<typeof generateReceipt>): string {
  const companyName = "Kitui Travellers";
  const companyAddress = "Kitui, Kenya";
  const companyPhone = "+254 700 000 000";
  const companyEmail = "info@kituitravellers.co.ke";
  
  const issueDate = format(new Date(), "MMM dd, yyyy 'at' HH:mm");
  const travelDateFormatted = format(new Date(data.travelDate), "MMM dd, yyyy");
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Receipt - ${data.receiptNumber}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
          color: #333;
        }
        .header {
          border-bottom: 2px solid #2563eb;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .company-info {
          text-align: center;
        }
        .company-name {
          font-size: 24px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
        }
        .receipt-title {
          font-size: 18px;
          font-weight: bold;
          margin-top: 20px;
        }
        .receipt-number {
          font-size: 16px;
          color: #666;
        }
        .section {
          margin: 20px 0;
        }
        .section-title {
          font-size: 16px;
          font-weight: bold;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
          margin-bottom: 10px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
        }
        .info-label {
          font-weight: 500;
          color: #666;
        }
        .breakdown-table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
        }
        .breakdown-table th,
        .breakdown-table td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid #ddd;
        }
        .breakdown-table th {
          background-color: #f3f4f6;
          font-weight: bold;
        }
        .breakdown-table .amount {
          text-align: right;
        }
        .total-section {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 2px solid #2563eb;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
          font-size: 16px;
        }
        .total-row.final {
          font-size: 20px;
          font-weight: bold;
          color: #2563eb;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        @media print {
          body {
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <div class="company-name">${companyName}</div>
          <div>${companyAddress}</div>
          <div>Phone: ${companyPhone} | Email: ${companyEmail}</div>
        </div>
        <div class="receipt-title">TAX INVOICE / RECEIPT</div>
        <div class="receipt-number">Receipt No: ${data.receiptNumber}</div>
        <div style="margin-top: 10px; color: #666;">Issued: ${issueDate}</div>
      </div>

      <div class="section">
        <div class="section-title">Passenger Information</div>
        <div class="info-row">
          <span class="info-label">Name:</span>
          <span>${data.passengerName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Phone:</span>
          <span>${data.passengerPhone}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span>${data.passengerEmail}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Trip Details</div>
        <div class="info-row">
          <span class="info-label">Route:</span>
          <span>${data.route.origin} → ${data.route.destination}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Travel Date:</span>
          <span>${travelDateFormatted}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Departure Time:</span>
          <span>${data.schedule.departureTime}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Arrival Time:</span>
          <span>${data.schedule.arrivalTime}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Seat(s):</span>
          <span>${data.seatNumber}${data.numberOfSeats ? ` - ${data.seatNumber + data.numberOfSeats - 1}` : ""}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Booking Code:</span>
          <span style="font-family: monospace; font-weight: bold;">${data.bookingCode}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Payment Breakdown</div>
        <table class="breakdown-table">
          <thead>
            <tr>
              <th>Item</th>
              <th class="amount">Amount (KES)</th>
            </tr>
          </thead>
          <tbody>
            ${receipt.breakdown.map(item => `
              <tr>
                <td>${item.item}</td>
                <td class="amount">${item.amount.toLocaleString()}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <div class="total-section">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>KES ${receipt.subtotal.toLocaleString()}</span>
        </div>
        <div class="total-row">
          <span>VAT (16%):</span>
          <span>KES ${receipt.vat.toFixed(2)}</span>
        </div>
        <div class="total-row final">
          <span>Total Paid:</span>
          <span>KES ${receipt.total.toFixed(2)}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Payment Information</div>
        <div class="info-row">
          <span class="info-label">Payment Method:</span>
          <span>${data.paymentMethod.toUpperCase()}</span>
        </div>
        ${data.transactionId ? `
          <div class="info-row">
            <span class="info-label">Transaction ID:</span>
            <span style="font-family: monospace;">${data.transactionId}</span>
          </div>
        ` : ""}
        ${data.mpesaReceiptNumber ? `
          <div class="info-row">
            <span class="info-label">M-Pesa Receipt:</span>
            <span style="font-family: monospace;">${data.mpesaReceiptNumber}</span>
          </div>
        ` : ""}
      </div>

      <div class="footer">
        <p>Thank you for choosing ${companyName}!</p>
        <p>This is a computer-generated receipt. No signature required.</p>
        <p>For inquiries, contact us at ${companyPhone} or ${companyEmail}</p>
      </div>
    </body>
    </html>
  `;
}

export function generateReceiptNumber(bookingCode: string): string {
  const timestamp = Date.now().toString().slice(-6);
  return `RCP-${bookingCode}-${timestamp}`;
}

