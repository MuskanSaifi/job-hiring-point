import { NextResponse } from "next/server";

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return { page, limit, total, totalPages };
}

export function jsonList<T extends Record<string, unknown>>(
  data: T,
  meta: { pagination?: PaginationMeta; [key: string]: unknown }
) {
  return NextResponse.json({ ...data, meta });
}
