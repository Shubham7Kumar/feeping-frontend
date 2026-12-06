"use client";

import { useCallback, useEffect, useState } from "react";
import { getStudents } from "../students.api";
import StudentForm from "./student-form";
import StudentDetails from "./student-details";
import { Plus, X } from "lucide-react";
import { useAuth } from "@/features/auth/context/auth-context";

function formatDate(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default function StudentsList() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // refreshKey must also trigger a fresh request. Update the effect to use it in the dependency array as shown above.
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const { status: authStatus } = useAuth();

  const fetchStudents = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");

      try {
        const result = await getStudents({
          page,
          limit: 20,
          search,
          status: status || undefined,
          signal,
        });

        setStudents(result.students);
        setPagination(result.pagination);
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Unable to load students.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [page, search, status],
  );

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        fetchStudents(controller.signal);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchStudents, refreshKey, authStatus]);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  function handleStudentCreated() {
    setIsFormOpen(false);

    // Return to first page so the newly created student is visible.
    setPage(1);

    // Trigger a fresh API request.
    setRefreshKey((current) => current + 1);
  }

  return (
    <section className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Students
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your coaching institute students.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Search name or admission number..."
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <select
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All students</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-500">
        {pagination.total} students found
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              const controller = new AbortController();
              fetchStudents(controller.signal);
            }}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading students...
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && students.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
          <h2 className="font-semibold text-gray-900">
            {search || status
              ? "No matching students"
              : "No students added yet"}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {search || status
              ? "Try changing your search or filters."
              : "Students will appear here after you add them."}
          </p>
        </div>
      )}

      {/* Student cards */}
      {!loading && !error && students.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {students.map((student) => (
            <article
              key={student.id}
              onClick={() => setSelectedStudentId(student.id)}
              className="flex cursor-pointer flex-col gap-3 border-b border-gray-100 p-4 last:border-b-0 hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h2 className="truncate font-semibold text-gray-900">
                  {student.name}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Admission No: {student.admission_number || "—"}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Added {formatDate(student.created_at)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    student.is_active
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {student.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
      {/* Open Add student form */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsFormOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="student-modal-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Add New Student
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the student&apos;s details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <StudentForm
              onCancel={() => setIsFormOpen(false)}
              onCreated={handleStudentCreated}
            />
          </div>
        </div>
      )}
      {selectedStudentId && (
        <StudentDetails
          studentId={selectedStudentId}
          onClose={() => setSelectedStudentId(null)}
          onUpdated={() => {
            setRefreshKey((current) => current + 1);
          }}
        />
      )}
    </section>
  );
}

// Why refreshKey?

// Edit successful hone ke baad:
// - Student details immediately update hongi.
// - Students list dobara API se fetch hogi.
// - Updated name/admission number list mein reflect hoga.
// - Details modal open rahega
