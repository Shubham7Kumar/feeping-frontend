"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { createInvoice, updateInvoice } from "../invoices.api";

import { getStudents } from "@/features/students/students.api";
import { useAuth } from "@/features/auth/context/auth-context";

// Keep money as a decimal string. Do not convert financial values to Number.
const amountSchema = z
  .string()
  .regex(
    /^\d{1,10}(\.\d{1,2})?$/,
    "Enter a valid amount (maximum 2 decimal places).",
  )
  .refine((value) => {
    const [whole, fraction = ""] = value.split(".");
    return BigInt(whole + fraction.padEnd(2, "0")) > 0n;
  }, "Amount must be greater than zero.");

const descriptionSchema = z
  .string()
  .trim()
  .min(1, "Description is required.")
  .max(250, "Maximum 250 characters.");

const dueDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a due date.");

const createInvoiceSchema = z.object({
  studentId: z.string().uuid("Please select a student."),
  description: descriptionSchema,
  amountDue: amountSchema,
  dueDate: dueDateSchema,
});

const editInvoiceSchema = z.object({
  description: descriptionSchema,
  amountDue: amountSchema.optional(),
  dueDate: dueDateSchema,
});

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70";

const labelClass = "mb-1.5 block text-sm font-medium";

export default function InvoiceForm({
  mode = "create",
  invoice = null,
  hasPaymentHistory = false,
  onCancel,
  onCreated,
  onUpdated,
}) {
  const isEditMode = mode === "edit";
  const { status: authStatus } = useAuth();

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(!isEditMode);
  const [studentsError, setStudentsError] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEditMode ? editInvoiceSchema : createInvoiceSchema),
    defaultValues: {
      studentId: invoice?.student_id || "",
      description: invoice?.description || "",
      amountDue: String(invoice?.amount_due ?? ""),
      dueDate: invoice?.due_date ? String(invoice.due_date).slice(0, 10) : "",
    },
  });

  // Only Create mode needs the active-student dropdown.
  useEffect(() => {
    // Don't fetch students until the session is verified.
    if (authStatus !== "authenticated" || isEditMode) return;

    const controller = new AbortController();

    async function loadStudents() {
      setStudentsLoading(true);
      setStudentsError("");

      try {
        const result = await getStudents({
          page: 1,
          limit: 100,
          status: "active",
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setStudents(result.students || []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setStudentsError(error.message || "Unable to load students.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setStudentsLoading(false);
        }
      }
    }

    loadStudents();

    return () => controller.abort();
  }, [authStatus, isEditMode]);

  async function onSubmit(values) {
    setServerError("");

    try {
      if (isEditMode) {
        // PATCH only sends fields supported by the backend.
        const updatePayload = {
          description: values.description,
          dueDate: values.dueDate,
        };

        // Amount cannot be changed after payment history exists.
        if (!hasPaymentHistory && values.amountDue !== undefined) {
          updatePayload.amountDue = values.amountDue;
        }

        const updatedInvoice = await updateInvoice(invoice.id, updatePayload);

        onUpdated?.(updatedInvoice);
        return;
      }

      const createdInvoice = await createInvoice({
        studentId: values.studentId,
        description: values.description,
        amountDue: values.amountDue,
        dueDate: values.dueDate,
      });

      onCreated?.(createdInvoice);
    } catch (error) {
      setServerError(
        error.message ||
          (isEditMode
            ? "Unable to update invoice."
            : "Unable to create invoice."),
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Student: selectable only while creating an invoice. */}
      {!isEditMode && (
        <div>
          <label htmlFor="invoice-student" className={labelClass}>
            Student *
          </label>

          <select
            id="invoice-student"
            {...register("studentId")}
            disabled={studentsLoading || students.length === 0}
            className={inputClass}
          >
            <option value="">
              {studentsLoading
                ? "Loading students..."
                : students.length === 0
                  ? "No active students available"
                  : "Select a student"}
            </option>

            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
                {student.admission_number
                  ? ` (${student.admission_number})`
                  : ""}
              </option>
            ))}
          </select>

          {errors.studentId && (
            <p className="mt-1 text-xs text-red-600">
              {errors.studentId.message}
            </p>
          )}

          {studentsError && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {studentsError}
            </p>
          )}

          {!studentsLoading && students.length === 0 && !studentsError && (
            <p className="mt-1 text-xs text-muted-foreground">
              Add an active student before creating an invoice.
            </p>
          )}
        </div>
      )}

      {/* Student identity in Edit mode. */}
      {isEditMode && (
        <div>
          <label className={labelClass}>Student</label>
          <div className="rounded-lg border bg-muted/40 px-3 py-2.5 text-sm">
            <p className="font-medium">{invoice?.student_name}</p>
            {invoice?.admission_number && (
              <p className="mt-1 text-xs text-muted-foreground">
                Admission No: {invoice.admission_number}
              </p>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Student cannot be changed after invoice creation.
          </p>
        </div>
      )}

      {/* Description */}
      <div>
        <label htmlFor="invoice-description" className={labelClass}>
          Fee description *
        </label>

        <input
          id="invoice-description"
          {...register("description")}
          placeholder="e.g. November 2026 Tuition Fee"
          maxLength={250}
          className={inputClass}
        />

        {errors.description && (
          <p className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Amount */}
      {!isEditMode || !hasPaymentHistory ? (
        <div>
          <label htmlFor="invoice-amount" className={labelClass}>
            Amount (₹) *
          </label>

          <input
            id="invoice-amount"
            type="text"
            inputMode="decimal"
            {...register("amountDue")}
            placeholder="e.g. 6500.00"
            className={inputClass}
          />

          {errors.amountDue && (
            <p className="mt-1 text-xs text-red-600">
              {errors.amountDue.message}
            </p>
          )}
        </div>
      ) : (
        <div>
          <label className={labelClass}>Amount</label>
          <div className="rounded-lg border bg-muted/40 px-3 py-2.5 text-sm font-medium">
            ₹{invoice.amount_due}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Amount is locked because payment history exists.
          </p>
        </div>
      )}

      {/* Due date */}
      <div>
        <label htmlFor="invoice-due-date" className={labelClass}>
          Due date *
        </label>

        <input
          id="invoice-due-date"
          type="date"
          {...register("dueDate")}
          className={inputClass}
        />

        {errors.dueDate && (
          <p className="mt-1 text-xs text-red-600">{errors.dueDate.message}</p>
        )}
      </div>

      {serverError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {serverError}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border px-4 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            (!isEditMode &&
              (studentsLoading ||
                students.length === 0 ||
                Boolean(studentsError)))
          }
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? isEditMode
              ? "Saving..."
              : "Creating..."
            : isEditMode
              ? "Save Changes"
              : "Create Invoice"}
        </button>
      </div>
    </form>
  );
}
