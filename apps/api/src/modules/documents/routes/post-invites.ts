import Elysia, { t } from "elysia";
import * as XLSX from "xlsx";

import { session } from "@/plugins/session";

const ALLOWED_EXTENSIONS = [".xlsx", ".xls", ".csv"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_ROLES = new Set(["STUDENT", "INSTRUCTOR", "ADMIN"] as const);
type AllowedRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ParsedInviteRow {
  rowNumber: number;
  email: string;
  name: string;
  role: AllowedRole | string;
  valid: boolean;
  errors: string[];
}

export const Invite = new Elysia({ name: "documents.invite" })
  .use(session)
  .post(
    "/invite",
    async ({ body, set }) => {
      const { file } = body;

      // 1. Validate extension & size
      const fileName = file.name.toLowerCase();
      const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
        fileName.endsWith(ext),
      );

      if (!hasValidExtension) {
        set.status = 400;
        return {
          success: false,
          message: "Unsupported file format. Upload .xlsx, .xls, or .csv.",
        };
      }

      if (file.size === 0) {
        set.status = 400;
        return {
          success: false,
          message: "Uploaded file is empty.",
        };
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        set.status = 400;
        return {
          success: false,
          message: "File exceeds the 5 MB size limit.",
        };
      }

      // 2. Read workbook (works for .xlsx, .xls, and .csv)
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(new Uint8Array(arrayBuffer), {
        type: "array",
      });

      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        set.status = 400;
        return {
          success: false,
          message: "Spreadsheet contains no sheets.",
        };
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        worksheet,
        {
          defval: "",
          raw: false,
        },
      );

      if (rawRows.length === 0) {
        set.status = 400;
        return {
          success: false,
          message: "No data rows found in the spreadsheet.",
        };
      }

      // 3. Verify required headers exist (case-insensitive)
      const normalizedHeaders = Object.keys(rawRows[0]).map((h) =>
        h.trim().toLowerCase(),
      );
      const missingHeaders = (["email", "name"] as const).filter(
        (required) => !normalizedHeaders.includes(required),
      );

      if (missingHeaders.length > 0) {
        set.status = 400;
        return {
          success: false,
          message: `Missing required column(s): ${missingHeaders.join(", ")}`,
        };
      }

      // 4. Normalize & validate each row
      const seenEmails = new Set<string>();
      const rows: ParsedInviteRow[] = [];

      rawRows.forEach((raw, idx) => {
        // Normalize keys so "Email", " email ", etc. all work
        const record: Record<string, string> = {};
        for (const [k, v] of Object.entries(raw)) {
          record[k.trim().toLowerCase()] = String(v ?? "").trim();
        }

        const rowNumber = idx + 2; // 1-indexed + header row
        const email = (record.email ?? "").toLowerCase();
        const name = record.name ?? "";
        const rawRole = (record.role || "MEMBER").toUpperCase();
        const errors: string[] = [];

        if (!email) {
          errors.push("Email is required");
        } else if (!EMAIL_REGEX.test(email)) {
          errors.push("Invalid email format");
        } else if (seenEmails.has(email)) {
          errors.push("Duplicate email in file");
        } else {
          seenEmails.add(email);
        }

        if (!name) {
          errors.push("Name is required");
        }

        if (!ALLOWED_ROLES.has(rawRole as AllowedRole)) {
          errors.push(
            `Invalid role "${record.role}". Allowed: MEMBER, INSTRUCTOR, ADMIN`,
          );
        }

        rows.push({
          rowNumber,
          email,
          name,
          role: rawRole,
          valid: errors.length === 0,
          errors,
        });
      });

      const validRows = rows.filter((r) => r.valid);
      const invalidRows = rows.filter((r) => !r.valid);

      return {
        success: true,
        fileName: file.name,
        counts: {
          total: rows.length,
          valid: validRows.length,
          invalid: invalidRows.length,
        },
        rows,
      };
    },
    {
      body: t.Object({
        file: t.File(),
      }),
    },
  );
