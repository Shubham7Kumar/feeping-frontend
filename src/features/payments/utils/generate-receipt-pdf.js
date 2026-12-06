import { jsPDF } from "jspdf";

export function generateReceiptPDF(receipt) {
  // A5 landscape: 210mm x 148mm.
  // We deliberately create exactly one page.
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a5",
    compress: true,
  });

  const W = 210;
  const H = 148;

  const organization = receipt.organization_name || "Your Organization";

  const money = (value) => {
    if (value == null || value === "") return "INR 0.00";

    const match = String(value)
      .trim()
      .match(/^(-?)(\d+)(?:\.(\d{1,2}))?$/);

    if (!match) return `INR ${value}`;

    const [, sign, whole, fraction = ""] = match;

    return `${sign === "-" ? "- " : ""}INR ${BigInt(whole).toLocaleString("en-IN")}.${fraction.padEnd(2, "0")}`;
  };

  const date = receipt.received_at
    ? new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      }).format(new Date(receipt.received_at))
    : "—";

  const method = {
    cash: "Cash",
    upi: "UPI",
    bank_transfer: "Bank Transfer",
  };

  const paymentMethod =
    method[String(receipt.payment_method || "").toLowerCase()] ||
    receipt.payment_method ||
    "—";

  // Background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, "F");

  // Top accent
  doc.setFillColor(49, 46, 129);
  doc.rect(0, 0, W, 3, "F");

  // Subtle organization watermark
  doc.saveGraphicsState();
  doc.setTextColor(241, 241, 249);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(35);

  doc.text(organization.toUpperCase(), 105, 85, {
    align: "center",
    angle: 330,
    maxWidth: 180,
  });

  doc.restoreGraphicsState();

  // Organization header
  doc.setFillColor(49, 46, 129);
  doc.roundedRect(10, 10, 13, 13, 3, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(organization.trim().charAt(0).toUpperCase(), 16.5, 19, {
    align: "center",
  });

  doc.setTextColor(49, 46, 129);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("OFFICIAL PAYMENT RECEIPT", 28, 13);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(15);
  doc.text(organization, 28, 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("Thank you for your payment", 28, 23);

  // Receipt number
  doc.setFontSize(7);
  doc.text("RECEIPT NUMBER", 200, 13, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(String(receipt.receipt_number || "—"), 200, 19, {
    align: "right",
  });

  // Success label
  doc.setFillColor(220, 252, 231);
  doc.roundedRect(162, 25, 38, 8, 3, 3, "F");

  doc.setTextColor(21, 128, 61);
  doc.setFontSize(7);
  doc.text("PAYMENT RECEIVED", 181, 30, {
    align: "center",
  });

  // Amount banner
  doc.setFillColor(238, 242, 255);
  doc.roundedRect(10, 38, 190, 34, 4, 4, "F");

  doc.setTextColor(99, 102, 241);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("AMOUNT RECEIVED", 17, 47);

  // Use ASCII-safe text for reliable PDF rendering.
  const amountText = money(receipt.amount);

  doc.setTextColor(30, 27, 75);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);

  // Explicitly disable character spacing.
  doc.setCharSpace(0);
  doc.text(amountText, 17, 61, {
    charSpace: 0,
    align: "left",
  });

  doc.setFillColor(220, 252, 231);
  doc.roundedRect(155, 49, 36, 11, 4, 4, "F");

  doc.setTextColor(21, 128, 61);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setCharSpace(0);
  doc.text("AMOUNT RECEIVED", 173, 56, {
    align: "center",
    charSpace: 0,
  });

  // Detail cards
  function drawCard(x, title, rows) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, 79, 92, 49, 3, 3, "FD");

    doc.setTextColor(49, 46, 129);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(title.toUpperCase(), x + 5, 86);

    doc.setDrawColor(226, 232, 240);
    doc.line(x + 5, 90, x + 87, 90);

    rows.forEach((row, index) => {
      const y = 97 + index * 9;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(row[0], x + 5, y);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(30, 41, 59);

      const value = String(row[1] || "—");
      const lines = doc.splitTextToSize(value, 51);

      doc.text(lines.slice(0, 2), x + 36, y);
    });
  }

  drawCard(10, "Student details", [
    ["Student", receipt.student_name],
    ["Admission No.", receipt.admission_number],
    ["Parent / Guardian", receipt.parent_name],
  ]);

  drawCard(108, "Payment details", [
    ["Fee description", receipt.invoice_description],
    ["Payment method", paymentMethod],
    ["Payment date", date],
  ]);

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(10, 133, 200, 133);

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);

  doc.text(
    "Computer-generated receipt. No physical signature required.",
    10,
    139,
  );

  doc.setFont("helvetica", "bold");
  doc.setTextColor(49, 46, 129);
  doc.text("FEEPING", 200, 139, { align: "right" });

  // Save exactly one page.
  const filename = String(receipt.receipt_number || "receipt").replace(
    /[^a-zA-Z0-9-_]/g,
    "_",
  );

  doc.save(`${filename}.pdf`);
}
