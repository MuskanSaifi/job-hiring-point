import { v2 as cloudinary } from "cloudinary";

export function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
  return true;
}

/** Safe base name for Cloudinary public_id (no extension). */
function resumePublicIdBase(originalName: string) {
  const noExt = originalName.replace(/\.[^.]+$/i, "").trim() || "resume";
  const ascii = noExt
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (ascii || "resume").slice(0, 72);
}

export type ResumeUploadOpts = {
  /** Mongo user id — becomes folder `jobportal/resumes/<userId>/` in Media Library */
  userId: string;
  /** Original file name from browser (e.g. `My_CV.pdf`) for readable public_id */
  originalFilename?: string;
};

/**
 * Upload resume as `raw`. Cloudinary Media Library shows a generic icon for raw/PDF — normal.
 */
export async function uploadResumeBuffer(
  buffer: Buffer,
  opts: ResumeUploadOpts
) {
  if (!configureCloudinary()) {
    throw new Error("Cloudinary is not configured");
  }

  const folder = `jobportal/resumes/${opts.userId}`;
  const base = resumePublicIdBase(opts.originalFilename ?? "resume");
  const public_id = `${base}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<{ secure_url: string; public_id: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id,
          resource_type: "raw",
        },
        (err, result) => {
          if (err || !result) {
            reject(err ?? new Error("Upload failed"));
            return;
          }
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );
      stream.end(buffer);
    }
  );
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "raw" = "image"
) {
  if (!configureCloudinary() || !publicId) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

export async function uploadImageBuffer(
  buffer: Buffer,
  folder = "jobportal/categories"
) {
  if (!configureCloudinary()) {
    throw new Error("Cloudinary is not configured");
  }
  return new Promise<{ secure_url: string; public_id: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: "image" },
        (err, result) => {
          if (err || !result) {
            reject(err ?? new Error("Upload failed"));
            return;
          }
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );
      stream.end(buffer);
    }
  );
}

export async function deleteResume(publicId: string) {
  if (!configureCloudinary()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
}

/** Ensure downloaded file has a proper extension (Cloudinary raw URLs often omit it). */
export function sanitizeResumeFilename(name: string): string {
  const trimmed = name.trim() || "resume.pdf";
  if (/\.(pdf|doc|docx)$/i.test(trimmed)) return trimmed.slice(0, 200);
  return `${trimmed.replace(/\.[^.]+$/, "")}.pdf`.slice(0, 200);
}

export function resumeContentType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "application/pdf";
  if (ext === "doc") return "application/msword";
  if (ext === "docx") {
    return "application/vnd.openxmlformats-officedocument.officedocument.wordprocessingml.document";
  }
  return "application/octet-stream";
}

/** Delivery URL from Cloudinary SDK (correct version + transformation). */
export function getResumeDeliveryUrl(
  publicId: string,
  opts?: { attachmentFilename?: string }
) {
  if (!configureCloudinary() || !publicId) return null;
  const safe = opts?.attachmentFilename
    ? sanitizeResumeFilename(opts.attachmentFilename).replace(/["\n\r]/g, "")
    : undefined;
  return cloudinary.url(publicId, {
    resource_type: "raw",
    secure: true,
    type: "upload",
    sign_url: true,
    ...(safe ? { flags: `attachment:${safe}` } : {}),
  });
}

/** Fetch resume bytes via signed Cloudinary URL (server-side). */
export async function fetchResumeFromCloudinary(
  publicId: string,
  resumeUrl: string | undefined,
  opts?: { attachmentFilename?: string }
): Promise<ArrayBuffer> {
  const urls: string[] = [];
  if (publicId) {
    const sdkUrl = getResumeDeliveryUrl(publicId, opts);
    if (sdkUrl) urls.push(sdkUrl);
    const sdkPlain = getResumeDeliveryUrl(publicId);
    if (sdkPlain && sdkPlain !== sdkUrl) urls.push(sdkPlain);
  }
  if (resumeUrl && !urls.includes(resumeUrl)) urls.push(resumeUrl);

  let lastStatus = 0;
  for (const url of urls) {
    const res = await fetch(url, { redirect: "follow" });
    lastStatus = res.status;
    if (res.ok) {
      return res.arrayBuffer();
    }
  }

  throw new Error(
    `Cloudinary fetch failed (last HTTP ${lastStatus}) for public_id=${publicId}`
  );
}
