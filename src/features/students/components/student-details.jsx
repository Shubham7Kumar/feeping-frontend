"use client";

import { useEffect, useState } from "react";
import { getStudentById, updateStudentStatus } from "../students.api";
import StudentForm from "./student-form";
import { X, Pencil, ArrowLeft } from "lucide-react";
import { useAuth } from "@/features/auth/context/auth-context";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);

  if(Number.isNaN(date.getTime())) return "-"

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-gray-900">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function StudentDetails({ studentId, onClose, onUpdated }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showStatusConfirmation, setShowStatusConfirmation] = useState(false);

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");
  const { status: authStatus } = useAuth();

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const controller = new AbortController();

    async function fetchStudent() {
      setLoading(true);
      setError("");

      try {
        const result = await getStudentById(studentId, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setStudent(result);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load student details.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchStudent();

    return () => controller.abort();
  }, [studentId, authStatus]);

  function handleStudentUpdated(updatedStudent) {
    setStudent(updatedStudent);
    setIsEditing(false);
    onUpdated?.(updatedStudent);
  }

  async function handleStatusChange() {
    setStatusUpdating(true);
    setStatusError("");

    try {
      const updatedStudent = await updateStudentStatus(
        student.id,
        !student.is_active,
      );

      setStudent(updatedStudent);
      setShowStatusConfirmation(false);

      // Refresh the parent students list.
      onUpdated?.(updatedStudent);
    } catch (error) {
      setStatusError(error.message || "Unable to update student status.");
    } finally {
      setStatusUpdating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-details-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2
              id="student-details-title"
              className="text-lg font-bold text-gray-900"
            >
              {isEditing ? "Edit Student" : "Student Details"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {isEditing
                ? "Update student information."
                : "Student profile information"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {loading && (
          <p className="py-8 text-center text-sm text-gray-500">
            Loading student details...
          </p>
        )}

        {!loading && error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && student && (
          <>
            {isEditing ? (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft size={16} />
                  Back to details
                </button>

                <StudentForm
                  key={student.id}
                  student={student}
                  onCancel={() => setIsEditing(false)}
                  onUpdated={handleStudentUpdated}
                />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl bg-gray-50 p-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    {student.name}
                  </h3>

                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                      student.is_active
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {student.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <DetailItem
                    label="Admission Number"
                    value={student.admission_number}
                  />

                  <DetailItem label="Parent Name" value={student.parent_name} />

                  <DetailItem
                    label="Parent WhatsApp"
                    value={student.parent_whatsapp}
                  />

                  <DetailItem
                    label="Date Added"
                    value={formatDate(student.created_at)}
                  />
                </div>

                {showStatusConfirmation ? (
                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <div className="rounded-lg bg-amber-50 p-4">
                      <h3 className="font-semibold text-gray-900">
                        {student.is_active
                          ? "Deactivate this student?"
                          : "Activate this student?"}
                      </h3>

                      <p className="mt-1 text-sm text-gray-600">
                        {student.is_active
                          ? "This student will be marked inactive. Their existing records will be preserved."
                          : "This student will be marked active again."}
                      </p>
                    </div>

                    {statusError && (
                      <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                      >
                        {statusError}
                      </p>
                    )}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        disabled={statusUpdating}
                        onClick={() => setShowStatusConfirmation(false)}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 disabled:opacity-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        disabled={statusUpdating}
                        onClick={handleStatusChange}
                        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {statusUpdating
                          ? "Updating..."
                          : student.is_active
                            ? "Confirm Deactivation"
                            : "Confirm Activation"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Close
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowStatusConfirmation(true)}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        {student.is_active ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        <Pencil size={16} />
                        Edit Student
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
