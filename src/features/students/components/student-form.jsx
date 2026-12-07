// student prop determines create vs edit mode.
// reset() loads existing values into the form.
// updateStudent() calls PATCH; createStudent() calls POST.
// onCreated and onUpdated keep parent component responsible for refreshing the list.

"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { createStudent, updateStudent } from "../students.api";

const studentSchema = z.object({
  name: z.string().trim().min(1, "Student name is required.").max(150),
  parentName: z.string().trim().max(150, "Maximum 150 characters.").optional(),
  parentWhatsapp: z
    .string()
    .trim()
    .max(20, "Maximum 20 characters.")
    .optional(),
});

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

export default function StudentForm({
  student = null,
  onCancel,
  onCreated,
  onUpdated,
}) {
  const isEditMode = Boolean(student);

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      parentName: "",
      parentWhatsapp: "",
    },
  });

  // Reset form values whenever the selected student changes.
  useEffect(() => {
    if (student) {
      reset({
        name: student.name || "",
        parentName: student.parent_name || "",
        parentWhatsapp: student.parent_whatsapp || "",
      });
    } else {
      reset({
        name: "",
        parentName: "",
        parentWhatsapp: "",
      });
    }
  }, [student, reset]);

  async function onSubmit(values) {
    setServerError("");

    const payload = Object.fromEntries(
      Object.entries(values).filter(
        ([key, value]) => key === "name" || value !== "",
      ),
    );

    try {
      if (isEditMode) {
        const updatedStudent = await updateStudent(student.id, payload);
        onUpdated(updatedStudent);
      } else {
        const createdStudent = await createStudent(payload);
        onCreated(createdStudent);
      }
    } catch (error) {
      setServerError(
        error.message ||
          `Unable to ${isEditMode ? "update" : "create"} student.`,
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="student-name" className={labelClass}>
          Student name *
        </label>
        <input
          id="student-name"
          {...register("name")}
          placeholder="Enter student name"
          className={inputClass}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
        )}
      </div>

      {isEditMode && (
        <div>
          <label htmlFor="admission-number" className={labelClass}>
            Admission Number
          </label>

          <input
            id="admission-number"
            type="text"
            value={student?.admission_number || ""}
            disabled
            className={`${inputClass} cursor-not-allowed bg-gray-100 text-gray-500`}
          />

          <p className="mt-1 text-xs text-gray-500">
            Admission number is system-generated and cannot be changed.
          </p>
        </div>
      )}
      <div>
        <label htmlFor="parent-name" className={labelClass}>
          Parent name
        </label>
        <input
          id="parent-name"
          {...register("parentName")}
          placeholder="Enter parent name"
          className={inputClass}
        />
        {errors.parentName && (
          <p className="mt-1 text-xs text-red-600">
            {errors.parentName.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="parent-whatsapp" className={labelClass}>
          Parent WhatsApp number
        </label>
        <input
          id="parent-whatsapp"
          {...register("parentWhatsapp")}
          placeholder="Enter WhatsApp number"
          className={inputClass}
        />
        {errors.parentWhatsapp && (
          <p className="mt-1 text-xs text-red-600">
            {errors.parentWhatsapp.message}
          </p>
        )}
      </div>

      {!isEditMode && (
        <p className="text-xs text-gray-500">
          An admission number will be generated automatically when the student
          is added.
        </p>
      )}

      {serverError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {serverError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? isEditMode
              ? "Saving..."
              : "Adding..."
            : isEditMode
              ? "Save Changes"
              : "Add Student"}
        </button>
      </div>
    </form>
  );
}
