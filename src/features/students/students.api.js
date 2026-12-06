
import { apiRequest } from "@/lib/api";

// Backend derives organizationId from the authenticated HTTP-only cookie.
// Never send organizationId from the frontend.
// URLSearchParams: safely constructs query parameters.
// signal: allows cancellation when a user changes pages or leaves the screen.
// credentials: include: already handled by your shared API client.
// No organization ID: backend gets tenant context from the authenticated session.

export async function getStudents({
  page = 1,
  limit = 20,
  search,
  status,
  signal,
} = {}) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search?.trim()) {
    params.set("search", search.trim());
  }

  if (status) {
    params.set("status", status);
  }

  const response = await apiRequest(
    `/students?${params.toString()}`,
    { signal },
  );

  return response.data;
}

export async function createStudent(studentData) {
  const response = await apiRequest("/students", {
    method: "POST",
    body: studentData,
  });

  return response.data;
}

export async function getStudentById(id, { signal } = {}) {
  const response = await apiRequest(`/students/${id}`, {
    signal,
  });

  return response.data;
}

export async function updateStudent(id, studentData) {
  const response = await apiRequest(`/students/${id}`, {
    method: "PATCH",
    body: studentData,
  });

  return response.data;
}

export async function updateStudentStatus(id, isActive) {
  const response = await apiRequest(`/students/${id}/status`, {
    method: "PATCH",
    body: { isActive },
  });

  return response.data;
}
