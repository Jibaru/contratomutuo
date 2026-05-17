import { createUploadx } from "@uploadx-sdk/core/server";
import type { FileRouter } from "@uploadx-sdk/core/server";

const f = createUploadx();

export const fileRouter = {
  paymentEvidence: f({
    image: { maxFileSize: "10MB", maxFileCount: 5 },
    pdf: { maxFileSize: "10MB", maxFileCount: 2 },
  })
    .middleware(() => {
      // Auth is handled by Clerk middleware already
      return {};
    })
    .onUploadComplete(({ file }) => {
      console.log("Payment evidence uploaded:", file.name, file.size);
      return { fileKey: file.key };
    }),
} satisfies FileRouter;

export type AppFileRouter = typeof fileRouter;
