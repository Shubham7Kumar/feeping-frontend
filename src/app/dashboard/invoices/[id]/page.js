
import InvoiceDetails from "@/features/invoices/components/invoice-details";

export default async function InvoiceDetailsPage({ params }) {
  const { id } = await params;

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <InvoiceDetails invoiceId={id} />
    </div>
  );
}
